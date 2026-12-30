// 파이썬(find.py)과 자바스크립트를 따로 짜서 답의 수가 같은지 본다: node test/test.js
const a = require('assert'), fs = require('fs'), path = require('path');
const { FULL, jamo, check, solver } = require('../pangram.js');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/words.json'), 'utf8'));
a.equal(jamo('값진'), 'ㄱㅏㅂㅅㅈㅣㄴ');
a.deepEqual(check('가방').twice, ['ㅏ']);
a.deepEqual(check('개').other, ['ㅐ']);
for (const s of ['향수 교류 코트 저편 받침', '얇다 휴지 코트 표면 추석', '차량 휴식 코드 투표 면접', '커튼 춤, 향 표류. 벽지도 사.']) {
  const r = check(s); a.equal(r.used, FULL); a.equal(r.twice.length + r.other.length, 0);
}
const t = Date.now(), S = solver(words);
a.equal(words.length, 1513); a.equal(S.ways(0), 7402);
const t1 = Date.now(), list = S.next(0), t2 = Date.now();
a.ok(S.next(check('향수 교류 코트 저편').used).some(x => x[0] === '받침'));
// 답 하나는 그 안의 낱말 수만큼 세어지므로, 합은 5×3 + 6×170 + 7×1736 + 8×3761 + 9×1732
a.equal(list.reduce((k, x) => k + x[1], 0), 58863);
console.log('통과. 답을 세는 데', t1 - t, 'ms, 첫 낱말 목록', t2 - t1, 'ms, 쓰이는 낱말', list.length);
