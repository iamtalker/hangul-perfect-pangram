// 낱말을 스물네 자모의 묶음(24비트 수)으로 바꾸고, 남은 자모를 꼭 맞게 채우는 길을 센다.
const JAMO = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ', FULL = (1 << 24) - 1;
const L = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const T = ',ㄱ,ㄲ,ㄱㅅ,ㄴ,ㄴㅈ,ㄴㅎ,ㄷ,ㄹ,ㄹㄱ,ㄹㅁ,ㄹㅂ,ㄹㅅ,ㄹㅌ,ㄹㅍ,ㄹㅎ,ㅁ,ㅂ,ㅂㅅ,ㅅ,ㅆ,ㅇ,ㅈ,ㅊ,ㅋ,ㅌ,ㅍ,ㅎ'.split(',');
function jamo(text) {
  let out = '';
  for (const ch of text) {
    const c = ch.charCodeAt(0) - 0xAC00;
    if (c >= 0 && c < 11172) out += L[c / 588 | 0] + V[(c / 28 | 0) % 21] + T[c % 28];
    else if (/[ㄱ-ㅣ]/.test(ch)) out += ch;
  }
  return out;
}
// 쓴 자모, 두 번 넘게 쓴 자모, 스물넷에 없는 자모
function check(text) {
  let used = 0; const twice = new Set(), other = new Set();
  for (const j of jamo(text)) {
    const i = JAMO.indexOf(j);
    if (i < 0) other.add(j); else if (used >> i & 1) twice.add(j); else used |= 1 << i;
  }
  return { used, twice: [...twice], other: [...other] };
}
function solver(words) {
  const mask = words.map(w => check(w).used), kinds = new Map();
  mask.forEach(m => kinds.set(m, (kinds.get(m) || 0) + 1));
  const n = [...JAMO].map((_, i) => mask.filter(m => m >> i & 1).length);
  const order = [...JAMO].map((_, i) => i).sort((a, b) => n[a] - n[b]);
  const has = [...JAMO].map((_, i) => [...kinds].filter(([m]) => m >> i & 1)), memo = new Map([[FULL, 1]]);
  function ways(used) {
    let k = memo.get(used);
    if (k !== undefined) return k;
    k = 0;
    const i = order.find(i => !(used >> i & 1));
    for (const [m, c] of has[i]) if (!(m & used)) k += c * ways(used | m);
    memo.set(used, k);
    return k;
  }
  // 이어서 고르면 끝까지 갈 수 있는 낱말과, 그때 남는 길의 수
  const next = used => words.map((w, i) => [w, mask[i] & used ? 0 : ways(used | mask[i])]).filter(x => x[1]).sort((a, b) => b[0].length - a[0].length || b[1] - a[1]);
  return { ways, next };
}
if (typeof module !== 'undefined') module.exports = { JAMO, FULL, jamo, check, solver };
