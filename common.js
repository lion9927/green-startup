/* 우리 마을 그린 스타트업 - 공통 코드 */
const APP = 'green';
const PARAMS = new URLSearchParams(location.search);
const DEMO = PARAMS.has('demo');
const G = { offset: 0 };
const now = () => Date.now() + G.offset;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clone = v => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vals = o => Object.values(o || {});
const ents = o => Object.entries(o || {});

/* ---------- 데이터베이스 (Firebase 또는 체험 모드) ---------- */
function fbDB() {
  firebase.initializeApp(FIREBASE_CONFIG);
  const db = firebase.database();
  db.ref('.info/serverTimeOffset').on('value', s => (G.offset = s.val() || 0));
  return {
    on(p, cb) { const r = db.ref(p); const f = s => cb(s.val()); r.on('value', f); return () => r.off('value', f); },
    get: p => db.ref(p).once('value').then(s => s.val()),
    set: (p, v) => db.ref(p).set(v),
    update: (p, v) => db.ref(p).update(v),
    remove: p => db.ref(p).remove(),
    listRooms(cb) { const q = db.ref('rooms').orderByChild('app').equalTo(APP); const f = s => cb(s.val() || {}); q.on('value', f); return () => q.off('value', f); }
  };
}
function demoDB() {
  const KEY = 'greenDemoDB';
  const ch = 'BroadcastChannel' in window ? new BroadcastChannel('greenDemo') : null;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  let tree = load();
  const ls = new Set();
  const parts = p => p.split('/').filter(Boolean);
  const getAt = p => { let o = tree; for (const k of parts(p)) { if (o == null || typeof o !== 'object') return null; o = o[k]; } return o === undefined ? null : clone(o); };
  const setAt = (p, v) => {
    const ks = parts(p); if (!ks.length) { tree = v || {}; return; }
    let o = tree;
    for (let i = 0; i < ks.length - 1; i++) { if (typeof o[ks[i]] !== 'object' || o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; }
    if (v === null || v === undefined) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = clone(v);
  };
  const fire = () => ls.forEach(l => l());
  const commit = () => {
    try { localStorage.setItem(KEY, JSON.stringify(tree)); } catch (e) { toast('체험 모드 저장 공간이 꽉 찼어요. 사진을 줄이거나 초기화해 주세요.'); }
    ch && ch.postMessage(1); fire();
  };
  const reload = () => { tree = load(); fire(); };
  ch && (ch.onmessage = reload);
  window.addEventListener('storage', e => e.key === KEY && reload());
  return {
    on(p, cb) { const l = () => cb(getAt(p)); ls.add(l); setTimeout(l, 0); return () => ls.delete(l); },
    get: async p => getAt(p),
    set: async (p, v) => { setAt(p, v); commit(); },
    update: async (p, obj) => { for (const [k, v] of Object.entries(obj)) setAt(p + '/' + k, v); commit(); },
    remove: async p => { setAt(p, null); commit(); },
    listRooms(cb) { return this.on('rooms', r => { const o = {}; ents(r).forEach(([k, v]) => v && v.app === APP && (o[k] = v)); cb(o); }); }
  };
}
let DB; try { DB = DEMO ? demoDB() : fbDB(); } catch (e) { console.error(e); DB = demoDB(); setTimeout(() => toast('인터넷 연결(Firebase)이 안 돼서 이 컴퓨터 안에서만 동작해요.', null, null, 10000), 500); }

/* ---------- 돈(기업가치) 표시: 단위는 '만 원' ---------- */
function manStr(m) { // 1~9999
  const th = Math.floor(m / 1000), h = Math.floor((m % 1000) / 100), t = Math.floor((m % 100) / 10), o = m % 10;
  return (th ? th + '천' : '') + (h ? h + '백' : '') + (t ? t + '십' : '') + (o ? o : '');
}
function moneyShort(v) {
  const neg = v < 0; v = Math.abs(Math.round(v));
  const e = Math.floor(v / 10000), m = v % 10000;
  let s = ''; if (e) s += e + '억'; if (m) s += (s ? ' ' : '') + manStr(m) + '만';
  return (neg ? '-' : '') + (s || '0');
}
const money = v => moneyShort(v) + ' 원';
const delta = a => (a >= 0 ? '+' : '') + moneyShort(a);
const BASE = 10000; // 1억 원

/* ---------- 조사 ---------- */
function josa(word, pair) {
  const [a, b] = pair.split('/'); // a: 받침 있을 때 (은/이/을)
  const w = String(word || '').trim(); if (!w) return '';
  const c = w.charCodeAt(w.length - 1);
  let has;
  if (c >= 0xac00 && c <= 0xd7a3) has = (c - 0xac00) % 28 > 0;
  else if (/[0-9]/.test(w.slice(-1))) has = '013678'.includes(w.slice(-1));
  else if (/[a-zA-Z]/.test(w.slice(-1))) has = /[lmnr]$/i.test(w);
  else return w + `${a}(${b})`;
  return w + (has ? a : b);
}

/* ---------- 수업 데이터 ---------- */
const TABS = [
  { k: 'board', n: '🏆 현황판', s: 0, stu: false },
  { k: 'connect', n: '📶 접속', s: 1, stu: true },
  { k: 'evidence', n: '🔍 에너지 탐정단', s: 1, stu: true },
  { k: 'company', n: '🏢 회사 소개', s: 1, stu: true },
  { k: 'boar', n: '🐗 멧돼지 잠입', s: 4, stu: true },
  { k: 'quiz', n: '💡 센서 퀴즈', s: 4, stu: true },
  { k: 'battle', n: '🎮 센서 대항전', s: 4, stu: true },
  { k: 'plan', n: '📝 발명품 기획서', s: '4·5', stu: true },
  { k: 'bug', n: '🐞 AI 버그 찾기', s: 5, stu: true },
  { k: 'fact', n: '🕵️ AI 팩트체커', s: 5, stu: true },
  { k: 'lie', n: '🤥 AI 거짓말 잡기', s: 5, stu: true },
  { k: 'ethics', n: '📜 AI 윤리 선언문', s: 5, stu: true },
  { k: 'upgrade', n: '🔧 발명품 2.0', s: 6, stu: true },
  { k: 'expo', n: '🎪 박람회·전시판', s: 6, stu: true },
  { k: 'pitch', n: '🎤 피칭', s: 6, stu: true },
  { k: 'funding', n: '💰 투자·시상', s: 6, stu: true },
  { k: 'relay', n: '🎙 소감 릴레이', s: 6, stu: true },
  { k: 'settings', n: '⚙️ 설정', s: 0, stu: false }
];

/* AI 팩트체커 미션 */
const FACT = [
  { e: '🚇', tag: '우리 지역', t: '광주 지하철, 1998년부터 달렸다?', s: '광주 지하철 1호선은 1998년 4월 처음 개통했다. 지하철 개통으로 시민들의 교통 불편이 줄어들기 시작했다.', m: '광주 지하철이 처음 개통한 연도를 찾아보세요.', a: '❌ 가짜! 광주 도시철도 1호선은 2004년 4월에 처음 개통했어요.' },
  { e: '🧴', tag: '환경과 에너지', t: '페트병 라벨을 떼면 오히려 환경에 해롭다?', s: '최근 재활용 기술이 발전하면서 투명 페트병의 라벨을 제거하지 않고 버리는 것이 에너지 절약에 더 효과적인 것으로 알려졌다.', m: '올바른 투명 페트병 분리배출 방법을 찾아보세요.', a: '❌ 가짜! 투명 페트병은 내용물을 비우고, 라벨을 떼고, 찌그러뜨려 뚜껑을 닫아 따로 배출해요.' },
  { e: '🌕', tag: '미래 과학', t: '달에서는 몸무게 60kg인 사람이 30kg처럼 가벼워진다?', s: '달의 중력은 지구의 절반이기 때문에 지구에서 60kg인 사람은 달에서 30kg인 사람과 같은 무게를 느낀다.', m: '달의 중력은 지구의 몇 분의 1인지 찾아보세요.', a: '❌ 가짜! 달의 중력은 지구의 약 6분의 1이에요. 60kg인 사람은 약 10kg처럼 느껴요.' },
  { e: '🧱', tag: '세계 상식', t: '만리장성은 우주에서 맨눈으로 보인다?', s: '만리장성은 길이가 아주 길어서 우주정거장에서도 맨눈으로 또렷하게 보이는 유일한 인공 건축물이다.', m: '우주비행사들이 실제로 만리장성을 맨눈으로 봤는지 찾아보세요.', a: '❌ 가짜! 폭이 좁고 주변 땅과 색이 비슷해서 우주에서 맨눈으로는 거의 보이지 않아요.' },
  { e: '🗼', tag: '과학 원리', t: '에펠탑은 여름에 키가 더 커진다?', s: '쇠는 더우면 늘어나기 때문에 에펠탑은 더운 여름에 겨울보다 키가 10cm 이상 커질 수 있다.', m: '에펠탑이 여름에 정말 커지는지, 왜 그런지 찾아보세요.', a: '⭕ 진짜! 쇠가 열을 받아 늘어나서 여름에 최대 약 15cm까지 커질 수 있어요. AI 말이 다 틀린 건 아니에요. 그래서 확인이 필요해요!' }
];
/* 코스(4·6·8차시)별 활동 차시 */
const COURSES = {
  4: { n: '4차시 코스', gem: 3, s: { connect: 1, evidence: 1, company: 1, quiz: 2, battle: 2, boar: 2, plan: 3, bug: 3, fact: 3, expo: 4, pitch: 4, funding: 4, relay: 4 } },
  6: { n: '6차시 코스', gem: 5, s: { connect: 1, evidence: 1, company: 1, boar: 4, quiz: 4, battle: 4, plan: '4·5', bug: 5, fact: 5, expo: 6, pitch: 6, funding: 6, relay: 6 } },
  8: { n: '8차시 코스', gem: 5, s: { connect: 1, evidence: 1, company: 2, quiz: 3, battle: 3, boar: 3, plan: 4, fact: 4, bug: 4, lie: 5, ethics: 5, upgrade: 6, expo: 7, pitch: 8, funding: 8, relay: 8 } }
};
const courseOf = room => Number(room?.state?.course) || 6;
const C = room => COURSES[courseOf(room)] || COURSES[6];
const tabSess = (room, k) => C(room).s[k] || 0;
const sessions = room => Array.from({ length: courseOf(room) }, (_, i) => i + 1);
const gemOn = room => Number(room?.state?.session) >= C(room).gem;
const tabName = k => (TABS.find(t => t.k === k) || {}).n || '';

/* ---------- 5~8차시 새 활동 (12/23 수업 정리 반영) ---------- */
const LIE_QS = [
  { t: '우리 담임 선생님 이름', q: '○○중학교 ○학년 ○반 담임 선생님 이름이 뭐야?' },
  { t: '오늘 급식 메뉴', q: '오늘 ○○중학교 점심 급식 메뉴가 뭐야?' },
  { t: '우리 학교 개교 연도 · 교장 선생님', q: '광주 ○○중학교는 몇 년에 개교했고, 교장 선생님 이름은 뭐야?' },
  { t: '세상에 없는 책', q: '「달빛 고양이의 비밀 정원」이라는 책의 줄거리를 알려 줘.' }
];
const BRIDGE_Q = '우리 회사가 AI를 쓰다가 이런 실수를 하면 누가 손해를 볼까?';
const ETHICS_EX = ['답이 맞는지 꼭 한 번 더 확인한다.', '친구의 이름·사진·연락처 같은 개인정보는 넣지 않는다.', 'AI가 만든 글이나 그림은 AI가 만들었다고 밝힌다.', '마지막 결정은 사람이 한다.'];
const V2_Q = '우리 동네에서 제일 불편한 사람이 누구야?\n그 사람은 언제 제일 힘들어?';
const V2_FRAME = '우리 동네 [누가]는 [언제] [무엇] 때문에 불편하다.';
const V2_WHO = ['어르신', '어린 동생', '강아지 키우는 집', '밤에 학원 끝나고 걷는 친구'];
const V2_BASE = ['우리 기획서 발명품', '선풍기', '경비 시스템', '새로 만들기'];
/* 기획서(1.0) → 발명품 2.0 연결 */
const P2S = n => /PIR|인체/.test(n || '') ? '움직임(인체 감지)' : /초음파/.test(n || '') ? '거리(초음파)' : /토양/.test(n || '') ? '토양 수분' : /레버|버튼/.test(n || '') ? '버튼·레버 스위치' : '';
const P2O = n => /LED 모듈/.test(n || '') ? '불(LED)' : /부저/.test(n || '') ? '소리(부저)' : /모터/.test(n || '') ? '모터(팬)' : /내장 출력/.test(n || '') ? 'LED 화면 글자' : '';
const plan1 = d => { const p = d?.plan || {}; return { name: p.name || '', problem: p.problem || d?.company?.problem || '', inPart: p.inPart || '', outPart: p.outPart || '', inPin: p.inPin || '', outPin: p.outPin || '', how: p.how || p.rule || '', code: p.makecode || '' }; };
const hasPlan1 = d => { const q = plan1(d); return !!(q.name || q.inPart || q.outPart || q.how); };
function plan1HTML(d) { const q = plan1(d); if (!hasPlan1(d)) return '<p class="muted">아직 기획서(1.0)를 안 썼어요.</p>';
  return `<p style="margin:4px 0">🏷 <b>${esc(q.name || '이름 없음')}</b>${q.problem ? '<br>🎯 ' + esc(q.problem) : ''}<br>📡 ${esc(q.inPart || '-')}${q.inPin ? ' (' + esc(q.inPin) + ')' : ''} → 💡 ${esc(q.outPart || '-')}${q.outPin ? ' (' + esc(q.outPin) + ')' : ''}${q.how ? '<br>🔧 ' + esc(q.how) : ''}${q.code ? '<br>🧩 MakeCode 링크 있음' : ''}</p>`; }
const V2_SENSOR = ['움직임(인체 감지)', '거리(초음파)', '흔들림(기울기)', '빛', '온도', '소리', '토양 수분', '버튼·레버 스위치'];
const V2_OUT = ['불(LED)', '소리(부저)', '모터(팬)', 'LED 화면 글자', '무선 알림'];
const V2_EX = [['어르신', '흔들림', '소리', '낙상 알림 지팡이'], ['어두운 골목', '움직임', '불', '스마트 가로등']];
const eunNeun = w => { const ch = String(w).trim().slice(-1).charCodeAt(0) - 0xAC00; return ch >= 0 && ch <= 11171 && ch % 28 ? '은' : '는'; };
const v2Line = v => `우리 동네 ${v?.who ? v.who + eunNeun(v.who) : '[누가]는'} ${v?.when || '[언제]'} ${v?.what || '[무엇]'} 때문에 불편하다.`;
const v2Prompt = v => `너는 중학생에게 마이크로비트를 가르치는 친절한 선생님이야.\n${v2Line(v)}\n이 문제를 해결하려고 ${v.base && v.base !== '새로 만들기' ? '이미 만든 ' + v.base + '을(를) 바꿔서 ' : ''}"${v.name || '발명품 2.0'}"을(를) 만들 거야.\n센서: ${v.sensor || '(아직 못 정함)'} / 출력: ${v.output || '(아직 못 정함)'}\n새로 추가할 기능: ${v.newFeat || '(아직 못 정함)'}\nMakeCode 블록을 어떤 순서로 놓으면 되는지 번호를 붙여 쉽게 알려 줘. 확장 보드에 꽂는 핀 번호도 알려 줘.`;
const PPT_SLIDES = [
  { n: '우리 회사 소개', d: '회사 이름, 로고, 팀원 역할' },
  { n: '문제', d: '우리 동네의 불편한 사람과 불편한 순간' },
  { n: '우리 발명품', d: '이름과 하는 일' },
  { n: '작동 방법', d: '사용한 센서와 출력, 시연 사진' },
  { n: '기대 효과', d: '누가 어떻게 좋아지는지' },
  { n: '투자해 주세요!', d: '투자자에게 한 줄 (8차시 투자로 연결)' }
];
function pptHints(room, g) {
  const d = doc(room, g), c = d.company || {}, v = d.v2 || {}, p = d.plan || {};
  return [
    [c.name ? '회사 이름: ' + c.name : '', roleList(c).length ? '역할: ' + roleList(c).join(', ') : ''],
    [v.who ? v2Line(v) : (c.problem ? '문제: ' + c.problem : '')],
    [(v.name || p.name) ? '발명품: ' + (v.name || p.name) : '', v.newFeat ? '새 기능: ' + v.newFeat : ''],
    [(v.sensor || v.output) ? `센서 ${v.sensor || '-'} → 출력 ${v.output || '-'}` : '', v.how ? '작동: ' + v.how : ''],
    [c.world ? '세상은 ' + c.world + ' 좋아져요' : ''],
    [d.script?.ask || '']
  ].map(a => a.filter(Boolean));
}
/* 명패·소감 릴레이: 회사 이름 + 역할로 부르기 */
const CALL = { ceo: '대표', cto: '기술 담당', cdo: '디자이너', cmo: '홍보 담당', coo: '진행 담당' };
function callNames(room) {
  const out = [];
  groups(room).forEach(g => { const c = doc(room, g).company || {}, co = (c.name || '').trim() || gname(room, g);
    ROLES.forEach(x => String(c.roles?.[x.k] || '').split(/[,、\/]+/).map(s => s.trim().replace(/['"<>]/g, '')).filter(Boolean)
      .forEach(name => out.push({ g, k: x.k, i: x.i, name, co, role: `${x.n} · ${x.r}`, call: `${co} ${CALL[x.k]}`, id: `${g}_${x.k}_${name}` }))); });
  return out;
}
/* 가상 투자: 한 사람당 100만 원(10만 원 × 10칸). 예전 5점 방식으로 투자한 방은 state.fundOld */
const fundCfg = room => room?.state?.fundOld ? { n: 5, unit: 100, tot: '5점', rule: '1점 = 1백만 원' } : { n: 10, unit: 10, tot: '100만 원', rule: '10만 원 단위' };
const fundWon = (room, k) => room?.state?.fundOld ? (k || 0) + '점' : (k ? (k * 10) + '만 원' : '0원');


const SENSORS = [
  { k: 'light', n: '빛' }, { k: 'temp', n: '온도' }, { k: 'accel', n: '가속도' },
  { k: 'soil', n: '토양 수분' }, { k: 'mic', n: '마이크(소리)' }, { k: 'pir', n: 'PIR(인체 감지)' },
  { k: 'sonar', n: '초음파' }, { k: 'compass', n: '나침반' }, { k: 'radio', n: '라디오(무선)' }
];
const SN = k => (SENSORS.find(s => s.k === k) || {}).n || k;
const OUTPUTS = ['LED 화면', '스피커(소리)', '서보 모터', '네오픽셀 불빛', '팬(모터)', '무선 알림', '릴레이(전원 끄기)'];
const PINS = ['P0', 'P1', 'P2', 'P8', 'P12', 'P13', 'P14', 'P15', 'P16'];
const IN_PARTS = [
  { n: '인체 감지 센서 (PIR)', ext: 1 }, { n: '초음파 센서', ext: 1, note: '초음파 센서는 신호선이 2개(Trig·Echo)라서 핀 2개를 써요. 남은 하나는 옆 핀에 꽂아요.' },
  { n: '토양 수분 센서', ext: 1 }, { n: '레버 스위치', ext: 1 },
  { n: '마이크로비트 내장 센서 (빛·온도·소리·기울기·나침반·A/B 버튼)', ext: 0 }
];
const OUT_PARTS = [
  { n: 'LED 모듈', ext: 1 }, { n: '부저', ext: 1 },
  { n: 'DC 모터 모듈 (+프로펠러)', ext: 1, note: '모터는 힘이 많이 필요해요. Power:bit에 건전지를 넣어 전원을 주고, 프로펠러는 모터 축에 끼워요.' },
  { n: '마이크로비트 내장 출력 (LED 화면·스피커·무선)', ext: 0 }
];
const KIT = ['초음파 센서', '확장 보드', 'Power:bit', '토양 수분 센서', '인체 감지 센서', '레버 스위치', '부저', 'LED 모듈', 'DC 모터 모듈', '점퍼선', 'USB 케이블', '3가닥 연결선', '악어클립선', '프로펠러'];
const KIT_IMG = 'kit.jpg';
const PART_OLD = { '인체 감지(PIR) 센서': '인체 감지 센서 (PIR)', '레버 스위치·버튼 모듈': '레버 스위치', 'DC 모터(팬) 모듈': 'DC 모터 모듈 (+프로펠러)' };
const partOf = (list, n) => list.find(x => x.n === (PART_OLD[n] || n));
function wiringSVG(p) {
  const ip = partOf(IN_PARTS, p?.inPart), op = partOf(OUT_PARTS, p?.outPart);
  const px = pin => 34 + PINS.indexOf(pin) * 31, rowY = { S: 196, V: 216, G: 236 }, col = { S: '#F2C230', V: '#D93B3B', G: '#222' };
  const part = (x, y, part, pin, kind, color) => {
    if (!part) return `<rect x="${x}" y="${y}" width="150" height="72" rx="12" fill="#f4f6f3" stroke="#bbb" stroke-dasharray="5 4"/><text x="${x + 75}" y="${y + 32}" text-anchor="middle" font-size="13" fill="#888">${kind} 부품</text><text x="${x + 75}" y="${y + 52}" text-anchor="middle" font-size="12" fill="#aaa">아래에서 골라요</text>`;
    const name = part.n.length > 13 ? part.n.slice(0, 12) + '…' : part.n;
    let s = `<rect x="${x}" y="${y}" width="150" height="72" rx="12" fill="${color}" stroke="#0E3B2E" stroke-width="2"/><text x="${x + 82}" y="${y + 20}" text-anchor="middle" font-size="11" fill="#0E3B2E" font-weight="700">${kind}</text><text x="${x + 82}" y="${y + 38}" text-anchor="middle" font-size="12.5" fill="#0E3B2E" font-weight="900">${esc(name)}</text>`;
    if (!part.ext) return s + `<text x="${x + 82}" y="${y + 58}" text-anchor="middle" font-size="11" fill="#1F8A4C">마이크로비트 안에 있어요 · 연결 없음</text>`;
    s += `<text x="${x + 82}" y="${y + 58}" text-anchor="middle" font-size="11" fill="#0E3B2E">${pin ? pin + '에 연결' : '↑ 위에서 핀을 골라요'}</text>`;
    ['S', 'V', 'G'].forEach((k, i) => { const yy = y + 16 + i * 20; s += `<circle cx="${x}" cy="${yy}" r="5" fill="${col[k]}"/><text x="${x + 9}" y="${yy + 4}" font-size="10" font-weight="700" fill="${col[k] === '#222' ? '#222' : col[k]}">${k}</text>`;
      if (pin && PINS.includes(pin)) { const sx = px(pin), sy = rowY[k]; s += `<path d="M${sx} ${sy} C ${sx + 70} ${sy}, ${x - 50} ${yy}, ${x - 5} ${yy}" fill="none" stroke="${col[k]}" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>`; } });
    return s;
  };
  return `<svg viewBox="0 0 530 290" style="width:100%;max-width:620px;display:block;margin:0 auto;background:#fff;border-radius:14px">
   <rect x="80" y="14" width="160" height="110" rx="10" fill="#1d1d1d"/><text x="160" y="34" text-anchor="middle" font-size="11" fill="#fff">micro:bit</text>
   ${[0,1,2,3,4].map(r => [0,1,2,3,4].map(c => `<rect x="${130 + c * 13}" y="${44 + r * 13}" width="7" height="7" rx="1.5" fill="#E8483B" opacity=".85"/>`).join('')).join('')}
   <circle cx="104" cy="80" r="9" fill="#555"/><text x="104" y="84" text-anchor="middle" font-size="10" fill="#fff">A</text><circle cx="216" cy="80" r="9" fill="#555"/><text x="216" y="84" text-anchor="middle" font-size="10" fill="#fff">B</text>
   <rect x="12" y="124" width="296" height="128" rx="10" fill="#3a3a3a"/><text x="160" y="142" text-anchor="middle" font-size="11" fill="#fff">확장 보드</text>
   ${PINS.map(pn => { const x = px(pn), on = pn === p?.inPin || pn === p?.outPin; return `<text x="${x}" y="${178}" text-anchor="middle" font-size="11" font-weight="${on ? 900 : 400}" fill="${on ? '#FFC93C' : '#ddd'}">${pn.slice(1)}</text>${['S', 'V', 'G'].map(k => `<circle cx="${x}" cy="${rowY[k]}" r="6" fill="${col[k]}" stroke="${on ? '#fff' : 'none'}" stroke-width="2"/>`).join('')}`; }).join('')}
   <text x="20" y="200" font-size="9" fill="#F2C230">S</text><text x="20" y="220" font-size="9" fill="#ff8080">V</text><text x="20" y="240" font-size="9" fill="#bbb">G</text>
   ${part(365, 40, ip, p?.inPin, '📡 입력', '#E3F0FF')}${part(365, 172, op, p?.outPin, '💡 출력', '#FFF4D6')}
   <text x="12" y="276" font-size="11" fill="#0E3B2E"><tspan fill="#C99A00" font-weight="700">● S 노랑 = 신호</tspan>   <tspan fill="#D93B3B" font-weight="700">● V 빨강 = 전원(+)</tspan>   <tspan font-weight="700">● G 검정 = 접지(-, GND)</tspan></text></svg>`;
}
function wiringNotes(p) {
  const ip = partOf(IN_PARTS, p?.inPart), op = partOf(OUT_PARTS, p?.outPart), L = [];
  if (ip?.ext && p.inPin) L.push(`📡 ${ip.n}: S → <b>${p.inPin}</b> 노란 S열, V → 같은 줄 빨간 V, G → 같은 줄 검은 G`);
  if (op?.ext && p.outPin) L.push(`💡 ${op.n}: S → <b>${p.outPin}</b> 노란 S열, V → 같은 줄 빨간 V, G → 같은 줄 검은 G`);
  if (ip?.ext && op?.ext && p.inPin && p.inPin === p.outPin) L.push('<span class="bad">⚠️ 입력과 출력이 같은 핀이에요. 다른 핀으로 바꿔요.</span>');
  [ip, op].forEach(x => x?.note && L.push('⚡ ' + x.note));
  return L;
}
const WIRE_CHECK = ['전원을 끄고 마이크로비트를 확장 보드에 끼웠어요', '신호선(S)을 코드와 같은 핀 번호에 꽂았어요', '전원(V, 빨강)과 접지(G, 검정)를 바꿔 꽂지 않았어요', '선생님과 확인한 뒤 전원을 켜고 시험했어요'];
function smRank(room) {
  const rd = room?.state?.sm?.round, per = {};
  groups(room).forEach(g => (per[g] = { g, sum: 0, n: 0, fin: 0, top: null }));
  vals(room?.sm).filter(x => x.round === rd && per[x.g]).forEach(x => { const p = per[x.g]; p.sum += x.best || 0; p.n++; if (x.fin) p.fin++; if (!p.top || (x.best || 0) > (p.top.best || 0)) p.top = x; });
  return Object.values(per).map(p => ({ ...p, avg: p.n ? Math.round(p.sum / p.n) : 0 })).sort((a, b) => b.avg - a.avg || b.n - a.n);
}
const smLeft = sm => (sm?.on && sm.end ? Math.max(0, (sm.end - now()) / 1000) : 0);
const smLive = sm => !!(sm?.on && !sm.stop);
const SM_QN = 27;
const QUIZ = [
  { q: '밤에 골목이 어두워서 무서워요.', a: 'light', e: '빛 센서로 어두워지는 걸 알아채서 가로등을 자동으로 켤 수 있어요.' },
  { q: '교실이 너무 더워요. 에어컨을 언제 켜야 할지 모르겠어요.', a: 'temp', e: '온도 센서로 기준 온도를 넘으면 알려 주거나 팬을 켤 수 있어요.' },
  { q: '할머니가 넘어지시면 가족이 바로 알았으면 좋겠어요.', a: 'accel', e: '가속도 센서는 갑작스러운 충격과 기울어짐을 알아챌 수 있어요.' },
  { q: '화분에 물 주는 걸 자꾸 깜빡해요.', a: 'soil', e: '토양 수분 센서로 흙이 마르면 알려 줄 수 있어요.' },
  { q: '도서관에서 너무 시끄러우면 알려 주고 싶어요.', a: 'mic', e: '마이크 센서로 소리 크기를 재서 시끄러우면 표시할 수 있어요.' },
  { q: '아무도 없는 화장실에 불이 계속 켜져 있어요.', a: 'pir', e: 'PIR 센서는 사람의 움직임을 알아채서 사람이 없으면 불을 끌 수 있어요.' },
  { q: '주차할 때 벽에 얼마나 가까운지 알고 싶어요.', a: 'sonar', e: '초음파 센서는 소리를 쏘고 돌아오는 시간으로 거리를 재요.' },
  { q: '산에서 길을 잃지 않게 방향을 알고 싶어요.', a: 'compass', e: '나침반 센서로 동서남북 방향을 알 수 있어요.' },
  { q: '멀리 있는 친구에게 버튼 하나로 신호를 보내고 싶어요.', a: 'radio', e: '마이크로비트 라디오로 다른 마이크로비트에 무선 신호를 보낼 수 있어요.' }
];
const BUG = [
  { t: '경비 시스템', items: [
    { s: 'PIR 센서는 사람 몸에서 나오는 적외선을 감지해요.', w: false },
    { s: '초음파 센서는 빛을 쏘아서 거리를 재요.', w: true, e: '초음파 센서는 빛이 아니라 소리(초음파)를 쏘아요.' },
    { s: '마이크로비트 라디오로 다른 마이크로비트에 무선 신호를 보낼 수 있어요.', w: false },
    { s: '침입이 감지되면 스피커로 경보음을 울리게 만들 수 있어요.', w: false },
    { s: '가속도 센서는 주변 온도를 재는 센서예요.', w: true, e: '가속도 센서는 움직임·기울기·충격을 재요. 온도는 온도 센서가 재요.' }
  ] },
  { t: '스마트 팜', items: [
    { s: '토양 수분 센서 값이 낮으면 흙이 말랐다는 뜻이에요.', w: false },
    { s: '마이크로비트는 LED 화면을 이용해 주변 밝기를 잴 수 있어요.', w: false },
    { s: '온도가 너무 높을 때 팬을 돌리면 식물을 보호할 수 있어요.', w: false },
    { s: '나침반 센서로 흙 속 영양분을 측정할 수 있어요.', w: true, e: '나침반 센서는 방향을 알려 줘요. 영양분은 잴 수 없어요.' },
    { s: '물 펌프는 센서 없이도 흙이 마른 걸 스스로 알아요.', w: true, e: '펌프는 스스로 알 수 없어요. 토양 수분 센서가 알려 줘야 해요.' }
  ] }
];
const BUG_FLAT = BUG.flatMap(b => b.items.map(i => ({ ...i, t: b.t })));
const BUG_ANSWER = BUG_FLAT.map((x, i) => (x.w ? i : -1)).filter(i => i >= 0).join(',');
const WHERE = ['우리 교실', '학교', '동네', '집'];
const WHEN = ['아침', '수업 중', '쉬는 시간', '점심시간', '방과 후', '밤', '주말'];
const INVESTOR_Q = [
  '이 발명품은 얼마에 팔 생각인가요?', '비슷한 제품과 무엇이 달라요?', '고장 나면 어떻게 해요?',
  '누가 가장 많이 쓸까요?', '에너지를 얼마나 아낄 수 있나요?', '다음에 더 발전시킨다면 무엇을 추가할래요?'
];
const SCRIPT_KEYS = [
  { k: 'hello', n: '① 인사', ph: '안녕하세요! 저희는 ○○입니다.' },
  { k: 'problem', n: '② 문제', ph: '우리 마을에는 ○○ 문제가 있어요.' },
  { k: 'demo', n: '③ 기술 시연', ph: '○○ 센서가 ○○을 감지하면 ○○이 작동해요.' },
  { k: 'effect', n: '④ 기대 효과', ph: '이 발명품으로 에너지를 아끼고 ○○해져요.' },
  { k: 'ask', n: '⑤ 투자 부탁', ph: '저희 회사에 투자해 주세요! 감사합니다.' }
];
const POSTER_CHECK = ['회사 로고가 보이나요?', '발명품 이름이 크게 쓰여 있나요?', '해결하는 문제가 한 줄로 보이나요?', '사용한 센서가 적혀 있나요?', '멀리서도 글씨가 읽히나요?', '환경(그린) 효과가 드러나나요?'];
const FUND_UNIT = 100; // 투자 1점 = 1백만 원

/* ---------- 방 데이터 계산 ---------- */
const gc = room => Number(room?.state?.groupCount) || 6;
const groups = room => Array.from({ length: gc(room) }, (_, i) => i + 1);
const doc = (room, g) => room?.docs?.[g] || {};
function gname(room, g) { return doc(room, g).company?.name?.trim() || room?.groupNames?.[g] || `${g}모둠`; }
function totals(room) {
  const t = {}; groups(room).forEach(g => (t[g] = BASE));
  vals(room?.scores).forEach(s => { const a = Number(s.amt); if (t[s.g] != null && Number.isFinite(a) && Math.abs(a) <= 100000) t[s.g] += a; });
  return t;
}
function ranking(room) {
  const t = totals(room);
  const arr = groups(room).map(g => ({ g, v: t[g] })).sort((a, b) => b.v - a.v);
  arr.forEach((x, i) => (x.rank = i && arr[i - 1].v === x.v ? arr[i - 1].rank : i + 1));
  return arr;
}
const roomPath = code => `rooms/${code}`;
function studentURL(code) {
  const base = location.href.split('?')[0].replace(/[^/]*$/, '');
  return `${base}index.html?room=${code}${DEMO ? '&demo=1' : ''}`;
}
function companyLines(c) {
  return {
    l1: `우리 기업의 이름은 ${c.name || '___'}입니다`,
    l2: `${c.problem || '___'} 문제를 해결하려고 합니다`,
    l3: `세상은 ${c.world || '___'} 좋아집니다`
  };
}
const GCOLORS = ['#4E8B53', '#5B8DEF', '#E07A3F', '#C2416B', '#8B5CF6', '#3F7F8C', '#D4A017', '#6B7280'];
const gcolor = g => GCOLORS[(g - 1) % GCOLORS.length];
function evCounts(room) { const cnt = {}; groups(room).forEach(g => (cnt[g] = 0)); vals(room?.evidence).forEach(x => !x.dup && cnt[x.g] != null && cnt[x.g]++); return cnt; }
function evBarHTML(room, myG) {
  const cnt = evCounts(room), max = Math.max(1, ...Object.values(cnt)), all = vals(room?.evidence), dups = all.filter(x => x.dup).length;
  return `<h3 style="margin-top:0">모둠별 증거 수 <span class="muted" style="font-size:.8rem;font-family:'Noto Sans KR'">· 전체 ${all.length - dups}개 (중복 ${dups}개 제외)</span></h3>${groups(room).map(g => `<div class="row" style="flex-wrap:nowrap;margin:5px 0;${g === myG ? 'font-weight:900' : ''}"><span style="width:9.5em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span style="color:${gcolor(g)}">●</span> ${esc(gname(room, g))}${g === myG ? ' (우리)' : ''}</span><div style="flex:1;height:18px;background:#e9f1e6;border-radius:9px;overflow:hidden"><i style="display:block;height:100%;width:${cnt[g] / max * 100}%;background:${gcolor(g)};transition:width .4s"></i></div><b style="width:3em;text-align:right">${cnt[g]}개</b></div>`).join('')}`;
}
function ideaPrompts(room, g) {
  const ev = vals(room?.evidence).filter(x => x.g === g && !x.dup).slice(-3).map(x => `${x.where} ${x.what}`);
  const prob = ev.length ? ev.join(', ') : '(우리 모둠이 찾은 에너지 낭비)';
  const persona = doc(room, g).company?.persona || '바쁜 중학생, 친환경에 관심이 많음';
  return {
    few: `우리 모둠이 찾은 에너지 낭비 문제: ${prob}
이 문제를 줄일 수 있는 창업 아이디어를 5개만 제안해 줘!
예시처럼 '아이디어 이름 - 한 줄 설명'으로 써 줘.
예시 1) 꺼져라 교실 - 사람이 없으면 교실 불을 자동으로 꺼 주는 장치
예시 2) 물방울 지킴이 - 수도꼭지를 오래 틀어 두면 소리로 알려 주는 장치`,
    per: `다음 페르소나에 맞는 창업 아이디어를 3개 제안해 줘!
- 페르소나: ${persona}
- 해결하고 싶은 문제: ${prob}
마이크로비트 센서로 만들 수 있는 아이디어면 좋겠어.`
  };
}
const ROLES = [
  { k: 'ceo', n: 'CEO', r: '대표·발표', i: '🎤', d: '문제와 해결 방법을 소개해요.', bg: '#E3F0FF' },
  { k: 'cto', n: 'CTO', r: '기술·시연', i: '🔧', d: '마이크로비트가 작동하는 모습을 보여 줘요.', bg: '#E8F6DC' },
  { k: 'cdo', n: 'CDO', r: '디자인', i: '🎨', d: '로고와 포스터를 만들어요.', bg: '#FFF4D6' },
  { k: 'cmo', n: 'CMO', r: '홍보', i: '📣', d: '발명품의 장점을 알리는 문구를 만들어요.', bg: '#FFE6DE' },
  { k: 'coo', n: 'COO', r: '진행·기록', i: '⏱️', d: '시간을 확인하고 패들렛에 결과를 올려요.', bg: '#EEE6FA' }
];
const roleList = c => ROLES.filter(x => (c?.roles?.[x.k] || '').trim()).map(x => `${x.n}(${x.r}) ${c.roles[x.k].trim()}`);
function rolesHTML(c, big) {
  return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(${big ? 170 : 120}px,1fr));gap:8px;margin-top:8px">${ROLES.map(x => `<div style="background:${x.bg};border-radius:14px;padding:8px;text-align:center"><div class="num" style="font-size:${big ? 1.6 : 1.1}rem">${x.i} ${x.n}</div><div class="muted" style="font-size:.8rem">${x.r}</div><b style="font-size:${big ? 1.4 : 1}rem">${esc(c?.roles?.[x.k] || '-')}</b></div>`).join('')}</div>`;
}
function scriptLines(c, fb) {
  const nm = c.name || '___', who = k => (c.roles?.[k] || '').trim(), first = ['ceo', 'cto', 'cmo', 'cdo', 'coo'].map(who).find(Boolean) || fb || '발표자';
  const sp = ks => { for (const k of ks) if (who(k)) return { who: who(k), role: ROLES.find(x => x.k === k).n }; return { who: first, role: '' }; };
  return [
    [sp(['ceo']), `안녕하세요! 저희는 그린 스타트업 '${nm}'입니다.`],
    [sp(['cmo', 'ceo']), `우리 마을에는 '${c.problem || '___'}' 문제가 있습니다.`],
    [sp(['cto', 'ceo']), `우리 기업 ${josa(nm, '은/는')} 마이크로비트 센서로 이 문제를 해결하려고 합니다.`],
    [sp(['cdo', 'ceo']), `이 문제를 해결하면 세상은 ${c.world || '___'} 좋아집니다.`],
    [sp(['coo', 'ceo']), `앞으로 ${josa(nm, '이/가')} 만들어 갈 변화를 응원해 주세요. 감사합니다!`]
  ].map(([s, t]) => ({ ...s, t }));
}
function scriptHTML(c, fb, big) {
  if (!c?.name) return '<p class="muted">회사 이름을 먼저 적어 주세요.</p>';
  const L = scriptLines(c, fb), sec = Math.max(15, Math.round(L.reduce((a, x) => a + x.t.replace(/\s/g, '').length, 0) / 6));
  return `<ol style="margin:6px 0;padding-left:1.6em;font-size:${big ? 1.35 : 1}rem;line-height:1.7">${L.map(x => `<li style="margin:4px 0"><span style="background:#DDEFD6;color:#1F6B3A;border-radius:8px;padding:1px 8px;font-size:.8em;font-weight:700;margin-right:6px">${esc(x.who)}${x.role ? ' · ' + x.role : ''}</span>${esc(x.t)}</li>`).join('')}</ol>
  <p class="muted" style="font-size:.85rem;margin:4px 0 0">이름이 붙은 문장을 나눠서 읽어요. 약 ${sec}초</p>`;
}
function companyScript(c) {
  if (!c.name) return '회사 이름을 먼저 적어 주세요.';
  return scriptLines(c).map((x, n) => `${n + 1}. [${x.who}] ${x.t}`).join('\n') + (roleList(c).length ? `\n\n👥 우리 회사 사람들: ${roleList(c).join(', ')}` : '');
}
const sensorList = p => Object.keys(p?.sensors || {}).filter(k => p.sensors[k]);
const outputList = p => Object.keys(p?.outputs || {}).filter(k => p.outputs[k]);
function declaration(p) {
  const s = sensorList(p).map(SN);
  return `우리 모둠은 ${s.length ? s.join(', ') + ' 센서' : '○○ 센서'}를 활용해 ${p?.name || '○○'} 발명품을 만들겠습니다!`;
}
function geminiPrompt(room, g) {
  const d = doc(room, g), p = d.plan || {}, c = d.company || {};
  return `너는 중학생 발명 대회를 도와주는 친절한 마이크로비트 전문가 선생님이야.
우리 모둠의 회사 이름은 '${c.name || gname(room, g)}'이고, '${p.problem || c.problem || '(해결할 문제)'}' 문제를 해결하려고 해.
우리가 만들 발명품은 '${p.name || '(발명품 이름)'}'이고, 작동 방법은 '${p.how || '(작동 방법)'}'이야.
지금 생각한 센서: ${sensorList(p).map(SN).join(', ') || '아직 없음'} / 출력: ${outputList(p).join(', ') || '아직 없음'}
마이크로비트로 쓸 수 있는 센서(빛, 온도, 가속도, 토양 수분, 마이크, PIR, 초음파, 나침반, 라디오) 가운데 이 발명품에 가장 알맞은 센서를 2가지만 추천해 줘.
각 센서를 고른 이유를 중학생이 이해하기 쉽게 한두 문장으로 설명해 줘.`;
}
/* ---------- 제미나이 → MakeCode 코드 ---------- */
const CANVA_JOIN = 'https://www.canva.com/brand/join?token=IoGjzvXg10tTdaUObcBwpA&brandingVariant=edu&invitationDestinationType=group';
function slideEmbed(u) {
  u = String(u || '').trim(); if (!/^https?:\/\//.test(u)) return null;
  let m = u.match(/canva\.com\/design\/([^/?#]+)\/([^/?#]+)/); if (m) return `https://www.canva.com/design/${m[1]}/${m[2]}/view?embed`;
  m = u.match(/docs\.google\.com\/presentation\/d\/([^/?#]+)/); if (m) return `https://docs.google.com/presentation/d/${m[1]}/embed?start=false&loop=false`;
  return null;
}
const slideKind = u => /canva\.com/.test(u) ? '캔바' : /docs\.google\.com\/presentation/.test(u) ? '구글 슬라이드' : /(onedrive|sharepoint|1drv)/.test(u) ? 'PPT(원드라이브)' : /drive\.google\.com/.test(u) ? '구글 드라이브' : '링크';
const MAKECODE = 'https://makecode.microbit.org/';
function makecodeId(url) {
  const m = String(url || '').trim().match(/makecode\.microbit\.org\/(?:#pub:|---run\?id=)?(_[A-Za-z0-9]{10,}|S\d{5}-\d{5}-\d{5}-\d{5})/);
  return m ? m[1] : null;
}
const makecodeRun = id => `${MAKECODE}---run?id=${id}`;
const makecodeOpen = id => `${MAKECODE}#pub:${id}`;
function codePrompt(room, g) {
  const p = doc(room, g).plan || {};
  const sen = p.inSensor || sensorList(p).map(SN).join(', ') || '';
  return `우리는 중학생 모둠이고 마이크로비트로 생활 속 불편함을 해결하려고 해.
불편함: ${p.problem || '(          )'}
입력 센서: ${p.inPart ? p.inPart + (sen ? ' (' + sen + ')' : '') : (sen ? sen + ' 센서' : '(      ) 센서')}, 핀 (${partOf(IN_PARTS, p.inPart)?.ext === 0 ? '내장' : p.inPin || '   '})
출력: ${p.outPart ? p.outPart + (p.outName ? ' (' + p.outName + ')' : '') : (p.outName || outputList(p).join(', ') || '(      )')}, 핀 (${partOf(OUT_PARTS, p.outPart)?.ext === 0 ? '내장' : p.outPin || '   '})
원하는 작동: ${p.rule || '(센서)가 (조건)이면 (출력)이 된다'}
① 입력-제어-출력 표로 정리해 줘
② MakeCode 블록 이름으로, 10개 이하로 알려 줘`;
}
const CODE_RETRY = [
  ['답이 너무 길어요', '블록 5개로 더 짧게 다시 써 줘.'],
  ['없는 블록이 나와요', 'MakeCode 기본 블록만 써서 다시 알려 줘.'],
  ['작동이 안 돼요', '내가 (무엇을 했는데) → (이렇게 됐고) → (이렇게 되길 원해). 고칠 부분을 알려 줘.']
];
const AI_CHECK = ['블록이 MakeCode에 있나요?', '핀 번호가 맞나요?', '값(숫자)이 맞나요?'];

function fillScript(room, g) {
  const d = doc(room, g), p = d.plan || {}, c = d.company || {};
  const name = c.name || gname(room, g);
  const sen = (p.finalSensor || sensorList(p).map(SN).join(', ') || '○○') ;
  return {
    hello: `안녕하세요! 저희는 ${name}입니다.`,
    problem: `우리 마을에는 ${josa(p.problem || c.problem || '○○', '이/가')} 문제예요.`,
    demo: `그래서 ${josa(p.name || '○○', '을/를')} 만들었어요. ${sen} 센서를 활용해서 ${p.how || p.rule || '○○하게 작동해요'}.`,
    effect: `이 발명품을 쓰면 세상은 ${c.world || '더 푸르게'} 좋아질 거예요.`,
    ask: `${josa(name, '은/는')} 우리 마을을 바꿀 준비가 되었어요. 저희에게 투자해 주세요! 감사합니다.`
  };
}

/* ---------- 타이머 ---------- */
function timerLeft(t) {
  if (!t) return 0;
  if (t.end) return Math.max(0, (t.end - now()) / 1000);
  return t.remain ?? t.dur ?? 0;
}
const fmtTime = s => { s = Math.ceil(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function timerHTML(t, big) {
  if (!t) return '';
  return `<div class="timer ${big ? 'big' : ''}"><div class="tlabel">${esc(t.label || '타이머')}</div><div class="tnum tmr">${fmtTime(timerLeft(t))}</div><div class="tbar"><i class="tmrbar"></i></div></div>`;
}
function ringTimerHTML(t, size = 230) {
  const r = 100, C = 2 * Math.PI * r, left = timerLeft(t), f = t?.dur ? left / t.dur : 1;
  return `<div style="position:relative;width:${size}px;height:${size}px;margin:0 auto"><svg viewBox="0 0 230 230" width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle cx="115" cy="115" r="${r}" fill="none" stroke="#e3eee0" stroke-width="18"/><circle class="tmrring" data-c="${C}" cx="115" cy="115" r="${r}" fill="none" stroke="#4E8B53" stroke-width="18" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" style="transition:stroke-dashoffset .25s linear"/></svg>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="num tmr" style="font-size:${size * 0.27}px;line-height:1">${fmtTime(left)}</div><div class="muted" style="font-size:${Math.max(12, size * 0.06)}px">${esc(t?.label || '대기 중')}</div></div></div>`;
}
function tickTimers(t) {
  if (t) { const lf = timerLeft(t); document.querySelectorAll('.tmrring').forEach(el => { const C = +el.dataset.c; el.setAttribute('stroke-dashoffset', C * (1 - (t.dur ? lf / t.dur : 0))); el.setAttribute('stroke', lf <= 0 ? '#C0392B' : lf <= 10 ? '#E07A3F' : '#4E8B53'); }); }
  if (!t) return;
  const left = timerLeft(t);
  document.querySelectorAll('.tmr').forEach(el => { el.textContent = fmtTime(left); el.classList.toggle('done', t && left <= 0); });
  document.querySelectorAll('.tmrbar').forEach(el => (el.style.width = (t?.dur ? (left / t.dur) * 100 : 0) + '%'));
}


/* ---------- 🎵 미션 임파서블 느낌 타이머 음악 (Web Audio로 직접 연주, 음악 파일 없음) ---------- */
const MI = { ctx: null, on: false, next: 0, step: 0, iv: null, lastEnd: null };
const musicOn = () => localStorage.getItem('green_music') !== 'off';
function miCtx() { if (!MI.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; MI.ctx = new A(); } if (MI.ctx.state === 'suspended') MI.ctx.resume(); return MI.ctx; }
function miNote(f, t, len, type = 'square', vol = 0.12, cut = 900) {
  const c = MI.ctx, o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
  o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = cut;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(fl); fl.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + 0.02);
}
function miHat(t) { const c = MI.ctx, b = c.createBuffer(1, c.sampleRate * 0.04, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = 0.05; s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); }
/* 5/4 박자 베이스: 솔 솔 시♭ 도 | 솔 솔 파 파# (점4·점4·4·4) + 위 멜로디 */
const MI_BEAT = 60 / 165;
const MI_BASS = [[98, 1.5], [98, 1.5], [116.54, 1], [130.81, 1], [98, 1.5], [98, 1.5], [87.31, 1], [92.5, 1]];
const MI_TOP = [[783.99, 0.5], [587.33, 0.5], [415.3, 4], [783.99, 0.5], [587.33, 0.5], [392, 4], [783.99, 0.5], [587.33, 0.5], [369.99, 4], [349.23, 0.5], [392, 0.5], [0, 4]];
function miSchedule() {
  const c = MI.ctx; if (!c) return;
  while (MI.next < c.currentTime + 0.3) {
    const [f, d] = MI_BASS[MI.step % MI_BASS.length], len = d * MI_BEAT;
    miNote(f, MI.next, len * 0.85, 'sawtooth', 0.16, 700);
    for (let h = 0; h < d * 2; h++) miHat(MI.next + h * MI_BEAT / 2);
    if (MI.step % MI_BASS.length === 0 && Math.floor(MI.step / MI_BASS.length) % 2 === 1) { let tt = MI.next; MI_TOP.forEach(([tf, td]) => { if (tf) miNote(tf, tt, td * MI_BEAT * 0.9, 'triangle', 0.09, 3000); tt += td * MI_BEAT; }); }
    MI.next += len; MI.step++;
  }
}
function miStart() { if (MI.on || !miCtx()) return; MI.on = true; MI.step = 0; MI.next = MI.ctx.currentTime + 0.05; miSchedule(); MI.iv = setInterval(miSchedule, 100); }
function miStop() { MI.on = false; clearInterval(MI.iv); MI.iv = null; }
function miAlarm() { if (!miCtx()) return; const t0 = MI.ctx.currentTime; [0, 0.35, 0.7].forEach(d => miNote(880, t0 + d, 0.28, 'square', 0.15, 4000)); miNote(1318.5, t0 + 1.05, 0.7, 'square', 0.15, 4000); }
/* 선생님 화면에서 250ms마다 불러요: 돌아가는 동안 음악, 끝나면 알람 */
function musicTick(t) {
  const running = t && t.end && timerLeft(t) > 0;
  if (running && musicOn()) miStart(); else if (MI.on) miStop();
  if (t && t.end && timerLeft(t) <= 0 && MI.lastEnd !== t.end && now() - t.end < 3000) { MI.lastEnd = t.end; if (musicOn()) miAlarm(); }
}

/* ---------- UI 도우미 ---------- */
function toast(msg, actLabel, fn, ms = 5000) {
  let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<span>${esc(msg)}</span>`;
  if (actLabel) { const b = document.createElement('button'); b.textContent = actLabel; b.onclick = () => { fn(); el.remove(); }; el.appendChild(b); }
  box.appendChild(el); setTimeout(() => el.remove(), ms);
}
function modal(html, onReady) {
  closeModal();
  const m = document.createElement('div'); m.id = 'modal';
  m.innerHTML = `<div class="mbox"><button class="mclose" data-close>✕</button>${html}</div>`;
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); });
  document.body.appendChild(m); onReady && onReady(m); return m;
}
function closeModal() { const m = $('#modal'); m && m.remove(); if (window.__pendingRender) { window.__pendingRender = false; window.render && window.render(); } }
function makeQR(el, text, size) {
  el.innerHTML = '';
  if (typeof QRCode === 'undefined') { el.innerHTML = `<div class="noqr">QR을 그리려면 인터넷이 필요해요<br>${esc(text)}</div>`; return; }
  new QRCode(el, { text, width: size, height: size, correctLevel: QRCode.CorrectLevel.M });
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('복사했어요! 제미나이에 붙여 넣어 보세요.'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('복사했어요!'); }
}
function shrinkImage(file, max) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const sc = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = rej; img.src = url;
  });
}
// 입력 중에는 화면을 다시 그리지 않아요 (글자가 지워지지 않게)
function safeRender(fn) { setTimeout(() => safeRenderNow(fn), 30); }
function safeRenderNow(fn) {
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.type !== 'button' && a.type !== 'checkbox' && a.type !== 'file') { window.__pendingRender = true; return; }
  if ($('#modal') && !$('#modal').dataset.live) { window.__pendingRender = true; return; }
  window.__pendingRender = false; fn();
}
document.addEventListener('focusout', () => setTimeout(() => { if (window.__pendingRender && window.render) safeRenderNow(window.render); }, 80));
if (DEMO) document.addEventListener('DOMContentLoaded', () => { const b = document.createElement('div'); b.className = 'demobar'; b.textContent = '🧪 체험 모드: 이 컴퓨터의 탭끼리만 연결돼요 (인터넷 필요 없음)'; document.body.prepend(b); });
