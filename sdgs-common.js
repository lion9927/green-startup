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
