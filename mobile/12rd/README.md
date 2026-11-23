# 실시간 버스 도착정보 통합 조회 웹 (경기도 + 전국 TAGO)

## 연동된 공공데이터 API
1. **경기도 버스도착정보조회 v2**
   - End Point: `https://apis.data.go.kr/6410000/busarrivalservice/v2`
2. **국토교통부(TAGO) 버스도착정보조회**
   - End Point: `https://apis.data.go.kr/1613000/ArvlInfoInqireService`

## 폴더 및 파일 구조
- `index.html` : 순수 HTML 화면 마크업
- `css/style.css` : 전체 반응형 스타일 및 노선별 배지 디자인
- `js/config.js` : API End Point 및 일반 인증키 설정
- `js/stations.js` : 수도권·경기도 및 전국 주요 역 정류장 디렉토리
- `js/api.js` : 경기/TAGO 듀얼 XML 파싱 및 비동기 조회 모듈
- `js/ui.js` : 정류장 카드, 즐겨찾기/최근검색, 필터·정렬 렌더링
- `js/app.js` : 탭 전환, 검색, 자동갱신 상태 관리

## 실행 방법
1. 압축 해제 후 VS Code에서 폴더를 엽니다.
2. Live Server 확장으로 `index.html`을 실행하면 바로 사이트가 열립니다.
