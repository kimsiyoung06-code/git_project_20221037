(function () {
  const searchForm = document.getElementById("searchForm");
  const stationInput = document.getElementById("stationInput");
  const clearInputBtn = document.getElementById("clearInputBtn");
  const refreshBtn = document.getElementById("refreshBtn");
  const favToggleBtn = document.getElementById("favToggleBtn");
  const routeFilter = document.getElementById("routeFilter");
  const sortSelect = document.getElementById("sortSelect");
  const soonOnlyCheck = document.getElementById("soonOnlyCheck");
  const autoRefreshCheck = document.getElementById("autoRefreshCheck");
  const customTagoForm = document.getElementById("customTagoForm");
  const closeRouteModalBtn = document.getElementById("closeRouteModalBtn");
  const routeModalBackdrop = document.getElementById("routeModalBackdrop");
  const chipBtns = Array.from(document.querySelectorAll(".chip-btn"));
  const modeTabs = Array.from(document.querySelectorAll(".mode-tab"));

  let apiMode = "AUTO";
  let lastQueryText = "";
  let matchedStations = [];
  let currentStation = null;
  let currentItems = [];
  let timerId = null;

  function loadStorage(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }

  function getFavorites() {
    return loadStorage(window.BUS_CONFIG.storageKeys.favorites);
  }

  function getRecents() {
    return loadStorage(window.BUS_CONFIG.storageKeys.recents);
  }

  function isStationFavorite(st) {
    if (!st) return false;
    return getFavorites().some((f) => f.name === st.name && f.nodeId === st.nodeId);
  }

  function pushRecent(st) {
    const filtered = getRecents().filter((r) => !(r.name === st.name && r.nodeId === st.nodeId));
    const next = [st, ...filtered].slice(0, 6);
    saveStorage(window.BUS_CONFIG.storageKeys.recents, next);
  }

  function refreshSavedUi() {
    window.BusUi.renderSavedBars(getFavorites(), getRecents(), (stationObj) => {
      lastQueryText = stationObj.name;
      matchedStations = [stationObj];
      executeStationQuery(stationObj);
    });
  }

  async function handleSelectBusRoute(bus) {
    const routeData = await window.BusApi.fetchRouteStops(bus, currentStation);
    window.BusUi.openRouteModal(bus, currentStation, routeData);
  }

  function rerenderList() {
    window.BusUi.renderArrivals(
      currentItems,
      {
        selectedRoute: routeFilter.value,
        sortBy: sortSelect.value,
        soonOnly: soonOnlyCheck.checked
      },
      handleSelectBusRoute
    );
  }

  async function executeStationQuery(stationInfo) {
    currentStation = stationInfo;
    clearInputBtn.hidden = !stationInput.value;

    window.BusUi.renderMatchedStations(
      lastQueryText || stationInfo.name,
      matchedStations,
      currentStation,
      (chosen) => executeStationQuery(chosen)
    );

    window.BusUi.setStationHeader(stationInfo, isStationFavorite(stationInfo));
    window.BusUi.setStatus("조회 중...", false);

    chipBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.query === lastQueryText);
    });

    const result = await window.BusApi.fetchBusArrivals(stationInfo);
    currentItems = result.items || [];

    pushRecent(stationInfo);
    refreshSavedUi();

    window.BusUi.showNotice(result.warning);
    window.BusUi.updateRouteOptions(currentItems, "ALL");
    rerenderList();
    window.BusUi.setStatus(
      result.source === "live" ? "실시간 연결됨" : "예시 데이터 표시 중",
      result.source !== "live"
    );
  }

  function handleSearchText(rawText) {
    const text = (rawText || "").trim() || "장안대학";
    stationInput.value = text;
    lastQueryText = text;
    matchedStations = window.BusApi.searchStations(text, apiMode);
    executeStationQuery(matchedStations[0]);
  }

  function syncAutoRefresh() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (autoRefreshCheck.checked && currentStation) {
      timerId = setInterval(() => {
        executeStationQuery(currentStation);
      }, window.BUS_CONFIG.autoRefreshIntervalMs);
    }
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      apiMode = tab.dataset.apiMode;
      modeTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (lastQueryText) {
        matchedStations = window.BusApi.searchStations(lastQueryText, apiMode);
        const nextStation =
          matchedStations.find((s) => currentStation && s.name === currentStation.name) ||
          matchedStations[0];
        executeStationQuery(nextStation);
      }
    });
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleSearchText(stationInput.value);
  });

  stationInput.addEventListener("input", () => {
    clearInputBtn.hidden = !stationInput.value;
  });

  clearInputBtn.addEventListener("click", () => {
    stationInput.value = "";
    clearInputBtn.hidden = true;
    stationInput.focus();
  });

  refreshBtn.addEventListener("click", () => {
    if (currentStation) {
      executeStationQuery(currentStation);
    }
  });

  favToggleBtn.addEventListener("click", () => {
    if (!currentStation) return;
    const favs = getFavorites();
    const exists = isStationFavorite(currentStation);
    const next = exists
      ? favs.filter((f) => !(f.name === currentStation.name && f.nodeId === currentStation.nodeId))
      : [currentStation, ...favs].slice(0, 8);
    saveStorage(window.BUS_CONFIG.storageKeys.favorites, next);
    window.BusUi.updateFavoriteButton(!exists);
    refreshSavedUi();
  });

  customTagoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("customStationName").value.trim() || "사용자 지정 정류장";
    const cityCode = document.getElementById("customCityCode").value.trim();
    const nodeId = document.getElementById("customNodeId").value.trim();
    if (!cityCode || !nodeId) return;

    const customStation = {
      name,
      region: `직접 입력 (cityCode: ${cityCode})`,
      provider: "TAGO",
      effectiveProvider: "TAGO",
      stationId: nodeId,
      cityCode,
      nodeId
    };
    lastQueryText = name;
    matchedStations = [customStation];
    executeStationQuery(customStation);
  });

  closeRouteModalBtn.addEventListener("click", () => {
    window.BusUi.closeRouteModal();
  });

  routeModalBackdrop.addEventListener("click", (e) => {
    if (e.target === routeModalBackdrop) {
      window.BusUi.closeRouteModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !routeModalBackdrop.hidden) {
      window.BusUi.closeRouteModal();
    }
  });

  routeFilter.addEventListener("change", rerenderList);
  sortSelect.addEventListener("change", rerenderList);
  soonOnlyCheck.addEventListener("change", rerenderList);
  autoRefreshCheck.addEventListener("change", syncAutoRefresh);

  chipBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      handleSearchText(btn.dataset.query);
    });
  });

  refreshSavedUi();
  window.BusUi.setStatus("조회 대기", false);
})();
