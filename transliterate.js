// BanglaOmar phonetic (Avro-like) transliteration: English letters -> Bangla Unicode
(function (global) {
  const CONS = {
    kkh: 'ক্ষ', gy: 'জ্ঞ', jng: 'জ্ঞ',
    kh: 'খ', gh: 'ঘ', chh: 'চ্ছ', ch: 'ছ', jh: 'ঝ',
    Th: 'ঠ', Dh: 'ঢ', Rh: 'ঢ়', th: 'থ', dh: 'ধ',
    ph: 'ফ', bh: 'ভ', sh: 'শ', Sh: 'ষ',
    k: 'ক', g: 'গ', c: 'চ', j: 'জ', z: 'জ',
    T: 'ট', D: 'ড', N: 'ণ', t: 'ত', d: 'দ', n: 'ন',
    p: 'প', f: 'ফ', b: 'ব', v: 'ভ', m: 'ম',
    r: 'র', R: 'ড়', l: 'ল', S: 'ষ', s: 'স', h: 'হ', q: 'ক'
  };
  // vowel token -> [independent, kar]
  const VOW = {
    oi: ['ঐ', 'ৈ'], ou: ['ঔ', 'ৌ'], ee: ['ঈ', 'ী'], oo: ['ঊ', 'ূ'], aa: ['আ', 'া'],
    a: ['আ', 'া'], i: ['ই', 'ি'], I: ['ঈ', 'ী'], u: ['উ', 'ু'], U: ['ঊ', 'ূ'],
    e: ['এ', 'ে'], O: ['ও', 'ো'], o: ['অ', '']
  };
  const DIGITS = { '0':'০','1':'১','2':'২','3':'৩','4':'৪','5':'৫','6':'৬','7':'৭','8':'৮','9':'৯' };
  const CONS_KEYS = Object.keys(CONS).sort((a, b) => b.length - a.length);

  function matchCons(w, i) {
    for (const k of CONS_KEYS) if (w.startsWith(k, i)) return k;
    return null;
  }
  function matchVow(w, i) {
    for (const k of ['oi', 'ou', 'ee', 'oo', 'aa']) if (w.startsWith(k, i)) return k;
    if (VOW[w[i]]) return w[i];
    return null;
  }
  const isConsStart = (w, i) => i < w.length && (!!matchCons(w, i) || 'ywx'.includes(w[i]));

  function transliterate(word) {
    let out = '', i = 0;
    let lastCons = false;   // out ends with a consonant awaiting vowel/conjunct
    let noConjunct = false; // after ' separator or reph
    while (i < word.length) {
      const ch = word[i];
      if (DIGITS[ch]) { out += DIGITS[ch]; i++; lastCons = false; continue; }
      if (ch === "'") { i++; noConjunct = true; continue; }
      if (ch === '`') { out += '্'; i++; lastCons = false; noConjunct = true; continue; }
      if (ch === '~') { out += 'ঁ'; i++; continue; }
      if (ch === ':') { out += 'ঃ'; i++; lastCons = false; continue; }

      // ng special
      if (word.startsWith('ng', i) && !word.startsWith('ngg', i)) {
        const after = i + 2;
        if (i === 0) { out += 'ঙ'; lastCons = true; }
        else if (matchVow(word, after)) { out += 'ঙ'; lastCons = true; }
        else if (after < word.length && 'kg'.includes(word[after])) { out += 'ঙ'; lastCons = true; }
        else { out += 'ং'; lastCons = false; }
        i += 2; noConjunct = false; continue;
      }
      // ri as ঋ only at start or after vowel
      if (word.startsWith('ri', i) && !lastCons && (i === 0 || !isConsStart(word, i - 1))) {
        out += 'ঋ'; i += 2; lastCons = false; continue;
      }
      // y
      if (ch === 'y') {
        if (lastCons) { out += (noConjunct ? '' : '্') + 'য'; }
        else if (i === 0) out += 'য';
        else out += 'য়';
        i++; lastCons = true; noConjunct = false; continue;
      }
      if (ch === 'w') {
        out += (lastCons && !noConjunct ? '্' : '') + 'ওয়';
        i++; lastCons = true; noConjunct = false; continue;
      }
      if (ch === 'x') {
        out += (lastCons && !noConjunct ? '্' : '') + 'ক্স';
        i++; lastCons = true; noConjunct = false; continue;
      }
      // reph: r before consonant, after a vowel/kar
      if (ch === 'r' && i > 0 && !lastCons && isConsStart(word, i + 1) && !word.startsWith('ri', i)) {
        out += 'র্'; i++; lastCons = false; noConjunct = true; continue;
      }
      const ck = matchCons(word, i);
      if (ck) {
        out += (lastCons && !noConjunct ? '্' : '') + CONS[ck];
        i += ck.length; lastCons = true; noConjunct = false; continue;
      }
      const vk = matchVow(word, i);
      if (vk) {
        const [ind, kar] = VOW[vk];
        if (lastCons) {
          // word-final 'o' becomes ো (acho -> আছো, bhalo -> ভালো)
          if (vk === 'o' && i + 1 === word.length) out += 'ো';
          else out += kar;
        } else out += (vk === 'o' && i > 0) ? 'ও' : ind;
        i += vk.length; lastCons = false; noConjunct = false; continue;
      }
      out += ch; i++; lastCons = false;
    }
    return out;
  }

  // Convert a full sentence (spaces/punctuation preserved, . -> ।)
  function transliterateText(text) {
    return text.replace(/[A-Za-z0-9'`~:]+/g, (w) => transliterate(w)).replace(/\./g, '।');
  }

  global.BanglaPhonetic = { transliterate, transliterateText };
  if (typeof module !== 'undefined') module.exports = global.BanglaPhonetic;
})(typeof window !== 'undefined' ? window : globalThis);
