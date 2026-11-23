const form = document.querySelector("#searchForm");
const queryInput = document.querySelector("#stationQuery");
const searchButton = form.querySelector(".search-button");
const refreshButton = document.querySelector("#refreshButton");
const stationName = document.querySelector("#stationName");
const stationMeta = document.querySelector("#stationMeta");
const routeFilter = document.querySelector("#routeFilter");
const routeSelect = document.querySelector("#routeSelect");
const results = document.querySelector("#results");
const statusBanner = document.querySelector("#statusBanner");
const updateNote = document.querySelector("#updateNote");

let currentStationId = "";
let currentStationLabel = "";
let allArrivals = [];
let refreshTimer = null;
const API_PROXY = `${location.protocol}//${location.hostname}:4173`;

async function readJsonResponse(response) {
  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";

  if (text.trimStart().startsWith("<")) {
    throw new Error("API 프록시 서버에 연결되지 않았습니다. 4173 포트의 서버를 실행해 주세요.");
  }

  try {
    return JSON.parse(text);
  } catch {
    if (contentType.includes("json")) {
      throw new Error("API 서버 응답을 처리할 수 없습니다.");
    }
    throw new Error("잘못된 API 응답입니다.");
  }
}

function getXmlValue(xml, tagName) {
  return xml.getElementsByTagName(tagName)[0]?.textContent?.trim() || "";
}

function parseResponseXml(text) {
  return new DOMParser().parseFromString(text, "application/xml");
}

function parseArrivalItems(payload) {
  if (typeof payload === "object") {
    const body = payload.response?.msgBody || payload.msgBody || payload;
    const items = body?.busArrivalList;
    if (Array.isArray(items)) return items;
    if (items && typeof items === "object") return [items];
  }

  const xml = parseResponseXml(payload);
  if (xml.querySelector("parsererror")) return [];

  return Array.from(xml.getElementsByTagName(/busArrivalList/i.test(payload) ? "busArrivalList" : "item")).map((item) => ({
    routeId: getXmlValue(item, "routeId"),
    routeName: getXmlValue(item, "routeName"),
    routeDestName: getXmlValue(item, "routeDestName"),
    locationNo1: getXmlValue(item, "locationNo1"),
    predictTime1: getXmlValue(item, "predictTime1"),
    plateNo1: getXmlValue(item, "plateNo1"),
    locationNo2: getXmlValue(item, "locationNo2"),
    predictTime2: getXmlValue(item, "predictTime2"),
    plateNo2: getXmlValue(item, "plateNo2")
  }));
}

function minutesLabel(value) {
  const minutes = Number(value);
  if (!Number.isFinite(minutes) || minutes <= 0) return "곧 도착";
  return `${minutes}분`;
}

function firstArrivalMinutes(item) {
  return Number(item.predictTime1) || 0;
}

function arrivalClass(minutes) {
  if (minutes <= 3) return "soon";
  if (minutes >= 10) return "wait";
  return "";
}

function renderArrivals(items) {
  allArrivals = items;

  const routeNames = [...new Set(items.map((item) => item.routeName).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ko"));
  routeSelect.innerHTML = '<option value="">전체 노선</option>' +
    routeNames.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");
  routeFilter.hidden = routeNames.length === 0;

  applyRouteFilter();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function applyRouteFilter() {
  const selectedRoute = routeSelect.value;
  const filtered = selectedRoute
    ? allArrivals.filter((item) => item.routeName === selectedRoute)
    : allArrivals;

  if (!filtered.length) {
    results.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17V7c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v10M7 12h10M9 17v2M15 17v2M8 19h8"/></svg>
        </div>
        <h3>도착 예정 버스가 없습니다</h3>
        <p>선택한 노선 또는 정류장의 운행 시간을 확인해 주세요.</p>
      </div>`;
    return;
  }

  const cards = filtered
    .sort((a, b) => firstArrivalMinutes(a) - firstArrivalMinutes(b))
    .map((item) => {
      const firstMinutes = firstArrivalMinutes(item);
      const secondMinutes = Number(item.predictTime2);
      const destination = item.routeDestName || "행선지 정보 없음";
      const location = item.locationNo1 || "정류장 위치 정보 없음";
      const plate = item.plateNo1 ? ` · ${item.plateNo1}` : "";
      const secondText = secondMinutes > 0
        ? `<span>다음 ${secondMinutes}분 · ${item.plateNo2 || ""}</span>`
        : `<span>${location}${plate}</span>`;

      return `
        <article class="bus-card">
          <div class="route-number">${escapeHtml(item.routeName || "-")}</div>
          <div class="bus-info">
            <h3>${escapeHtml(destination)}</h3>
            ${secondText}
          </div>
          <div class="arrival-time ${arrivalClass(firstMinutes)}">
            <strong>${escapeHtml(minutesLabel(firstMinutes))}</strong>
            <span>${escapeHtml(location)}</span>
          </div>
        </article>`;
    })
    .join("");

  results.innerHTML = cards;
}

async function fetchJsonOrText(url) {
  const response = await fetch(url, { headers: { Accept: "application/json, application/xml;q=0.9, */*;q=0.8" } });
  if (!response.ok) throw new Error(`API 요청 실패 (${response.status})`);
  const text = await response.text();
  if (!text) throw new Error("빈 API 응답");

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function findStationId(query) {
  if (/^\d+$/.test(query)) return query;

  const response = await fetch(`${API_PROXY}/api/stations?keyword=${encodeURIComponent(query)}`);
  const payload = await readJsonResponse(response);
  if (!response.ok) throw new Error(payload.error || "정류장 검색에 실패했습니다.");

  const body = payload.response?.msgBody || payload.msgBody || payload;
  const items = body?.busStationList;
  if (Array.isArray(items) && items.length) return items[0].stationId || items[0].centerId;
  if (items && typeof items === "object") return items.stationId || items.centerId;
  throw new Error("검색 결과가 없습니다.");
}

function showStatus(message) {
  statusBanner.textContent = message;
  statusBanner.hidden = !message;
}

async function loadArrival(stationId, stationLabel, isRetry = false) {
  showStatus("");
  searchButton.disabled = true;
  refreshButton.disabled = true;

  try {
    const response = await fetch(`${API_PROXY}/api/arrivals?stationId=${encodeURIComponent(stationId)}`);
    const payload = await readJsonResponse(response);
    if (!response.ok) throw new Error(payload.error || "도착정보 조회에 실패했습니다.");

    const items = parseArrivalItems(payload);

    if (!items.length) throw new Error("도착 예정 데이터가 없습니다");

    stationName.textContent = stationLabel;
    stationMeta.textContent = `정류장 ID ${stationId}`;
    renderArrivals(items);
    refreshButton.disabled = false;
    updateNote.textContent = `마지막 업데이트 ${new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;

    clearInterval(refreshTimer);
    refreshTimer = setInterval(() => loadArrival(currentStationId, currentStationLabel, true), 30000);
  } catch (error) {
    const message = error instanceof Error ? error.message : "도착정보를 불러오지 못했습니다";
    showStatus(message);
    stationName.textContent = stationLabel;
    stationMeta.textContent = `정류장 ID ${stationId}`;
    renderArrivals([]);
    refreshButton.disabled = false;
  } finally {
    searchButton.disabled = false;
  }
}

async function searchStation(query) {
  const normalized = query.trim();
  if (!normalized) {
    showStatus("정류장명 또는 정류장 ID를 입력해 주세요.");
    queryInput.focus();
    return;
  }

  showStatus("");
  searchButton.disabled = true;

  try {
    const stationId = /^\d+$/.test(normalized)
      ? normalized
      : await findStationId(normalized);

    if (!stationId) {
      showStatus("정류장을 찾지 못했습니다. 정류장명 또는 정류장 ID를 확인해 주세요.");
      return;
    }

    currentStationId = stationId;
    currentStationLabel = normalized;
    await loadArrival(stationId, normalized);
  } catch (error) {
    showStatus(`API 연결에 문제가 있습니다. ${error.message || "잠시 후 다시 시도해 주세요."}`);
  } finally {
    searchButton.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchStation(queryInput.value);
});

document.querySelectorAll(".quick-list button").forEach((button) => {
  button.addEventListener("click", () => {
    queryInput.value = button.dataset.query;
    searchStation(button.dataset.query);
  });
});

routeSelect.addEventListener("change", applyRouteFilter);

refreshButton.addEventListener("click", () => {
  if (currentStationId) loadArrival(currentStationId, currentStationLabel);
});
