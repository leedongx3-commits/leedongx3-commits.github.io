/* ============================================================
   보험사 상품 종합 비교 — data.js
   모든 수치는 2026-12-21 기준 웹 검색으로 확인한 공시·보도자료 값만 수록.
   확인하지 못한 값은 만들지 않고 비워 두거나 "공시 확인 필요 / 설계 조회 필요"로 표시.
   ============================================================ */
(function () {
  'use strict';

  var AS_OF = '2026-12-21';

  /* ---------- 출처 ---------- */
  var sources = {
    fsc5: {
      name: '금융위원회 보도자료 — 5세대 실손의료보험 출시(2026-05-06)',
      url: 'https://www.fsc.go.kr/no010101/86831',
      date: '2026-05-06'
    },
    fscQna: {
      name: '금융위원회·금융감독원 — 5세대 실손보험 Q&A(2026-05)',
      url: 'https://www.fsc.go.kr/comm/getFile?fileNo=14&fileTy=ATTACH&srvcId=BBSTY1&upperNo=86831',
      date: '2026-05'
    },
    fscJan: {
      name: '금융위원회 — 실손보험 개편방안(2026-01-15)',
      url: 'https://www.fsc.go.kr/po010101/86059',
      date: '2026-01-15'
    },
    klaTypes: {
      name: '생명보험협회 공시실 — 1~4세대 실손의료보험 상품별 특징',
      url: 'http://pub.insure.or.kr/compareDis/mdclInsrn/contChange/prod.do',
      date: '공시'
    },
    sonsainGen: {
      name: '손사인 — 실손보험 세대별 차이(금감원 2026-06-03 자료 대조, 2026-10-09 수정)',
      url: 'https://sonsain.com/knowledge/guide/silson-generations',
      date: '2026-10-09'
    },
    shinail5: {
      name: '신아일보 — 5세대 실손 실제 보험료 인하폭(9개 손보사, 2026-05-18)',
      url: 'https://www.shinailbo.co.kr/news/articleView.html?idxno=5021796',
      date: '2026-05-18'
    },
    raon5: {
      name: '라온뉴스 — 5세대 실손보험 10개 손보사 비교(2026-07-21)',
      url: 'https://www.raonnews.com/news/article.html?no=59665',
      date: '2026-07-21'
    },
    kcdSimple: {
      name: '금융위원회 실손보험정보 공공데이터 — 유병력자 실손보험 보험료 비교(기준일 2026-07-01)',
      url: 'https://kcd.epostphone.kr/insurance/simple',
      date: '2026-07-01'
    },
    fview5: {
      name: '금융뷰 — 5세대 실손보험료 비교(생·손보협회 공시 2026-09-01 기준)',
      url: 'https://finance.life2guide.com/news/silson-5th-generation-premium-guide/',
      date: '2026-09-01'
    },
    banksaladSilson: {
      name: '뱅크샐러드 — 실손보험 1~5세대 정리(2026-11-20 수정)',
      url: 'https://www.banksalad.com/articles/%EB%B3%B4%ED%97%98-%EC%8B%A4%EB%B9%84%EB%B3%B4%ED%97%98-%EC%8B%A4%EC%86%90%EB%B3%B4%ED%97%98-%EC%84%B8%EB%8C%80%EB%B3%84-%EB%B9%84%EA%B5%90',
      date: '2026-11-20'
    },
    yna5: {
      name: '연합뉴스 — 5세대 실손 출시 전망(2026-04-25)',
      url: 'https://www.yna.co.kr/view/AKR20260425047400002',
      date: '2026-04-25'
    },
    fins5: {
      name: '보험매일 — 5세대 실손 16개사 판매 명단(2026-05-10)',
      url: 'http://www.fins.co.kr/news/articleView.html?idxno=108477',
      date: '2026-05-10'
    },
    moneymentor: {
      name: '머니멘토 — 암보험 비교 2026(보험다모아 2026-11-14 조회, 남 40세·비갱신 80세만기·20년납·일반암 1,000만원)',
      url: 'https://moneymentor.kr/2025-%ec%95%94-%eb%b3%b4%ed%97%98-%ea%b0%80%ec%9e%85-%ec%99%84%eb%b2%bd-%ea%b0%80%ec%9d%b4%eb%93%9c-%eb%b9%84%ea%b5%90-%ec%88%9c%ec%9c%84-%eb%b3%b4%ec%9e%a5-%ed%95%b5%ec%8b%ac-%ec%a0%95%eb%a6%ac/',
      date: '2026-11-14'
    },
    seominCancer: {
      name: '서민머니 — 암보험 비교 2026(회사별 공시 보험료·가격지수, 40세 남/여 표준 가입 예시)',
      url: 'https://seomin.kr/cancer-insurance-comparison-guide/',
      date: '2026-06-15'
    },
    insjSep: {
      name: '보험저널 — 생보사 암 주요치료비 10년형 비교(2026-09-07)',
      url: 'https://www.insjournal.co.kr/news/articleView.html?idxno=32918',
      date: '2026-09-07'
    },
    insjFeb: {
      name: '보험저널 — 손보사 상급종합병원 암주요치료비 선택 포인트(2026-02-04)',
      url: 'https://www.insjournal.co.kr/news/articleView.html?idxno=30131',
      date: '2026-02-04'
    },
    insjJan2: {
      name: '보험저널 — 1월 손보사 2대 주요치료비 비교(2026-01-15)',
      url: 'https://www.insjournal.co.kr/news/articleView.html?idxno=29751',
      date: '2026-01-15'
    },
    insjJan: {
      name: '보험저널 — 1월 손보사 신상품(케어더블암치매보험·10억주는암정기보험, 2026-01-12)',
      url: 'https://www.insjournal.co.kr/news/articleView.html?idxno=29710',
      date: '2026-01-12'
    },
    khan: {
      name: '경향신문 — 진화하는 암보험(중입자·전이암·선지급, 2026-02-04)',
      url: 'https://www.khan.co.kr/article/202602040600081',
      date: '2026-02-04'
    },
    banksaladSimple: {
      name: '뱅크샐러드 — 유병자보험 가입 조건·고지의무(2026-07-20)',
      url: 'https://www.banksalad.com/articles/%EB%B3%B4%ED%97%98-%EC%9C%A0%EB%B3%91%EC%9E%90%EB%B3%B4%ED%97%98-%EA%B0%80%EC%9E%85%EC%A1%B0%EA%B1%B4-%EA%B3%A0%EC%A7%80%EC%9D%98%EB%AC%B4',
      date: '2026-07-20'
    },
    nexusSimple: {
      name: '넥서스 금융 브리핑 — 간편심사보험과 일반심사보험의 보험료·보장(금감원 2024 자료 포함, 2026-08-30)',
      url: 'https://nexusfmi.com/research/simplified-issue-insurance-cost-coverage',
      date: '2026-08-30'
    },
    finplan: {
      name: '핀플랜 — 유병자 간편심사 보험(3.2.5·3.5.5·3.10.5) vs 일반 건강보험(2026-12-11)',
      url: 'https://finplan-lab.tistory.com/103',
      date: '2026-12-11'
    },
    kb3n5: {
      name: 'KB손해보험 3N5 슬기로운 간편건강보험(무배당)(26.08) 안내',
      url: 'https://e-kinsu.co.kr/easyhealth/',
      date: '2026-10-27'
    },
    meritzSimple: {
      name: '메리츠화재 통합간편건강보험2607 안내',
      url: 'https://minsure.co.kr/simple/',
      date: '2026'
    },
    samsungThefit: {
      name: '삼성화재 — 간편심사 보험은 일반심사 보험과 무엇이 다른가요?(2026-11-17)',
      url: 'https://www.samsungfire.com/insurance/html/thefit/thefit_insurance_info_25.html',
      date: '2026-11-17'
    },
    hwMerge: {
      name: '인사이트코리아 — 한화손보·캐롯 합병 완료(2025-10-13)',
      url: 'https://www.insightkorea.co.kr/news/articleView.html?idxno=233434',
      date: '2025-10-13'
    },
    hwDirectList: {
      name: 'getcash — 손해보험사 다이렉트 자동차보험 공식 사이트·연락처(2026-08-17)',
      url: 'https://getcash.kr/direct-car-insurance-official-sites/',
      date: '2026-08-17'
    },
    iinfoMile: {
      name: '아이인포 — 자동차보험 마일리지 할인 비교(2026년 공시, 2026-11-20)',
      url: 'https://blog.iinfo.kr/car/car-insurance-mileage-discount/',
      date: '2026-11-20'
    },
    samMile: {
      name: '삼성화재 다이렉트 착 — 마일리지 할인 특약(2026-04-11 보험시작일 기준)',
      url: 'https://directanycar.co.kr/m/mall/MP030102_001.html',
      date: '2026-04-11'
    },
    dbMile: {
      name: 'DB손해보험 다이렉트 — 주행거리 할인특약(2026-11-01 보험시작일 기준)',
      url: 'https://m.directdb.co.kr/comm/bnf/evt/atarcDstTtyView.do?pageDvn=trvDstc',
      date: '2026-11-01'
    },
    kbDirect: {
      name: 'KB다이렉트 자동차보험 — 할인특약 안내(2026-12-08 심의)',
      url: 'https://direct.kbinsure.co.kr/home/app/views/common/DS03_COMN_4012M.html',
      date: '2026-12-08'
    },
    meritzDirect: {
      name: '메리츠화재 다이렉트 자동차보험 — 할인특약 안내',
      url: 'https://meritz-directcar.com/',
      date: '2026'
    },
    driveUbi: {
      name: '더드라이브 — 자동차보험 5개사 안전운전 할인율 비교(2026-12-07)',
      url: 'https://thedrive.co.kr/news/newsview.php?ncode=1065606588377100',
      date: '2026-12-07'
    },
    finote: {
      name: 'Finote — 자동차보험 할인특약 2026(2026-12-17)',
      url: 'https://finote.kr/car-insurance-discount-riders-2026/',
      date: '2026-12-17'
    },
    carBrief: {
      name: '카브리프 — 자동차보험 할인 특약 총정리(현대해상·하나손보, 2026-11-29)',
      url: 'https://car-brief.com/%ec%9e%90%eb%8f%99%ec%b0%a8%eb%b3%b4%ed%97%98-%ed%95%a0%ec%9d%b8-%ed%8a%b9%ec%95%bd-2/',
      date: '2026-11-29'
    },
    kpubTerms: {
      name: '손해보험협회 — 자동차보험 할인형 특별약관 조회',
      url: 'https://kpub.knia.or.kr/carInsuranceDisc/specialTerms/specialTerms.do',
      date: '공시'
    },
    einmarketFaq: {
      name: '보험다모아 — 자주하는 질문(20년 초과 차량·업무용·영업용 제한)',
      url: 'https://www.e-insmarket.or.kr/m/faq/faqList.knia',
      date: '공시'
    },
    compare20: {
      name: '생활정보가이드 — 보험다모아와 플랫폼 비교·추천 2.0 차이(2026-11-13)',
      url: 'https://life.guidejung.com/p/car-insurance-compare-sites/',
      date: '2026-11-13'
    },
    directList2: {
      name: '자동차보험 회사 종류 10곳(2026-05-17)',
      url: 'https://normen.co.kr/%EC%9E%90%EB%8F%99%EC%B0%A8%EB%B3%B4%ED%97%98%ED%9A%8C%EC%82%AC-%EC%88%9C%EC%9C%84/',
      date: '2026-05-17'
    },
    aaro: {
      name: 'AARO — 유병자보험 간편심사 vs 일반보험 보험료 비교(2026-03)',
      url: 'https://www.aaro.kr/4389/',
      date: '2026-03-17'
    },
    bohumnote: {
      name: '복함노트 — 5세대 실손보험 vs 유병자 실손보험 차이(월 보험료 예시)',
      url: 'https://bohumnote.com/insurance-note/5%ec%84%b8%eb%8c%80-%ec%8b%a4%ec%86%90%eb%b3%b4%ed%97%98-vs-%ec%9c%a0%eb%b3%91%ec%9e%90-%ec%8b%a4%ec%86%90%eb%b3%b4%ed%97%98-%ec%b0%a8%ec%9d%b4%ef%bd%9c%ec%9e%85%ec%9b%90%c2%b7%ed%86%b5%ec%9b%90/',
      date: '2026'
    }
  };

  /* ---------- 보험사 목록 (2026-12 기준 영업·명칭 확인) ---------- */
  var companies = [
    /* ================= 손해보험사 ================= */
    {
      id: 'samsungfire', name: '삼성화재', short: '삼성', type: '손보', color: '#2563eb',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 40세 남 14,828원(2026-05-18) · 4세대 대비 42.9% 인하.',
      cancer: { product: '무배당 삼성화재 다이렉트 착!easy 암보험(2601.5)', note: '자동갱신형 · 일반고지 40세 남 11,225 / 여 18,895원, 간편고지 13,785 / 22,025원(공시 예시). 다이렉트 온라인 가입.' },
      health: { product: '무배당 삼성화재 건강보험 THE FIT 4180(2610.1)', note: '3대질병 진단·수술 납입면제, 간편고지(315·5) 운영. 암·뇌·심혈관 중심 설계.' },
      simple: 'THE FIT 간편고지(315·5 기준) · 상품별 3.0.5~3.10.5',
      auto: { name: '삼성화재 다이렉트 착', mileageMax: 42, noClaim: 17.1, ubi: 23.1, child: 23.2, device: 4.6, cmSaving: 21.1, summary: '마일리지 1천km 40%(전기·수소 42%) / 5천km 23%(27%) / 1만km 12%(17%) · 무사고 3년+ 최대 17.1% · TMAP 최대 23.1%(2026-11-11~) · 자녀 0.1~23.2%(태아~만18세) · 내장형 블랙박스 3.1~4.6%(차령 5년 미만) · 첨단안전장치 0.1~13.4% · 자사 오프라인 대비 평균 21.1% 저렴' },
      official: { home: 'https://www.samsungfire.com', direct: 'https://direct.samsungfire.com', directLabel: '삼성화재 다이렉트 착' },
      pros: '자동차보험 점유율 1위·보상망 넓음. 5세대 실손 인하율(42.9%)이 손보사 중 가장 큼. 자동차 다이렉트가 자사 오프라인 대비 평균 21.1% 저렴.',
      cautions: '5세대 실손 보험료 절대액은 농협손보 등보다 높은 편(14,828원 vs 11,171원, 40세 남). 암보험은 갱신형 중심이라 갱신 시 보험료 인상 확인 필요.'
    },
    {
      id: 'hyundai', name: '현대해상', short: '현대', type: '손보', color: '#0284c7',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 4세대 대비 34.9% 인하.',
      cancer: { product: '무배당 현대해상두배받는암보험(Hi2601) · 케어더블암치매보험', note: '두배받는암보험 40세 남 17,267원(3종)/53,305원(1종), 여 21,019/45,475원(공시 예시). 암주요치료비에 국립암센터 포함, 선지급 최대 70%.' },
      health: { product: '무배당 현대해상 골든타임수술종합보험(연만기갱신형)(Hi2601) · 내삶엔(3N) 맞춤간편보험', note: '2대 주요치료비는 심뇌혈관 질환 기준·특정급여치료 포함, 연 3천만원(2Q패스). 간편심사는 입원·수술 고지기간을 분리한 35가지 유형.' },
      simple: '내삶엔(3N) 맞춤간편보험 — 35가지 가입 유형(입원·수술 고지 분리)',
      auto: { name: '하이카 다이렉트', mileageMax: 45.9, noClaim: 16.1, ubi: 27.0, child: 17.0, device: 24.1, cmSaving: null, summary: '마일리지 3천km 36.3%(커넥티드 37.1%) / 5천km 29.3% / 1만km 17.8% / 1.8만km 2.2%, 1천km 커넥티드 45.9% · 무사고 16.1~10.8%(3년+) · 티맵 27.0% / 네이버 26.3% · 자녀 태아 15%(부부·1인)/2명 17%, 1~6세 9% · 블랙박스 2.0~6.5% · 첨단안전장치 0.1~24.1%' },
      official: { home: 'https://www.hi.co.kr', direct: 'https://direct.hi.co.kr', directLabel: '하이카 다이렉트' },
      pros: '자녀 할인(태아 15%, 2명 17%)과 네이버지도 안전운전(26.3%), 커넥티드 마일리지(최대 45.9%)가 강점. 암주요치료비 선지급 최대 70%로 업계 최고 수준.',
      cautions: '안전운전·자녀 할인은 운전자 범위(부부·1인 한정)에 따라 크게 달라짐. 5세대 실손 40세 남 보험료 절대액 확인 필요.'
    },
    {
      id: 'db', name: 'DB손해보험', short: 'DB', type: '손보', color: '#059669',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 4세대 대비 33.5% 인하.',
      cancer: { product: '무배당 New I’mOK 암보험2605 · 참좋은암보험2605(CM)', note: '참좋은암보험2605(CM) 40세 남 7,985 / 여 13,915원(공시 예시). New I’mOK 암보험은 1~7종, 해약환급금 미지급형·실버형 운영.' },
      health: { product: '2대 주요치료비(순환계질환 3~5종) · 참좋은훼밀리더블플러스', note: '2대 주요치료비는 순환계질환(3~5종) 기준·특정급여치료 포함, 일반병원 2천만원. 간편심사 3.10.10 등 운영.' },
      simple: '간편심사 3.10.10(초경증) 중심 · 상품별 3.5.5 등',
      auto: { name: 'DB다이렉트 자동차보험', mileageMax: 46.6, noClaim: 16.5, ubi: 25.4, child: 20.1, device: 7.8, cmSaving: null, summary: '마일리지 1천km 41.8%(30세 이상 승용) / 2천km 34.1% / 5천km 23.8% / 1만km 13.2% / 1.5만km 3.2%, 최대 46.6%(29세 이하 다인승) · 무사고 3년+ 최대 16.5%(2026-08-06~) · TMAP·카카오 25.4% / 네이버 22.4% · 자녀 Baby In Car 최대 20.1%(태아·39세 이하·부부/1인), 0세 8.5% · 블랙박스 0.7~3.6% · 전방충돌 4.8~7.8%' },
      official: { home: 'https://www.idbins.com', direct: 'https://www.directdb.co.kr', directLabel: 'DB다이렉트' },
      pros: '마일리지 할인 구간이 촘촘(1,000~15,000km 500km 단위)하고 최대 46.6%. Baby In Car 자녀 할인 최대 20.1%로 업계 최고 수준.',
      cautions: '자녀 할인은 피보험자 만 39세 이하·부부/1인 한정 조건에서 최대치. 5세대 실손 40세 남 절대 보험료는 중위권.'
    },
    {
      id: 'kb', name: 'KB손해보험', short: 'KB', type: '손보', color: '#d97706',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 4세대 대비 31.2% 인하.',
      cancer: { product: 'KB 9회주는 암보험Plus(무배당)(26.05) · KB 다이렉트 내맘대로 암보험(26.01)', note: 'KB 9회주는 암보험Plus: 암 부위별 최대 9회 반복 보장. 다이렉트 내맘대로 암보험 40세 남 18,370 / 여 37,610원(공시 예시). KB 실버암 간편건강보험Plus(26.01) 운영.' },
      health: { product: 'KB 3N5 슬기로운 간편건강보험(무배당)(26.08) · 5.10.10 플러스건강', note: '3.0.5~3.6.5 간편심사 선택, 무사고 계약전환. 2대 주요치료비는 특정순환계 기준·특정급여치료 포함, 연 3천만원.' },
      simple: '3N5 — 3.0.5 ~ 3.6.5 (3.1.5/3.2.5/3.3.5/3.5.5 등)',
      auto: { name: 'KB다이렉트 자동차보험', mileageMax: 39.5, noClaim: 15.7, ubi: 27.3, child: 14.8, device: 8.6, cmSaving: 19.4, summary: '마일리지 2천km 35.3%(커넥티드 37.7%) / 5천km 26.5%(28.2%) / 1만km 17.3%(20.1%) / 1.5만km 5.4%(9.4%), 최대 39.5%(전기·커넥티드 2천 이하) · 무사고 15.7%(만31~76세) · 티맵 27.3% / 카카오 23.1% / 네이버 20.7% / 커넥티드카 25.8% · 자녀 태아 13.2%(1명)/14.8%(2명) · 블랙박스 5.3%(내장형·22년 이후) · 첨단안전장치 8.6% · 대중교통 10% · 걸음수 7.0% · 자사 오프라인 대비 평균 19.4% 저렴' },
      official: { home: 'https://www.kbinsure.co.kr', direct: 'https://direct.kbinsure.co.kr', directLabel: 'KB다이렉트' },
      pros: '티맵 안전운전 할인 최대 27.3%로 5개사 중 1위. 다이렉트가 자사 오프라인 대비 평균 19.4% 저렴. 3N5로 건강 상태에 맞춘 간편심사 선택 폭이 넓음.',
      cautions: '자녀 할인은 부부·1인 한정 기준이며 가족 한정 등에서는 요율이 낮아짐. 커넥티드 마일리지·전기차 조건 확인 필요.'
    },
    {
      id: 'meritzfire', name: '메리츠화재', short: '메리츠', type: '손보', color: '#dc2626',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 40세 남 13,350원(2026-05-18), 4세대 대비 30.8% 인하.',
      cancer: { product: '무배당 메리츠 또 걸려도 또 받는 암보험(세만기·연만기)2601 · 10억주는암정기보험', note: '세만기형 40세 남 75,886원(1종)/96,727원(2종), 연만기형 16,900원~. 10억주는암정기보험: 4기 암 최대 10억, 40세 남 60세만기 전기납 월 30,350원. 암주요치료비 연 4천만원·선지급 50%.' },
      health: { product: '무배당 메리츠 통합간편건강보험(세만기형)2607 · 올바른 바로보장 종합보험2607', note: '통합간편심사형 3.0.5~3.10.5. 2대 주요치료비 뇌·허혈성 질환 기준, 연 3천만원, 권역심뇌센터 보장.' },
      simple: '통합간편심사 3.0.5 ~ 3.10.5 + 355 입원·수술고지형',
      auto: { name: '메리츠 다이렉트 자동차보험', mileageMax: 47, noClaim: 20, ubi: 14, child: 10, device: 10, cmSaving: null, summary: '마일리지 3천km 이하 47%(업계 최고 수준) · 무사고 3년 20%(업계 최고) · 자녀 만7세 이하 5~10% · 블랙박스 4~10% · 차선이탈 9.3% / 전방충돌 3~4.3% · UBI(티맵 86점+) 5~14%' },
      official: { home: 'https://www.meritzfire.com', direct: 'https://meritz-directcar.com', directLabel: '메리츠 다이렉트 자동차보험' },
      pros: '자동차 주행거리(3천km 47%)·무사고(20%) 할인율이 업계 최고. 통합간편건강보험은 3.0.5~3.10.5로 유병 이력별 선택 폭이 넓음.',
      cautions: '암보험 공시 예시는 상품·종별 보장 차이가 커 단순 비교 금지. 자동차 UBI 최대 14%는 티맵 86점 이상 조건.'
    },
    {
      id: 'hanwhafire', name: '한화손해보험', short: '한화', type: '손보', color: '#ea580c',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 40세 남 13,807원(2026-05-18), 4세대 대비 33.7% 인하. 캐롯 브랜드를 흡수(2025-10-01).',
      cancer: { product: '한화 다이렉트 내가고른 암보험 2604 · 한화 100세 암치료보장보험 2604', note: '다이렉트 내가고른 암보험 40세 남 35,573원(2종 세만기)/12,490원(1종 연만기), 여 33,052/17,006원(공시 예시). 보험다모아 40세 남 16,012원으로 조회된 상품.' },
      health: { product: '한화 더건강한 종합보험 시리즈', note: '2대 주요치료비: 뇌·허혈성 질환 기준, 연 3천만원, 권역심뇌센터 보장.' },
      simple: '상품별 간편심사 운영(3.2.5·3.5.5 등) — 청약서 고지기간 확인',
      auto: { name: '한화손해보험 CM · 캐롯 브랜드', mileageMax: 30, noClaim: null, ubi: null, child: null, device: null, cmSaving: null, summary: '캐롯 퍼마일(주행거리 기반) — 연 1만km 이하 운전자 최대 30% 이상 할인. 한화 CM 세부 특약 할인율은 공시 확인 필요.' },
      official: { home: 'https://www.hwgeneralins.com', direct: 'https://www.carrotins.com', directLabel: '캐롯손해보험(한화 브랜드)' },
      pros: '한화손보가 캐롯을 흡수합병(2025-10-01)해 CM·TM·대면 채널을 모두 갖춤. 캐롯 퍼마일은 주말·단거리 운전자에게 유리.',
      cautions: '캐롯은 법인 소멸 후 한화손보의 디지털 브랜드. 한화 CM 세부 할인율은 공식 견적에서 확인 필요.'
    },
    {
      id: 'heungkukfire', name: '흥국화재', short: '흥국', type: '손보', color: '#7c3aed',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 40세 남 16,613원(2026-05-18), 4세대 대비 27.0% 인하(손보사 중 인하폭 최소).',
      cancer: { product: '무배당 흥Good 모두 담은 암보험 PLUS(26.05)·PLUS(26.09)', note: '암 진단비·수술비·입원·통원, 전이암, 최대 8회 암진단비. 40세 남 1종 120,950원 / 2종 30년갱신 36,980원(공시 예시).' },
      health: { product: 'The건강한 0550종합 · 흥Good 고당지 3.10.5 간편종합', note: '2대 주요치료비: 순환계질환 기준, 일반 2천만원. 종합보험 암주요치료비 한도 일반 3천/6백만원, 원자력병원 서울·부산 보장.' },
      simple: '상품별 3.10.5 등 — 고당지(고혈압·당뇨·지질) 3.10.5 간편종합 운영',
      auto: { name: '흥국화재 다이렉트 자동차보험', mileageMax: 37, noClaim: null, ubi: null, child: null, device: null, cmSaving: null, summary: '마일리지 5,000km 이하 36~37% · 그 외 특약 할인율은 공시 확인 필요.' },
      official: { home: 'https://www.heungkukfire.co.kr', direct: 'https://direct.heungkukfire.co.kr', directLabel: '흥국화재 다이렉트' },
      pros: '주행거리 5천km 할인율이 높은 편(36~37%). 원자력병원(서울·부산)을 기본 보장에 포함한 암주요치료비.',
      cautions: '5세대 실손 인하폭(27.0%)이 손보사 중 가장 작음. 자동차 할인율 세부 정보는 공시 확인 필요.'
    },
    {
      id: 'lotteins', name: '롯데손해보험', short: '롯데', type: '손보', color: '#be123c',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 40세 남 23,321원 / 여 31,697원(2026-07-21, 10개 손보사 중 최고).',
      cancer: { product: '무배당 let:care 종합암보험(88플러스원)(2604) · (무) 암보험(2604)', note: 'let:care 종합암보험 40세 남 44,840원(1종)/32,780원(2종), 여 37,020/29,720원(공시 예시).' },
      health: { product: 'let:care 1540종합', note: '암주요치료비Ⅱ 3천만원(일반병원 기준).' },
      simple: '상품별 간편심사 운영 — 청약서 고지기간 확인',
      auto: { name: '롯데손해보험 다이렉트(alice)', mileageMax: null, noClaim: null, ubi: null, child: null, device: null, cmSaving: null, summary: '롯데카드 연계 할인·다이렉트 전용 사이트 운영. 세부 특약 할인율은 공시 확인 필요.' },
      official: { home: 'https://www.lotteins.co.kr', direct: 'https://alice.lotteins.co.kr', directLabel: '롯데손해보험 다이렉트(alice)' },
      pros: 'let:care 종합암보험의 가격지수(86.4 남/85.4 여)가 우수. 롯데카드 연계 할인.',
      cautions: '5세대 실손 보험료가 10개 손보사 중 가장 높음(40세 남 23,321원, 농협손보의 약 2.1배). 2026년 공개매각 진행 중.'
    },
    {
      id: 'hanainsure', name: '하나손해보험', short: '하나', type: '손보', color: '#0d9488',
      silson5: false, silsonNote: '5세대 실손 판매 16개사 명단에 없음(2026-05 기준).',
      cancer: { product: '무배당 하나더퍼스트 암보험(다이렉트)(2601) · 하나더스마트 바로받는 간편 암보험(2604)', note: '하나더퍼스트 다이렉트 40세 남 9,619 / 여 15,689원. 3.5.5 간편 15,140 / 23,254원, 3.2.5 간편 18,809 / 27,125원(공시 예시).' },
      health: { product: '하나더퍼스트 5N5건강 · 종합병원 암주요치료비Ⅱ', note: '5N5(3.0.5~3.5.5 등) 간편심사. 암주요치료비 3천만원(종합병원 기준).' },
      simple: '5N5 — 3.0.5 ~ 3.5.5 · 3.2.5/3.5.5 간편 암보험 운영',
      auto: { name: '하나손해보험 다이렉트 자동차보험', mileageMax: null, noClaim: null, ubi: 22.6, child: null, device: null, cmSaving: null, summary: 'TMAP 안전운전 최대 22.6%(5개사 비교). 그 외 할인율은 공시 확인 필요.' },
      official: { home: 'https://www.hanainsure.co.kr', direct: null, directLabel: '' },
      pros: '간편 암보험(3.2.5·3.5.5)을 다이렉트로 운영하고 하나은행·하나카드 연계 할인이 있음. 티맵 할인 22.6%.',
      cautions: '5세대 실손 미판매. 자동차 다이렉트 전용 사이트 없이 대표 홈페이지에서 가입.'
    },
    {
      id: 'axa', name: 'AXA손해보험', short: 'AXA', type: '손보', color: '#1d4ed8',
      silson5: false, silsonNote: '5세대 실손 판매 16개사 명단에 없음.',
      cancer: { product: '공시실/홈페이지 확인 필요', note: '자동차 다이렉트 중심 외국계 손보사. 암보험 판매 여부·보험료는 공식 공시 확인 필요.' },
      health: { product: '공시실/홈페이지 확인 필요', note: '건강·종합보험은 공식 공시 확인 필요.' },
      simple: '공시 확인 필요',
      auto: { name: 'AXA 다이렉트 자동차보험', mileageMax: 49.6, noClaim: null, ubi: null, child: null, device: null, cmSaving: null, summary: '마일리지 2천km 40.6~49.6% / 5천km 31.6~41.8% / 1만km 18.1~30.4% / 2.3만km 3.0~17.6%(2026-10-25~). 최고치는 하이브리드·전기·수소차 + 커넥티드 특약 조건.' },
      official: { home: 'https://www.axa.co.kr', direct: 'https://www.axa.co.kr/cui/', directLabel: 'AXA 다이렉트' },
      pros: '주행거리 할인 최대 49.6%(조건부)로 업계 최고 수준, 할인 상한 구간도 2.3만km까지 넓음.',
      cautions: 'AXA는 후할인이라도 가입 때 약정한 거리를 넘으면 할인받을 수 없음 → 약정 거리를 넉넉하게. 암·건강보험 취급 여부 확인 필요.'
    },
    {
      id: 'carrot', name: '캐롯손해보험', short: '캐롯', type: '손보', color: '#65a30d',
      silson5: false, silsonNote: '2025-10-01 한화손해보험에 흡수합병 — 별도 법인 소멸, "한화손보 캐롯" 디지털 브랜드로 존속.',
      cancer: { product: '한화손해보험 상품으로 안내', note: '별도 상품 없음 — 한화손해보험 암보험 참고.' },
      health: { product: '한화손해보험 상품으로 안내', note: '—' },
      simple: '—',
      auto: { name: '캐롯 퍼마일 자동차보험', mileageMax: 30, noClaim: null, ubi: null, child: null, device: null, cmSaving: null, summary: '주행거리(km) 기반 퍼마일 — 연 1만km 이하 운전자 최대 30% 이상 절감. 3세대 캐롯 플러그(충격 감지·긴급출동).' },
      official: { home: 'https://www.carrotins.com', direct: 'https://www.carrotins.com', directLabel: '캐롯손해보험(한화 브랜드)' },
      pros: '재택·주말·단거리 운전자는 km당 과금으로 절감 가능. 앱 기반 가입·청구.',
      cautions: '법인은 한화손보로 합병됨(계약·보장은 유지). 장거리 운전자는 일반 주행거리 후할인 상품이 유리할 수 있음.'
    },
    {
      id: 'nhfire', name: 'NH농협손해보험', short: '농협손보', type: '손보', color: '#15803d',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05-06~). 40세 남 11,171원 / 여 11,525원(2026-07-21) — 10개 손보사 중 최저.',
      cancer: { product: 'NEW든든한암보험2604 · 굿스타트건강', note: '40세 남 세만기형 184,602원(공시 예시 — 고보장·환급형 성격). 굿스타트건강: 암주요치료비Ⅱ 3천만원.' },
      health: { product: '굿스타트건강', note: '암주요치료비Ⅱ 3천만원(종합병원 이상).' },
      simple: '공시 확인 필요',
      auto: { name: '자동차보험 미취급', mileageMax: null, noClaim: null, ubi: null, child: null, device: null, cmSaving: null, summary: 'NH농협손보는 자동차보험을 취급하지 않음(다이렉트 10개사 명단 외).' },
      official: { home: 'https://www.nhfire.co.kr', direct: null, directLabel: '' },
      pros: '5세대 실손 보험료가 10개 손보사 중 최저(40세 남 11,171원). 유병력자 실손(간편가입헤아림)도 40세 남 19,561원으로 최저.',
      cautions: '자동차보험 미취급. 암보험 공시 예시는 보장·환급 구조가 달라 단순 가격 비교 주의.'
    },

    /* ================= 생명보험사 ================= */
    {
      id: 'samsunglife', name: '삼성생명', short: '삼성생명', type: '생보', color: '#1e40af',
      silson5: true, silsonNote: '5세대 실손 판매(생보 7개사). 유병력자 실손 40세 남 31,170 / 여 40,740원(2026-07-01).',
      cancer: { product: '삼성 인터넷 비갱신암보험 · 삼성 New올인원 암보험(2404) · 삼성 암치료플러스종신보험', note: '인터넷 비갱신암보험 40세 남 45,900원(공시 90세만기·20년납·주계약 600만 기준). 암주요치료비 일반암 1,000만 / 유사암 200만, 중입자방사선 특약 최초 도입.' },
      health: { product: '삼성 1540 청춘대표', note: '암주요치료비 일반암 1,000만·유사암 200만(2026-09 기준). 암치료플러스종신보험은 사망보장에 암 치료보장 결합.' },
      simple: '삼성 간편실손의료비보장보험(2601) · 간편가입암보험(3.2.5 등)',
      auto: null,
      official: { home: 'https://www.samsunglife.com', direct: null, directLabel: '' },
      pros: '생보사 1위, 중입자방사선 특약을 최초로 도입. 암주요치료비에 상급종합병원·국립암·원자력병원(서울·부산)·지역암센터 포함.',
      cautions: '암주요치료비 연간 한도(일반암 1,000만/유사암 200만)는 생보사 중 낮은 편. 5세대 실손은 전속 설계사 중심 판매(GA 제한).'
    },
    {
      id: 'hanwhalife', name: '한화생명', short: '한화생명', type: '생보', color: '#f97316',
      silson5: true, silsonNote: '5세대 실손 판매(생보 7개사).',
      cancer: { product: '한화생명 e암보험(비갱신형) · 시그니처 암보험 3.0 · Need AI 암보험', note: 'e암보험(비갱신형, 비흡연체형) 40세 남 10,360원(보험다모아 2026-11-14, 1,000만·80세만기·20년납). 시그니처 암보험 3.0·간편가입(325) 운영. 선별급여 암주요치료보장S특약Ⅱ 출시.' },
      health: { product: '한화생명 시그니처H 통합 · 시그니처 암치료비보험', note: '암주요치료비 일반암 3,000만·유사암 600만(일반·상급종합병원 동일), 간편심사형 합산 보험료 남녀 최저(2026-09).' },
      simple: '간편가입 시그니처 암보험 3.0(325) · 간편가입 Need AI 암보험',
      auto: null,
      official: { home: 'https://www.hanwhalife.com', direct: null, directLabel: '' },
      pros: '암주요치료비 한도(3천/6백만)와 의료기관 범위(상급종합·국립암·원자력·지역암센터)가 넓고, 간편심사형 보험료가 남녀 모두 최저(2026-09).',
      cautions: '암주요치료비 항암호르몬치료는 포함형, 상품별 감액기간·납입면제 조건 확인 필요.'
    },
    {
      id: 'kyobo', name: '교보생명', short: '교보', type: '생보', color: '#b45309',
      silson5: true, silsonNote: '5세대 실손 판매(생보 7개사).',
      cancer: { product: '교보통합암보험 · 교보마이플랜건강보험 · 교보간편가입암보험', note: '교보통합암보험: 11개 부위별 최대 11회 반복 보장. 마이플랜건강보험: 암주요치료비 일반암·유사암 각 4,000만원(생보사 최고 한도), 항암호르몬·국립암 보장 없음.' },
      health: { product: '교보밸런스건강보험(무배당)', note: '3040세대용 — 사망보장(100세) + 3대질병 진단·치료·수술 특약. 암주요치료비 최대 10년 보장.' },
      simple: '교보간편가입암보험 · 교보간편암평생보장보험',
      auto: null,
      official: { home: 'https://www.kyobo.com', direct: null, directLabel: '' },
      pros: '암주요치료비 한도가 일반암·유사암 각 4,000만원으로 생보사 최고(2026-09). 통합암보험은 부위별 최대 11회 반복 보장.',
      cautions: '항암호르몬치료·국립암·원자력병원·지역암센터 보장이 없음(2026-09 기준).'
    },
    {
      id: 'shinhanlife', name: '신한라이프', short: '신한라이프', type: '생보', color: '#2563eb',
      silson5: false, silsonNote: '5세대 실손 판매 생보 7개사 명단에 없음.',
      cancer: { product: '신한SOL암보험(해약환급금 미지급형) · 케어받는 암보험', note: '신한SOL암보험 40세 남 9,590원(보험다모아 2026-11-14, 1,000만·80세만기·20년납) — 조회 15건 중 최저. 케어받는 암보험은 중입자 특약 포함.' },
      health: { product: '신한 케어받는 암보험(갱신형) · 신한생명 건강보험', note: '암주요치료비 일반암 2,000만·유사암 400만, 항암호르몬 300만 한도 특약.' },
      simple: '신한 간편가입 상품군 — 공시 확인 필요',
      auto: null,
      official: { home: 'https://www.shinhanlife.co.kr', direct: null, directLabel: '' },
      pros: '신한SOL암보험(온라인)이 보험다모아 40세 남 비갱신 1,000만 기준 9,590원으로 최저.',
      cautions: '5세대 실손 미판매. 암주요치료비는 상급종합병원·원자력병원 포함, 국립암센터 미포함.'
    },
    {
      id: 'heungkuklife', name: '흥국생명', short: '흥국생명', type: '생보', color: '#9333ea',
      silson5: true, silsonNote: '5세대 실손 판매(생보 7개사).',
      cancer: { product: '흥국생명 다(多)사랑암보험(해약환급금미지급형V2) · 언제나안심암보험2602', note: '다(多)사랑암보험: 최대 3회 암진단비, 비갱신 종신만기. 언제나안심암보험2602 40세 남 123,300원 / 여 88,800원(공시 주계약 600만 기준).' },
      health: { product: '흥국생명 다재다능종합보험', note: '40세 남 26,280원(공시 기준) — 보험가격지수 79.4로 생보 암보험 중 최저 수준(2026-06).' },
      simple: '흥국생명 다(多)사랑암보험 V2 등 — 공시 확인 필요',
      auto: null,
      official: { home: 'https://www.heungkuklife.co.kr', direct: null, directLabel: '' },
      pros: '다재다능종합보험·다(多)사랑암보험의 보험가격지수(79~88)가 우수. 비갱신 종신 구조.',
      cautions: '해약환급금 미지급형은 납입 중 해지 시 환급금 없음 → 환급 구조 확인.'
    },
    {
      id: 'kblife', name: 'KB라이프생명', short: 'KB라이프', type: '생보', color: '#ca8a04',
      silson5: false, silsonNote: '5세대 실손 판매 생보 7개사 명단에 없음.',
      cancer: { product: 'KB 착한암보험 무배당 · 딱좋은 요즘 건강보험', note: '착한암보험(온라인) 40세 남 27,600원(공시 90세만기·20년납·600만 기준). 딱좋은 요즘 건강보험은 중입자 특약 포함.' },
      health: { product: 'KB라이프 암주요치료비 (딱좋은요즘)', note: '일반암 2,000만·유사암 400만. 여성 합산 보험료 16,790원으로 생보 최저(2026-09), 다만 일반암·유사암 모두 1년 감액·상급종합 한도 1,000만/200만.' },
      simple: 'KB라이프 간편심사 — 공시 확인 필요',
      auto: null,
      official: { home: 'https://www.kblife.co.kr', direct: null, directLabel: '' },
      pros: '여성 암주요치료비 합산 보험료가 생보사 중 최저(16,790원), 항암호르몬치료 포함.',
      cautions: '일반암·유사암 모두 감액기간 1년, 상급종합병원 한도가 낮음(1,000만/200만). 5세대 실손 미판매.'
    },
    {
      id: 'miraeasset', name: '미래에셋생명', short: '미래에셋', type: '생보', color: '#0f766e',
      silson5: true, silsonNote: '5세대 실손 판매(생보 7개사).',
      cancer: { product: '온라인 암보험 무배당 · 온라인 더 잘고른 미니암보험', note: '온라인 암보험(해약환급금 없는 유형) 40세 남 10,150원(보험다모아 2026-11-14, 1,000만·80세만기·20년납).' },
      health: { product: '미래에셋 암주요치료비(온라인)', note: '일반암 2,000만·유사암 400만, 항암호르몬 300만 특약, 상급종합·국립암·원자력병원(서울·부산)·건보 일산병원 보장.' },
      simple: '미래에셋 온라인 간편심사 — 공시 확인 필요',
      auto: null,
      official: { home: 'https://www.miraeassetlife.com', direct: null, directLabel: '' },
      pros: '온라인 암보험이 40세 남 10,150원으로 저렴. 의료기관 보장 범위가 넓음(일산병원 포함).',
      cautions: '상급종합병원 암주요치료비 한도 1,000만/600만으로 일반병원(2,000만/400만)과 차이.'
    },
    {
      id: 'nhli', name: 'NH농협생명', short: '농협생명', type: '생보', color: '#16a34a',
      silson5: true, silsonNote: '5세대 실손 판매(생보 7개사). 유병력자 실손 40세 남 26,230 / 여 32,240원(2026-07-01).',
      cancer: { product: '369새로나온NH암보험 · NHe편한암보험 · 행복두배NH통합암보험', note: '369새로나온NH암보험 40세 남 60,000원(방카, 공시 90세·20년·600만). 치료비안심해 2NH건강보험은 암 진단 후 최대 100세까지 매년 지급.' },
      health: { product: '치료비안심해 2NH건강보험', note: '암주요치료비 일반암 3,000만·유사암 600만, 상급종합 2,000만/400만은 합산 한도.' },
      simple: 'NH유병력자실손의료비보험(갱신형) · 공시 확인 필요',
      auto: null,
      official: { home: 'https://www.nhlife.co.kr', direct: null, directLabel: '' },
      pros: '암주요치료비 한도 3천/6백만(일반병원), 감액기간 없음. 유병력자 실손·5세대 실손 모두 판매.',
      cautions: '상급종합병원 한도는 일반병원과 합산 한도. 5세대 실손 전환은 GA 채널 제한 사례 있음.'
    },
    {
      id: 'dongyang', name: '동양생명', short: '동양', type: '생보', color: '#0891b2',
      silson5: true, silsonNote: '5세대 실손 판매(생보 7개사).',
      cancer: { product: '(무)우리WON하는암보험 · 우리WON하는실속하나로암보험', note: '실속하나로암보험 40세 남 14,400원(보험다모아 2026-11-14, 1,000만·80세만기·20년납). 암통합치료비특약: 검사(CT·PET·MRI)부터 표적·면역항암까지.' },
      health: { product: '우리WON하는보장보험 · 암통합치료비특약', note: '암주요치료비 40세 20년납·100세만기: 남성 합산 보험료 20,021원으로 생보 최저(2026-09), 일반암 2,000만·유사암 400만.' },
      simple: '동양생명 간편심사 — 공시 확인 필요',
      auto: null,
      official: { home: null, direct: null, directLabel: '' },
      pros: '남성 암주요치료비 합산 보험료 최저(20,021원). 검사부터 고액 치료까지 통합치료비 구조.',
      cautions: '항암호르몬치료 50만원 특약, 국립암 보장은 있으나 원자력병원 서울만.'
    },
    {
      id: 'dblife', name: 'DB생명', short: 'DB생명', type: '생보', color: '#4d7c0f',
      silson5: true, silsonNote: '5세대 실손 판매(2026-05 기준 보험다모아 5세대 실손 판매사 목록 포함).',
      cancer: { product: 'AI 라이프케어 암보험 · 내가고른 건강보험', note: 'AI 라이프케어 암보험 40세 남 28,800원(공시 90세·20년·600만).' },
      health: { product: '내가고른 건강보험', note: '암주요치료비 일반암 2,000만·유사암 400만, 선지급 70%·최대 700만원(생보 최고), 10년 갱신형.' },
      simple: '내가고른 간편건강보험(3.5.5·3.10.5) 등',
      auto: null,
      official: { home: null, direct: null, directLabel: '' },
      pros: '암주요치료비 선지급 70%(최대 700만원)로 생보사 중 가장 높음. 3.5.5·3.10.5 간편심사 운영.',
      cautions: '암주요치료비는 10년 갱신형, 상급종합·국립암 특약 없음.'
    },
    {
      id: 'kyobolifeplanet', name: '교보라이프플래닛생명', short: '교보라플', type: '생보', color: '#a16207',
      silson5: false, silsonNote: '5세대 실손 판매 명단 외. 교보생명이 2026-10 흡수합병 결정(2027-04 완료 목표).',
      cancer: { product: '비갱신암보험(해약환급금 미지급형, 슈퍼건강체)', note: '보험다모아 2026-11-14: 40세 남 10,800원(슈퍼건강체) / 12,960원(표준체), 1,000만·80세만기·20년납.' },
      health: { product: '온라인 전업 생보 — 건강보험 일부', note: '공시 확인 필요.' },
      simple: '온라인 슈퍼건강체·표준체 구분',
      auto: null,
      official: { home: null, direct: null, directLabel: '' },
      pros: '같은 상품에서 건강체 구분(슈퍼건강체 10,800원 vs 표준체 12,960원)으로 2,160원 차이 — 건강체 할인 폭이 큰 편.',
      cautions: '교보생명 합병 추진 중(2027-04 목표) — 계약은 승계 예정.'
    }
  ];

  /* ---------- 실손 세대별 구조 ---------- */
  var silsonGenerations = [
    {
      gen: '1세대', period: '2009년 9월 이전', alias: '구 실손',
      benefitSelf: '손보 0% / 생보 20% (약관별 상이)', nonBenefitSelf: '손보 0% / 생보 20%',
      renew: '3~5년(자료별 1~5년)', rejoin: '없음(재가입 조항 없음)',
      limit: '약관별 상이',
      discount: '없음',
      note: '자기부담금 거의 없는 100% 보장형. 보험료 부담이 커 선택형 할인 특약(2026-11 시행) 대상.'
    },
    {
      gen: '2세대', period: '2009년 10월 ~ 2017년 3월', alias: '표준화 실손',
      benefitSelf: '10% (상품형에 따라 10~20%)', nonBenefitSelf: '20%',
      renew: '1~3년(선택형Ⅰ 3년, 표준·선택형Ⅱ 1년)', rejoin: '2013-03 이전 없음 / 이후 15년',
      limit: '약관별 상이',
      discount: '없음',
      note: '2009-10 표준약관으로 모든 보험사 보장이 같아짐. 2013-03 이전 계약은 재가입 조항이 없어 2026-11 선택형 할인·계약전환 할인 대상.'
    },
    {
      gen: '3세대', period: '2017년 4월 ~ 2021년 6월', alias: '신실손(착한 실손)',
      benefitSelf: '10% 또는 20%(선택)', nonBenefitSelf: '20% · 3대 비급여 특약 30%',
      renew: '1년', rejoin: '15년',
      limit: '3대 비급여 특약: 도수 등 연 350만원·50회, 비급여 주사제 연 250만원·50회, 비급여 MRI 연 300만원',
      discount: '없음',
      note: '도수치료·체외충격파·증식치료, 비급여 주사제, 비급여 MRI를 특약으로 분리(자기부담 30%).'
    },
    {
      gen: '4세대', period: '2021년 7월 ~ 2026년 5월 5일', alias: '4세대 실손',
      benefitSelf: '주계약(급여) 20% · 통원 Max[20%, 1·2만원]', nonBenefitSelf: '특약(비급여) 입원 30% · 통원 Max[30%, 3만원]',
      renew: '1년', rejoin: '5년(2026-07부터 순차 재가입)',
      limit: '비급여 연 5,000만원, 통원 회당 20만원, 입원 한도 없음',
      discount: '비급여 이용량에 따라 할인·할증(1년 수령액 100/150/300만원 → +100/200/300%, 중증질환 제외)',
      note: '비급여 전체를 특약으로 분리. 5세대 출시 후 신규 판매 중단, 4세대 재가입자는 순차 5세대로 전환.'
    },
    {
      gen: '5세대', period: '2026년 5월 6일 ~ (현재 판매)', alias: '5세대 실손',
      benefitSelf: '입원 20% · 통원 Max[건보 본인부담률, 20%, 1·2만원]',
      nonBenefitSelf: '중증(특약1) 입원 30% · 통원 Max[30%, 3만원] / 비중증(특약2) 입원 50% · 통원 Max[50%, 5만원]',
      renew: '1년', rejoin: '표준약관 제23조(주기 숫자 공시 원문 확인 필요)',
      limit: '중증 연 5,000만원(통원 회당 20만원, 입원 한도 없음, 상급·종합병원 입원 연간 자기부담 상한 500만원 신설) / 비중증 연 1,000만원, 통원 일당 20만원, 병·의원 입원 회당 300만원',
      discount: '중증 제외 · 비중증 할인·할증(특약2 보험금 100/150/300만원 기준 +100/200/300%) + 2년 무사고 할인 10%',
      note: '4세대 대비 약 30%, 1·2세대 대비 50% 이상 저렴. 임신·출산·발달장애 급여 의료비 신규 보장. 비중증에서 근골격계 물리치료(도수치료 등)·체외충격파·비급여 주사제·미등재 신의료기술 제외. 기본형+특약1·특약2 선별가입 가능.'
    }
  ];

  /* ---------- 2026-11 시행 초기 실손 가입자 제도 ---------- */
  var silson2026Nov = {
    title: '2026년 11월 시행 — 초기 실손보험 가입자 부담 경감 제도',
    target: '2013년 3월 이전 계약으로 재가입 조건이 없는 1·2세대 실손 가입자(약 1,700만명)',
    items: [
      { name: '선택형 할인 특약', desc: '기존 1·2세대 계약을 유지하면서 옵션➊ 근골격계 물리치료·체외충격파·비급여 주사제 면책, 옵션➋ 비급여 MRI/MRA 면책, 옵션➌ 자기부담률 20% 상향 중 선택. 전체 옵션 가입 시 약 30~40% 할인(1세대 40%대, 2세대 30%대 예상). 기한 없이 시행.', period: '2026년 11월~ (기한 없음)' },
      { name: '계약전환 할인', desc: '초기 실손 가입자가 5세대로 전환하면 일정 기간 보험료 할인(예시: 5세대 보험료 3년간 50% 할인). 6개월 이내 청약 철회 허용(3개월 내 조건 없음, 이후 무사고 시).', period: '2026년 11월~ 6개월간 시행 후 연장 검토' }
    ],
    source: 'fsc5'
  };

  /* ---------- 실손 보험사별 5세대 (공시 확인 금액) ---------- */
  /* 2026-07-21 보험다모아·손보협회 공시 10개 손보사 40세 기준 (라온뉴스) */
  var silson5_40 = {
    nhfire: { M: 11171, F: 11525, date: '2026-07-21', src: 'raon5', cond: '40세, 5세대 종합형(기본+특약1+2), 월납' },
    lotteins: { M: 23321, F: 31697, date: '2026-07-21', src: 'raon5', cond: '40세, 5세대 종합형(기본+특약1+2), 월납' },
    samsungfire: { M: 14828, F: null, date: '2026-05-18', src: 'shinail5', cond: '40세 남 건강체, 5세대 실손, 월납' },
    meritzfire: { M: 13350, F: null, date: '2026-05-18', src: 'shinail5', cond: '40세 남 건강체, 5세대 실손, 월납' },
    hanwhafire: { M: 13807, F: null, date: '2026-05-18', src: 'shinail5', cond: '40세 남 건강체, 5세대 실손, 월납' },
    heungkukfire: { M: 16613, F: null, date: '2026-05-18', src: 'shinail5', cond: '40세 남 건강체, 5세대 실손, 월납' }
  };

  /* 5세대 실손 공시 보험료 범위 (생·손보협회 공시 2026-09-01 기준, 금융뷰) — [최저, 최고] */
  var silson5Ranges = {
    30: { M: [7482, 17806], F: [8503, 21774] },
    40: { M: [9606, 23321], F: [11525, 31697] },
    50: { M: [14055, 33065], F: [19562, 41570] },
    60: { M: [21000, 53000], F: [22000, 55000], est: true } // 60세는 뱅크샐러드 2026-07 시산(15~17개사)
  };

  /* 5세대 실손 10개 손보사 평균 (신아일보 2026-05-18, 40세 남 건강체) */
  var silson5Avg = {
    avg5: 15277, avg4: 22917, cut: 33.3,
    byCompanyCut: { samsungfire: 42.9, hyundai: 34.9, hanwhafire: 33.7, db: 33.5, nhfire: 32.4, kb: 31.2, meritzfire: 30.8, lotteins: 30.7, heungkukfire: 27.0 }
  };

  /* 유병력자 실손 공시 (금융위 실손보험정보, 기준일 2026-07-01) — 회사별 30/40/50세 [최저,최고] (다이렉트·일반 범위) */
  var simpleSilson = {
    nhfire:      { 30: { M: [19325, 19325], F: [27145, 27145] }, 40: { M: [19561, 19561], F: [26976, 26976] }, 50: { M: [26402, 26402], F: [36748, 36748] } },
    shinhanEZ:   { 30: { M: [19659, 19659], F: [22048, 22048] }, 40: { M: [22486, 22486], F: [27114, 27114] }, 50: { M: [29178, 29178], F: [44424, 44424] } },
    nhli:        { 30: { M: [20100, 20100], F: [22620, 22620] }, 40: { M: [26230, 26230], F: [32240, 32240] }, 50: { M: [38600, 38600], F: [53320, 53320] } },
    lotteins:    { 30: { M: [20926, 20926], F: [24915, 24915] }, 40: { M: [25070, 25070], F: [32643, 32643] }, 50: { M: [32179, 32179], F: [48145, 48145] } },
    heungkukfire:{ 30: { M: [22936, 22936], F: [34324, 34324] }, 40: { M: [28503, 28503], F: [42214, 42214] }, 50: { M: [37477, 37477], F: [48363, 48363] } },
    samsunglife: { 30: { M: [24200, 24200], F: [31370, 31370] }, 40: { M: [31170, 31170], F: [40740, 40740] }, 50: { M: [36180, 36180], F: [54890, 54890] } },
    meritzfire:  { 30: { M: [24638, 24638], F: [32831, 32831] }, 40: { M: [29563, 29563], F: [42581, 42581] }, 50: { M: [35112, 35112], F: [48059, 48059] } },
    hyundai:     { 30: { M: [25237, 25237], F: [31074, 31074] }, 40: { M: [31123, 31123], F: [36744, 36744] }, 50: { M: [36556, 36556], F: [49434, 49434] } },
    hanwhafire:  { 30: { M: [25341, 25341], F: [34189, 34189] }, 40: { M: [30567, 30567], F: [38447, 38447] }, 50: { M: [33812, 33812], F: [45046, 45046] } },
    kb:          { 30: { M: [26386, 27614], F: [34133, 35719] }, 40: { M: [29017, 30364], F: [46552, 48715] }, 50: { M: [36438, 38132], F: [48962, 51237] } },
    db:          { 30: { M: [27359, 29086], F: [36057, 38333] }, 40: { M: [35902, 38168], F: [50882, 54093] }, 50: { M: [40342, 42889], F: [54141, 57558] } },
    samsungfire: { 30: { M: [30273, 31609], F: [39548, 41292] }, 40: { M: [40682, 42476], F: [55665, 58119] }, 50: { M: [41379, 43204], F: [64258, 67092] } }
  };

  /* 암보험 공시 기준 (보험다모아 2026-11-14 조회: 남 40세·비갱신 80세만기·20년납·일반암 1,000만원·월납) */
  var cancerDisclosure40M = {
    shinhanlife: { premium: 9590, product: '신한SOL암보험(무배당, 해약환급금 미지급형)', src: 'moneymentor' },
    miraeasset: { premium: 10150, product: '미래에셋생명 온라인 암보험(해약환급금 없는 유형)', src: 'moneymentor' },
    hanwhalife: { premium: 10360, product: '한화생명 e암보험(비갱신형, 비흡연체형)', src: 'moneymentor' },
    kyobolifeplanet: { premium: 10800, product: '교보라이프플래닛 비갱신암보험(해약환급금 미지급형, 슈퍼건강체)', src: 'moneymentor' },
    dongyang: { premium: 14400, product: '동양생명 우리WON하는실속하나로암보험', src: 'moneymentor' },
    hanwhafire: { premium: 16012, product: '한화손보 다이렉트 내가고른 암보험', src: 'moneymentor' }
  };
  var cancerRange40M = { lo: 9590, hi: 16012, count: 15, online: 14 };

  /* 암보험 회사별 공시 예시 (서민머니 2026-06-15, 40세 남/여 표준 가입 예시 — 보장·조건 상이) */
  var cancerExamples = [
    { company: '삼성화재', product: '다이렉트 착!easy 암보험(2601.5) 자동갱신형·일반고지', M: 11225, F: 18895, type: '갱신', src: 'seominCancer' },
    { company: '삼성화재', product: '다이렉트 착!easy 암보험(2601.5) 자동갱신형·간편고지', M: 13785, F: 22025, type: '간편', src: 'seominCancer' },
    { company: '현대해상', product: '두배받는암보험(Hi2601) 3종', M: 17267, F: 21019, type: '세만기', src: 'seominCancer' },
    { company: '현대해상', product: '두배받는암보험(Hi2601) 1종', M: 53305, F: 45475, type: '세만기', src: 'seominCancer' },
    { company: 'DB손해보험', product: '참좋은암보험2605(CM)', M: 7985, F: 13915, type: 'CM', src: 'seominCancer' },
    { company: 'KB손해보험', product: '다이렉트 내맘대로 암보험(26.01)', M: 18370, F: 37610, type: 'CM', src: 'seominCancer' },
    { company: '한화손해보험', product: '다이렉트 내가고른 암보험 2604 2종(세만기)', M: 35573, F: 33052, type: '비갱신', src: 'seominCancer' },
    { company: '한화손해보험', product: '다이렉트 내가고른 암보험 2604 1종(연만기)', M: 12490, F: 17006, type: '갱신', src: 'seominCancer' },
    { company: '메리츠화재', product: '또 걸려도 또 받는 암보험(세만기형)2601 2종 1형', M: 96727, F: 76601, type: '비갱신', src: 'seominCancer' },
    { company: '메리츠화재', product: '또 걸려도 또 받는 암보험(연만기형)2601 1종 2형', M: 16900, F: 29249, type: '갱신', src: 'seominCancer' },
    { company: '롯데손해보험', product: 'let:care 종합암보험(88플러스원)(2604) 1종', M: 44840, F: 37020, type: '세만기', src: 'seominCancer' },
    { company: '롯데손해보험', product: '암보험(2604) 2종', M: 9615, F: 18560, type: '세만기', src: 'seominCancer' },
    { company: '하나손해보험', product: '더퍼스트 암보험(다이렉트)(2601)', M: 9619, F: 15689, type: 'CM', src: 'seominCancer' },
    { company: '하나손해보험', product: '더스마트 바로받는 3.5.5 간편 암보험(2604)', M: 15140, F: 23254, type: '간편', src: 'seominCancer' },
    { company: '하나손해보험', product: '더스마트 바로받는 3.2.5 간편 암보험(2604)', M: 18809, F: 27125, type: '간편', src: 'seominCancer' },
    { company: '흥국화재', product: '흥Good 모두 담은 암보험 PLUS(26.05) 1종(해약환급금지급형)', M: 120950, F: 111030, type: '비갱신', src: 'seominCancer' },
    { company: '흥국화재', product: '흥Good 모두 담은 암보험 PLUS(26.05) 2종(30년갱신·미지급)', M: 28690, F: 47050, type: '갱신', src: 'seominCancer' }
  ];

  /* 암주요치료비 공시 예시 (생보사 40세·20년납·100세만기·일반암 1,000만+유사암 200만) — 보험저널 2026-09-07 */
  var cancerTreatmentExamples = [
    { company: '한화생명', product: '시그니처H 통합', general: 3000, minor: 600, M: 18220, F: 17000, note: '일반·상급종합 동일, 호르몬 포함, 감액 없음' },
    { company: '교보생명', product: '마이플랜 건강보험', general: 4000, minor: 4000, M: 20140, F: 18060, note: '일반·상급종합 각 4,000만(최고), 호르몬·국립암 없음' },
    { company: 'KB라이프생명', product: '딱좋은 요즘 건강보험', general: 2000, minor: 400, M: 23100, F: 15670, note: '여성 최저, 호르몬 포함, 감액 1년' },
    { company: '삼성생명', product: '1540 청춘대표', general: 1000, minor: 200, M: 20260, F: null, note: '원자력병원 서울·부산·지역암 포함' },
    { company: '동양생명', product: '우리WON하는간편보장', general: 2000, minor: 400, M: 19640, F: 18510, note: '남성 합산 최저(20,021원)' },
    { company: '푸본현대생명', product: '건강보험 마이픽', general: 2000, minor: 400, M: 19410, F: null, note: '남성 일반암 최저, 유사암 보험료 높음' },
    { company: '미래에셋생명', product: '암주요치료비 온라인', general: 2000, minor: 400, M: null, F: null, note: '상급종합 1,000만/600만, 일산병원 포함' },
    { company: 'DB생명', product: '내가고른 건강보험', general: 2000, minor: 400, M: null, F: 17690, note: '선지급 70%·최대 700만, 10년 갱신' }
  ];

  /* 손보사 암주요치료비 구조 (2026-02 보험저널) */
  var cancerTreatmentNonlife = [
    { company: '삼성화재', general: 5000, minor: 1000, note: '상급종합 전용 중심, 선지급 없음, 원자력병원 서울·부산', prepay: '없음' },
    { company: '현대해상', general: 2000, minor: 400, note: '상급종합+국립암센터, 방사성의약품 보장, 선지급 최대 70%', prepay: '최대 70%' },
    { company: 'DB손해보험', general: 2000, minor: 400, note: '종합병원 포함, 항암호르몬 별도 특약(100만), 원자력병원 서울', prepay: '50%' },
    { company: 'KB손해보험', general: 2000, minor: 400, note: '종합병원 포함, 항암호르몬 포함, 선지급 운영', prepay: '50%' },
    { company: '메리츠화재', general: 2000, minor: 400, note: '암종합치료기관(국립암·지역암·원자력 포함), 연 4천만원, 선지급', prepay: '50%' },
    { company: '한화손해보험', general: 3000, minor: 600, note: '상급종합 중심, 권역심뇌, 선지급 운영', prepay: '50%' },
    { company: '흥국화재', general: 3000, minor: 600, note: '일반 3천/6백, 항암호르몬 포함, 원자력 서울·부산, 감액 없음', prepay: '확인 필요' },
    { company: 'NH농협손해보험', general: 4000, minor: 400, note: '일반병원 한도 상향(2025-12 공시)', prepay: '확인 필요' }
  ];

  /* 건강·종합: 2대 주요치료비 구조 (2026-01 보험저널) */
  var twoMajorDisease = [
    { company: '삼성화재', product: '내돈내삼1640', basis: '뇌·허혈성 질환', special: '미포함', generalLimit: 2000, hospLimit: 2900, reduction: '일반 없음·간편 1년' },
    { company: '현대해상', product: '퍼펙트 플러스종합', basis: '심뇌혈관 질환', special: '포함', generalLimit: 3000, hospLimit: 3000, reduction: '일반 없음·간편 1년' },
    { company: 'DB손해보험', product: '참좋은훼밀리더블플러스', basis: '순환계질환(3~5종)', special: '포함', generalLimit: 2000, hospLimit: 2000, reduction: '일반·간편 1년' },
    { company: 'KB손해보험', product: '5.10.10 플러스건강', basis: '특정순환계', special: '포함', generalLimit: 2000, hospLimit: 3000, reduction: '일반·간편 1년' },
    { company: '메리츠화재', product: '알파Plus 보장보험', basis: '뇌·허혈성 질환', special: '미포함', generalLimit: 2000, hospLimit: 3000, reduction: '일반·간편 1년' },
    { company: '한화손해보험', product: '더건강한 한아름종합', basis: '뇌·허혈성 질환', special: '미포함', generalLimit: 3000, hospLimit: 3000, reduction: '일반·간편 1년' },
    { company: '흥국화재', product: 'The건강한 종합보험', basis: '순환계질환', special: '포함', generalLimit: 2000, hospLimit: 2000, reduction: '일반 없음·간편 1년' },
    { company: 'NH농협손해보험', product: '가성비굿 건강보험', basis: '특정순환계', special: '미포함', generalLimit: 2000, hospLimit: 2000, reduction: '일반 없음·간편 1년' }
  ];

  /* 간편심사 3.N.5 체계 */
  var simpleIssueTypes = [
    { code: '3.0.5', label: '초간편', q1: '3개월', q2: '0년(질문 없음)', q3: '5년', level: '가장 높음', desc: '최근 3개월 입원·수술·추가검사 소견만 확인. 최근 입원·수술자.' },
    { code: '3.1.5', label: '초간편', q1: '3개월', q2: '1년', q3: '5년', level: '높음', desc: '최근 1년 입원·수술 이력 확인.' },
    { code: '3.2.5', label: '기본형', q1: '3개월', q2: '2년', q3: '5년', level: '중상', desc: '최근 2년 무사고. 만성질환자에게 많이 쓰이는 기본 유형.' },
    { code: '3.3.5', label: '경증형', q1: '3개월', q2: '3년', q3: '5년', level: '중', desc: '최근 3년 입원·수술 이력 확인.' },
    { code: '3.5.5', label: '경증형', q1: '3개월', q2: '5년', q3: '5년', level: '보통', desc: '최근 5년 무사고. 장기 복약·5년 무사고자.' },
    { code: '3.10.5 / 3.10.10', label: '초경증', q1: '3개월', q2: '10년', q3: '5년/10년', level: '가장 낮음', desc: '최근 10년 무입원·무수술. 일반심사에 가까운 보험료.' }
  ];

  /* 간편심사 보험료 공개 사례 */
  var simpleIssuePremiums = [
    { cond: '50세 남 · 가입금액 5,000만 · 20년만기 · 전기납 · 암진단 특약(같은 회사·같은 특약)', general: 66800, simple: 96550, ratio: 1.45, src: 'nexusSimple', date: '금감원 2024' },
    { cond: '50세 남 · 20년납 100세만기 · 암진단비 1,000만원', general: 18620, simple: 20700, ratio: 1.11, src: 'banksaladSimple', date: '2026-07-20', note: '3.5.5 기준 — 표준체 대비 약 11.2% 높음' },
    { cond: '55세 여 · 4세대 실손보험', general: 42000, simple: 65000, ratio: 1.55, src: 'aaro', date: '2026-03-17', note: '유병력자 실손 — 일반 대비 약 +55%' },
    { cond: '50세 남 · 2대질환+입원일당 종합(암 3천·뇌 2천·심장 2천·입원 3만)', general: 32000, simple: 84000, ratio: 2.63, src: 'aaro', date: '2026-03-22', note: '3.2.5·삼성생명 vs 일반심사 32,000~39,000원 수준(2026-03 기사 기준)' }
  ];

  /* 유병력자 실손 vs 5세대 실손 (한 회사 예시, 2026 — 복함노트) */
  var simpleSilsonCompare = [
    { who: '50세 남 (상해 2급)', gen5: 24228, simple: 43646 },
    { who: '50세 여 (상해 2급)', gen5: 32834, simple: 67225 },
    { who: '60세 남 (상해 2급)', gen5: 38744, simple: 63220 },
    { who: '60세 여 (상해 2급)', gen5: 40970, simple: 72882 }
  ];

  /* ---------- 자동차보험 다이렉트 데이터 (2026) ---------- */
  var autoCompanies = [
    { id: 'samsungfire', name: '삼성화재', site: '삼성화재 다이렉트 착', url: 'https://direct.samsungfire.com',
      mileage: '1천km 40% (전기·수소 42%) · 2천 34% (37%) · 5천 23% (27%) · 1만 12% (17%) · 1.5만 1%', mileageMax: 42, mileage2k: 34,
      noClaim: '3년 이상 무사고 최대 17.1%', noClaimMax: 17.1,
      ubi: 'TMAP 0.3~23.1% · 네이버지도 4.7~20.3% · 착한드라이브 12.5~17.6% · 커넥티드카 12.6~21.6% · 커넥티드 블랙박스 12%', ubiMax: 23.1,
      child: '태아~만18세 0.1~23.2%', childMax: 23.2,
      device: '내장형 블랙박스 3.1~4.6%(차령 5년 미만) · 첨단안전장치 평균 0.1~13.4%(개인승용 0.1~5.3%) · 후측방 2.3~9.5% · 어라운드뷰 3.1~7.2%', deviceMax: 13.4,
      extra: '착한운전 할인 5종 중 1가지만 가입 가능 · 자사 오프라인 대비 평균 21.1% 저렴', saving: 21.1, src: 'finote' },
    { id: 'hyundai', name: '현대해상', site: '하이카 다이렉트', url: 'https://direct.hi.co.kr',
      mileage: '3천km 36.3% (커넥티드 37.1%) · 5천 29.3% · 1만 17.8% · 1.8만 2.2% · 커넥티드 1천 45.9%', mileageMax: 45.9, mileage2k: 36.3,
      noClaim: '3년 이상 16.1~10.8%', noClaimMax: 16.1,
      ubi: 'TMAP 27.0% · 네이버지도 26.3% · 커넥티드 블랙박스 9.1~25.8%(70점 이상)', ubiMax: 27.0,
      child: '태아 15%(부부·1인 한정) / 2명 17% · 1~6세 9% · 7~9세 5% · 10~12세 1%', childMax: 17.0,
      device: '블랙박스 2.0~6.5%(커넥티드 5.6·빌트인캠 6.5) · 첨단안전장치 0.1~24.1%(8종 개수별)', deviceMax: 24.1,
      extra: '자녀 할인은 만 12세 이하(태아 포함), 가족 한정 등 운전자 범위에서는 1% 수준', saving: null, src: 'finote' },
    { id: 'db', name: 'DB손해보험', site: 'DB다이렉트', url: 'https://www.directdb.co.kr',
      mileage: '1천km 41.8% · 2천 34.1% · 5천 23.8% · 1만 13.2% · 1.5만 3.2% (30세 이상 승용) · 최대 46.6%(29세 이하 다인승)', mileageMax: 46.6, mileage2k: 34.1,
      noClaim: '3년 연속 무사고 최대 16.5%(2026-08-06~)', noClaimMax: 16.5,
      ubi: 'TMAP·카카오내비 25.4% · 네이버지도 22.4%', ubiMax: 25.4,
      child: 'Baby In Car 최대 20.1%(태아·39세 이하·부부/1인) · 0세 8.5% · 40세 이상 태아 14.4%', childMax: 20.1,
      device: '블랙박스 0.7~3.6% · 전방충돌경고 4.8~7.8% · 후측방 1.6~5.0% · 어라운드뷰 0.9~4.0%', deviceMax: 7.8,
      extra: '마일리지 1,000~15,000km 500km 단위 촘촘 · 후할인 정산(만기 후)', saving: null, src: 'dbMile' },
    { id: 'kb', name: 'KB손해보험', site: 'KB다이렉트', url: 'https://direct.kbinsure.co.kr',
      mileage: '2천 35.3%(커넥티드 37.7%) · 5천 26.5%(28.2%) · 1만 17.3%(20.1%) · 1.5만 5.4%(9.4%) · 최대 39.5%(전기·커넥티드 2천 이하)', mileageMax: 39.5, mileage2k: 35.3,
      noClaim: '3년 이상 연속 무사고 15.7%(만31~76세)', noClaimMax: 15.7,
      ubi: 'TMAP 27.3% · 카카오내비 23.1% · 네이버 20.7% · 커넥티드카 25.8%(95점 이상)', ubiMax: 27.3,
      child: '태아·0세 13.2%(1명)/14.8%(2명) · 1~6세 6.5%/8.2% · 7~9세 3.3%/5.0% · 10~13세 0.7%/2.5%', childMax: 14.8,
      device: '블랙박스 5.3%(내장형·22년 이후) · 첨단안전장치 8.6%(신차·가솔린·65세 미만) · 후측방 4.8% · 어라운드뷰 2.3%', deviceMax: 8.6,
      extra: '대중교통 10% · 걸음수 7.0% · 자사 오프라인 대비 평균 19.4% 저렴', saving: 19.4, src: 'kbDirect' },
    { id: 'meritzfire', name: '메리츠화재', site: '메리츠 다이렉트 자동차보험', url: 'https://meritz-directcar.com',
      mileage: '3천km 이하 47% · 연간 주행거리별 2~47%', mileageMax: 47, mileage2k: null,
      noClaim: '3년 무사고 20%', noClaimMax: 20,
      ubi: 'UBI 안전운전 5~14%(TMAP 86점 이상)', ubiMax: 14,
      child: '만 7세 이하 5~10%', childMax: 10,
      device: '블랙박스 4~10% · 차선이탈 9.3% · 전방충돌 3~4.3%', deviceMax: 10,
      extra: '마일리지 특약 자동가입(미가입 선택 가능) · 무사고 20%는 긴급출동·특약 제외 전체 담보', saving: null, src: 'meritzDirect' },
    { id: 'hanwhafire', name: '한화손해보험', site: '한화손해보험 CM', url: 'https://www.hwgeneralins.com',
      mileage: '캐롯 퍼마일(km당 과금) — 연 1만km 이하 최대 30% 이상', mileageMax: 30, mileage2k: null,
      noClaim: '공시 확인 필요', noClaimMax: null,
      ubi: '공시 확인 필요', ubiMax: null,
      child: '공시 확인 필요', childMax: null,
      device: '공시 확인 필요', deviceMax: null,
      extra: '한화 다이렉트몰(hanwhadirect.com)은 구 주소 — hwgeneralins.com으로 통일. 캐롯은 한화 브랜드(2025-10 합병)', saving: null, src: 'hwDirectList' },
    { id: 'heungkukfire', name: '흥국화재', site: '흥국화재 다이렉트', url: 'https://direct.heungkukfire.co.kr',
      mileage: '5,000km 이하 36~37%', mileageMax: 37, mileage2k: null,
      noClaim: '공시 확인 필요', noClaimMax: null,
      ubi: '공시 확인 필요', ubiMax: null,
      child: '공시 확인 필요', childMax: null,
      device: '공시 확인 필요', deviceMax: null,
      extra: '중소형사로 특정 연령·차종에서 저렴한 견적 가능', saving: null, src: 'iinfoMile' },
    { id: 'lotteins', name: '롯데손해보험', site: '롯데 다이렉트(alice)', url: 'https://alice.lotteins.co.kr',
      mileage: '공시 확인 필요', mileageMax: null, mileage2k: null,
      noClaim: '공시 확인 필요', noClaimMax: null,
      ubi: '공시 확인 필요', ubiMax: null,
      child: '공시 확인 필요', childMax: null,
      device: '공시 확인 필요', deviceMax: null,
      extra: '롯데카드 연계 할인 · 롯데 계열 임직원 우대. 세부 특약은 견적 화면 확인', saving: null, src: 'directList2' },
    { id: 'hanainsure', name: '하나손해보험', site: '하나손해보험 다이렉트', url: 'https://www.hanainsure.co.kr',
      mileage: '공시 확인 필요', mileageMax: null, mileage2k: null,
      noClaim: '공시 확인 필요', noClaimMax: null,
      ubi: 'TMAP 안전운전 최대 22.6%(5개사 비교)', ubiMax: 22.6,
      child: '공시 확인 필요', childMax: null,
      device: '공시 확인 필요', deviceMax: null,
      extra: '하나은행·하나카드 연계 할인 · 인터넷 가입상담 1644-7725', saving: null, src: 'driveUbi' },
    { id: 'axa', name: 'AXA손해보험', site: 'AXA 다이렉트', url: 'https://www.axa.co.kr/cui/',
      mileage: '2천 40.6~49.6% · 5천 31.6~41.8% · 1만 18.1~30.4% · 2.3만 3.0~17.6%', mileageMax: 49.6, mileage2k: 40.6,
      noClaim: '공시 확인 필요', noClaimMax: null,
      ubi: '공시 확인 필요', ubiMax: null,
      child: '공시 확인 필요', childMax: null,
      device: '공시 확인 필요', deviceMax: null,
      extra: '할인 상한 2.3만km로 가장 넓음. 약정 거리 초과 시 후할인 불가 → 여유 있게 약정', saving: null, src: 'iinfoMile' },
    { id: 'carrot', name: '캐롯(한화 브랜드)', site: '캐롯 퍼마일', url: 'https://www.carrotins.com',
      mileage: '퍼마일(주행 km당 과금) — 연 1만km 이하 최대 30% 이상 절감', mileageMax: 30, mileage2k: null,
      noClaim: '공시 확인 필요', noClaimMax: null,
      ubi: '앱 기반 주행 데이터(퍼마일)', ubiMax: null,
      child: '공시 확인 필요', childMax: null,
      device: '3세대 캐롯 플러그(충격 감지·긴급출동)', deviceMax: null,
      extra: '별도 법인 소멸(2025-10-01 한화손보 흡수합병), 한화손보 디지털 브랜드', saving: null, src: 'hwMerge' }
  ];

  /* 자동차보험 공통 안내 */
  var autoNotes = {
    cmVsFace: { title: '대면 vs 다이렉트(CM)', rows: [
      ['온라인 다이렉트(CM)', '대면(설계사·대리점)보다 평균 약 19% 저렴(16.8~22.3%). 삼성화재 자사 오프라인 대비 평균 21.1%, KB 19.4% 저렴 안내.'],
      ['중간 유통 단계', 'CM은 설계사·대리점 수수료가 없어 동일 보장도 낮은 보험료. 대신 보상·계약 변경은 앱·전화로 직접.'],
      ['서민우대할인', '대면 8% vs 다이렉트 1~5% — 서민우대 대상이면 대면이 더 쌀 수 있음.'],
      ['비교·추천 2.0', '2025-03-20 시작. 네이버페이·토스 등 플랫폼에서 보험사 CM과 같은 보험료로 조회(만기 2025-04-19 계약부터 일원화). 차량정보·만기일 자동 입력, 할인특약(마일리지·운전점수·걸음수·대중교통) 반영.'],
      ['보험다모아', '손해보험협회 공적 비교. 개인용·20년 이하 차량만 조회 가능. 업무용·영업용·20년 초과·병행수입 일부 제한. 조회 조건이 약 3개월 이전 기준일 수 있고 회사별 특약·요율을 일부 표준화.'],
      ['최종 확인', '비교 결과는 출발점. 보험사 다이렉트 화면에서 같은 조건으로 재계산한 뒤 가입. 마일리지는 가입 시·만기 시 계기판 사진(만기 전후 30일, KB는 전 45일~후 30일).']
    ], src: 'compare20' },
    filters: [
      { id: 'all', label: '전체' },
      { id: 'short', label: '🛣 주행거리 짧은 운전자' },
      { id: 'noClaim', label: '🛡 무사고 3년+' },
      { id: 'child', label: '👶 자녀·신혼부부' },
      { id: 'ubi', label: '📱 커넥티드·내비(안전운전)' },
      { id: 'device', label: '📷 블랙박스·첨단안전장치' }
    ]
  };

  /* 도형/기관 링크 */
  var officialLinks = [
    { name: '보험다모아', desc: '손·생보사 공시 보험료 한 번에 비교(실손·암·건강·자동차)', url: 'https://e-insmarket.or.kr/', icon: '🛒' },
    { name: '손해보험협회 공시실', desc: '판매 중인 손보 상품 보장내용·보험료·약관 공시', url: 'https://kpub.knia.or.kr/', icon: '📑' },
    { name: '생명보험협회 공시실', desc: '생보 상품 공시·상품비교공시·1~4세대 실손 특징', url: 'https://pub.insure.or.kr/', icon: '📘' },
    { name: '손해보험협회 — 자동차보험 할인형 특약 조회', desc: '보험사별 할인 특약 가입조건·할인율 원문', url: 'https://kpub.knia.or.kr/carInsuranceDisc/specialTerms/specialTerms.do', icon: '🚗' },
    { name: '금융감독원 파인 — 신용정보조회', desc: '내 보험계약 현황·보장내역 무료 확인', url: 'https://fine.fss.or.kr/', icon: '🔎' }
  ];

  window.INS_DATA = {
    asOf: AS_OF,
    sources: sources,
    companies: companies,
    silsonGenerations: silsonGenerations,
    silson2026Nov: silson2026Nov,
    silson5_40: silson5_40,
    silson5Ranges: silson5Ranges,
    silson5Avg: silson5Avg,
    simpleSilson: simpleSilson,
    simpleSilsonCompare: simpleSilsonCompare,
    cancerDisclosure40M: cancerDisclosure40M,
    cancerRange40M: cancerRange40M,
    cancerExamples: cancerExamples,
    cancerTreatmentExamples: cancerTreatmentExamples,
    cancerTreatmentNonlife: cancerTreatmentNonlife,
    twoMajorDisease: twoMajorDisease,
    simpleIssueTypes: simpleIssueTypes,
    simpleIssuePremiums: simpleIssuePremiums,
    autoCompanies: autoCompanies,
    autoNotes: autoNotes,
    officialLinks: officialLinks
  };
})();
