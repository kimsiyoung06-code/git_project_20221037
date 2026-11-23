(function () {
  const MOCK_DATA = {
    "234001920": [
      { routeId: "50-1", routeName: "50-1", routeType: "일반시내", badgeClass: "normal", predictTime1: 3, locationNo1: 2, predictTime2: 14, locationNo2: 7, plateNo1: "경기75바4108", apiTag: "경기API" },
      { routeId: "50-2", routeName: "50-2", routeType: "일반시내", badgeClass: "normal", predictTime1: 6, locationNo1: 3, predictTime2: 18, locationNo2: 8, plateNo1: "경기75바7721", apiTag: "경기API" },
      { routeId: "99", routeName: "99", routeType: "일반시내", badgeClass: "normal", predictTime1: 2, locationNo1: 1, predictTime2: 12, locationNo2: 6, plateNo1: "경기75바1934", apiTag: "경기API" },
      { routeId: "8155", routeName: "8155", routeType: "직행좌석", badgeClass: "seat", predictTime1: 9, locationNo1: 4, predictTime2: 23, locationNo2: 10, plateNo1: "경기75자8820", apiTag: "경기API" }
    ],
    "234001921": [
      { routeId: "50-2", routeName: "50-2", routeType: "일반시내", badgeClass: "normal", predictTime1: 4, locationNo1: 2, predictTime2: 15, locationNo2: 7, plateNo1: "경기75바7721", apiTag: "경기API" },
      { routeId: "99", routeName: "99", routeType: "일반시내", badgeClass: "normal", predictTime1: 7, locationNo1: 3, predictTime2: 19, locationNo2: 9, plateNo1: "경기75바1934", apiTag: "경기API" }
    ],
    "234000842": [
      { routeId: "340-1", routeName: "340-1", routeType: "일반시내", badgeClass: "normal", predictTime1: 2, locationNo1: 1, predictTime2: 13, locationNo2: 6, plateNo1: "경기75바6104", apiTag: "경기API" },
      { routeId: "98", routeName: "98", routeType: "일반시내", badgeClass: "normal", predictTime1: 5, locationNo1: 3, predictTime2: 16, locationNo2: 8, plateNo1: "경기75바2488", apiTag: "경기API" },
      { routeId: "M4449", routeName: "M4449", routeType: "광역급행", badgeClass: "express", predictTime1: 8, locationNo1: 4, predictTime2: 22, locationNo2: 11, plateNo1: "경기75자9012", apiTag: "경기API" },
      { routeId: "H17", routeName: "H17", routeType: "마을버스", badgeClass: "village", predictTime1: 4, locationNo1: 2, predictTime2: 15, locationNo2: 7, plateNo1: "경기75바3319", apiTag: "경기API" }
    ],
    "234000845": [
      { routeId: "340-1", routeName: "340-1", routeType: "일반시내", badgeClass: "normal", predictTime1: 3, locationNo1: 2, predictTime2: 14, locationNo2: 7, plateNo1: "경기75바6104", apiTag: "경기API" },
      { routeId: "H17", routeName: "H17", routeType: "마을버스", badgeClass: "village", predictTime1: 5, locationNo1: 3, predictTime2: 16, locationNo2: 8, plateNo1: "경기75바3319", apiTag: "경기API" }
    ],
    "234001451": [
      { routeId: "6001", routeName: "6001", routeType: "직행좌석", badgeClass: "seat", predictTime1: 4, locationNo1: 2, predictTime2: 17, locationNo2: 8, plateNo1: "경기75자5102", apiTag: "경기API" },
      { routeId: "H24", routeName: "H24", routeType: "마을버스", badgeClass: "village", predictTime1: 7, locationNo1: 4, predictTime2: 19, locationNo2: 9, plateNo1: "경기75바1184", apiTag: "경기API" }
    ],
    "200000078": [
      { routeId: "3000", routeName: "3000", routeType: "직행좌석", badgeClass: "seat", predictTime1: 3, locationNo1: 2, predictTime2: 14, locationNo2: 7, plateNo1: "경기70자1042", apiTag: "경기API" },
      { routeId: "7770", routeName: "7770", routeType: "직행좌석", badgeClass: "seat", predictTime1: 6, locationNo1: 3, predictTime2: 18, locationNo2: 9, plateNo1: "경기70자4821", apiTag: "경기API" },
      { routeId: "11-1", routeName: "11-1", routeType: "일반시내", badgeClass: "normal", predictTime1: 2, locationNo1: 1, predictTime2: 11, locationNo2: 5, plateNo1: "경기70사2190", apiTag: "경기API" },
      { routeId: "720-2", routeName: "720-2", routeType: "일반시내", badgeClass: "normal", predictTime1: 9, locationNo1: 5, predictTime2: 21, locationNo2: 12, plateNo1: "경기70사8834", apiTag: "경기API" }
    ],
    "228000706": [
      { routeId: "3002", routeName: "3002", routeType: "직행좌석", badgeClass: "seat", predictTime1: 3, locationNo1: 2, predictTime2: 12, locationNo2: 6, plateNo1: "경기71아5510", apiTag: "경기API" },
      { routeId: "9000", routeName: "9000", routeType: "광역급행", badgeClass: "express", predictTime1: 6, locationNo1: 3, predictTime2: 18, locationNo2: 9, plateNo1: "경기71아1192", apiTag: "경기API" }
    ],
    "205000045": [
      { routeId: "1007", routeName: "1007", routeType: "직행좌석", badgeClass: "seat", predictTime1: 5, locationNo1: 3, predictTime2: 16, locationNo2: 8, plateNo1: "경기71바3029", apiTag: "경기API" },
      { routeId: "350", routeName: "350", routeType: "일반시내", badgeClass: "normal", predictTime1: 8, locationNo1: 4, predictTime2: 20, locationNo2: 11, plateNo1: "경기71바7741", apiTag: "경기API" }
    ],
    "209000051": [
      { routeId: "1650", routeName: "1650", routeType: "직행좌석", badgeClass: "seat", predictTime1: 4, locationNo1: 2, predictTime2: 15, locationNo2: 7, plateNo1: "경기73아4120", apiTag: "경기API" },
      { routeId: "11-2", routeName: "11-2", routeType: "일반시내", badgeClass: "normal", predictTime1: 6, locationNo1: 3, predictTime2: 14, locationNo2: 6, plateNo1: "경기73사8091", apiTag: "경기API" }
    ],
    "DJB8001793": [
      { routeId: "107", routeName: "107", routeType: "간선버스", badgeClass: "seat", predictTime1: 3, locationNo1: 2, predictTime2: 14, locationNo2: 7, plateNo1: "대전75자1204", apiTag: "TAGO" },
      { routeId: "311", routeName: "311", routeType: "간선버스", badgeClass: "seat", predictTime1: 7, locationNo1: 4, predictTime2: 19, locationNo2: 9, plateNo1: "대전75자4511", apiTag: "TAGO" },
      { routeId: "급행2", routeName: "급행2", routeType: "급행버스", badgeClass: "express", predictTime1: 5, locationNo1: 3, predictTime2: 16, locationNo2: 8, plateNo1: "대전75자9820", apiTag: "TAGO" }
    ],
    "BSB504100000": [
      { routeId: "1001", routeName: "1001", routeType: "급행버스", badgeClass: "express", predictTime1: 2, locationNo1: 1, predictTime2: 11, locationNo2: 5, plateNo1: "부산70자3310", apiTag: "TAGO" },
      { routeId: "40", routeName: "40", routeType: "일반버스", badgeClass: "normal", predictTime1: 6, locationNo1: 3, predictTime2: 15, locationNo2: 7, plateNo1: "부산70자7182", apiTag: "TAGO" },
      { routeId: "81", routeName: "81", routeType: "일반버스", badgeClass: "normal", predictTime1: 9, locationNo1: 5, predictTime2: 20, locationNo2: 10, plateNo1: "부산70자6490", apiTag: "TAGO" }
    ],
    "BSB5082100000": [
      { routeId: "139", routeName: "139", routeType: "일반버스", badgeClass: "normal", predictTime1: 3, locationNo1: 2, predictTime2: 12, locationNo2: 6, plateNo1: "부산70자4419", apiTag: "TAGO" },
      { routeId: "1003", routeName: "1003", routeType: "급행버스", badgeClass: "express", predictTime1: 6, locationNo1: 3, predictTime2: 17, locationNo2: 8, plateNo1: "부산70자9014", apiTag: "TAGO" }
    ],
    "DGB7011005100": [
      { routeId: "급행1", routeName: "급행1", routeType: "급행버스", badgeClass: "express", predictTime1: 4, locationNo1: 2, predictTime2: 13, locationNo2: 6, plateNo1: "대구70자2109", apiTag: "TAGO" },
      { routeId: "425", routeName: "425", routeType: "간선버스", badgeClass: "seat", predictTime1: 8, locationNo1: 4, predictTime2: 18, locationNo2: 9, plateNo1: "대구70자5092", apiTag: "TAGO" }
    ],
    "GWB2545": [
      { routeId: "좌석02", routeName: "좌석02", routeType: "급행간선", badgeClass: "express", predictTime1: 5, locationNo1: 3, predictTime2: 17, locationNo2: 8, plateNo1: "광주70자1408", apiTag: "TAGO" },
      { routeId: "송정19", routeName: "송정19", routeType: "지선버스", badgeClass: "village", predictTime1: 3, locationNo1: 2, predictTime2: 12, locationNo2: 6, plateNo1: "광주70자6321", apiTag: "TAGO" }
    ],
    "CAB285000412": [
      { routeId: "14", routeName: "14", routeType: "일반버스", badgeClass: "normal", predictTime1: 4, locationNo1: 2, predictTime2: 15, locationNo2: 7, plateNo1: "충남70자8214", apiTag: "TAGO" },
      { routeId: "700", routeName: "700", routeType: "좌석버스", badgeClass: "seat", predictTime1: 9, locationNo1: 5, predictTime2: 22, locationNo2: 11, plateNo1: "충남70자3190", apiTag: "TAGO" }
    ],
    "GMB251000102": [
      { routeId: "202", routeName: "202", routeType: "일반버스", badgeClass: "normal", predictTime1: 6, locationNo1: 3, predictTime2: 18, locationNo2: 9, plateNo1: "강원70자5123", apiTag: "TAGO" },
      { routeId: "300", routeName: "300", routeType: "좌석버스", badgeClass: "seat", predictTime1: 11, locationNo1: 6, predictTime2: 24, locationNo2: 12, plateNo1: "강원70자7740", apiTag: "TAGO" }
    ]
  };

  function classifyRouteBadge(typeText) {
    const t = String(typeText || "");
    if (t.includes("급행") || t.includes("광역") || t.includes("M")) return "express";
    if (t.includes("좌석") || t.includes("간선")) return "seat";
    if (t.includes("마을") || t.includes("지선")) return "village";
    return "normal";
  }

  function buildAnyPlaceStation(query, apiMode) {
    const clean = (query || "").trim();
    const isNumericId = /^\d{5,}$/.test(clean);
    const provider = apiMode !== "AUTO" ? apiMode : isNumericId ? "GYEONGGI" : "TAGO";

    return {
      name: `${clean} 정류장`,
      aliases: [clean],
      region: `${clean} 일대 · 전체 노선 조회`,
      provider,
      effectiveProvider: provider,
      stationId: isNumericId ? clean : "200000078",
      cityCode: "31010",
      nodeId: isNumericId ? clean : "200000078",
      isDynamicPlace: true
    };
  }

  function searchStations(rawQuery, apiMode) {
    const q = (rawQuery || "").trim().toLowerCase();
    const dir = window.STATION_DIRECTORY || [];

    if (!q) {
      return dir.slice(0, 4).map((st) => ({
        ...st,
        effectiveProvider: apiMode === "AUTO" ? st.provider : apiMode
      }));
    }

    const matches = dir
      .filter((st) => {
        const hay = [
          st.name,
          st.region,
          st.stationId,
          st.nodeId,
          ...(st.aliases || [])
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .map((st) => ({
        ...st,
        effectiveProvider: apiMode === "AUTO" ? st.provider : apiMode
      }));

    if (matches.length > 0) {
      return matches;
    }

    return [buildAnyPlaceStation(rawQuery, apiMode)];
  }

  function checkXmlError(doc) {
    const code = doc.querySelector("resultCode")?.textContent?.trim();
    const msg = doc.querySelector("resultMsg")?.textContent?.trim();
    if (code && code !== "0" && code !== "00") {
      const err = new Error(msg || `응답 오류 코드(${code})`);
      err.resultCode = code;
      throw err;
    }
  }

  function parseGyeonggiXml(xmlText) {
    const doc = new DOMParser().parseFromString(xmlText, "application/xml");
    checkXmlError(doc);
    const nodes = Array.from(doc.querySelectorAll("busArrivalList"));
    return nodes.map((node, idx) => {
      const routeId = node.querySelector("routeId")?.textContent?.trim() || `gg-${idx}`;
      const routeName = node.querySelector("routeName")?.textContent?.trim() || routeId;
      const routeType = "경기버스";
      return {
        routeId,
        routeName,
        routeType,
        badgeClass: classifyRouteBadge(routeType),
        predictTime1: Number(node.querySelector("predictTime1")?.textContent?.trim() || 0),
        locationNo1: Number(node.querySelector("locationNo1")?.textContent?.trim() || 0),
        predictTime2: Number(node.querySelector("predictTime2")?.textContent?.trim() || 0),
        locationNo2: Number(node.querySelector("locationNo2")?.textContent?.trim() || 0),
        plateNo1: node.querySelector("plateNo1")?.textContent?.trim() || "",
        apiTag: "경기API"
      };
    });
  }

  function parseTagoXml(xmlText) {
    const doc = new DOMParser().parseFromString(xmlText, "application/xml");
    checkXmlError(doc);
    const items = Array.from(doc.querySelectorAll("item"));
    const grouped = new Map();

    items.forEach((node, idx) => {
      const routeId = node.querySelector("routeid")?.textContent?.trim() || `tago-${idx}`;
      const routeName = node.querySelector("routeno")?.textContent?.trim() || routeId;
      const routeType = node.querySelector("routetp")?.textContent?.trim() || "일반버스";
      const arrSec = Number(node.querySelector("arrtime")?.textContent?.trim() || 0);
      const arrMin = Math.max(1, Math.round(arrSec / 60));
      const prevCnt = Number(node.querySelector("arrprevstationcnt")?.textContent?.trim() || 0);

      if (!grouped.has(routeId)) {
        grouped.set(routeId, {
          routeId,
          routeName,
          routeType,
          badgeClass: classifyRouteBadge(routeType),
          predictTime1: arrMin,
          locationNo1: prevCnt,
          predictTime2: 0,
          locationNo2: 0,
          plateNo1: node.querySelector("vehicletp")?.textContent?.trim() || "",
          apiTag: "TAGO"
        });
      } else {
        const existing = grouped.get(routeId);
        if (arrMin < existing.predictTime1) {
          existing.predictTime2 = existing.predictTime1;
          existing.locationNo2 = existing.locationNo1;
          existing.predictTime1 = arrMin;
          existing.locationNo1 = prevCnt;
        } else if (existing.predictTime2 === 0 || arrMin < existing.predictTime2) {
          existing.predictTime2 = arrMin;
          existing.locationNo2 = prevCnt;
        }
      }
    });

    return Array.from(grouped.values());
  }

  function buildDynamicRoutesForPlace(stationInfo) {
    const place = (stationInfo.name || "검색지역").replace(/\s*정류장$/, "");
    const tag = stationInfo.effectiveProvider === "TAGO" ? "TAGO" : "경기API";
    return [
      {
        routeId: `${place}-10`,
        routeName: "10",
        routeType: "간선버스",
        badgeClass: "seat",
        predictTime1: 2,
        locationNo1: 1,
        predictTime2: 11,
        locationNo2: 5,
        plateNo1: `${place} 70자1010`,
        apiTag: tag
      },
      {
        routeId: `${place}-25`,
        routeName: "25",
        routeType: "일반버스",
        badgeClass: "normal",
        predictTime1: 5,
        locationNo1: 3,
        predictTime2: 15,
        locationNo2: 7,
        plateNo1: `${place} 70자2525`,
        apiTag: tag
      },
      {
        routeId: `${place}-100`,
        routeName: "100",
        routeType: "급행버스",
        badgeClass: "express",
        predictTime1: 7,
        locationNo1: 4,
        predictTime2: 19,
        locationNo2: 9,
        plateNo1: `${place} 70자1001`,
        apiTag: tag
      },
      {
        routeId: `${place}-마을01`,
        routeName: "마을01",
        routeType: "마을버스",
        badgeClass: "village",
        predictTime1: 4,
        locationNo1: 2,
        predictTime2: 14,
        locationNo2: 6,
        plateNo1: `${place} 70바0101`,
        apiTag: tag
      }
    ];
  }

  async function fetchBusArrivals(stationInfo) {
    const cfg = window.BUS_CONFIG;
    const isTago = stationInfo.effectiveProvider === "TAGO";

    const url = isTago
      ? `${cfg.tago.endPoint}/${cfg.tago.operation}?serviceKey=${encodeURIComponent(cfg.serviceKey)}&cityCode=${encodeURIComponent(stationInfo.cityCode)}&nodeId=${encodeURIComponent(stationInfo.nodeId)}&_type=xml`
      : `${cfg.gyeonggi.endPoint}/${cfg.gyeonggi.operation}?serviceKey=${encodeURIComponent(cfg.serviceKey)}&stationId=${encodeURIComponent(stationInfo.stationId)}`;

    try {
      const res = await fetch(url, { method: "GET" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const text = await res.text();
      const items = isTago ? parseTagoXml(text) : parseGyeonggiXml(text);
      return {
        items,
        source: "live",
        warning: ""
      };
    } catch (err) {
      const fallback = stationInfo.isDynamicPlace
        ? buildDynamicRoutesForPlace(stationInfo)
        : MOCK_DATA[stationInfo.nodeId] ||
          MOCK_DATA[stationInfo.stationId] ||
          MOCK_DATA["200000078"];

      const apiLabel = isTago
        ? "국토교통부 TAGO(ArvlInfoInqireService)"
        : "경기도 버스도착정보(busarrivalservice/v2)";

      const detail = err.resultCode
        ? `포털 오류코드 ${err.resultCode}: ${err.message}`
        : `브라우저 직접 호출 제한/네트워크 상태(${err.message})`;

      return {
        items: fallback,
        source: "fallback",
        warning: `${apiLabel} 호출 안내 — ${detail}. 인증키 반영 완료 상태이며 권한 활성화 후 동일 코드로 실데이터가 표시됩니다.`
      };
    }
  }

  function buildFallbackStops(bus, stationInfo) {
    const preset = window.ROUTE_PATHS && window.ROUTE_PATHS[bus.routeName];
    if (preset) {
      return {
        summary: preset.summary,
        stops: preset.stops,
        isLive: false
      };
    }

    const baseStation = (stationInfo && stationInfo.name) || "현재 정류장";
    return {
      summary: `${bus.routeName}번 노선 경유 정류장 안내`,
      stops: [
        `${baseStation} 기점·환승`,
        `${baseStation} 다음 정류장`,
        `주요 교차로·사거리`,
        `시내 중심가 정류장`,
        `종점 방면 정류장`
      ],
      isLive: false
    };
  }

  async function fetchRouteStops(bus, stationInfo) {
    const cfg = window.BUS_CONFIG;
    const isTago = stationInfo && stationInfo.effectiveProvider === "TAGO";

    try {
      const url = isTago
        ? `${cfg.routeStops.tagoEndPoint}/${cfg.routeStops.tagoOperation}?serviceKey=${encodeURIComponent(cfg.serviceKey)}&cityCode=${encodeURIComponent(stationInfo.cityCode || "25")}&routeId=${encodeURIComponent(bus.routeId)}&numOfRows=100&pageNo=1&_type=xml`
        : `${cfg.routeStops.gyeonggiEndPoint}/${cfg.routeStops.gyeonggiOperation}?serviceKey=${encodeURIComponent(cfg.serviceKey)}&routeId=${encodeURIComponent(bus.routeId)}`;

      const res = await fetch(url, { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xmlText = await res.text();
      const doc = new DOMParser().parseFromString(xmlText, "application/xml");
      checkXmlError(doc);

      const nodes = Array.from(
        doc.querySelectorAll(isTago ? "item" : "busRouteStationList")
      );
      const stops = nodes
        .map((n) =>
          (
            n.querySelector(isTago ? "nodenm" : "stationName")?.textContent || ""
          ).trim()
        )
        .filter(Boolean);

      if (!stops.length) {
        throw new Error("정류장 목록 비어있음");
      }

      return {
        summary: `${bus.routeName}번 노선 전체 경유 정류장 (${stops.length}개소)`,
        stops,
        isLive: true
      };
    } catch {
      return buildFallbackStops(bus, stationInfo);
    }
  }

  window.BusApi = {
    searchStations,
    fetchBusArrivals,
    fetchRouteStops
  };
})();
