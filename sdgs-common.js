/* SDGs 네오봇 발명대회 - 공통 (common.js 다음에 불러와요) */
const SDGS = [
  { n: 1, t: '빈곤 퇴치', e: '🏠', c: '#E5243B', p: '필요한 물건이 없어 힘든 이웃이 있어요', idea: '기부 물품을 모아 나르는 나눔 배달 로봇' },
  { n: 2, t: '기아 종식', e: '🍚', c: '#DDA63A', p: '급식이 많이 남아 버려져요', idea: '남은 음식을 줄이자고 알려 주는 잔반 줄이기 로봇' },
  { n: 3, t: '건강과 웰빙', e: '💪', c: '#4C9F38', p: '쉬는 시간에 물도 안 마시고 움직이지 않아요', idea: '물 마시기·스트레칭 시간을 알려 주는 건강 지킴이 로봇' },
  { n: 4, t: '양질의 교육', e: '📚', c: '#C5192D', p: '동생들이 숫자와 길 찾기를 어려워해요', idea: '도형을 그리며 숫자를 가르쳐 주는 선생님 로봇' },
  { n: 5, t: '성평등', e: '⚖️', c: '#FF3A21', p: '남자 일, 여자 일을 나누는 말이 있어요', idea: '역할을 공평하게 뽑아 주는 공평 뽑기 로봇' },
  { n: 6, t: '깨끗한 물과 위생', e: '💧', c: '#26BDE2', p: '수도꼭지를 틀어 놓고 가요', idea: '화장실을 돌며 물 잠그라고 알려 주는 물 절약 순찰 로봇' },
  { n: 7, t: '깨끗한 에너지', e: '☀️', c: '#FCC30B', p: '빈 교실에 불이 켜져 있어요', idea: '빈 교실을 돌며 불 끄라고 알려 주는 에너지 순찰 로봇' },
  { n: 8, t: '좋은 일자리와 경제성장', e: '💼', c: '#A21942', p: '가게 사장님이 무거운 물건을 혼자 날라요', idea: '정해진 길로 물건을 나르는 도우미 배달 로봇' },
  { n: 9, t: '산업·혁신·기반시설', e: '🏗️', c: '#FD6925', p: '지하철과 버스가 늦게 와서 불편해요', idea: '검은 선을 따라 정확히 다니는 스마트 지하철 로봇' },
  { n: 10, t: '불평등 감소', e: '🤝', c: '#DD1367', p: '휠체어를 탄 사람이 다니기 어려운 길이 있어요', idea: '경사로 길을 안내해 주는 배리어프리 길 안내 로봇' },
  { n: 11, t: '지속가능한 도시', e: '🏙️', c: '#FD9D24', p: '학교 앞 횡단보도가 위험해요', idea: '불빛과 소리로 건너도 되는지 알려 주는 안전 신호등 로봇' },
  { n: 12, t: '책임 있는 소비와 생산', e: '♻️', c: '#BF8B2E', p: '분리수거를 제대로 안 해요', idea: '쓰레기를 분리수거 통까지 나르는 분리수거 로봇' },
  { n: 13, t: '기후변화 대응', e: '🌍', c: '#3F7E44', p: '일회용 컵을 너무 많이 써요', idea: '텀블러를 쓰자고 노래로 알려 주는 지구 지킴이 로봇' },
  { n: 14, t: '해양 생태계', e: '🐟', c: '#0A97D9', p: '바다에 플라스틱 쓰레기가 떠다녀요', idea: '물 위 쓰레기를 밀어서 모으는 바다 청소 로봇' },
  { n: 15, t: '육상 생태계', e: '🌳', c: '#56C02B', p: '숲에 쓰레기가 버려져 동물이 다쳐요', idea: '숲길을 순찰하며 쓰레기를 알려 주는 숲 지킴이 로봇' },
  { n: 16, t: '평화와 정의', e: '🕊️', c: '#00689D', p: '친구끼리 다투는 일이 많아요', idea: '사이좋게 지내자고 음악을 틀어 주는 평화 로봇' },
  { n: 17, t: '파트너십', e: '🌐', c: '#19486A', p: '혼자서는 큰일을 해결하기 어려워요', idea: '여러 대가 함께 물건을 나르는 협동 로봇' }
];
const SDG_MEAN = {"1":["모든 곳에서 모든 형태의 가난을 없애요.","먹을 것, 입을 것, 살 곳처럼 꼭 필요한 것이 부족한 사람이 없게 해요.",["어려운 이웃에게 옷·학용품 나눔","푸드뱅크로 음식 기부"]],"2":["굶주림을 없애고 누구나 건강한 음식을 먹게 해요.","음식이 모자라거나 버려지지 않게 하고, 농사도 오래 지을 수 있게 해요.",["급식 잔반 줄이기","남는 음식 나누기(푸드 쉐어링)"]],"3":["모든 나이의 사람이 건강하게 살 수 있게 해요.","병을 막고, 몸과 마음이 건강하게 지내도록 도와요.",["손 씻기·물 마시기 습관","운동과 스트레칭, 마음 건강 상담"]],"4":["모든 사람이 공평하게 좋은 교육을 받게 해요.","누구나 학교에 다니고, 평생 배울 수 있는 기회를 가져요.",["책이 부족한 지역에 책 보내기","동생에게 공부 가르쳐 주기"]],"5":["남자와 여자가 똑같이 존중받고 기회를 가져요.","성별 때문에 차별받거나 할 수 있는 일이 정해지지 않게 해요.",["남자 일·여자 일 나누지 않기","역할을 공평하게 나누기"]],"6":["모든 사람이 깨끗한 물과 화장실을 쓸 수 있게 해요.","마실 물을 아끼고 깨끗하게 지키며, 위생 시설을 갖춰요.",["양치할 때 컵 쓰기, 물 잠그기","하천에 쓰레기 버리지 않기"]],"7":["누구나 깨끗하고 값싼 에너지를 쓸 수 있게 해요.","태양광·풍력 같은 재생 에너지를 늘리고 전기를 아껴요.",["빈 교실 불 끄기, 플러그 뽑기","태양광 발전, 풍력 발전"]],"8":["모두가 좋은 일자리를 갖고 경제가 꾸준히 자라요.","안전하고 공정하게 일하고, 어린이 노동이 없게 해요.",["공정무역 초콜릿 사기","지역 가게 이용하기"]],"9":["튼튼한 시설을 만들고 새로운 기술로 발전해요.","도로·교통·인터넷 같은 시설과 과학기술 혁신을 키워요.",["스마트 지하철·자율주행","누구나 쓸 수 있는 인터넷"]],"10":["나라 안, 나라 사이의 차별과 불평등을 줄여요.","장애, 나이, 출신과 상관없이 모두가 함께 누려요.",["휠체어 경사로·점자 블록","다문화 친구와 함께하기"]],"11":["도시와 마을을 안전하고 살기 좋게 만들어요.","교통, 주거, 공원, 안전을 챙겨 오래 살기 좋은 곳으로 만들어요.",["안전한 등굣길·횡단보도","대중교통·자전거 이용"]],"12":["물건을 아껴 쓰고 쓰레기를 줄여요.","만들 때도 쓸 때도 자원을 아끼고, 다시 쓰고 재활용해요.",["분리수거 잘하기","일회용품 대신 다회용품 쓰기"]],"13":["기후 변화를 막기 위해 바로 행동해요.","온실가스를 줄이고, 폭염·홍수 같은 재해에 대비해요.",["텀블러 쓰기, 걷기·자전거","나무 심기, 에너지 절약"]],"14":["바다와 바다 생물을 지켜요.","바다 쓰레기를 줄이고 물고기를 너무 많이 잡지 않아요.",["플라스틱 빨대 안 쓰기","해변 쓰레기 줍기(비치코밍)"]],"15":["숲과 땅, 그곳에 사는 동식물을 지켜요.","숲을 보호하고 멸종 위기 생물을 지키며 땅이 사막이 되지 않게 해요.",["산에 쓰레기 버리지 않기","멸종 위기 동물 보호"]],"16":["평화롭고 공정한 사회를 만들어요.","폭력과 다툼을 줄이고, 누구나 법의 보호를 받아요.",["학교 폭력 예방","친구와 대화로 갈등 풀기"]],"17":["모든 나라와 사람이 함께 힘을 모아요.","목표를 이루기 위해 나라·기업·시민이 서로 돕고 협력해요.",["다른 나라 친구 돕기 캠페인","모둠 친구와 협력하기"]]};
const SG = n => SDGS.find(x => x.n === Number(n));
const S_ROLES = [
  { k: 'leader', n: '팀장·발표', i: '🎤', d: '아이디어를 정리하고 발표를 이끌어요.', bg: '#E3F0FF' },
  { k: 'coder', n: '코더', i: '🤖', d: '네오봇이 움직이도록 코딩해요.', bg: '#E8F6DC' },
  { k: 'designer', n: '디자이너', i: '🎨', d: '캔바로 포스터를 만들어요.', bg: '#FFF4D6' },
  { k: 'maker', n: '메이커·시연', i: '🛠', d: '네오봇을 꾸미고 시연해요. 시간도 챙겨요.', bg: '#EEE6FA' }
];
const S_ACTS = ['앞으로·뒤로 달리기', '오른쪽·왼쪽 돌기', '도형(네모) 그리며 순찰', '검은 선 따라가기', '장애물 만나면 멈추기', '불빛(LED) 켜기', '소리·멜로디 내기'];
const S_POSTER = ['SDGs 번호와 아이콘', '발명품 이름', '해결할 문제', '네오봇이 하는 일', '그림이나 사진', '팀 이름과 역할'];
const S_AWARDS = [['🌍', 'SDGs 상', '문제를 가장 잘 찾았어요'], ['🤖', '코딩 상', '네오봇이 가장 잘 움직였어요'], ['🎨', '포스터 상', '포스터가 가장 눈에 띄었어요'], ['🤝', '팀워크 상', '역할을 가장 잘 나눠 했어요']];
const tname = (room, g) => doc(room, g).team?.name?.trim() || `${g}팀`;
const sRole = (room, g, k) => (doc(room, g).roles?.[k] || '').trim();
const sActs = d => S_ACTS.filter((_, i) => d?.plan?.acts?.[i]);
function sdgDetailHTML(n) {
  const s = SG(n), m = SDG_MEAN[n] || [];
  return `<div style="background:${s.c};color:#fff;border-radius:16px;padding:16px 20px"><div class="num" style="font-size:3rem;line-height:1">${s.n} ${s.e}</div><h2 style="margin:6px 0 0;color:#fff;font-size:2rem">${s.t}</h2></div>
  <h3>📖 무슨 뜻이에요?</h3><p style="font-size:1.4rem;margin:4px 0"><b>${m[0] || ''}</b></p><p style="font-size:1.15rem;margin:4px 0">${m[1] || ''}</p>
  <h3>🌱 생활 속 예시</h3><ul style="font-size:1.2rem;line-height:1.8">${(m[2] || []).map(x => `<li>${x}</li>`).join('')}</ul>
  <h3>🔎 우리 주변 문제 예</h3><p style="font-size:1.2rem">${esc(s.p)}</p>
  <h3>🤖 네오봇 발명 아이디어 예</h3><p style="font-size:1.2rem">${esc(s.idea)}</p>`;
}
function goalBadge(n, big) {
  const s = SG(n); if (!s) return `<span class="muted">아직 SDGs 목표를 안 정했어요</span>`;
  return `<span style="display:inline-flex;align-items:center;gap:8px;background:${s.c};color:#fff;border-radius:12px;padding:${big ? '8px 16px' : '3px 10px'};font-weight:900;font-size:${big ? '1.5rem' : '.95rem'}"><span class="num">${s.n}</span>${s.e} ${s.t}</span>`;
}
function sScript(room, g, fb) {
  const d = doc(room, g), t = d.team || {}, p = d.plan || {}, s = SG(t.goal);
  const who = k => sRole(room, g, k) || sRole(room, g, 'leader') || fb || '팀장';
  const acts = sActs(d);
  return [
    ['leader', `안녕하세요! 저희는 ${josa(tname(room, g), '이에요/예요')}. 저희는 SDGs ${s ? s.n + '번 ‘' + s.t + '’' : '○번'} 목표를 골랐어요.`],
    ['leader', `우리 주변에는 ‘${t.problem || '○○'}’ 문제가 있어요.`],
    ['coder', `그래서 네오봇으로 ${p.name ? josa(p.name, '을/를') : '○○ 로봇을'} 만들었어요. ${p.how || (acts.length ? '네오봇이 ' + acts.join(', ') + ' 기능으로 문제를 해결해요.' : '○○하게 움직여요.')}`],
    ['maker', `지금 직접 보여 드릴게요! (네오봇 시연)`],
    ['designer', `이 로봇이 있으면 ${p.effect || '우리 주변이 더 좋아져요'}. 포스터도 봐 주세요. 감사합니다!`]
  ].map(([k, line]) => ({ who: who(k), role: S_ROLES.find(r => r.k === k), t: line }));
}
function sScriptHTML(room, g, fb, big) {
  return `<ol style="margin:6px 0;padding-left:1.6em;font-size:${big ? 1.35 : 1}rem;line-height:1.7">${sScript(room, g, fb).map(x => `<li style="margin:4px 0"><span style="background:${x.role.bg};border-radius:8px;padding:1px 8px;font-size:.8em;font-weight:700;margin-right:6px">${x.role.i} ${esc(x.who)}</span>${esc(x.t)}</li>`).join('')}</ol>`;
}
function sRolesHTML(room, g, big) {
  return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(${big ? 160 : 120}px,1fr));gap:8px;margin-top:8px">${S_ROLES.map(r => `<div style="background:${r.bg};border-radius:14px;padding:8px;text-align:center"><div style="font-size:${big ? 1.4 : 1}rem;font-weight:900">${r.i} ${r.n}</div><b style="font-size:${big ? 1.3 : 1}rem">${esc(sRole(room, g, r.k) || '-')}</b></div>`).join('')}</div>`;
}
function posterText(room, g) {
  const d = doc(room, g), t = d.team || {}, p = d.plan || {}, s = SG(t.goal);
  return `[SDGs ${s ? s.n + '번 ' + s.t : '○번'}]
${p.name || '(발명품 이름)'}
문제: ${t.problem || '(우리 주변 문제)'}
해결: ${p.how || (sActs(d).length ? '네오봇이 ' + sActs(d).join(', ') + ' 기능으로 해결해요' : '(네오봇이 하는 일)')}
효과: ${p.effect || '(좋아지는 점)'}
${tname(room, g)} · ${S_ROLES.map(r => r.n + ' ' + (sRole(room, g, r.k) || '-')).join(' / ')}`;
}
const CANVA_INVITE = 'https://www.canva.com/brand/join?token=98TvOwMA4763J3lRRMp_AQ&brandingVariant=edu&invitationDestinationType=group';
const sURL = code => location.href.split('?')[0].replace(/[^/]*$/, '') + `sdgs.html?room=${code}${DEMO ? '&demo=1' : ''}`;
async function sHash(c, pin) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sdgs:' + c + ':' + pin));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const VOTE_PTS = 5;
function voteCount(room) { const v = {}; groups(room).forEach(g => (v[g] = 0)); vals(room?.votes).forEach(x => { if (typeof x === 'number') { if (v[x] != null) v[x]++; } else ents(x).forEach(([g, p]) => { if (v[g] != null) v[g] += Number(p) || 0; }); }); return v; }
const SURVEY_URL = 'https://form.jotform.com/261582416342051', SURVEY_SHORT = '숏.한국/송송송/만족도', KAHOOT_URL = 'https://kahoot.it/';
