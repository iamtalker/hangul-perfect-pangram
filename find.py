"""자주 쓰이는 낱말에서 스물네 자모를 꼭 한 번씩 쓰는 묶음을 센다.

python find.py fetch   # 위키낱말사전의 목록을 받아 data/words.json을 만든다
python find.py         # 답을 센다
"""
import collections
import json
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).parent
PAGE = '부록:자주 쓰이는 한국어 낱말 5800'
JAMO = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'
# 유니코드 낱자의 이름으로 나눈다 (pangram.js의 표와 따로 짠 것)
NAME = dict(zip('KIYEOK NIEUN TIKEUT RIEUL MIEUM PIEUP SIOS IEUNG CIEUC CHIEUCH KHIEUKH THIEUTH PHIEUPH HIEUH A YA EO YEO O YO U YU EU I'.split(), JAMO))


def jamo(word):
    """낱말의 기본 자모 목록. ㅐ, ㄲ처럼 스물넷에 없는 것이 있으면 None. 겹받침은 둘로 나눈다."""
    out = []
    for c in unicodedata.normalize('NFD', word):
        name = unicodedata.name(c, '')
        if not name.startswith('HANGUL '):
            return None
        for part in name.split()[2].split('-'):
            if part not in NAME:
                return None
            out.append(NAME[part])
    return out


def usable(word):
    j = jamo(word)
    return bool(j) and len(set(j)) == len(j)


def answers(words):
    """서로 다른 낱말 묶음을 모두 찾는다. 드문 자모부터 덮으면 금방 끝난다."""
    sets = {w: frozenset(jamo(w)) for w in words}
    n = collections.Counter(j for s in sets.values() for j in s)
    order = sorted(JAMO, key=lambda j: n[j])
    has = {j: [w for w in words if j in sets[w]] for j in JAMO}
    out = []

    def go(used, got):
        j = next((j for j in order if j not in used), None)
        if j is None:
            out.append(got)
            return
        for w in has[j]:
            if not used & sets[w]:
                go(used | sets[w], got + [w])
    go(frozenset(), [])
    return out


def fetch():
    q = urllib.parse.urlencode({'action': 'parse', 'page': PAGE, 'prop': 'wikitext', 'format': 'json'})
    r = urllib.request.Request('https://ko.wiktionary.org/w/api.php?' + q, headers={'User-Agent': 'hangul-pangram/0.1 (open research script)'})
    text = json.loads(urllib.request.urlopen(r, timeout=60).read())['parse']['wikitext']['*']
    words = sorted({w for w in re.findall(r'\[\[([가-힣]+)', text) if usable(w)})
    (HERE / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')


if __name__ == '__main__':
    if 'fetch' in sys.argv:
        fetch()
    words = json.loads((HERE / 'data/words.json').read_text(encoding='utf-8'))
    a = answers(words)
    print('쓸 수 있는 낱말', len(words), '답', len(a), '낱말 수마다', sorted(collections.Counter(map(len, a)).items()))
    for s in a:
        if len(s) == 5:
            print(' '.join(s))
