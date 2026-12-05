/* 김재민 1학년 포트폴리오 — 작업 데이터
   모든 글은 「포트폴리오_정리.hwpx」 내용을 그대로 옮겼습니다.
   이미지 캡션의 '출처'는 해당 이미지를 가져온 원본 파일입니다. */

window.SITE = {
  name: '김재민',
  nameEn: 'KIM JAEMIN',
  school: '동아방송예술대학교 뉴미디어콘텐츠과',
  hope: '게임 개발',
  strength: '원활한 협업 능력',
  goals: ['포폴 웹사이트 제작', 'AI 바이브코딩을 활용해 게임 엔진까지 확장']
};

window.FIELDS = [
  { id: 'game', ko: '게임·웹', en: 'GAME · WEB' },
  { id: 'plan', ko: '기획', en: 'PLANNING' },
  { id: 'video', ko: '영상', en: 'VIDEO' },
  { id: '3d', ko: '3D', en: '3D' },
  { id: 'design', ko: '디자인', en: 'DESIGN' }
];

const IMG = 'assets/img/';
const SRC_CHAL = '찰나_반응의거리_v2.3.pdf';
const SRC_DIMA = '오남매네김밥팀_Hidden DIMA_발표자료_v5.3.pdf';
const SRC_SLOW = '색체중간프로젝트_202626009_김재민.pdf';

window.WORKS = [
  {
    slug: 'smombie',
    title: '스몸비',
    en: 'SMOMBIE',
    field: 'game',
    summary: '전통놀이로 스마트폰 중독을 끊어보자는 게임 영상',
    meta: [
      ['제출일', '2026.06.08'],
      ['형태', '팀 (기획 크레딧: 박진욱, 김도헌, 김재민)'],
      ['내 역할', '기획, 영상 제작'],
      ['사용 툴', 'Gemini, 프리미어 프로']
    ],
    short: { form: '팀', role: '기획, 영상 제작', date: '2026.06.08' },
    tools: ['Gemini', '프리미어 프로'],
    hero: { type: 'video', src: 'assets/video/smombie.mp4', poster: IMG + 'smombie-1.webp' },
    sections: [
      ['기획 의도', '전통놀이를 즐기며 스마트폰 중독에서 벗어나기'],
      ['결과물', '약 87초 영상']
    ],
    gallery: [
      { src: 'smombie-2', cap: '영상 장면' },
      { src: 'smombie-3', cap: '영상 장면' },
      { src: 'smombie-4', cap: '영상 장면' }
    ],
    cover: ['smombie-1', 'smombie-2', 'smombie-3']
  },
  {
    slug: 'akui',
    title: '악의 — 두 개의 기록',
    en: 'MALICE',
    field: 'game',
    summary: '거짓 문장을 증거로 반박하며 읽는 인터랙티브 웹 전시',
    meta: [
      ['제출일', '2026.11.25'],
      ['형태', '개인'],
      ['내 역할', '기획, 디자인, 코딩'],
      ['사용 툴', 'React']
    ],
    short: { form: '개인', role: '기획, 디자인, 코딩', date: '2026.11.25' },
    tools: ['React'],
    hero: { type: 'embed', src: 'assets/embed/akui.html', poster: IMG + 'akui-1.webp' },
    sections: [
      ['기획 의도', '인간의 이유 없는 악의 전달'],
      ['구성', ['1막 ‘노노구치의 수기’ → 2막 ‘수사 기록’', '거짓 문장을 고르고, 이를 반박하는 증거를 연결']],
      ['결과물', '웹 전시 (HTML)'],
      ['원작', '히가시노 게이고 『악의』(양윤옥 옮김, 현대문학)']
    ],
    gallery: [
      { src: 'akui-2', cap: '웹 전시 화면' },
      { src: 'akui-3', cap: '웹 전시 화면 — 1막·2막 안내' }
    ],
    cover: ['akui-1', 'akui-2', 'akui-3']
  },
  {
    slug: 'chalna',
    title: '반응의 거리',
    en: 'STREET OF REACTION',
    field: 'plan',
    featured: true,
    summary: '작은 가게가 부담 없이 ‘오늘의 모습’을 알리는 간판 디자인',
    meta: [
      ['공모전', 'AI와 함께 그리는 내일의 거리 간판 디자인 공모전'],
      ['성과', '1차 합격'],
      ['제출일', '2026.11.20'],
      ['형태', '팀 ‘찰나’ 3명'],
      ['내 역할', '분석 담당: 자료분석, 설문조사 제작, PPT 제작, 발표'],
      ['사용 툴', 'GPT (AI 이미지)']
    ],
    short: { form: '팀', role: '분석', date: '2026.11.20' },
    tools: ['GPT'],
    hero: { type: 'image', src: IMG + 'chal-main.webp', cap: '찰나 간판 시안', source: '찰나 간판.png' },
    cover: ['chal-main', 'chal-15', 'chal-01']
    /* 반응의 거리는 대표작이라 상세 구성이 main.js의 renderChalna()에 따로 있습니다 */
  },
  {
    slug: 'hidden-dima',
    title: 'DIMA의 그곳, Hidden DIMA',
    en: 'HIDDEN DIMA',
    field: 'video',
    summary: '지나쳤던 캠퍼스 공간을 다시 보게 만드는 영상',
    meta: [
      ['기간', '2026.03.20 ~ 06.12'],
      ['형태', '팀 ‘오남매네 김밥팀’ 5명'],
      ['내 역할', '기획, 촬영 참여'],
      ['사용 툴', '프리미어 프로, 애프터 이펙트']
    ],
    short: { form: '팀', role: '기획, 촬영', date: '2026.03.20 ~ 06.12' },
    tools: ['프리미어 프로', '애프터 이펙트'],
    hero: { type: 'youtube', id: 'RwkWOBG5e9I', label: '롱폼', url: 'https://youtu.be/RwkWOBG5e9I' },
    shorts: [
      { id: 'AjjJMrfaLyE', label: '쇼츠 1', url: 'https://youtube.com/shorts/AjjJMrfaLyE?feature=share' },
      { id: 'Ban6l44kUio', label: '쇼츠 2', url: 'https://youtube.com/shorts/Ban6l44kUio?feature=share' }
    ],
    sections: [
      ['기획 의도', '매일 지나쳤지만 제대로 바라보지 않았던 DIMA의 공간 재조명'],
      ['결과물', '유튜브 롱폼 1편, 쇼츠 2편']
    ],
    galleryTitle: '발표자료',
    gallery: [
      { src: 'dima-01', cap: '발표자료 표지', source: SRC_DIMA + ' 1쪽' },
      { src: 'dima-03', cap: '프로젝트 개요', source: SRC_DIMA + ' 3쪽' },
      { src: 'dima-10', cap: '업로드 영상', source: SRC_DIMA + ' 10쪽' },
      { src: 'dima-13', cap: '마무리', source: SRC_DIMA + ' 13쪽' }
    ],
    cover: ['dima-13', 'dima-01', 'dima-10']
  },
  {
    slug: 'steel',
    title: '보이지 않는 곳에서',
    en: 'UNSEEN',
    field: 'video',
    summary: '우리 삶을 지탱하는 철강을 담은 AI 영상 (철강 공모전)',
    meta: [
      ['제출일', '2026.08.09'],
      ['형태', '팀'],
      ['내 역할', '기획, 영상 제작'],
      ['사용 툴', '힉스필드(영상), GPT(이미지), 클로드(프롬프트)']
    ],
    short: { form: '팀', role: '기획, 영상 제작', date: '2026.08.09' },
    tools: ['힉스필드', 'GPT', '클로드'],
    hero: { type: 'video', src: 'assets/video/steel.mp4', poster: IMG + 'steel-1.webp' },
    sections: [
      ['기획 의도', '눈에 보이지 않는 곳에서 철강이 우리 삶을 지탱하고 있음을 전달'],
      ['결과물', '약 30초 AI 제작 영상']
    ],
    gallery: [
      { src: 'steel-2', cap: '영상 장면' },
      { src: 'steel-3', cap: '영상 장면' },
      { src: 'steel-4', cap: '영상 장면' }
    ],
    cover: ['steel-1', 'steel-3', 'steel-4']
  },
  {
    slug: 'blender',
    title: '60일간의 블렌더 여정',
    en: '60 DAYS OF BLENDER',
    field: '3d',
    summary: '오두막과 동물 캐릭터가 등장하는 3D 애니메이션',
    meta: [
      ['제출일', '2026.10.29'],
      ['형태', '개인'],
      ['내 역할', '기획, 디자인, 모델링, 영상 제작'],
      ['사용 툴', '블렌더']
    ],
    short: { form: '개인', role: '기획, 디자인, 모델링, 영상 제작', date: '2026.10.29' },
    tools: ['블렌더'],
    hero: { type: 'video', src: 'assets/video/blender.mp4', poster: IMG + 'blender-1.webp', loop: true },
    sections: [
      ['기획 의도', '60일간 익힌 모델링과 애니메이션을 영상으로 제작'],
      ['결과물', '13초 3D 애니메이션']
    ],
    gallery: [
      { src: 'blender-2', cap: '영상 장면' },
      { src: 'blender-3', cap: '영상 장면' },
      { src: 'blender-4', cap: '영상 장면' }
    ],
    cover: ['blender-1', 'blender-3']
  },
  {
    slug: 'slow-bloom',
    title: 'Slow Bloom',
    en: 'SLOW BLOOM',
    field: 'design',
    summary: '플로리스트 브랜드 포스터 (색채 중간프로젝트)',
    meta: [
      ['제출일', '2026.11.04'],
      ['형태', '개인'],
      ['내 역할', '기획, 디자인'],
      ['사용 툴', '일러스트레이터']
    ],
    short: { form: '개인', role: '기획, 디자인', date: '2026.11.04' },
    tools: ['일러스트레이터'],
    hero: { type: 'image', src: IMG + 'slow-4.webp', cap: 'Slow Bloom 포스터', source: SRC_SLOW + ' 4쪽', tall: true },
    sections: [
      ['기획 의도', '플로리스트 브랜드 포스터 제작'],
      ['결과물', '배치 → 색 영역 → 타이포 → 완성 단계를 담은 PDF 6쪽']
    ],
    galleryTitle: 'PDF 6쪽',
    gallery: [1, 2, 3, 4, 5, 6].map(n => ({ src: 'slow-' + n, cap: n + ' / 6', source: SRC_SLOW + ' ' + n + '쪽' })),
    galleryCols: 3,
    cover: ['slow-4', 'slow-3', 'slow-6']
  },
  {
    slug: 'exhibition-poster',
    title: 'DIMA New Media Exhibition: Contents Across Digital Environments',
    en: 'EXHIBITION POSTER',
    shortTitle: '전시 초대 포스터',
    field: 'design',
    summary: '전시 초대 포스터 (색채 8주차 실습)',
    meta: [
      ['제출일', '2026.10.28'],
      ['형태', '개인'],
      ['내 역할', '디자인'],
      ['사용 툴', '일러스트레이터']
    ],
    short: { form: '개인', role: '디자인', date: '2026.10.28' },
    tools: ['일러스트레이터'],
    hero: { type: 'image', src: IMG + 'exhibit.webp', cap: '전시 초대 포스터', source: '색채8주차실습_202626009_김재민-03.png' },
    sections: [
      ['기획 의도', '그리드를 활용한 포스터 제작'],
      ['결과물', '가로형 포스터 1점']
    ],
    cover: ['exhibit']
  },
  {
    slug: 'replica-poster',
    title: '모작 포스터',
    en: 'REPLICA POSTER',
    field: 'design',
    summary: '레퍼런스 모작 (색채 4주차 실습)',
    meta: [
      ['제출일', '2026.09.30'],
      ['형태', '개인'],
      ['내 역할', '디자인'],
      ['사용 툴', '일러스트레이터']
    ],
    short: { form: '개인', role: '디자인', date: '2026.09.30' },
    tools: ['일러스트레이터'],
    hero: { type: 'image', src: IMG + 'kimbujang.webp', cap: '모작 포스터', source: '색채4주차실습_202626009_김재민.png', tall: true },
    sections: [
      ['작업 목적', '포스터 레퍼런스 모작'],
      ['결과물', '사건 파일 형식의 가로형 포스터 1점']
    ],
    cover: ['kimbujang']
  },
  {
    slug: 'apocalypse',
    title: '미래 아포칼립스 포스터',
    en: 'APOCALYPSE',
    field: 'design',
    summary: '1학기 중간고사 합성 작업',
    meta: [
      ['형태', '개인'],
      ['내 역할', '기획, 디자인'],
      ['사용 툴', '포토샵']
    ],
    short: { form: '개인', role: '기획, 디자인', date: '1학기 중간고사' },
    tools: ['포토샵'],
    hero: { type: 'image', src: IMG + 'apoc.webp', cap: '미래 아포칼립스 합성', source: '202626009_김재민_1학기중간고사.png' },
    sections: [
      ['기획 의도', '영화 ‘오블리비언’을 참고한 미래 아포칼립스 세계 표현'],
      ['결과물', '폐허와 우주선이 있는 SF 합성 이미지 1점']
    ],
    cover: ['apoc']
  }
];

/* 반응의 거리 상세 (대표작) — 「포트폴리오_정리」 4장 */
window.CHALNA = {
  problem: '같은 한글 간판이 모인 거리에서, 작은 가게가 부담 없이 짧은 시간 안에 오늘의 모습을 전달하려면?',
  goal: '실무에 적용 가능한 돌출형 간판 시안 완성',
  process: [
    {
      step: '아이디어 도출',
      flow: ['브레인라이팅', 'SCAMPER', '연꽃기법'],
      text: '픽토그램·전통 문양에서 출발해, 보행자 접근에 반응하는 간판으로 구체화',
      img: 'chal-11', imgSource: SRC_CHAL + ' 11쪽'
    },
    {
      step: '스케치',
      text: '형태·설치 방식, 낮/밤 발광 방식을 AI 스케치로 시각화',
      img: 'chal-15', imgSource: SRC_CHAL + ' 15쪽'
    }
  ],
  processSource: '자료: 찰나_반응의거리_v2.3.pdf 11·15쪽',
  survey: [
    ['카페·찻집을 고를 때 가장 먼저 하는 행동 (복수선택)', '지도앱·SNS 검색 54%, 간판 보고 결정 25%', 54],
    ['간판에서 가장 먼저 눈에 띄는 것', '색과 분위기 51%', 51],
    ['날씨에 따라 음료가 달라지는가', '74%가 달라짐 (자주 28% + 가끔 46%)', 74]
  ],
  surveySource: '자료: 찰나_반응의거리_v2.3.pdf 16쪽',
  feedback: [
    ['추천 차 문구가 작거나 불필요 (18건)', '간판에서 분리해 가게 앞 입간판으로 이동', 'LED 색상으로 추천 차를 알리는 방식 선택', 18],
    ['서체가 딱딱하고 따로 놂 (7건)', '붓글씨 계열 한글 서체로 통일, 서체 2종 이내', '한글 서체를 통일하고 굵기로 차이를 줌', 7],
    ['가독성·대비 부족 (6건)', '글자·프레임 명도 대비 강화, 여백 확보, 조명 색온도 조정', '간판과 글자의 명도 대비 적용', 6],
    ['일본풍 인상 (3건)', '팔각·육각 프레임, 창호 살 문양, 한지 질감 강조', '수면 위 파문 형태로 디자인해 일본풍 인상 제거', 3]
  ],
  feedbackSource: '자료: 받은 피드백·수정 방향은 찰나_반응의거리_v2.3.pdf 17쪽, 최종 반영은 직접 작성',
  lesson: '흩어진 아이디어를 브리프로 모아 기준과 목표를 좁히는 것이 기획의 핵심이다.',
  slides: [
    { src: 'chal-08', cap: '문제 정의', source: SRC_CHAL + ' 8쪽' },
    { src: 'chal-12', cap: '최종 목표', source: SRC_CHAL + ' 12쪽' },
    { src: 'chal-16', cap: '설문 결과', source: SRC_CHAL + ' 16쪽' },
    { src: 'chal-17', cap: '피드백', source: SRC_CHAL + ' 17쪽' }
  ]
};
