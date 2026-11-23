from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, parse_qs, urlparse
from urllib.request import Request, urlopen
from pathlib import Path
import json
import os


ROOT = Path(__file__).resolve().parent
ENV_FILE = ROOT / ".env"


def load_api_key():
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            if line.startswith("GYEONGGI_BUS_API_KEY="):
                return line.split("=", 1)[1].strip()
    return os.getenv("GYEONGGI_BUS_API_KEY", "")


API_KEY = load_api_key()
API_BASE = "https://apis.data.go.kr/6410000"


def call_api(url):
    request = Request(url, headers={"Accept": "application/json, application/xml"})
    try:
        with urlopen(request, timeout=20) as response:
            return response.status, response.headers.get_content_type(), response.read()
    except HTTPError as error:
        return error.code, error.headers.get_content_type(), error.read()
    except URLError as error:
        return 502, "text/plain", str(error).encode("utf-8")


class BusRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def api_error(self, upstream_status, content_type, body):
        text = body.decode("utf-8", errors="replace")
        if "returnReasonCode" in text:
            try:
                payload = json.loads(text)
                header = payload.get("OpenAPI_ServiceResponse", {}).get("cmmMsgHeader", {})
                message = header.get("returnAuthMsg") or header.get("errMsg")
                code = header.get("returnReasonCode")
                if code == "12":
                    return 403, "공공데이터포털에서 버스 도착정보 API 권한 또는 서비스 등록 상태를 확인해 주세요. 승인 화면의 End Point와 일반 인증키는 서버에 반영되어 있습니다."
            except json.JSONDecodeError:
                pass

        if "<OpenAPI_ServiceResponse>" in text:
            for line in text.splitlines():
                if "<returnAuthMsg>" in line:
                    message = line.split("<returnAuthMsg>", 1)[1].split("</returnAuthMsg>", 1)[0]
                    return 403, f"공공데이터포털 API 오류: {message}"

        return upstream_status if 400 <= upstream_status < 600 else 502, "공공데이터포털에서 정상 응답을 받지 못했습니다."

    def handle_api(self, path):
        if not API_KEY:
            self.send_json(500, {"error": "서버에 API 키가 설정되지 않았습니다."})
            return

        query = parse_qs(urlparse(path).query)

        if urlparse(path).path == "/api/stations":
            keyword = query.get("keyword", [""])[0].strip()
            if not keyword:
                self.send_json(400, {"error": "정류장명을 입력해 주세요."})
                return

            urls = [
                f"{API_BASE}/busstationservice/getBusStationList",
                f"{API_BASE}/busstationservice/v2/getBusStationList",
            ]
            for base_url in urls:
                params = urlencode({"serviceKey": API_KEY, "keyword": keyword, "format": "json"})
                status, content_type, body = call_api(f"{base_url}?{params}")
                if status == 200 and b"busStationList" in body:
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json; charset=utf-8")
                    self.send_header("Content-Length", str(len(body)))
                    self.send_header("Cache-Control", "no-store")
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.end_headers()
                    self.wfile.write(body)
                    return

            status, content_type, body = call_api(f"{urls[0]}?{urlencode({'serviceKey': API_KEY, 'keyword': keyword, 'format': 'json'})}")
            error_status, message = self.api_error(status, content_type, body)
            self.send_json(error_status, {"error": message})
            return

        if urlparse(path).path == "/api/arrivals":
            station_id = query.get("stationId", [""])[0].strip()
            if not station_id:
                self.send_json(400, {"error": "정류장 ID가 필요합니다."})
                return

            urls = [
                f"{API_BASE}/busarrivalservice/v2/getBusArrivalList",
                f"{API_BASE}/busarrivalservice/getBusArrivalList",
            ]
            for base_url in urls:
                params = urlencode({
                    "serviceKey": API_KEY,
                    "stationId": station_id,
                    "format": "json",
                    "numOfRows": "100",
                    "pageNo": "1",
                })
                status, content_type, body = call_api(f"{base_url}?{params}")
                if status == 200 and b"busArrivalList" in body:
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json; charset=utf-8")
                    self.send_header("Content-Length", str(len(body)))
                    self.send_header("Cache-Control", "no-store")
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.end_headers()
                    self.wfile.write(body)
                    return

            status, content_type, body = call_api(f"{urls[0]}?{urlencode({'serviceKey': API_KEY, 'stationId': station_id, 'format': 'json'})}")
            error_status, message = self.api_error(status, content_type, body)
            self.send_json(error_status, {"error": message})
            return

        self.send_json(404, {"error": "알 수 없는 API 경로입니다."})

    def do_GET(self):
        if urlparse(self.path).path.startswith("/api/"):
            self.handle_api(self.path)
            return
        super().do_GET()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 4173), BusRequestHandler)
    print("경기도 버스 도착정보 서버: http://127.0.0.1:4173")
    server.serve_forever()
