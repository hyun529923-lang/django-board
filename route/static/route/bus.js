// "버스 노선" 탭: 현재 시간, 노선표, 실시간 버스 위치
(() => {
    const API = "https://apis.data.go.kr/6410000";
    const KEY_STORAGE = "gbisServiceKey";
    const REFRESH_SECONDS = 5 * 60;

    // turnSeq: 회차 정류장 번호. 정류장 목록은 bus-stops.js
    const DEFAULT_ROUTES = [
        { no: "8502", routeId: 233000333, terminal: "강남역", turnSeq: 37 },
        { no: "1009", routeId: 234000310, terminal: "잠실광역환승센터", turnSeq: 72 },
        { no: "7790", routeId: 200000149, terminal: "사당역", turnSeq: 32 },
        { no: "8501", routeId: 233000135, terminal: "강남역우리은행", turnSeq: 41 }
    ];

    const LIST_STORAGE = "nexusBusRoutes";
    const readRoutes = () => {
        try {
            const list = JSON.parse(localStorage.getItem(LIST_STORAGE));
            if (Array.isArray(list) && list.length && list.every(r => r && r.no && r.routeId)) return list;
        } catch { /* 저장된 목록이 없거나 깨짐 */ }
        return DEFAULT_ROUTES.map(r => ({ ...r }));
    };
    let routes = readRoutes();
    const saveRoutes = () => { try { localStorage.setItem(LIST_STORAGE, JSON.stringify(routes)); } catch { /* 저장이 막힌 브라우저 */ } };
    const storedStops = route => (busStops[route.no] && DEFAULT_ROUTES.some(d => d.routeId === route.routeId)) ? busStops[route.no] : null;

    // 소요시간 추정에 쓰는 가정값
    const ROAD_FACTOR = 1.2;    // 실제 도로 거리 = 직선거리 x 1.2
    const CITY_SPEED = 24;      // 일반 구간 평균 속도(km/h, 정차 시간 포함)
    const FAST_SPEED = 60;      // 고속 구간(통과 지점이 낀 1km 이상 구간) 평균 속도
    const isPass = name => /\((경유|미정차)\)/.test(name);

    const messages = {
        ko: {
            tabBus: "버스 노선", now: "현재 시간 (한국)",
            keyTitle: "실시간 위치 설정", keyLabel: "공공데이터포털 인증키", keySave: "저장", keyDelete: "삭제",
            keyHelp: "data.go.kr에서 「경기도_버스노선 조회」와 「경기도_버스위치정보 조회」를 활용신청한 뒤 받은 인증키를 넣으세요. 키는 이 브라우저에만 저장됩니다.",
            noKey: "인증키가 없어 실시간 위치는 볼 수 없습니다. 아래는 저장된 노선표입니다.",
            loading: "실시간 정보를 불러오는 중입니다…",
            live: "운행 중인 버스 {count}대 · 갱신 {time} · 5분마다 자동 갱신",
            error: "실시간 정보를 불러오지 못했습니다: {reason} (아래는 저장된 노선표일 수 있습니다)",
            notFound: "노선을 찾지 못했습니다",
            noBus: "지금 운행 중인 버스가 없습니다.",
            linkRoute: "경기도_버스노선 조회", linkLocation: "경기도_버스위치정보 조회",
            thTime: "구간 소요시간 (추정)", minutes: "약 {n}분", underMinute: "1분 미만", total: "전체(왕복) 약 {total}분 · {km}km (거리 추정값이며 교통 상황은 반영되지 않습니다)",
            thTotal: "누적시간", start: "출발", end: "도착", pickStart: "타는 정류장을 눌러 주세요. (이름 말고 동그라미나 빈 곳)", pickEnd: "이제 내릴 정류장을 눌러 주세요. (출발보다 뒤 번호)", tripResult: "약 {min}분 · {km}km · {count}개 정류장 이동 (추정)", tripClear: "선택 지우기",
            turnPoint: "회차",
            ahead: "앞차", toStart: "출발 정류장까지 {count}개 정류장 · {min}", aheadAt: "출발 정류장에 도착해 있어요",
            aheadNone: "출발 정류장 앞쪽에 운행 중인 버스가 없습니다.",
            passedStart: "출발 정류장을 이미 지나간 버스예요",
            aheadNoLive: "실시간 위치를 불러오면 앞차까지의 정류장 수와 소요시간이 표시됩니다.",
            mapGuide: "번호 순서대로 ㄹ자로 이어집니다. 정류장 이름 → 지도 · 동그라미나 빈 곳 → 출발·도착 선택",
            openMap: "지도에서 보기",
            thNo: "순서", thStop: "정류장", thBus: "현재 버스 위치",
            atStop: "도착", left: "출발 후 이동 중", passing: "교차로 통과", seats: "빈자리 {n}석",
            note: "(미정차)는 버스가 서지 않고 지나가는 지점입니다."
        },
        vi: {
            tabBus: "Tuyến xe buýt", now: "Giờ hiện tại (Hàn Quốc)",
            keyTitle: "Cài đặt vị trí thời gian thực", keyLabel: "Khóa API data.go.kr", keySave: "Lưu", keyDelete: "Xóa",
            keyHelp: "Đăng ký sử dụng API tuyến xe và API vị trí xe buýt Gyeonggi trên data.go.kr rồi nhập khóa được cấp. Khóa chỉ được lưu trong trình duyệt này.",
            noKey: "Chưa có khóa API nên không xem được vị trí thời gian thực. Dưới đây là bảng tuyến đã lưu.",
            loading: "Đang tải dữ liệu thời gian thực…",
            live: "{count} xe đang chạy · Cập nhật {time} · Tự động cập nhật mỗi 5 phút",
            error: "Không tải được dữ liệu thời gian thực: {reason} (bên dưới có thể là bảng tuyến đã lưu)",
            notFound: "Không tìm thấy tuyến",
            noBus: "Hiện không có xe nào đang chạy.",
            linkRoute: "API tuyến xe buýt Gyeonggi", linkLocation: "API vị trí xe buýt Gyeonggi",
            thTime: "Thời gian đoạn (ước tính)", minutes: "khoảng {n} phút", underMinute: "dưới 1 phút", total: "Cả vòng khoảng {total} phút · {km} km (ước tính theo khoảng cách, chưa tính giao thông)",
            thTotal: "Thời gian cộng dồn", start: "Đi", end: "Đến", pickStart: "Hãy bấm vào trạm lên xe (bấm chấm tròn hoặc chỗ trống, không bấm tên).", pickEnd: "Bây giờ bấm vào trạm bạn xuống xe (số sau trạm lên).", tripResult: "khoảng {min} phút · {km} km · {count} trạm (ước tính)", tripClear: "Xóa lựa chọn",
            turnPoint: "Quay đầu",
            ahead: "Xe phía trước", toStart: "Còn {count} trạm đến trạm đi · {min}", aheadAt: "Xe đang ở trạm đi",
            aheadNone: "Không có xe nào đang chạy phía trước trạm đi.",
            passedStart: "Xe này đã đi qua trạm đi",
            aheadNoLive: "Khi tải được vị trí thời gian thực, số trạm và thời gian của xe phía trước sẽ hiển thị.",
            mapGuide: "Đi theo số thứ tự, uốn zigzag. Tên trạm → bản đồ · Chấm tròn hoặc chỗ trống → chọn điểm đi/đến",
            openMap: "Xem trên bản đồ",
            thNo: "STT", thStop: "Trạm", thBus: "Vị trí xe hiện tại",
            atStop: "Đang ở trạm", left: "Đã rời trạm", passing: "Qua giao lộ", seats: "Còn {n} ghế",
            note: "(đi qua) là điểm xe chạy qua, không dừng."
        },
        en: {
            tabBus: "Bus Routes", now: "Current time (Korea)",
            keyTitle: "Live location settings", keyLabel: "data.go.kr API key", keySave: "Save", keyDelete: "Delete",
            keyHelp: "Apply for the Gyeonggi bus route and bus location APIs on data.go.kr, then enter your key. It is stored only in this browser.",
            noKey: "Live locations need an API key. Showing the saved route list.",
            loading: "Loading live data…",
            live: "{count} buses running · Updated {time} · Refreshes every 5 min",
            error: "Could not load live data: {reason} (the list below may be the saved one)",
            notFound: "Route not found",
            noBus: "No buses are running right now.",
            linkRoute: "Gyeonggi bus route API", linkLocation: "Gyeonggi bus location API",
            thTime: "Segment time (estimate)", minutes: "about {n} min", underMinute: "under 1 min", total: "Full round trip: about {total} min · {km} km (distance-based estimate, traffic not included)",
            thTotal: "Total time", start: "Start", end: "End", pickStart: "Tap the stop where you get on (the dot or empty space, not the name).", pickEnd: "Now tap the stop where you get off (a later number).", tripResult: "about {min} min · {km} km · {count} stops (estimate)", tripClear: "Clear selection",
            turnPoint: "Turnaround",
            ahead: "Next bus", toStart: "{count} stops to your stop · {min}", aheadAt: "The bus is at your stop now",
            aheadNone: "No running bus before your stop.",
            passedStart: "This bus has already passed your stop",
            aheadNoLive: "Load live locations to see the stops and time for the next bus.",
            mapGuide: "Follow the numbers in a zigzag. Stop name → map · Dot or empty space → choose start/end",
            openMap: "View on map",
            thNo: "#", thStop: "Stop", thBus: "Bus now",
            atStop: "At stop", left: "Departed", passing: "Passing junction", seats: "{n} seats left",
            note: "(pass) marks a point the bus passes without stopping."
        },
        zh: {
            tabBus: "公交路线", now: "当前时间（韩国）",
            keyTitle: "实时位置设置", keyLabel: "data.go.kr 认证密钥", keySave: "保存", keyDelete: "删除",
            keyHelp: "在 data.go.kr 申请京畿道公交路线和公交位置 API 后输入密钥。密钥只保存在本浏览器中。",
            noKey: "没有认证密钥，无法查看实时位置。以下是已保存的路线表。",
            loading: "正在读取实时数据…",
            live: "运行中车辆 {count} 辆 · 更新于 {time} · 每 5 分钟自动更新",
            error: "无法读取实时数据：{reason}（下表可能是已保存的路线表）",
            notFound: "未找到该路线",
            noBus: "目前没有运行中的车辆。",
            linkRoute: "京畿道公交路线 API", linkLocation: "京畿道公交位置 API",
            thTime: "区间所需时间（估算）", minutes: "约 {n} 分钟", underMinute: "不到 1 分钟", total: "全程（往返）约 {total} 分钟 · {km} 公里（按距离估算，未考虑路况）",
            thTotal: "累计时间", start: "出发", end: "到达", pickStart: "请点击上车车站（点圆点或空白处，不要点站名）。", pickEnd: "请点击下车车站（编号在出发站之后）。", tripResult: "约 {min} 分钟 · {km} 公里 · {count} 站（估算）", tripClear: "清除选择",
            turnPoint: "折返点",
            ahead: "前车", toStart: "距出发站 {count} 站 · {min}", aheadAt: "车辆已在出发站",
            aheadNone: "出发站前方没有运行中的车辆。",
            passedStart: "该车已驶过出发站",
            aheadNoLive: "读取实时位置后，将显示前车的站数和所需时间。",
            mapGuide: "按编号呈之字形连接。站名 → 地图 · 圆点或空白处 → 选择出发/到达",
            openMap: "在地图上查看",
            thNo: "序号", thStop: "车站", thBus: "车辆当前位置",
            atStop: "到站", left: "已出站", passing: "通过路口", seats: "余座 {n}",
            note: "(途经) 表示途经但不停靠。"
        }
    };

    const locales = { ko: "ko-KR", vi: "vi-VN", en: "en-US", zh: "zh-CN" };
    const state = { lang: "ko", route: routes[0], live: null, status: "", reason: "", request: 0, since: Date.now(), plate: "" };
    const cache = {};   // 노선번호별 실시간 정류장 목록
    const $ = id => document.getElementById(id);
    const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, name) => values[name]);
    const DEFAULT_KEY = window.BUS_API_KEY || "";  // 인증키: DB 테이블 route_apikey 에서 받아 옴 (route.html 이 넣어 줌)
    const readKey = () => { try { return localStorage.getItem(KEY_STORAGE) || ""; } catch { return ""; } };
    let key = readKey() || DEFAULT_KEY;

    function timeText(date, withDate) {
        const options = { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" };
        if (withDate) Object.assign(options, { year: "numeric", month: "long", day: "numeric", weekday: "short" });
        return new Intl.DateTimeFormat(locales[state.lang], options).format(date);
    }

    const toArray = value => value === undefined || value === null || value === "" ? [] : [].concat(value);

    async function callApi(path, params) {
        const query = new URLSearchParams({ serviceKey: key, format: "json", ...params });
        const response = await fetch(`${API}/${path}?${query}`);
        const text = await response.text();
        let data;
        try { data = JSON.parse(text); } catch { throw new Error(`HTTP ${response.status}`); }
        const failure = data.OpenAPI_ServiceResponse?.cmmMsgHeader;
        if (failure) throw new Error(failure.returnAuthMsg || failure.errMsg);
        const code = Number(data.response?.msgHeader?.resultCode);
        if (code === 4) return {};   // 결과 없음 (운행 중인 버스가 없을 때 등)
        if (!response.ok || code !== 0) throw new Error(data.response?.msgHeader?.resultMessage || `HTTP ${response.status}`);
        return data.response.msgBody || {};
    }

    // ---- 서울 버스 (서울시 버스정보 : ws.bus.go.kr). 경기와 응답 모양이 달라 같은 모양으로 바꿔 씀 ----
    const SEOUL_API = "http://ws.bus.go.kr/api/rest";
    const SEOUL_TYPES = { 0: "공용", 1: "공항", 2: "마을", 3: "간선", 4: "지선", 5: "순환", 6: "광역", 7: "인천", 8: "경기", 9: "폐지" };
    const isSeoul = route => route.provider === "seoul";
    async function callSeoul(path, params) {
        let response;
        try {
            response = await fetch(`${SEOUL_API}/${path}?${new URLSearchParams({ serviceKey: key, resultType: "json", ...params })}`);
        } catch {
            throw new Error("서울시 서버에 연결하지 못했습니다 (서비스 권한이 없거나 인터넷 문제)");
        }
        if (response.status === 401) throw new Error("서울 서비스 활용 권한이 없습니다 (401)");
        let data;
        try { data = await response.json(); } catch { throw new Error(`HTTP ${response.status}`); }
        const code = String(data.msgHeader?.headerCd);
        if (code === "4") return [];   // 결과 없음
        if (code !== "0") throw new Error(data.msgHeader?.headerMsg || `HTTP ${response.status}`);
        return toArray(data.msgBody?.itemList);
    }

    async function fetchStations(route) {
        const id = route.routeId;
        const slot = `${route.provider || "gg"}:${id}`;
        if (cache[slot]) return cache[slot];
        if (isSeoul(route)) {
            const list = (await callSeoul("busRouteInfo/getStaionByRoute", { busRouteId: id }))
                .map(s => ({ stationSeq: Number(s.seq), stationName: s.stationNm, stationId: s.station, x: s.gpsX, y: s.gpsY, turn: s.transYn === "Y" }))
                .sort((a, b) => a.stationSeq - b.stationSeq);
            if (!list.length) throw new Error(messages[state.lang].notFound);
            return cache[slot] = { routeId: id, stations: list, turnSeq: (list.find(s => s.turn) || {}).stationSeq || 0 };
        }
        const body = await callApi("busrouteservice/v2/getBusRouteStationListv2", { routeId: id });
        const stations = toArray(body.busRouteStationList).sort((a, b) => a.stationSeq - b.stationSeq);
        if (!stations.length) throw new Error(messages[state.lang].notFound);
        const turn = stations.find(s => s.turnYn === "Y");
        const turnSeq = Number(turn ? turn.stationSeq : stations[0].turnSeq);
        return cache[slot] = { routeId: id, stations, turnSeq };
    }

    // 저장된 노선표를 API 응답과 같은 모양으로 변환 (처음 4개 노선만 있음)
    function savedStations(route) {
        const list = storedStops(route);
        return {
            routeId: route.routeId,
            turnSeq: route.turnSeq,
            stations: (list || []).map(([stationName, stationId, y, x], i) => ({ stationSeq: i + 1, stationName, stationId, x, y }))
        };
    }

    async function refresh() {
        const request = ++state.request;
        state.since = Date.now();   // 조회할 때마다 카운트를 00:00부터 다시 시작
        if (!key) {
            state.live = null;
            state.status = "noKey";
            return render();
        }
        const route = state.route;
        if (!state.live) { state.status = "loading"; render(); }
        try {
            let info;
            try {
                info = await fetchStations(route);
            } catch (error) {
                if (!storedStops(route)) throw error;
                // 노선 API를 못 쓰면 저장된 노선표를 사용 (저장하지 않으므로 다음 갱신 때 다시 시도)
                console.warn(error);
                info = savedStations(route);
            }
            let buses = [], failed = "";
            if (isSeoul(route)) {
                // 위치 권한이 없어도 노선도는 보여 줌
                try {
                    buses = (await callSeoul("buspos/getBusPosByRtid", { busRouteId: info.routeId }))
                        .map(b => ({ stationSeq: Number(b.sectOrd), plateNo: b.plainNo, stateCd: String(b.stopFlag) === "1" ? 1 : 2, remainSeatCnt: "" }));
                } catch (error) { failed = error.message; }
            } else {
                const body = await callApi("buslocationservice/v2/getBusLocationListv2", { routeId: info.routeId });
                buses = toArray(body.busLocationList);
            }
            if (request !== state.request) return;   // 그 사이 다른 노선을 고른 경우
            state.live = { ...info, buses, updated: new Date() };
            state.status = failed ? "error" : "live";
            state.reason = failed;
        } catch (error) {
            if (request !== state.request) return;
            console.error(error);
            state.live = null;
            state.status = "error";
            state.reason = error.message;
        }
        render();
    }

    // 화면에 보여줄 정류장 목록: 출발부터 회차를 거쳐 돌아올 때까지 전체
    function visibleStops() {
        const info = state.live || savedStations(state.route);
        const buses = info.buses || [];
        return info.stations.map(s => ({
            seq: Number(s.stationSeq), name: s.stationName, lat: Number(s.y), lon: Number(s.x),
            turn: Number(s.stationSeq) === info.turnSeq,
            buses: buses.filter(b => Number(b.stationSeq) === Number(s.stationSeq))
        }));
    }

    // 두 정류장 좌표 사이의 거리와 예상 시간 (실제 운행 기록이 아닌 추정값)
    function estimate(from, to) {
        const rad = degree => degree * Math.PI / 180;
        const h = Math.sin(rad(to.lat - from.lat) / 2) ** 2
            + Math.cos(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.sin(rad(to.lon - from.lon) / 2) ** 2;
        const km = 12742 * Math.asin(Math.sqrt(h)) * ROAD_FACTOR;
        const fast = km >= 1 && (isPass(from.name) || isPass(to.name));
        return { km, minutes: km / (fast ? FAST_SPEED : CITY_SPEED) * 60 };
    }

    // 네이버 지도에서 정류장 좌표를 검색: 빨간 핀, 주소 이름표, 출발/도착 버튼이 표시됨
    function mapUrl(stop) {
        return `https://map.naver.com/p/search/${stop.lat},${stop.lon}`;
    }

    // 지도를 화면 오른쪽 절반 크기의 창에 열기. 창이 이미 있으면 그 창의 지도만 바꿈
    let mapWindow = null;

    function openHalfWindow(url) {
        if (mapWindow && !mapWindow.closed) {
            mapWindow.location.href = url;
            mapWindow.focus();
            return true;
        }
        const width = Math.floor(screen.availWidth / 2);
        const left = (screen.availLeft || 0) + screen.availWidth - width;
        const features = `popup,width=${width},height=${screen.availHeight},left=${left},top=${screen.availTop || 0}`;
        mapWindow = window.open("about:blank", "stopMap", features);
        if (!mapWindow) return false;   // 팝업이 차단되면 링크의 기본 동작(새 탭)으로 열림
        mapWindow.opener = null;
        mapWindow.location.href = url;
        return true;
    }

    // 번역한 이름을 보여주고, 정류장 표지판과 비교할 수 있게 한글 이름도 함께 표시
    // 이름을 누르면 지도가 오른쪽 절반 크기의 창에 열림
    function stopName(stop, prefix = "") {
        const hasPosition = Number.isFinite(stop.lat) && Number.isFinite(stop.lon);
        const box = document.createElement(hasPosition ? "a" : "span");
        box.textContent = prefix + translateStop(stop.name, state.lang);
        if (hasPosition) {
            box.href = mapUrl(stop);
            box.target = "_blank";
            box.rel = "noopener";
            box.title = messages[state.lang].openMap;
            // 이름을 누를 때는 출발·도착 선택이 되지 않게 함
            box.addEventListener("click", event => {
                event.stopPropagation();
                if (openHalfWindow(box.href)) event.preventDefault();
            });
            box.addEventListener("keydown", event => event.stopPropagation());
        }
        if (state.lang !== "ko") {
            const original = document.createElement("small");
            original.lang = "ko";
            original.textContent = stop.name;
            box.append(original);
        }
        return box;
    }

    // ---- 출발·도착 정류장 선택 (노선별로 이 브라우저에 저장) ----
    const trips = {};
    const tripName = () => `busTrip:${state.route.no}`;

    function loadTrip() {
        const name = tripName();
        if (!trips[name]) {
            try { trips[name] = JSON.parse(localStorage.getItem(name)) || {}; } catch { trips[name] = {}; }
        }
        return trips[name];
    }

    function saveTrip(trip) {
        const name = tripName();
        trips[name] = trip;
        try { localStorage.setItem(name, JSON.stringify(trip)); } catch { /* 저장이 막힌 브라우저 */ }
        render();
    }

    // 첫 번째는 출발, 두 번째는 도착. 둘 다 골랐거나 출발보다 앞을 누르면 새 출발
    function pickStop(seq) {
        const { start, end } = loadTrip();
        saveTrip(start && !end && seq > start ? { start, end: seq } : { start: seq });
    }

    function tripLabel(text) {
        const label = document.createElement("b");
        label.className = "trip-label";
        label.textContent = text;
        return label;
    }

    function busBadge(bus) {
        const text = messages[state.lang];
        const badge = document.createElement("span");
        badge.className = "bus-badge";
        const parts = [`🚌 ${bus.plateNo}`];
        const status = { 0: text.passing, 1: text.atStop, 2: text.left }[bus.stateCd];
        if (status) parts.push(status);
        const seats = Number(bus.remainSeatCnt);
        if (bus.remainSeatCnt !== "" && seats >= 0) parts.push(fill(text.seats, { n: seats }));
        badge.textContent = parts.join(" · ");
        return badge;
    }

    function render() {
        const text = messages[state.lang];
        document.querySelectorAll("[data-bus-i18n]").forEach(el => {
            el.textContent = text[el.dataset.busI18n];
        });

        $("busRouteButtons").replaceChildren(...routes.map(route => {
            const chip = document.createElement("span");
            chip.className = "chip";
            chip.setAttribute("aria-current", route === state.route);
            const button = document.createElement("button");
            button.type = "button";
            button.className = "chip-name";
            button.textContent = `${route.no} ${route.terminal || ""}`.trim();
            button.title = route.region || "";
            if (isSeoul(route)) button.dataset.city = "서울";
            button.setAttribute("aria-pressed", route === state.route);
            button.addEventListener("click", () => selectRoute(route));
            chip.append(button);
            // 끌어 놓아 순서 바꾸기 (키보드 : Alt + ↑ / ↓)
            chip.draggable = true;
            chip.dataset.index = routes.indexOf(route);
            button.title = `${route.region || ""} · 끌어서 순서 바꾸기`.replace(/^ · /, "");
            chip.addEventListener("dragstart", event => {
                dragFrom = Number(chip.dataset.index);
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", route.no);
                chip.classList.add("dragging");
            });
            chip.addEventListener("dragend", () => { dragFrom = -1; clearDropMarks(); chip.classList.remove("dragging"); });
            const below = event => { const box = chip.getBoundingClientRect(); return event.clientY > box.top + box.height / 2; };
            chip.addEventListener("dragover", event => {
                if (dragFrom < 0) return;
                event.preventDefault();
                clearDropMarks();
                chip.classList.add(below(event) ? "drop-after" : "drop-before");
            });
            chip.addEventListener("drop", event => {
                if (dragFrom < 0) return;
                event.preventDefault();
                moveRoute(dragFrom, Number(chip.dataset.index) + (below(event) ? 1 : 0));
            });
            button.addEventListener("keydown", event => {
                if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
                event.preventDefault();
                const at = routes.indexOf(route);
                moveRoute(at, event.key === "ArrowUp" ? at - 1 : at + 2);
                document.querySelector(`.chip[data-index="${routes.indexOf(route)}"] .chip-name`)?.focus();
            });
            if (routes.length > 1) {
                const remove = document.createElement("button");
                remove.type = "button";
                remove.className = "chip-x";
                remove.textContent = "×";
                remove.setAttribute("aria-label", `${route.no} 목록에서 삭제`);
                remove.addEventListener("click", () => {
                    routes = routes.filter(r => r !== route);
                    saveRoutes();
                    if (state.route === route) selectRoute(routes[0]); else render();
                });
                chip.append(remove);
            }
            return chip;
        }), addButton());

        // 인증키 칸은 키가 없거나 조회에 실패했을 때만
        $("busKeyBox").hidden = !!key && (state.status !== "error" || isSeoul(state.route));
        $("busStatus").textContent = fill(text[state.status || "noKey"], {
            reason: state.reason,
            count: state.live ? state.live.buses.length : 0,
            time: state.live ? timeText(state.live.updated) : ""
        });

        const stops = visibleStops();

        // 구간별 거리와 시간 (첫 정류장은 이전 구간이 없음)
        const segments = stops.map((stop, i) => i ? estimate(stops[i - 1], stop) : null);
        const sum = name => segments.reduce((total, item) => total + (item ? item[name] : 0), 0);
        const hasPosition = stops.length > 1 && segments.slice(1).every(item => Number.isFinite(item.km));
        $("busEstimate").textContent = hasPosition
            ? fill(text.total, { total: Math.round(sum("minutes")), km: sum("km").toFixed(1) })
            : "";

        // 선택한 구간의 시간과 거리
        const trip = loadTrip();
        const from = stops.findIndex(s => s.seq === trip.start);
        const to = stops.findIndex(s => s.seq === trip.end);
        const between = (a, b, name) => segments.slice(a + 1, b + 1).reduce((total, item) => total + item[name], 0);
        const minutesText = value => !Number.isFinite(value) ? "-"
            : value < 1 ? text.underMinute : fill(text.minutes, { n: Math.round(value) });
        const stopCount = (a, b) => stops.slice(a + 1, b + 1).filter(s => !isPass(s.name)).length;

        // 출발 정류장을 고르면: 출발 정류장 쪽으로 오고 있는 버스(앞차)까지의 정류장 수와 소요시간
        const picked = from >= 0;
        let aheadIndex = -1;
        for (let i = from; i >= 0; i--) {
            if (stops[i].buses.length) { aheadIndex = i; break; }
        }
        const aheadText = index => index === from ? text.aheadAt
            : fill(text.toStart, { count: stopCount(index, from), min: minutesText(between(index, from, "minutes")) });

        // 운행 중인 차량 카드. 출발 정류장을 고르면 그 정류장으로 오는 차를 가까운 순서로 먼저
        const all = stops.map((stop, index) => ({ stop, index }));
        const ordered = picked
            ? [...all.filter(({ index }) => index <= from).reverse(), ...all.filter(({ index }) => index > from)]
            : all;
        const line = (className, value) => {
            const el = document.createElement("span");
            el.className = className;
            el.textContent = value;
            return el;
        };
        // 출발 정류장을 이미 지나간 버스는 카드에 보이지 않음
        const items = ordered.filter(({ index }) => !picked || index <= from).flatMap(({ stop, index }) => stop.buses.map(bus => {
            const item = document.createElement("li");
            const card = document.createElement("button");
            card.type = "button";
            card.className = "car";
            card.setAttribute("aria-pressed", String(bus.plateNo) === state.plate);
            const moving = { 0: text.passing, 1: text.atStop, 2: text.left }[bus.stateCd];
            const next = stops[index + 1];
            card.append(line("car-no", `🚌 ${bus.plateNo}`),
                line("car-line", `현재: ${stop.seq}. ${stop.name}${moving ? ` (${moving})` : ""}`),
                line("car-line", next ? `다음: ${next.seq}. ${next.name}` : "다음: 종점"));
            const seats = Number(bus.remainSeatCnt);
            if (bus.remainSeatCnt !== "" && bus.remainSeatCnt !== undefined && seats >= 0) card.append(line(`car-seat ${seats <= 5 ? "few" : ""}`, `빈자리 ${seats}석`));
            if (picked) {
                if (index > from) {
                    item.classList.add("is-passed");
                    card.append(line("bus-ahead", text.passedStart));
                } else {
                    if (index === aheadIndex) item.classList.add("is-ahead");
                    card.append(line("bus-ahead", `${index === aheadIndex ? `${text.ahead} · ` : ""}${aheadText(index)}`));
                }
            }
            // 잔여시간 : 출발 정류장을 골라야 보임. 위치를 조회한 시각 + 예상 소요시간까지 남은 분:초
            const wait = line("car-wait", "");
            if (!picked) {
                wait.classList.add("none");
                wait.textContent = "출발지를 선택하세요";
            } else if (index > from) {
                wait.classList.add("none");
                wait.textContent = "지나감";
            } else {
                const seconds = between(index, from, "minutes") * 60;
                if (Number.isFinite(seconds) && state.live) {
                    wait.dataset.due = state.live.updated.getTime() + Math.round(seconds) * 1000;
                    wait.dataset.here = index === from ? "1" : "";
                } else wait.textContent = "-";
            }
            card.append(wait);
            card.addEventListener("click", () => {
                state.plate = String(bus.plateNo);
                render();
                const cell = document.querySelector("#busMap .stop.selected");
                if (cell) cell.scrollIntoView({ block: "center", behavior: "smooth" });
            });
            item.append(card);
            return item;
        }));
        $("busCars").textContent = `운행 중인 버스 ${state.live ? state.live.buses.length : 0}대 (${state.route.no})`;
        if (!items.length) {
            const item = document.createElement("li");
            item.className = "empty";
            item.textContent = state.status === "live" ? (picked && state.live.buses.length ? "출발 정류장으로 오는 버스가 없습니다." : text.noBus) : state.status === "error" ? "차량 위치를 불러오지 못했습니다." : "실시간 정보가 아직 없습니다.";
            items.push(item);
        }
        $("busSummary").replaceChildren(...items);

        const guide = document.createElement("strong");
        if (from < 0) {
            guide.textContent = text.pickStart;
        } else {
            const first = document.createElement("span");
            first.append(tripLabel(text.start), translateStop(stops[from].name, state.lang));
            $("busTrip").replaceChildren(first);
            if (to < 0) {
                guide.textContent = text.pickEnd;
            } else {
                const last = document.createElement("span");
                last.append(tripLabel(text.end), translateStop(stops[to].name, state.lang));
                $("busTrip").append(last);
                guide.textContent = fill(text.tripResult, {
                    min: Math.round(between(from, to, "minutes")),
                    km: between(from, to, "km").toFixed(1),
                    count: stopCount(from, to)
                });
            }
        }
        if (from < 0) $("busTrip").replaceChildren();
        $("busTrip").append(guide);
        if (picked) {
            const ahead = document.createElement("span");
            ahead.className = "trip-ahead";
            if (!state.live) {
                ahead.textContent = text.aheadNoLive;
            } else if (aheadIndex < 0) {
                ahead.textContent = text.aheadNone;
            } else {
                ahead.append(tripLabel(text.ahead), `🚌 ${stops[aheadIndex].buses[0].plateNo} · ${aheadText(aheadIndex)}`);
            }
            $("busTrip").append(ahead);
        }
        if (from >= 0) {
            const clear = document.createElement("button");
            clear.type = "button";
            clear.textContent = text.tripClear;
            clear.addEventListener("click", () => saveTrip({}));
            $("busTrip").append(clear);
        }

        drawMap(stops, segments, from, to, between, minutesText);
        tick();
    }

    // 한 줄에 놓을 정류장 수 (화면 너비에 맞춤)
    function columnCount() {
        const width = $("busMap").clientWidth || $("busMap").parentElement.clientWidth || 960;
        return Math.max(2, Math.floor(width / 116));
    }

    // ㄹ자 노선도: 첫 줄은 왼쪽→오른쪽, 다음 줄은 오른쪽→왼쪽으로 이어짐
    function drawMap(stops, segments, from, to, between, minutesText) {
        const columns = columnCount();
        const map = $("busMap");
        map.dataset.columns = columns;
        map.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
        const line = (tag, className, content) => {
            const el = document.createElement(tag);
            el.className = className;
            el.append(content);
            return el;
        };

        map.replaceChildren(...stops.map((stop, index) => {
            const row = Math.floor(index / columns);
            const place = index % columns;
            const reversed = row % 2 === 1;
            const inSide = reversed ? "right" : "left";    // 이전 정류장이 있는 쪽
            const outSide = reversed ? "left" : "right";   // 다음 정류장이 있는 쪽
            const cell = document.createElement("div");
            cell.className = "stop";
            cell.setAttribute("role", "listitem");
            cell.style.gridRow = row + 1;
            cell.style.gridColumn = reversed ? columns - place : place + 1;

            const first = index === 0;
            const last = index === stops.length - 1;
            // 첫 정류장은 들어오는 선, 마지막 정류장은 나가는 선이 없음. 줄이 바뀌는 곳은 꺾인 선으로 연결
            if (first || (place === 0 && row > 0)) cell.classList.add(`no-${inSide}`);
            if (last || place === columns - 1) cell.classList.add(`no-${outSide}`);
            // 버스가 가는 방향 화살표: 줄이 꺾이는 곳은 항상 아래(▼),
            // 같은 줄에서는 정류장 4개마다 한 번씩 다음 정류장 쪽(▶ 또는 ◀)
            const ARROW_EVERY = 4;
            if (place === columns - 1 && !last) {
                cell.append(line("span", `turn turn-${outSide}`, line("span", "arrow arrow-down", "▼")));
            } else if (!last && (index + 1) % ARROW_EVERY === 0) {
                cell.append(line("span", `arrow arrow-${outSide}`, reversed ? "◀" : "▶"));
            }

            if (isPass(stop.name)) cell.classList.add("pass");
            if (stop.buses.length) cell.classList.add("has-bus");
            if (stop.buses.some(b => String(b.plateNo) === state.plate)) cell.classList.add("selected");
            if (from >= 0 && index >= from && (to >= 0 ? index <= to : index === from)) cell.classList.add("in-trip");

            cell.append(line("span", "dot", stop.buses.length ? "🚌" : ""));
            if (index === from) cell.append(tripLabel(messages[state.lang].start));
            if (index === to) cell.append(tripLabel(messages[state.lang].end));
            if (stop.turn) {
                cell.classList.add("turn-stop");
                cell.append(line("b", "turn-label", messages[state.lang].turnPoint));
            }
            const name = stopName(stop, `${stop.seq}. `);
            name.className = "stop-name";
            cell.append(name);

            const item = segments[index];
            if (item && Number.isFinite(item.km)) {
                cell.append(line("span", "stop-time", `${minutesText(item.minutes)} · ${item.km.toFixed(1)}km`));
            }
            // 누적시간: 출발 정류장부터 (도착을 고르면 도착까지만)
            if (from >= 0 && index > from && (to < 0 || index <= to)) {
                cell.append(line("strong", "stop-total", `⏱ ${minutesText(between(from, index, "minutes"))}`));
            }
            // 칸에는 차량번호만 표시 (자세한 정보는 위의 노란 상자)
            cell.append(...stop.buses.map(bus => line("b", "bus-badge", bus.plateNo)));

            if (!isPass(stop.name)) {   // 통과 지점은 타고 내릴 수 없음
                cell.classList.add("pickable");
                cell.tabIndex = 0;
                cell.addEventListener("click", () => pickStop(stop.seq));
                cell.addEventListener("keydown", event => {
                    if (event.key === "Enter") pickStop(stop.seq);
                });
            }
            return cell;
        }));
    }

    let dragFrom = -1;
    const clearDropMarks = () => document.querySelectorAll(".chip.drop-before, .chip.drop-after").forEach(c => c.classList.remove("drop-before", "drop-after"));

    // from 번째 버스를 to 자리(그 앞)로 옮기고 저장
    function moveRoute(from, to) {
        dragFrom = -1;
        if (from < 0 || to < 0 || to > routes.length || to === from || to === from + 1) return clearDropMarks();
        const list = routes.slice();
        const [moved] = list.splice(from, 1);
        list.splice(to > from ? to - 1 : to, 0, moved);
        routes = list;
        saveRoutes();
        render();
    }

    function selectRoute(route) {
        state.route = route;
        state.live = null;
        state.plate = "";
        refresh();
    }

    function addButton() {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip-add";
        button.textContent = "＋ 버스 추가";
        button.setAttribute("aria-expanded", !$("busAdd").hidden);
        button.addEventListener("click", () => {
            $("busAdd").hidden = !$("busAdd").hidden;
            button.setAttribute("aria-expanded", !$("busAdd").hidden);
            if (!$("busAdd").hidden) $("busAddNo").focus();
        });
        return button;
    }

    const addNote = message => {
        const item = document.createElement("li");
        item.className = "empty";
        item.textContent = message;
        $("busAddList").replaceChildren(item);
    };

    async function addRoute(found) {
        const route = { no: String(found.routeName), routeId: Number(found.routeId), region: found.regionName || "", terminal: "", turnSeq: 0, provider: found.provider || "" };
        try {
            const info = await fetchStations(route);
            const turn = info.stations.find(s => Number(s.stationSeq) === info.turnSeq);
            route.terminal = found.endName || (turn ? turn.stationName : "");
            route.turnSeq = info.turnSeq;
        } catch (error) {
            return addNote(`노선 정보를 불러오지 못했습니다: ${error.message}`);
        }
        routes.push(route);
        saveRoutes();
        $("busAdd").hidden = true;
        $("busAddNo").value = "";
        $("busAddList").replaceChildren();
        selectRoute(route);
    }

    $("busAddForm").addEventListener("submit", async event => {
        event.preventDefault();
        const keyword = $("busAddNo").value.trim();
        if (!keyword) return addNote("버스 번호를 입력해 주세요.");
        if (!key) return addNote("인증키가 없어 검색할 수 없습니다.");
        addNote("검색 중입니다…");
        try {
            const [gg, seoul] = await Promise.allSettled([
                callApi("busrouteservice/v2/getBusRouteListv2", { keyword }).then(body => toArray(body.busRouteList)),
                callSeoul("busRouteInfo/getBusRouteList", { strSrch: keyword }).then(items => items
                    .filter(x => !["7", "8", "9"].includes(String(x.routeType)))   // 인천 · 경기 노선은 경기 검색에서
                    .map(x => ({ provider: "seoul", routeName: x.busRouteNm, routeId: x.busRouteId, regionName: "서울", endName: x.edStationNm, routeTypeName: `${SEOUL_TYPES[x.routeType] || ""}버스 · ${x.stStationNm}↔${x.edStationNm}` })))
            ]);
            if (gg.status === "rejected" && seoul.status === "rejected") throw gg.reason;
            const found_all = [...(seoul.status === "fulfilled" ? seoul.value : []), ...(gg.status === "fulfilled" ? gg.value : [])];
            const same = value => String(value).toUpperCase() === keyword.toUpperCase();
            const list = found_all.sort((a, b) => same(b.routeName) - same(a.routeName) || String(a.routeName).localeCompare(String(b.routeName), "ko", { numeric: true })).slice(0, 30);
            if (!list.length) return addNote("검색 결과가 없습니다. (서울 · 경기 버스)");
            $("busAddList").replaceChildren(...list.map(found => {
                const item = document.createElement("li");
                const label = document.createElement("span");
                label.textContent = [found.routeName, found.regionName, found.routeTypeName].filter(Boolean).join(" · ");
                const button = document.createElement("button");
                button.type = "button";
                const had = routes.some(r => r.routeId === Number(found.routeId) && (r.provider || "") === (found.provider || ""));
                button.textContent = had ? "추가됨" : "추가";
                button.disabled = had;
                button.addEventListener("click", () => { button.disabled = true; addRoute(found); });
                item.append(label, button);
                return item;
            }));
        } catch (error) {
            addNote(`검색하지 못했습니다: ${error.message}`);
        }
    });

    $("busRefresh").addEventListener("click", () => refresh());

    function tick() {
        $("busClock").textContent = timeText(new Date(), true);
        document.querySelectorAll(".car-wait[data-due]").forEach(el => {
            const left = Math.max(0, Math.round((Number(el.dataset.due) - Date.now()) / 1000));
            const two = n => String(n).padStart(2, "0");
            el.textContent = el.dataset.here ? "도착" : left ? `${two(Math.floor(left / 60))}:${two(left % 60)}` : "곧 도착";
            el.classList.toggle("soon", left < 180);
        });
        const passed = Math.min(Math.floor((Date.now() - state.since) / 1000), REFRESH_SECONDS);
        const two = n => String(n).padStart(2, "0");
        $("busCount").textContent = `${two(Math.floor(passed / 60))}:${two(passed % 60)} / ${two(REFRESH_SECONDS / 60)}:00`;
    }

    // 화면 너비가 바뀌거나 탭이 보이게 되면 한 줄의 정류장 수를 다시 계산
    new ResizeObserver(() => {
        const map = $("busMap");
        requestAnimationFrame(() => {
            if (map.clientWidth && Number(map.dataset.columns) !== columnCount()) render();
        });
    }).observe($("busMap"));

    document.addEventListener("langchange", event => {
        state.lang = event.detail;
        render();
    });

    $("busKeyForm").addEventListener("submit", event => {
        event.preventDefault();
        let value = $("busKey").value.trim();
        if (!value) return;
        // 'Encoding' 키를 붙여넣어도 동작하도록 풀어서 저장
        try { value = decodeURIComponent(value); } catch { /* 그대로 사용 */ }
        key = value;
        try { localStorage.setItem(KEY_STORAGE, key); } catch { /* 저장이 막힌 브라우저 */ }
        $("busKey").value = "";
        state.live = null;
        Object.keys(cache).forEach(no => delete cache[no]);
        refresh();
    });

    $("busKeyDelete").addEventListener("click", () => {
        key = "";
        try { localStorage.removeItem(KEY_STORAGE); } catch { /* 저장이 막힌 브라우저 */ }
        refresh();
    });

    // 1초마다 시계와 카운트를 갱신하고, 5분이 되면 위치를 다시 조회
    // (API 호출 횟수를 아끼려고 버스 탭이 보일 때만 조회)
    setInterval(() => {
        tick();
        if (Date.now() - state.since >= REFRESH_SECONDS * 1000 && !document.hidden && !$("panelBus").hidden) refresh();
    }, 1000);
    $("tabBus").addEventListener("click", refresh);

    state.status = key ? "loading" : "noKey";
    $("busKeyBox").open = !key;   // 키가 없으면 입력칸을 펼쳐 둠
    render();
})();
