window.BUS_CONFIG = {
  // 공통 일반 인증키 (공공데이터포털 발급)
  serviceKey: "85778a4bf9f929b3a7f3ec6b617f1c29e49ef927a93cd9070f6855da4389f07f",

  // 1) 경기도 버스도착정보조회 v2
  gyeonggi: {
    endPoint: "https://apis.data.go.kr/6410000/busarrivalservice/v2",
    operation: "getBusArrivalList"
  },

  // 2) 국토교통부(TAGO) 전국 버스도착정보조회
  tago: {
    endPoint: "https://apis.data.go.kr/1613000/ArvlInfoInqireService",
    operation: "getSttnAcctoArvlPrearngeInfoList"
  },

  // 3) 노선별 경유 정류장 목록 조회
  routeStops: {
    gyeonggiEndPoint: "https://apis.data.go.kr/6410000/busrouteservice/v2",
    gyeonggiOperation: "getBusRouteStationList",
    tagoEndPoint: "https://apis.data.go.kr/1613000/BusRouteInfoInqireService",
    tagoOperation: "getRouteAcctoThrghSttnList"
  },

  autoRefreshIntervalMs: 15000,
  storageKeys: {
    favorites: "bus_arrival_favorites_v3",
    recents: "bus_arrival_recents_v3"
  }
};
