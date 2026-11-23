(function () {
  const els = {
    matchedStationsBox: document.getElementById("matchedStationsBox"),
    matchedStationsTitle: document.getElementById("matchedStationsTitle"),
    matchedStationsList: document.getElementById("matchedStationsList"),
    stationEngineTag: document.getElementById("stationEngineTag"),
    stationTitle: document.getElementById("stationTitle"),
    stationSubtitle: document.getElementById("stationSubtitle"),
    favToggleBtn: document.getElementById("favToggleBtn"),
    refreshBtn: document.getElementById("refreshBtn"),
    routeFilter: document.getElementById("routeFilter"),
    resultCount: document.getElementById("resultCount"),
    noticeBanner: document.getElementById("noticeBanner"),
    arrivalPanel: document.getElementById("arrivalPanel"),
    emptyState: document.getElementById("emptyState"),
    arrivalList: document.getElementById("arrivalList"),
    liveStatusText: document.getElementById("liveStatusText"),
    liveDot: document.getElementById("liveDot"),
    lastUpdatedText: document.getElementById("lastUpdatedText"),
    favoriteList: document.getElementById("favoriteList"),
    recentList: document.getElementById("recentList"),
    modalBackdrop: document.getElementById("routeModalBackdrop"),
    modalKicker: document.getElementById("routeModalKicker"),
    modalTitle: document.getElementById("routeModalTitle"),
    modalSub: document.getElementById("routeModalSub"),
    modalNotice: document.getElementById("routeModalNotice"),
    stopTimeline: document.getElementById("stopTimeline")
  };

  function renderMatchedStations(query, stations, selectedStation, onSelectStation) {
    if (!stations || stations.length === 0) {
      els.matchedStationsBox.hidden = true;
      els.matchedStationsList.innerHTML = "";
      return;
    }

    els.matchedStationsBox.hidden = false;
    els.matchedStationsTitle.textContent = `"${query}" 검색 정류장 (${stations.length}곳)`;
    els.matchedStationsList.innerHTML = "";

    stations.forEach((st) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected =
        selectedStation &&
        selectedStation.name === st.name &&
        selectedStation.nodeId === st.nodeId;
      btn.className = `matched-station-btn ${isSelected ? "selected" : ""}`;
      btn.innerHTML = `
        <span>${st.name}</span>
        <span class="matched-station-sub">${st.region}</span>
      `;
      btn.addEventListener("click", () => onSelectStation(st));
      els.matchedStationsList.appendChild(btn);
    });
  }

  function setStationHeader(stationInfo, isFavorite) {
    const isTago = stationInfo.effectiveProvider === "TAGO";
    els.stationEngineTag.textContent = isTago
      ? "조회 정류장 · 전국 통합(TAGO)"
      : "조회 정류장 · 경기도 전용(v2)";
    els.stationTitle.textContent = stationInfo.name;
    els.stationSubtitle.textContent = isTago
      ? `도시코드: ${stationInfo.cityCode} · 정류장 ID: ${stationInfo.nodeId} · ${stationInfo.region}`
      : `정류장 ID: ${stationInfo.stationId} · ${stationInfo.region}`;

    els.refreshBtn.disabled = false;
    els.favToggleBtn.disabled = false;
    updateFavoriteButton(isFavorite);
  }

  function updateFavoriteButton(isFavorite) {
    els.favToggleBtn.classList.toggle("active", Boolean(isFavorite));
    els.favToggleBtn.textContent = isFavorite ? "★ 즐겨찾기됨" : "☆ 즐겨찾기";
  }

  function setStatus(text, isWarn) {
    els.liveStatusText.textContent = text;
    els.liveDot.classList.toggle("warn", Boolean(isWarn));
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    els.lastUpdatedText.textContent = `마지막 갱신: ${hh}:${mm}:${ss}`;
  }

  function showNotice(message) {
    if (!message) {
      els.noticeBanner.hidden = true;
      els.noticeBanner.textContent = "";
      return;
    }
    els.noticeBanner.hidden = false;
    els.noticeBanner.textContent = message;
  }

  function updateRouteOptions(items, selectedRoute) {
    const routes = Array.from(new Set(items.map((item) => item.routeName)));
    els.routeFilter.innerHTML = `<option value="ALL">전체 노선</option>`;
    routes.forEach((route) => {
      const opt = document.createElement("option");
      opt.value = route;
      opt.textContent = `${route}번`;
      if (route === selectedRoute) {
        opt.selected = true;
      }
      els.routeFilter.appendChild(opt);
    });
  }

  function formatEta(minutes, locNo) {
    if (minutes <= 1) return `곧 도착 (${locNo || 1}정류장 전)`;
    return `${minutes}분 후 도착 (${locNo || "-"}정류장 전)`;
  }

  function renderArrivals(items, options, onSelectBus) {
    const { selectedRoute, sortBy, soonOnly } = options;

    let list = [...items];
    if (selectedRoute && selectedRoute !== "ALL") {
      list = list.filter((item) => item.routeName === selectedRoute);
    }
    if (soonOnly) {
      list = list.filter((item) => item.predictTime1 <= 5);
    }

    if (sortBy === "ROUTE_ASC") {
      list.sort((a, b) => a.routeName.localeCompare(b.routeName, "ko", { numeric: true }));
    } else {
      list.sort((a, b) => a.predictTime1 - b.predictTime1);
    }

    els.resultCount.textContent = `총 ${list.length}개 노선`;

    if (!list.length) {
      els.arrivalPanel.classList.remove("has-results");
      els.emptyState.hidden = false;
      els.arrivalList.hidden = true;
      els.arrivalList.innerHTML = "";
      return;
    }

    els.arrivalPanel.classList.add("has-results");
    els.emptyState.hidden = true;
    els.arrivalList.hidden = false;
    els.arrivalList.innerHTML = "";

    list.forEach((bus) => {
      const isSoon = bus.predictTime1 <= 3;
      const secondText =
        bus.predictTime2 > 0
          ? `다음 버스: ${bus.predictTime2}분 후 (${bus.locationNo2 || "-"}정류장 전)`
          : "다음 버스 정보 없음";
      const plateText = bus.plateNo1 || "차량정보 없음";

      const card = document.createElement("article");
      card.className = "bus-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `${bus.routeName}번 버스 경로 보기`);

      card.innerHTML = `
        <div class="bus-card-top">
          <span class="route-badge ${bus.badgeClass || ""}">${bus.routeName}</span>
          <div class="route-tags">
            <span class="route-type">${bus.routeType}</span>
            <span class="source-chip">${bus.apiTag}</span>
          </div>
        </div>
        <div class="arrival-main ${isSoon ? "soon" : ""}">
          ${formatEta(bus.predictTime1, bus.locationNo1)}
        </div>
        <div class="arrival-sub">
          <span>${secondText}</span>
          <span>${plateText}</span>
        </div>
        <div class="route-link-hint">
          <span>지나가는 정류장 경로 보기</span>
          <span>→</span>
        </div>
      `;

      const triggerOpen = () => onSelectBus(bus);
      card.addEventListener("click", triggerOpen);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerOpen();
        }
      });

      els.arrivalList.appendChild(card);
    });
  }

  function openRouteModal(bus, stationInfo, routeData) {
    const stationName = (stationInfo && stationInfo.name) || "조회 정류장";
    els.modalKicker.textContent = `${bus.routeType} · ${stationName} 기준`;
    els.modalTitle.textContent = `${bus.routeName}번 지나가는 정류장 경로`;
    els.modalSub.textContent = routeData.summary;

    if (!routeData.isLive) {
      els.modalNotice.hidden = false;
      els.modalNotice.textContent =
        "노선 경유 정류장 목록 안내: 주요 노선 경로 및 현재 정류장 위치가 표시됩니다.";
    } else {
      els.modalNotice.hidden = true;
      els.modalNotice.textContent = "";
    }

    const stops = routeData.stops || [];
    const currentIdx = stops.findIndex(
      (s) => s.includes(stationName) || stationName.includes(s)
    );
    const activeIdx = currentIdx >= 0 ? currentIdx : Math.min(1, Math.max(0, stops.length - 1));
    const prevSteps = Number(bus.locationNo1 || 0);
    const busIdx = prevSteps > 0 ? Math.max(0, activeIdx - prevSteps) : -1;

    els.stopTimeline.innerHTML = stops
      .map((stopName, idx) => {
        let itemClass = "";
        let badgeHtml = "";

        if (idx === activeIdx) {
          itemClass = "current";
          badgeHtml = `<span class="stop-tag current">현재 정류장</span>`;
        } else if (idx === busIdx) {
          itemClass = "bus-here";
          badgeHtml = `<span class="stop-tag bus-here">버스 접근 중 (${prevSteps}정류장 전)</span>`;
        }

        return `
          <li class="stop-item ${itemClass}">
            <span class="stop-dot" aria-hidden="true"></span>
            <div class="stop-name-wrap">
              <span class="stop-seq">${idx + 1}번째 정류장</span>
              <span class="stop-name">${stopName}</span>
            </div>
            ${badgeHtml}
          </li>
        `;
      })
      .join("");

    els.modalBackdrop.hidden = false;
  }

  function closeRouteModal() {
    els.modalBackdrop.hidden = true;
  }

  function renderSavedChips(container, items, emptyText, onSelect) {
    if (!items.length) {
      container.innerHTML = `<span class="saved-empty">${emptyText}</span>`;
      return;
    }
    container.innerHTML = "";
    items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "saved-tag";
      btn.textContent = item.name;
      btn.addEventListener("click", () => onSelect(item));
      container.appendChild(btn);
    });
  }

  function renderSavedBars(favorites, recents, onSelect) {
    renderSavedChips(els.favoriteList, favorites, "등록된 즐겨찾기가 없습니다", onSelect);
    renderSavedChips(els.recentList, recents, "검색 기록 없음", onSelect);
  }

  window.BusUi = {
    renderMatchedStations,
    setStationHeader,
    updateFavoriteButton,
    setStatus,
    showNotice,
    updateRouteOptions,
    renderArrivals,
    openRouteModal,
    closeRouteModal,
    renderSavedBars
  };
})();
