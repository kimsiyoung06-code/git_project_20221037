"use strict"; // 한국어 주석: 실수로 생기는 전역 변수와 안전하지 않은 동작을 방지합니다.
const searchForm = document.querySelector("#search-form"); // 한국어 주석: 장소 검색 폼을 찾습니다.
const searchInput = document.querySelector("#place-search"); // 한국어 주석: 사용자가 입력한 장소 이름을 읽습니다.
const searchResults = document.querySelector("#search-results"); // 한국어 주석: 검색 후보를 표시할 목록을 찾습니다.
const statusMessage = document.querySelector("#status-message"); // 한국어 주석: 현재 작업과 오류를 알려 주는 영역을 찾습니다.
const currentLocationButton = document.querySelector("#current-location-button"); // 한국어 주석: 현재 위치 날씨로 돌아가는 버튼을 찾습니다.
const weatherHeading = document.querySelector("#weather-heading"); // 한국어 주석: 선택한 지역명을 표시할 제목을 찾습니다.
const updatedTime = document.querySelector("#updated-time"); // 한국어 주석: 날씨 데이터의 현지 기준 시각을 표시할 곳을 찾습니다.
const weatherContent = document.querySelector("#weather-content"); // 한국어 주석: 날씨 조회 성공 후 내용을 보여 줄 영역을 찾습니다.
const weatherError = document.querySelector("#weather-error"); // 한국어 주석: 날씨 조회 실패를 보여 줄 영역을 찾습니다.
const weatherErrorDetail = document.querySelector("#weather-error-detail"); // 한국어 주석: 날씨 오류의 원인을 표시할 곳을 찾습니다.
const retryWeatherButton = document.querySelector("#retry-weather-button"); // 한국어 주석: 날씨 조회를 다시 실행할 버튼을 찾습니다.
const hourlyList = document.querySelector("#hourly-list"); // 한국어 주석: 시간별 예보 카드를 담을 영역을 찾습니다.
const weatherState = { selectedPlace: null, currentPlace: null, searchNumber: 0, weatherNumber: 0, locationNumber: 0 }; // 한국어 주석: 선택 장소와 비동기 요청 번호를 보관합니다.
const weatherDescriptions = { 0: "맑음", 1: "대체로 맑음", 2: "구름 조금", 3: "흐림", 45: "안개", 48: "얼어붙는 안개", 51: "약한 이슬비", 53: "이슬비", 55: "강한 이슬비", 56: "약한 어는 이슬비", 57: "강한 어는 이슬비", 61: "약한 비", 63: "비", 65: "강한 비", 66: "약한 어는 비", 67: "강한 어는 비", 71: "약한 눈", 73: "눈", 75: "강한 눈", 77: "싸락눈", 80: "약한 소나기", 81: "소나기", 82: "강한 소나기", 85: "약한 눈 소나기", 86: "강한 눈 소나기", 95: "천둥번개", 96: "우박을 동반한 천둥번개", 99: "강한 우박을 동반한 천둥번개" }; // 한국어 주석: 기상 코드에 대응하는 한국어 날씨 설명을 모아 둡니다.
const weatherSymbols = { clear: "☀️", cloudy: "☁️", fog: "🌫️", rain: "🌧️", snow: "❄️", storm: "⛈️", unknown: "🌡️" }; // 한국어 주석: 날씨 상태별로 화면에 사용할 아이콘을 정합니다.
searchForm.addEventListener("submit", searchForPlaces); // 한국어 주석: 검색 폼 제출을 장소 검색 함수와 연결합니다.
currentLocationButton.addEventListener("click", showCurrentLocationWeather); // 한국어 주석: 현재 위치 버튼을 위치 확인 함수와 연결합니다.
retryWeatherButton.addEventListener("click", retrySelectedPlaceWeather); // 한국어 주석: 날씨 오류의 다시 불러오기 버튼을 연결합니다.
document.querySelector(".brand").addEventListener("click", (event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }); // 한국어 주석: 브랜드를 누르면 페이지 위쪽으로 부드럽게 이동합니다.
document.addEventListener("click", (event) => { if (!searchForm.contains(event.target) && !searchResults.contains(event.target)) { hideSearchResults(); } }); // 한국어 주석: 검색창과 결과 바깥을 누르면 후보 목록을 닫습니다.
showCurrentLocationWeather(); // 한국어 주석: 페이지에 처음 들어오면 현재 위치 날씨를 자동으로 확인합니다.
function showStatusMessage(message, kind = "info") { statusMessage.textContent = message; statusMessage.dataset.kind = kind; } // 한국어 주석: 사용자에게 진행 상태, 성공, 오류를 알립니다.
function hideSearchResults() { searchResults.hidden = true; searchResults.replaceChildren(); } // 한국어 주석: 이전 검색 결과를 비우고 목록을 숨깁니다.
function showCurrentLocationWeather() { // 한국어 주석: 브라우저 위치 권한을 요청해 현재 지역 날씨를 찾습니다.
  hideSearchResults(); // 한국어 주석: 현재 위치를 찾을 때는 이전 검색 결과를 닫습니다.
  const currentLocationNumber = ++weatherState.locationNumber; // 한국어 주석: 가장 최근에 요청한 위치 확인만 화면에 반영하도록 번호를 올립니다.
  weatherState.searchNumber += 1; // 한국어 주석: 진행 중인 오래된 검색 결과가 다시 표시되지 않게 합니다.
  if (!("geolocation" in navigator)) { showStatusMessage("이 브라우저에서는 위치를 확인할 수 없어요. 도시 이름을 검색해 주세요.", "error"); return; } // 한국어 주석: 위치 기능이 없는 브라우저에서는 검색 방법을 안내합니다.
  showStatusMessage("현재 위치를 확인하고 있습니다. 브라우저의 위치 정보 요청을 허용해 주세요."); // 한국어 주석: 위치 확인이 진행 중임을 알려 줍니다.
  navigator.geolocation.getCurrentPosition((position) => handleLocationFound(position, currentLocationNumber), (error) => handleLocationError(error, currentLocationNumber), { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }); // 한국어 주석: 사용자의 동의를 받아 위치 좌표를 안전하게 한 번만 확인합니다.
} // 한국어 주석: 현재 위치 확인 함수를 마칩니다.
async function handleLocationFound(position, currentLocationNumber) { // 한국어 주석: 현재 위치 좌표를 지역명과 날씨 정보로 바꿉니다.
  const coordinates = position.coords; // 한국어 주석: 브라우저가 알려 준 위도와 경도를 가져옵니다.
  const place = { latitude: coordinates.latitude, longitude: coordinates.longitude, name: "현재 위치", detail: "지역 이름을 확인하고 있습니다.", source: "current" }; // 한국어 주석: 현재 위치의 기본 장소 정보를 만듭니다.
  weatherState.currentPlace = place; // 한국어 주석: 다른 장소를 보다가 돌아올 현재 위치를 기억합니다.
  showStatusMessage("현재 위치의 지역과 날씨를 불러오고 있습니다."); // 한국어 주석: 지역명과 날씨를 함께 조회 중임을 표시합니다.
  try { const locationName = await getCurrentLocationName(place.latitude, place.longitude); if (currentLocationNumber !== weatherState.locationNumber) { return; } place.name = locationName.name; place.detail = locationName.detail; } catch (error) { if (currentLocationNumber !== weatherState.locationNumber) { return; } place.name = "현재 위치"; place.detail = `${coordinates.latitude.toFixed(2)}, ${coordinates.longitude.toFixed(2)}`; showStatusMessage("지역 이름을 확인하지 못했어요. 좌표로 날씨를 표시하며, 도시 검색도 이용할 수 있습니다.", "error"); } // 한국어 주석: 좌표를 지역명으로 바꾸고 실패하면 원인과 좌표를 알립니다.
  if (currentLocationNumber !== weatherState.locationNumber) { return; } // 한국어 주석: 사용자가 다른 장소를 선택했으면 늦게 끝난 위치 조회를 중단합니다.
  await loadWeatherForPlace(place); // 한국어 주석: 현재 위치의 날씨와 예보를 불러옵니다.
} // 한국어 주석: 현재 위치 조회 완료 처리를 마칩니다.
function handleLocationError(error, currentLocationNumber) { // 한국어 주석: 위치 거부, 시간 초과 등 실패 이유를 알기 쉽게 안내합니다.
  if (currentLocationNumber !== weatherState.locationNumber) { return; } // 한국어 주석: 이전 위치 요청의 오류가 최신 화면 상태를 덮어쓰지 못하게 합니다.
  const locationErrorMessages = { 1: "위치 정보 사용이 허용되지 않았어요. 도시 이름을 검색해 날씨를 확인할 수 있습니다.", 2: "현재 위치를 확인할 수 없어요. 인터넷과 기기의 위치 설정을 확인하거나 도시를 검색해 주세요.", 3: "위치 확인 시간이 오래 걸렸어요. 다시 시도하거나 도시 이름을 검색해 주세요." }; // 한국어 주석: 브라우저 위치 오류별 안내 문장을 준비합니다.
  showStatusMessage(locationErrorMessages[error.code] || "현재 위치를 확인하지 못했어요. 도시 이름을 검색해 주세요.", "error"); // 한국어 주석: 발생한 오류에 맞는 대체 방법을 보여 줍니다.
} // 한국어 주석: 위치 오류 안내 함수를 마칩니다.
async function getCurrentLocationName(latitude, longitude) { // 한국어 주석: 위도와 경도를 사람이 읽을 수 있는 지역명으로 변환합니다.
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude), localityLanguage: "ko" }); // 한국어 주석: 역지오코딩 API에 좌표와 한국어 결과 요청을 전달합니다.
  const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${query}`, { headers: { Accept: "application/json" } }); // 한국어 주석: 외부 역지오코딩 API에서 현재 지역명을 요청합니다.
  if (!response.ok) { throw new Error(`지역 이름 조회 실패 (${response.status})`); } // 한국어 주석: HTTP 오류를 정상 결과로 처리하지 않습니다.
  const placeData = await response.json(); // 한국어 주석: 응답의 지역 정보를 자바스크립트 객체로 읽습니다.
  const name = placeData.city || placeData.locality || placeData.principalSubdivision || placeData.countryName; // 한국어 주석: 제공된 정보 중 가장 구체적인 지역 이름을 선택합니다.
  if (!name) { throw new Error("지역 이름 정보가 없습니다."); } // 한국어 주석: 표시할 지역명이 없으면 명확한 오류를 발생시킵니다.
  const detail = [placeData.principalSubdivision, placeData.countryName].filter((part) => part && part !== name).join(", "); // 한국어 주석: 동명 지역을 구분할 시·도와 국가명을 만듭니다.
  return { name, detail: detail || "현재 위치" }; // 한국어 주석: 화면에 표시할 지역 이름과 구분 정보를 반환합니다.
} // 한국어 주석: 좌표를 지역명으로 변환하는 함수를 마칩니다.
async function searchForPlaces(event) { // 한국어 주석: 입력한 장소 이름으로 검색 후보를 찾습니다.
  event.preventDefault(); // 한국어 주석: 검색할 때 페이지가 새로고침되지 않게 합니다.
  const searchTerm = searchInput.value.trim(); // 한국어 주석: 앞뒤 공백을 제거해 실제 검색어를 읽습니다.
  if (!searchTerm) { showStatusMessage("검색할 도시나 지역 이름을 입력해 주세요.", "error"); searchInput.focus(); return; } // 한국어 주석: 빈 검색어를 막고 입력창으로 안내합니다.
  const currentSearchNumber = ++weatherState.searchNumber; // 한국어 주석: 가장 최근 검색만 화면에 반영할 수 있도록 번호를 올립니다.
  hideSearchResults(); // 한국어 주석: 이전 검색 후보가 새 검색 결과와 섞이지 않도록 비웁니다.
  showStatusMessage(`“${searchTerm}” 장소를 찾고 있습니다.`); // 한국어 주석: 장소 검색 진행 상황을 화면에 알려 줍니다.
  try { const places = await findPlacesByName(searchTerm); if (currentSearchNumber !== weatherState.searchNumber) { return; } showPlaceSearchResults(places, searchTerm); } catch (error) { if (currentSearchNumber !== weatherState.searchNumber) { return; } showStatusMessage(`장소 검색에 실패했어요. ${error.message} 다시 검색해 주세요.`, "error"); } // 한국어 주석: 장소 후보를 표시하거나 재시도 가능한 검색 오류를 알립니다.
} // 한국어 주석: 장소 검색 이벤트 처리를 마칩니다.
async function findPlacesByName(searchTerm) { // 한국어 주석: 장소 이름을 Open-Meteo 지오코딩 API에 질의합니다.
  const query = new URLSearchParams({ name: searchTerm, count: "8", language: "ko", format: "json" }); // 한국어 주석: 최대 여덟 곳을 한국어 이름으로 검색하도록 설정합니다.
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${query}`, { headers: { Accept: "application/json" } }); // 한국어 주석: 입력한 도시 또는 지역의 후보를 요청합니다.
  if (!response.ok) { throw new Error(`검색 서비스 응답 오류 (${response.status})`); } // 한국어 주석: 서버 오류가 있을 때 실패를 명확하게 전달합니다.
  const result = await response.json(); // 한국어 주석: 검색 서비스의 응답을 읽습니다.
  if (result.error) { throw new Error(result.reason || "검색어를 확인해 주세요."); } // 한국어 주석: API가 보낸 검색 오류의 이유를 사용자에게 알릴 수 있게 합니다.
  return Array.isArray(result.results) ? result.results : []; // 한국어 주석: 장소 목록을 반환하고 결과가 없으면 빈 목록을 전달합니다.
} // 한국어 주석: 장소 검색 API 호출을 마칩니다.
function showPlaceSearchResults(places, searchTerm) { // 한국어 주석: 검색 후보를 선택 가능한 목록으로 만듭니다.
  if (places.length === 0) { showStatusMessage(`“${searchTerm}” 검색 결과가 없어요. 다른 도시 이름이나 지역 이름으로 다시 검색해 주세요.`, "error"); return; } // 한국어 주석: 검색 결과가 없을 때 다른 검색 방법을 안내합니다.
  const resultItems = places.map((place) => createPlaceResultItem(place)); // 한국어 주석: 각각의 장소 정보를 접근 가능한 검색 결과 버튼으로 바꿉니다.
  searchResults.replaceChildren(...resultItems); // 한국어 주석: 새 검색 결과만 목록에 표시합니다.
  searchResults.hidden = false; // 한국어 주석: 검색 후보 목록을 화면에 보여 줍니다.
  showStatusMessage(`${places.length}개의 장소를 찾았어요. 지역과 국가를 확인한 뒤 선택해 주세요.`, "success"); // 한국어 주석: 후보 개수와 선택 방법을 알려 줍니다.
} // 한국어 주석: 검색 결과 표시 함수를 마칩니다.
function createPlaceResultItem(place) { // 한국어 주석: API의 장소 정보를 클릭할 수 있는 목록 항목으로 변환합니다.
  const item = document.createElement("li"); // 한국어 주석: 후보 한 곳을 담을 목록 항목을 만듭니다.
  const button = document.createElement("button"); // 한국어 주석: 마우스와 키보드로 선택할 버튼을 만듭니다.
  button.type = "button"; // 한국어 주석: 검색 폼이 실수로 제출되지 않도록 버튼 용도를 지정합니다.
  button.className = "search-result-button"; // 한국어 주석: 검색 결과 전용 디자인을 적용합니다.
  const name = document.createElement("span"); // 한국어 주석: 지역 이름을 표시할 요소를 만듭니다.
  name.className = "result-name"; // 한국어 주석: 지역 이름을 눈에 띄게 표시하는 디자인을 적용합니다.
  name.textContent = place.name || "이름 없는 장소"; // 한국어 주석: 외부 응답을 HTML로 실행하지 않고 안전한 텍스트로 넣습니다.
  const detail = document.createElement("span"); // 한국어 주석: 동명 지역을 구분할 정보를 표시할 요소를 만듭니다.
  detail.className = "result-detail"; // 한국어 주석: 지역 구분 정보를 보조 글씨로 표시합니다.
  detail.textContent = [place.admin1, place.country].filter(Boolean).join(" · ") || "지역 정보 없음"; // 한국어 주석: 행정 구역과 국가를 함께 표시합니다.
  button.append(name, detail); // 한국어 주석: 이름과 구분 정보를 장소 선택 버튼 안에 담습니다.
  button.addEventListener("click", () => selectSearchedPlace(place)); // 한국어 주석: 후보를 누르면 선택 장소의 날씨를 불러옵니다.
  item.append(button); // 한국어 주석: 완성한 버튼을 검색 결과 항목에 넣습니다.
  return item; // 한국어 주석: 화면에 추가할 검색 결과 항목을 반환합니다.
} // 한국어 주석: 검색 결과 항목 생성 함수를 마칩니다.
function selectSearchedPlace(placeData) { // 한국어 주석: 선택된 검색 결과를 날씨 조회에 사용할 장소로 저장합니다.
  const place = { latitude: Number(placeData.latitude), longitude: Number(placeData.longitude), name: placeData.name, detail: [placeData.admin1, placeData.country].filter(Boolean).join(", "), source: "search" }; // 한국어 주석: 검색 결과를 좌표와 화면 표시 이름으로 정리합니다.
  if (!Number.isFinite(place.latitude) || !Number.isFinite(place.longitude)) { showStatusMessage("선택한 장소의 위치 정보를 확인할 수 없어요. 다시 검색해 주세요.", "error"); return; } // 한국어 주석: 잘못된 좌표로 날씨를 요청하지 않도록 검증합니다.
  weatherState.locationNumber += 1; // 한국어 주석: 뒤늦게 도착하는 현재 위치 응답이 선택한 장소를 덮어쓰지 못하게 합니다.
  hideSearchResults(); // 한국어 주석: 장소를 선택하면 검색 후보 목록을 닫습니다.
  loadWeatherForPlace(place); // 한국어 주석: 사용자가 선택한 지역으로 날씨 화면을 전환합니다.
} // 한국어 주석: 검색한 장소 선택 처리를 마칩니다.
async function loadWeatherForPlace(place) { // 한국어 주석: 선택 장소의 현재 날씨와 오늘 예보를 모두 조회합니다.
  const currentWeatherNumber = ++weatherState.weatherNumber; // 한국어 주석: 늦게 도착한 이전 응답이 화면을 덮어쓰지 못하게 번호를 관리합니다.
  weatherState.selectedPlace = place; // 한국어 주석: 실패했을 때 재시도할 수 있도록 현재 장소를 저장합니다.
  weatherHeading.textContent = place.name; // 한국어 주석: 날씨 정보가 어느 지역 기준인지 제목으로 알려 줍니다.
  updatedTime.textContent = place.detail || "선택한 장소"; // 한국어 주석: 지역이나 국가 등 장소의 구분 정보를 보여 줍니다.
  weatherContent.hidden = true; // 한국어 주석: 이전 장소의 날씨를 새 정보처럼 오해하지 않도록 숨깁니다.
  weatherError.hidden = true; // 한국어 주석: 새 조회가 시작되면 이전 오류를 숨깁니다.
  showStatusMessage(`${place.name} 날씨를 불러오고 있습니다.`); // 한국어 주석: 현재 날씨 조회가 진행 중임을 알려 줍니다.
  try { const weather = await getWeatherForecast(place.latitude, place.longitude); if (currentWeatherNumber !== weatherState.weatherNumber) { return; } showWeatherInformation(place, weather); } catch (error) { if (currentWeatherNumber !== weatherState.weatherNumber) { return; } showWeatherLoadError(error); } // 한국어 주석: 최신 응답만 표시하고 조회에 실패하면 다시 시도 방법을 보여 줍니다.
} // 한국어 주석: 선택 장소의 날씨 조회를 마칩니다.
async function getWeatherForecast(latitude, longitude) { // 한국어 주석: Open-Meteo에서 현재 날씨와 오늘 예보를 요청합니다.
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude), current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m", hourly: "temperature_2m,precipitation_probability,weather_code", daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max", forecast_days: "1", timezone: "auto" }); // 한국어 주석: 현재·시간별·일일 날씨와 해당 지역의 현지 시간대를 요청합니다.
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { headers: { Accept: "application/json" } }); // 한국어 주석: 날씨 예보 API에 좌표별 정보를 요청합니다.
  if (!response.ok) { throw new Error(`날씨 서비스 응답 오류 (${response.status})`); } // 한국어 주석: HTTP 오류를 날씨 데이터로 잘못 표시하지 않습니다.
  const forecast = await response.json(); // 한국어 주석: 현재 날씨와 예보 데이터를 읽습니다.
  if (forecast.error) { throw new Error(forecast.reason || "날씨 자료를 확인할 수 없습니다."); } // 한국어 주석: 날씨 API가 보고한 실패 이유를 전달합니다.
  if (!forecast.current || !forecast.daily) { throw new Error("현재 날씨 또는 오늘 예보 자료가 없습니다."); } // 한국어 주석: 필수 날씨 자료가 누락된 경우 빈 결과를 성공으로 처리하지 않습니다.
  return forecast; // 한국어 주석: 검증이 끝난 날씨 자료를 화면 표시 함수로 반환합니다.
} // 한국어 주석: 날씨 API 요청 함수를 마칩니다.
function showWeatherInformation(place, forecast) { // 한국어 주석: 불러온 데이터를 현재 날씨와 예보 화면에 채웁니다.
  const current = forecast.current; // 한국어 주석: 현재 날씨의 온도와 습도 정보를 가져옵니다.
  const daily = forecast.daily; // 한국어 주석: 오늘 하루의 대표 날씨와 최고·최저 기온을 가져옵니다.
  const currentDescription = getWeatherDescription(current.weather_code); // 한국어 주석: 현재 기상 코드를 한국어 날씨 설명으로 바꿉니다.
  document.querySelector("#current-symbol").textContent = getWeatherSymbol(current.weather_code); // 한국어 주석: 현재 날씨 코드에 맞는 아이콘을 표시합니다.
  document.querySelector("#current-temperature").textContent = formatTemperature(current.temperature_2m); // 한국어 주석: 현재 기온을 읽기 쉬운 형식으로 표시합니다.
  document.querySelector("#current-description").textContent = currentDescription; // 한국어 주석: 현재 날씨를 한국어 문장으로 표시합니다.
  document.querySelector("#feels-like").textContent = formatTemperature(current.apparent_temperature); // 한국어 주석: 현재 체감 기온을 표시합니다.
  document.querySelector("#humidity").textContent = formatPercent(current.relative_humidity_2m); // 한국어 주석: 현재 습도를 퍼센트로 표시합니다.
  document.querySelector("#wind-speed").textContent = formatWindSpeed(current.wind_speed_10m, forecast.current_units?.wind_speed_10m); // 한국어 주석: 현재 바람 속도와 단위를 표시합니다.
  const dailyCode = getArrayValue(daily.weather_code, 0); // 한국어 주석: 오늘 하루의 대표 날씨 코드를 가져옵니다.
  document.querySelector("#daily-symbol").textContent = getWeatherSymbol(dailyCode); // 한국어 주석: 오늘 예보의 대표 날씨 아이콘을 표시합니다.
  document.querySelector("#daily-description").textContent = getWeatherDescription(dailyCode); // 한국어 주석: 오늘 예보의 대표 날씨를 한국어로 표시합니다.
  document.querySelector("#daily-high").textContent = formatTemperature(getArrayValue(daily.temperature_2m_max, 0)); // 한국어 주석: 오늘 최고 기온을 표시합니다.
  document.querySelector("#daily-low").textContent = formatTemperature(getArrayValue(daily.temperature_2m_min, 0)); // 한국어 주석: 오늘 최저 기온을 표시합니다.
  document.querySelector("#today-label").textContent = formatKoreanDate(getArrayValue(daily.time, 0)); // 한국어 주석: 선택 장소의 현지 기준 오늘 날짜를 표시합니다.
  document.querySelector("#daily-note").textContent = makeDailyWeatherTip(dailyCode, getArrayValue(daily.precipitation_probability_max, 0)); // 한국어 주석: 오늘 날씨에 맞는 간단한 외출 참고 문구를 표시합니다.
  showHourlyForecast(forecast.hourly, current.time, forecast.hourly_units?.temperature_2m); // 한국어 주석: 오늘 남은 시간별 기온과 날씨 상태를 표시합니다.
  const localTime = formatLocalTime(current.time); // 한국어 주석: 날씨 자료가 기준으로 삼는 현지 시각을 읽습니다.
  updatedTime.textContent = [place.detail, localTime && `현지 시각 ${localTime}`].filter(Boolean).join(" · "); // 한국어 주석: 장소 구분 정보와 현지 기준 시각을 함께 표시합니다.
  weatherError.hidden = true; // 한국어 주석: 정상 조회가 끝났으므로 오류 안내를 감춥니다.
  weatherContent.hidden = false; // 한국어 주석: 현재 날씨와 예보 데이터를 화면에 보여 줍니다.
  showStatusMessage(`${place.name}의 날씨를 확인했어요.`, "success"); // 한국어 주석: 날씨 조회가 완료되었음을 알려 줍니다.
} // 한국어 주석: 날씨 화면 갱신 함수를 마칩니다.
function showHourlyForecast(hourly, currentTime, temperatureUnit) { // 한국어 주석: 오늘의 시간별 기온과 날씨 카드를 만듭니다.
  hourlyList.replaceChildren(); // 한국어 주석: 이전에 표시한 장소의 시간별 자료를 지웁니다.
  if (!hourly || !Array.isArray(hourly.time) || hourly.time.length === 0) { hourlyList.append(createEmptyHourlyMessage()); return; } // 한국어 주석: 시간별 자료가 없으면 빈 화면 대신 안내를 표시합니다.
  const today = currentTime ? currentTime.slice(0, 10) : hourly.time[0].slice(0, 10); // 한국어 주석: 선택 장소의 현지 날짜를 기준으로 오늘 예보를 구분합니다.
  const currentHour = currentTime ? Number(currentTime.slice(11, 13)) : -1; // 한국어 주석: 지나간 시간보다 현재 시각과 이후 예보를 먼저 보여 줍니다.
  const indexes = hourly.time.map((time, index) => ({ time, index })).filter((item) => item.time.startsWith(today) && Number(item.time.slice(11, 13)) >= currentHour); // 한국어 주석: 오늘 날짜와 현재 시각 이후에 해당하는 시간만 순서대로 선택합니다.
  if (indexes.length === 0) { hourlyList.append(createEmptyHourlyMessage()); return; } // 한국어 주석: 표시할 오늘의 예보가 없으면 데이터 상태를 안내합니다.
  const hourlyCards = indexes.map(({ time, index }) => createHourlyForecastCard(hourly, time, index, temperatureUnit)); // 한국어 주석: 시간 순서대로 각 시간의 예보 카드를 만듭니다.
  hourlyList.replaceChildren(...hourlyCards); // 한국어 주석: 완성된 오늘 시간별 예보를 화면에 표시합니다.
} // 한국어 주석: 시간별 예보 표시 함수를 마칩니다.
function createHourlyForecastCard(hourly, time, index, temperatureUnit) { // 한국어 주석: 특정 시각의 날씨를 읽기 쉬운 카드로 구성합니다.
  const card = document.createElement("article"); // 한국어 주석: 한 시간의 예보를 담을 카드를 만듭니다.
  card.className = "hourly-item"; // 한국어 주석: 시간별 카드 전용 화면 스타일을 적용합니다.
  const timeLabel = document.createElement("span"); // 한국어 주석: 예보 시각을 표시할 요소를 만듭니다.
  timeLabel.className = "hourly-time"; // 한국어 주석: 카드 맨 위에 시각을 표시하도록 스타일을 적용합니다.
  timeLabel.textContent = formatHour(time); // 한국어 주석: API의 현지 시각 문자열에서 시간만 표시합니다.
  const symbol = document.createElement("span"); // 한국어 주석: 날씨 아이콘을 표시할 요소를 만듭니다.
  symbol.className = "hourly-symbol"; // 한국어 주석: 시간별 날씨 아이콘 전용 스타일을 적용합니다.
  symbol.setAttribute("aria-hidden", "true"); // 한국어 주석: 이모지의 의미를 보조 기술이 중복해서 읽지 않게 합니다.
  symbol.textContent = getWeatherSymbol(getArrayValue(hourly.weather_code, index)); // 한국어 주석: 시간별 기상 코드에 맞는 아이콘을 선택합니다.
  const temperature = document.createElement("strong"); // 한국어 주석: 시간별 기온을 강조할 요소를 만듭니다.
  temperature.className = "hourly-temperature"; // 한국어 주석: 시간별 기온 전용 스타일을 적용합니다.
  temperature.textContent = formatTemperature(getArrayValue(hourly.temperature_2m, index), temperatureUnit); // 한국어 주석: 해당 시간의 기온과 측정 단위를 표시합니다.
  const description = document.createElement("span"); // 한국어 주석: 시간별 날씨 설명을 표시할 요소를 만듭니다.
  description.className = "hourly-description"; // 한국어 주석: 카드 아래쪽에 상태를 표시합니다.
  description.textContent = getWeatherDescription(getArrayValue(hourly.weather_code, index)); // 한국어 주석: 시간별 날씨를 한국어 상태 이름으로 바꿉니다.
  card.append(timeLabel, symbol, temperature, description); // 한국어 주석: 시각·아이콘·기온·설명을 한 카드에 담습니다.
  return card; // 한국어 주석: 완성한 시간별 예보 카드를 반환합니다.
} // 한국어 주석: 시간별 카드 생성 함수를 마칩니다.
function createEmptyHourlyMessage() { // 한국어 주석: 시간별 데이터가 없을 때 안내 카드를 만듭니다.
  const message = document.createElement("p"); // 한국어 주석: 데이터 없음 안내 문장을 담을 요소를 만듭니다.
  message.className = "hourly-empty"; // 한국어 주석: 예보 영역 너비에 맞는 안내 디자인을 적용합니다.
  message.textContent = "오늘의 시간대별 예보 자료가 없습니다. 현재 날씨와 오늘의 예보를 확인해 주세요."; // 한국어 주석: 누락된 자료와 대신 볼 수 있는 정보를 안내합니다.
  return message; // 한국어 주석: 시간별 자료 없음 안내를 반환합니다.
} // 한국어 주석: 빈 예보 안내 생성을 마칩니다.
function showWeatherLoadError(error) { // 한국어 주석: 날씨 조회 실패를 안내하고 다시 시도할 수 있도록 합니다.
  weatherContent.hidden = true; // 한국어 주석: 데이터가 없는 상태에서 오래된 날씨를 새 결과처럼 보여 주지 않습니다.
  weatherErrorDetail.textContent = `${error.message || "인터넷 연결을 확인해 주세요."} 잠시 후 다시 시도하거나 다른 장소를 검색할 수 있습니다.`; // 한국어 주석: 실패 이유와 사용할 수 있는 대체 방법을 표시합니다.
  weatherError.hidden = false; // 한국어 주석: 오류 카드와 다시 불러오기 버튼을 보여 줍니다.
  showStatusMessage(`${weatherState.selectedPlace?.name || "선택한 장소"} 날씨를 확인하지 못했어요. 다시 시도하거나 다른 장소를 검색해 주세요.`, "error"); // 한국어 주석: 오류가 발생한 장소와 재시도 방법을 검색 영역에도 안내합니다.
} // 한국어 주석: 날씨 조회 오류 안내를 마칩니다.
function retrySelectedPlaceWeather() { // 한국어 주석: 마지막으로 선택한 장소의 날씨를 다시 불러옵니다.
  if (!weatherState.selectedPlace) { showCurrentLocationWeather(); return; } // 한국어 주석: 선택 장소가 없으면 현재 위치 확인을 다시 시작합니다.
  loadWeatherForPlace(weatherState.selectedPlace); // 한국어 주석: 저장된 장소로 날씨 API를 다시 요청합니다.
} // 한국어 주석: 날씨 재시도 함수를 마칩니다.
function formatTemperature(value, unit = "°C") { // 한국어 주석: 숫자 기온을 단위와 함께 읽기 쉬운 문자열로 바꿉니다.
  if (value === null || value === undefined || value === "" || !Number.isFinite(Number(value))) { return "자료 없음"; } // 한국어 주석: 데이터가 없으면 잘못된 숫자 대신 자료 없음을 표시합니다.
  const roundedTemperature = Math.round(Number(value)); // 한국어 주석: 기온을 소수점 없이 알아보기 쉬운 정수로 반올림합니다.
  const temperatureUnit = unit === "°F" ? "°F" : "°"; // 한국어 주석: 섭씨와 화씨 단위 표시를 안전하게 정리합니다.
  return `${roundedTemperature}${temperatureUnit}`; // 한국어 주석: 반올림된 기온과 단위를 반환합니다.
} // 한국어 주석: 기온 문자열 변환 함수를 마칩니다.
function formatPercent(value) { // 한국어 주석: 습도 값을 퍼센트 형식으로 바꿉니다.
  return value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)) ? `${Math.round(Number(value))}%` : "자료 없음"; // 한국어 주석: 습도를 표시하거나 값이 없음을 알려 줍니다.
} // 한국어 주석: 습도 형식 변환 함수를 마칩니다.
function formatWindSpeed(value, unit) { // 한국어 주석: 바람 속도와 API가 제공한 단위를 함께 표시합니다.
  if (value === null || value === undefined || value === "" || !Number.isFinite(Number(value))) { return "자료 없음"; } // 한국어 주석: 측정 값이 없으면 빈칸 대신 자료 없음을 표시합니다.
  const displayUnit = unit === "mph" ? "mph" : unit === "kn" ? "kn" : "km/h"; // 한국어 주석: 지원하는 바람 단위를 안전하게 표시합니다.
  return `${Math.round(Number(value))} ${displayUnit}`; // 한국어 주석: 바람 속도와 단위를 반환합니다.
} // 한국어 주석: 바람 속도 형식 변환 함수를 마칩니다.
function getArrayValue(values, index) { // 한국어 주석: 예보 배열에서 값이 있는 위치만 안전하게 읽습니다.
  return Array.isArray(values) && index < values.length ? values[index] : null; // 한국어 주석: 데이터가 부족하면 null을 돌려줘 빈 상태로 처리합니다.
} // 한국어 주석: 예보 배열 확인 함수를 마칩니다.
function getWeatherDescription(code) { // 한국어 주석: 기상 코드를 한국어 설명으로 바꿉니다.
  return code !== null && code !== undefined && code !== "" && Number.isFinite(Number(code)) ? weatherDescriptions[Number(code)] || "날씨 정보 확인 중" : "날씨 자료 없음"; // 한국어 주석: 알 수 없는 코드나 누락된 값도 설명합니다.
} // 한국어 주석: 기상 설명 변환 함수를 마칩니다.
function getWeatherSymbol(code) { // 한국어 주석: 기상 코드에 맞는 날씨 아이콘을 선택합니다.
  if (code === null || code === undefined || code === "" || !Number.isFinite(Number(code))) { return weatherSymbols.unknown; } // 한국어 주석: 기상 코드가 없는 경우 기본 아이콘을 보여 줍니다.
  const numericCode = Number(code); // 한국어 주석: 비교하기 쉬운 숫자 코드로 변환합니다.
  if (numericCode === 0 || numericCode === 1) { return weatherSymbols.clear; } // 한국어 주석: 맑거나 대체로 맑은 날에는 햇살을 표시합니다.
  if (numericCode === 2 || numericCode === 3) { return weatherSymbols.cloudy; } // 한국어 주석: 구름이 많거나 흐릴 때 구름을 표시합니다.
  if (numericCode === 45 || numericCode === 48) { return weatherSymbols.fog; } // 한국어 주석: 안개가 낀 날에는 안개 아이콘을 표시합니다.
  if (numericCode >= 51 && numericCode <= 67 || numericCode >= 80 && numericCode <= 82) { return weatherSymbols.rain; } // 한국어 주석: 비 또는 소나기 예보에 비 아이콘을 표시합니다.
  if (numericCode >= 71 && numericCode <= 77 || numericCode >= 85 && numericCode <= 86) { return weatherSymbols.snow; } // 한국어 주석: 눈 예보에 눈 아이콘을 표시합니다.
  if (numericCode >= 95) { return weatherSymbols.storm; } // 한국어 주석: 천둥번개 예보에 번개 아이콘을 표시합니다.
  return weatherSymbols.unknown; // 한국어 주석: 나머지 기상 코드에는 기본 아이콘을 표시합니다.
} // 한국어 주석: 날씨 아이콘 선택 함수를 마칩니다.
function formatHour(dateTime) { // 한국어 주석: 장소 현지 시각에서 시간 부분을 표시합니다.
  if (typeof dateTime !== "string" || dateTime.length < 16) { return "시간 정보 없음"; } // 한국어 주석: 잘못되거나 누락된 시간 자료를 안내합니다.
  return `${dateTime.slice(11, 13)}시`; // 한국어 주석: 시간대가 다른 장소도 해당 지역의 시간을 그대로 보여 줍니다.
} // 한국어 주석: 시간 표시 함수를 마칩니다.
function formatLocalTime(dateTime) { // 한국어 주석: 현지 날짜·시간 문자열에서 갱신 시각만 추출합니다.
  if (typeof dateTime !== "string" || dateTime.length < 16) { return ""; } // 한국어 주석: 사용할 수 있는 시각 정보가 없으면 빈 문장을 반환합니다.
  return `${dateTime.slice(5, 7)}월 ${dateTime.slice(8, 10)}일 ${dateTime.slice(11, 16)}`; // 한국어 주석: 현지 날짜와 시각을 한국어 형식으로 만듭니다.
} // 한국어 주석: 현지 시각 표시 함수를 마칩니다.
function formatKoreanDate(date) { // 한국어 주석: 장소의 오늘 날짜를 짧은 한국어 요일로 표시합니다.
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { return "오늘"; } // 한국어 주석: 날짜 정보가 없으면 기본 날짜 이름을 사용합니다.
  const dayOfWeek = ["일", "월", "화", "수", "목", "금", "토"][new Date(`${date}T12:00:00Z`).getUTCDay()]; // 한국어 주석: 시간대 차이 없이 해당 날짜의 요일을 계산합니다.
  return `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일 (${dayOfWeek}요일)`; // 한국어 주석: 오늘 날짜와 요일을 보여 줍니다.
} // 한국어 주석: 날짜 표시 함수를 마칩니다.
function makeDailyWeatherTip(code, precipitationProbability) { // 한국어 주석: 날씨와 강수 확률에 맞는 짧은 외출 안내를 만듭니다.
  if (Number.isFinite(Number(precipitationProbability)) && Number(precipitationProbability) >= 60) { return `비가 올 가능성이 ${Math.round(Number(precipitationProbability))}%예요. 외출할 때 우산을 챙겨 보세요.`; } // 한국어 주석: 강수 가능성이 높으면 우산을 준비하도록 안내합니다.
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(Number(code))) { return "비나 소나기가 예상돼요. 외출 전에 시간대별 예보를 확인해 보세요."; } // 한국어 주석: 비가 예상되면 시간대별 예보를 참고하도록 안내합니다.
  if ([71, 73, 75, 77, 85, 86].includes(Number(code))) { return "눈이 예상돼요. 이동할 때 미끄러운 길에 주의해 주세요."; } // 한국어 주석: 눈이 오는 날의 안전한 이동을 안내합니다.
  if (Number.isFinite(Number(precipitationProbability))) { return `오늘 강수 확률은 ${Math.round(Number(precipitationProbability))}%예요. 시간대별 예보도 확인해 보세요.`; } // 한국어 주석: 확인 가능한 강수 확률을 알려 줍니다.
  return "오늘의 시간대별 날씨를 확인해 외출을 준비해 보세요."; // 한국어 주석: 강수 정보가 없는 날에도 활용 방법을 안내합니다.
} // 한국어 주석: 오늘 예보 도움말 함수를 마칩니다.
