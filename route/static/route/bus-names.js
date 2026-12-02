// 정류장 이름 번역: "한글|영어(베트남어에서도 사용)|중국어"
// "수원대학교.입구"처럼 점으로 이어진 이름은 점으로 나눈 부분별로 번역
const busStopNames = Object.fromEntries(`
수원대학교|Univ. of Suwon|水原大学
용건릉|Yunggeolleung Tombs|隆健陵
중외제약사거리|JW Pharma Junction|中外制药十字路口
신한미지엔아파트앞|Shinhan Miziene Apt.|新韩Miziene公寓前
송산동입구|Songsan-dong Entrance|松山洞入口
병점육교|Byeongjeom Overpass|餅店天桥
병점화남아파트|Byeongjeom Hwanam Apt.|餅店华南公寓
진안동|Jinan-dong|陈雁洞
롯데시네마|Lotte Cinema|乐天影院
안화초교|Anhwa Elementary|安华小学
주공8.9단지|Jugong Apt. 8·9|住公8·9小区
정든공원|Jeongdeun Park|Jeongdeun公园
모아미래도2단지|Moa Miraedo Apt. 2|Moa未来都2小区
한마음초교|Hanmaeum Elementary|Hanmaeum小学
광명메이루즈|Gwangmyeong Mayrouge|光明Mayrouge
동탄고등학교|Dongtan High School|东滩高中
센트럴파크뷰아파트|Central Park View Apt.|中央公园景公寓
다은마을|Daeun Village|Daeun村
메타폴리스|Metapolis|Metapolis
한빛마을|Hanbit Village|Hanbit村
예당마을|Yedang Village|Yedang村
롯데캐슬|Lotte Castle|乐天城堡
기흥동탄TG|Giheung–Dongtan Tollgate|器兴东滩收费站
기흥휴게소|Giheung Service Area|器兴服务区
수원신갈IC|Suwon–Singal IC|水原新葛立交
신갈JC|Singal JC|新葛枢纽
죽전|Jukjeon|竹田
서울TG|Seoul Tollgate|首尔收费站
판교IC|Pangyo IC|板桥立交
금토JC|Geumto JC|金土枢纽
서울진입|Entering Seoul|进入首尔
청계산입구역|Cheonggyesan Stn.|清溪山入口站
양재IC|Yangjae IC|良才立交
서초IC|Seocho IC|瑞草立交
KCC사옥|KCC Building|KCC大楼
신논현역|Sinnonhyeon Stn.|新论岘站
유화빌딩|Yuhwa Building|Yuhwa大厦
강남역|Gangnam Stn.|江南站
지오다노|Giordano|佐丹奴
강남역10번출구|Gangnam Stn. Exit 10|江南站10号出口
신분당선강남역|Gangnam Stn. (Sinbundang Line)|新盆唐线江南站
삼성화재서초타워|Samsung Fire Seocho Tower|三星火灾瑞草大厦
래미안아파트|Raemian Apt.|来美安公寓
파이낸셜뉴스|Financial News|金融新闻社
뱅뱅사거리|Bangbang Junction|Bangbang十字路口
양재역|Yangjae Stn.|良才站
서초문화예술회관|Seocho Arts Center|瑞草文化艺术会馆
교육개발원입구|Educational Development Institute|教育开发院入口
매헌시민의숲|Maeheon Citizens' Forest|梅轩市民之林
양재꽃시장|Yangjae Flower Market|良才花卉市场
성남진입|Entering Seongnam|进入城南
석우중학교|Seogu Middle School|Seogu初中
동탄고|Dongtan High|东滩高中
동탄청소년문화의집|Dongtan Youth Center|东滩青少年文化之家
리체더포레스트|Riche The Forest|Riche The Forest
신일해피트리2차아파트|Sinil Happy Tree Apt. 2|新日Happy Tree公寓2期
북촌말앞|Bukchonmal|北村村前
신일해피트리1차|Sinil Happy Tree 1|新日Happy Tree 1期
우림그린빌리지|Woorim Green Village|友林绿色村
광도와이드빌|Gwangdo Wideville|Gwangdo Wideville
구.한국농수산대학|Former Agriculture & Fisheries College|原韩国农水产大学
수영리검사소|Suyeong-ri Inspection Center|水营里检测所
국립축산과학원|Institute of Animal Science|国立畜产科学院
수영오거리|Suyeong 5-way Junction|水营五岔路口
방송통신대입구|Open University Entrance|广播通信大学入口
오목초등학교|Omok Elementary|梧木小学
청구1차아파트|Cheonggu Apt. 1|青丘公寓1期
들바람공원|Deulbaram Park|Deulbaram公园
우림|Woorim|友林
대한아파트|Daehan Apt.|大韩公寓
도로교통관리사업소|Road Traffic Office|道路交通管理事务所
권선구청|Gwonseon-gu Office|劝善区厅
한봄고등학교|Hanbom High School|Hanbom高中
탑동우방아파트|Tap-dong Woobang Apt.|塔洞友邦公寓
구운동주민센터|Guun-dong Community Center|九云洞居民中心
서수원도서관|West Suwon Library|西水原图书馆
탑동초등학교|Tapdong Elementary|塔洞小学
삼성아파트|Samsung Apt.|三星公寓
구운중학교|Guun Middle School|九云初中
웃거리|Utgeori|Utgeori
구운오거리|Guun 5-way Junction|九云五岔路口
경기중소기업성장지원센터|Gyeonggi SME Growth Center|京畿中小企业成长支援中心
구운동강남아파트|Guun-dong Gangnam Apt.|九云洞江南公寓
구운동삼환아파트|Guun-dong Samwhan Apt.|九云洞三焕公寓
율현중학교|Yulhyeon Middle School|栗岘初中
녹색교통회관|Green Transport Hall|绿色交通会馆
꽃뫼버들코오롱아파트|Kkonmoe Beodeul Kolon Apt.|花山柳Kolon公寓
화서푸르지오|Hwaseo Prugio|华西Prugio
화서역|Hwaseo Stn.|华西站
화서주공3단지|Hwaseo Jugong Apt. 3|华西住公3小区
경기도립수원의료원|Suwon Provincial Medical Center|京畿道立水原医疗院
두견마을|Dugyeon Village|杜鹃村
장안고등학교|Jangan High School|长安高中
정자3동행정복지센터|Jeongja 3-dong Community Center|亭子3洞行政福祉中心
정자동중심상가|Jeongja-dong Shopping Area|亭子洞中心商业街
풍림아파트|Pungnim Apt.|丰林公寓
동신아파트|Dongsin Apt.|东信公寓
동남아파트|Dongnam Apt.|东南公寓
북수원시장|North Suwon Market|北水原市场
SK스카이뷰|SK Sky View|SK Sky View
SK아트리움|SK Atrium|SK艺术中心
이목동|Imok-dong|梨木洞
장안힐스테이트|Jangan Hillstate|长安Hillstate
장안STX칸|Jangan STX Kan|长安STX Kan
동원고교|Dongwon High School|东元高中
해우재입구|Haewoojae Entrance|解忧斋入口
지지대고개|Jijidae Pass|迟迟台岭
의왕톨게이트|Uiwang Tollgate|义王收费站
의왕터널진입|Entering Uiwang Tunnel|进入义王隧道
의왕청계영업소|Uiwang Cheonggye Toll Office|义王清溪收费所
청계터널출입|Cheonggye Tunnel|清溪隧道出入口
청계터널진입|Entering Cheonggye Tunnel|进入清溪隧道
판교TG|Pangyo Tollgate|板桥收费站
화랑공원남편|Hwarang Park South|花郎公园南侧
화랑공원동편|Hwarang Park East|花郎公园东侧
금토천교|Geumtocheon Bridge|金土川桥
삼평교|Sampyeong Bridge|三坪桥
판교제2테크노밸리|Pangyo 2nd Techno Valley|板桥第二科技谷
나라기록관|National Archives|国家记录馆
코이카|KOICA|KOICA
시흥사거리|Siheung Junction|始兴十字路口
고등공공주택지구|Godeung Public Housing District|高登公共住宅区
고등동우체국|Godeung-dong Post Office|高登洞邮局
성남농협대왕지점|Nonghyup Daewang Branch|城南农协大旺支行
등자리|Deungjari|Deungjari
공군부대제2정문|Air Force Base Gate 2|空军部队第二正门
면회실|Visitor Room|会客室
공군아파트|Air Force Apt.|空军公寓
효성고등학교|Hyoseong High School|晓星高中
오야동|Oya-dong|梧野洞
신촌동행정복지센터|Sinchon-dong Community Center|新村洞行政福祉中心
신촌동앞|Sinchon-dong|新村洞前
세곡동|Segok-dong|细谷洞
세곡동사거리|Segok-dong Junction|细谷洞十字路口
광연자동차학원앞|Gwangyeon Driving School|Gwangyeon驾校前
삼일자동차학원|Samil Driving School|三一驾校
강남자동차검사소|Gangnam Vehicle Inspection Center|江南汽车检测所
장지역|Jangji Stn.|长旨站
가든파이브|Garden 5|Garden 5
문정법조단지|Munjeong Law Complex|文井法院园区
건영아파트|Kunyoung Apt.|建荣公寓
문정로데오거리입구|Munjeong Rodeo Street|文井Rodeo街入口
가락시장|Garak Market|可乐市场
가락시장역|Garak Market Stn.|可乐市场站
송파역|Songpa Stn.|松坡站
석촌역|Seokchon Stn.|石村站
석촌호수|Seokchon Lake|石村湖
한솔병원|Hansol Hospital|Hansol医院
석촌역교차로|Seokchon Stn. Junction|石村站路口
잠실광역환승센터|Jamsil Transfer Center|蚕室广域换乘中心
잠실역환승센터출구|Jamsil Transfer Center Exit|蚕室换乘中心出口
동양고속성지아파트|Dongyang Seongji Apt.|东洋高速圣地公寓
효자문사거리|Hyojamun Junction|孝子门十字路口
현대모닝아파트|Hyundai Morning Apt.|现代Morning公寓
구운동성원아파트|Guun-dong Sungwon Apt.|九云洞成元公寓
일월먹거리촌|Irwol Food Village|日月美食村
서부경찰서|West Police Station|西部警察署
권선구청입구|Gwonseon-gu Office Entrance|劝善区厅入口
고색동태산아파트|Gosaek-dong Taesan Apt.|古索洞泰山公寓
수원델타플렉스육교앞|Suwon Delta Plex Overpass|水原Delta Plex天桥前
오목천주공아파트|Omokcheon Jugong Apt.|梧木川住公公寓
신일우남아파트|Sinil Woonam Apt.|新日宇南公寓
SK매직|SK Magic|SK Magic
봉담이마트|Bongdam E-mart|峰潭易买得
북촌말입구|Bukchonmal Entrance|北村村入口
수원대학교입구|Univ. of Suwon Entrance|水原大学入口
금곡|Geumgok|金谷
주류성빌딩|Juryuseong Building|Juryuseong大厦
강남역우리은행|Gangnam Stn. Woori Bank|江南站友利银行
역삼동|Yeoksam-dong|驿三洞
우성아파트|Woosung Apt.|宇成公寓
말죽거리공원사거리|Maljukgeori Park Junction|马粥巨里公园十字路口
홍익대|Hongik Univ.|弘益大学
홍익디자인고|Hongik Design High School|弘益设计高中
화성시민캠퍼스|Hwaseong Citizens' Campus|华城市民校园
한봄고|Hanbom High|Hanbom高中
덕산병원|Deoksan Hospital|德山医院
힐스테이트수원테라스|Hillstate Suwon Terrace|水原Hillstate Terrace
꽃뫼대우아파트|Kkonmoe Daewoo Apt.|花山大宇公寓
스타필드수원|Starfield Suwon|水原Starfield
경기수원의료원|Suwon Medical Center|京畿水原医疗院
파크푸르지오|Park Prugio|Park Prugio
북수원자이렉스비아정문|North Suwon Xi Rexbia Main Gate|北水原Xi Rexbia正门
효행공원|Hyohaeng Park|孝行公园
골사그내교차로|Golsageunae Junction|Golsageunae路口
국가기록원성남분원|National Archives Seongnam Branch|国家记录院城南分院
고등119안전센터|Godeung 119 Safety Center|高登119安全中心
고등동행정복지센터|Godeung-dong Community Center|高登洞行政福祉中心
판교밸리자이아파트|Pangyo Valley Xi Apt.|板桥谷Xi公寓
권선경찰서|Gwonseon Police Station|劝善警察署
푸르지오브리시엘|Prugio Briciel|Prugio Briciel
협성대정문|Hyupsung Univ. Main Gate|协成大学正门
동일하이빌|Dongil Highvill|东一Highvill
상봉초등학교|Sangbong Elementary|上峰小学
화성고용센터|Hwaseong Employment Center|华城就业中心
동화중학교|Donghwa Middle School|同化初中
동화초등학교|Donghwa Elementary|同化小学
동화휴먼시아5단지|Donghwa Humansia Apt. 5|同化Humansia 5小区
효행초등학교정문|Hyohaeng Elementary Main Gate|孝行小学正门
아이파크정문|I'Park Main Gate|I'Park正门
신명아파트|Shinmyung Apt.|新明公寓
수원대입구|Univ. of Suwon Entrance|水原大学入口
와우지구|Wau District|卧牛地区
와우농협앞|Wau Nonghyup|卧牛农协前
삼미|Sammi|三美
쌍용아파트|Ssangyong Apt.|双龙公寓
호매실IC|Homaesil IC|好梅实立交
서수원IC|West Suwon IC|西水原立交
월암IC|Woram IC|月岩立交
의왕신부곡IC|Uiwang Sinbugok IC|义王新富谷立交
학의JC|Hagui JC|鹤仪枢纽
과천터널진입|Entering Gwacheon Tunnel|进入果川隧道
과천IC|Gwacheon IC|果川立交
대공원고가교|Grand Park Overpass|大公园高架桥
과천동행정복지센터|Gwacheon-dong Community Center|果川洞行政福祉中心
남태령역|Namtaeryeong Stn.|南泰岭站
사당역|Sadang Stn.|舍堂站
사당역사거리|Sadang Stn. Junction|舍堂站十字路口
사당역9번출구앞|Sadang Stn. Exit 9|舍堂站9号出口前
남현동|Namhyeon-dong|南岘洞
과천진입|Entering Gwacheon|进入果川
삼리교|Samni Bridge|三里桥
한국방송통신대학교|Korea National Open University|韩国广播通信大学
임광1.2단지입구|Imgwang Apt. 1·2 Entrance|林光1·2小区入口
봉담휴먼빌아파트|Bongdam Humanvill Apt.|峰潭Humanvill公寓
임광그대가3단지|Imgwang Geudaega Apt. 3|林光Geudaega 3小区
동화초중교|Donghwa Elementary & Middle School|同化中小学
동화휴먼시아6단지|Donghwa Humansia Apt. 6|同化Humansia 6小区
중심상가|Central Shopping Area|中心商业街
동화휴먼시아1단지|Donghwa Humansia Apt. 1|同化Humansia 1小区
협성대학교정문|Hyupsung Univ. Main Gate|协成大学正门
`.trim().split("\n").map(line => {
    const [ko, en, zh] = line.split("|");
    return [ko, { en, vi: en, zh }];
}));

// 정류장 이름을 선택한 언어로 변환 (사전에 없는 부분은 한글 그대로)
function translateStop(name, lang) {
    if (lang === "ko") return name;
    const marks = { en: { "경유": "pass", "미정차": "pass", "중": "median" }, vi: { "경유": "đi qua", "미정차": "đi qua", "중": "giữa đường" }, zh: { "경유": "途经", "미정차": "途经", "중": "路中" } };
    const mark = name.match(/\((경유|미정차|중)\)$/);
    const base = mark ? name.slice(0, mark.index) : name;
    const translated = base.split(/(?<!^구)\.(?!\d)/)
        .map(part => busStopNames[part]?.[lang] ?? part)
        .join(" · ");
    return mark ? `${translated} (${marks[lang][mark[1]]})` : translated;
}
