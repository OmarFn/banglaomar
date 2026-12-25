const editor = document.getElementById('editor');
const statusEl = document.getElementById('status');
const countEl = document.getElementById('count');
let mode = localStorage.getItem('bo-mode') || 'phonetic';

// restore autosave
editor.value = localStorage.getItem('bo-text') || '';
if (localStorage.getItem('bo-dark') === '1') document.body.classList.add('dark');
const fontRange = document.getElementById('fontRange');
fontRange.value = localStorage.getItem('bo-font') || 24;
editor.style.fontSize = fontRange.value + 'px';

function setStatus(t) { statusEl.textContent = t; }
function updateCount() {
  const t = editor.value.trim();
  const words = t ? t.split(/\s+/).length : 0;
  countEl.textContent = words + ' শব্দ • ' + editor.value.length + ' অক্ষর';
  localStorage.setItem('bo-text', editor.value);
  document.getElementById('savedNote').textContent = editor.value ? 'Auto-saved ✓' : '';
}
editor.addEventListener('input', updateCount); updateCount();

// ---- modes ----
document.querySelectorAll('.mode').forEach(b => {
  b.classList.toggle('active', b.dataset.mode === mode);
  b.onclick = () => {
    mode = b.dataset.mode; localStorage.setItem('bo-mode', mode);
    document.querySelectorAll('.mode').forEach(x => x.classList.toggle('active', x === b));
    setStatus(mode === 'phonetic' ? 'Phonetic mode: ইংরেজি অক্ষরে লিখুন, বাংলা হয়ে যাবে। যেমন: ami bhalo achi'
      : mode === 'bangla' ? 'বাংলা সরাসরি mode: Windows Bangla keyboard বা নিচের কিবোর্ড ব্যবহার করুন।'
      : 'English mode: সাধারণ ইংরেজি টাইপিং।');
    editor.focus();
  };
});

// ---- phonetic live composition (current roman word -> Bangla) ----
let roman = '', rendered = '';
function replaceRendered(newText) {
  const end = editor.selectionStart;
  const start = end - rendered.length;
  editor.setRangeText(newText, start, end, 'end');
  rendered = newText;
  editor.dispatchEvent(new Event('input'));
}
function commit() { roman = ''; rendered = ''; }
editor.addEventListener('keydown', (e) => {
  if (mode !== 'phonetic' || e.ctrlKey || e.metaKey || e.altKey) { if (e.key.length === 1) commit(); return; }
  if (/^[A-Za-z0-9'`~:]$/.test(e.key)) {
    e.preventDefault();
    roman += e.key;
    replaceRendered(BanglaPhonetic.transliterate(roman));
  } else if (e.key === 'Backspace' && roman) {
    e.preventDefault();
    roman = roman.slice(0, -1);
    replaceRendered(roman ? BanglaPhonetic.transliterate(roman) : '');
    if (!roman) commit();
  } else if (e.key === '.') {
    e.preventDefault(); commit();
    editor.setRangeText('।', editor.selectionStart, editor.selectionEnd, 'end');
    editor.dispatchEvent(new Event('input'));
  } else commit();
});
editor.addEventListener('click', commit);
editor.addEventListener('paste', (e) => {
  if (mode !== 'phonetic') return;
  const t = (e.clipboardData || window.clipboardData).getData('text');
  if (/[A-Za-z]/.test(t) && !/[\u0980-\u09FF]/.test(t)) {
    e.preventDefault(); commit();
    editor.setRangeText(BanglaPhonetic.transliterateText(t), editor.selectionStart, editor.selectionEnd, 'end');
    editor.dispatchEvent(new Event('input'));
  }
});

// ---- on-screen Bangla keyboard ----
const ROWS = [
  'অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ',
  'ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ',
  'ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ স হ',
  'ড় ঢ় য় ৎ ং ঃ ঁ ্ া ি ী ু ূ ৃ ে ৈ ো ৌ',
  '০ ১ ২ ৩ ৪ ৫ ৬ ৭ ৮ ৯ । , ? !'
];
const kbRows = document.getElementById('kbRows');
ROWS.forEach(row => {
  const div = document.createElement('div'); div.className = 'kb-row';
  row.split(' ').forEach(ch => {
    const b = document.createElement('button'); b.className = 'key'; b.textContent = ch;
    b.onclick = () => { commit(); editor.setRangeText(ch, editor.selectionStart, editor.selectionEnd, 'end'); editor.focus(); editor.dispatchEvent(new Event('input')); };
    div.appendChild(b);
  });
  kbRows.appendChild(div);
});
const spaceRow = document.createElement('div'); spaceRow.className = 'kb-row';
[['Space', ' '], ['⌫', null], ['Enter', '\n']].forEach(([label, ch]) => {
  const b = document.createElement('button'); b.className = 'key wide'; b.textContent = label;
  b.onclick = () => {
    commit();
    if (ch === null) { const s = editor.selectionStart; if (s > 0) editor.setRangeText('', s - 1, s, 'end'); }
    else editor.setRangeText(ch, editor.selectionStart, editor.selectionEnd, 'end');
    editor.focus(); editor.dispatchEvent(new Event('input'));
  };
  spaceRow.appendChild(b);
});
kbRows.appendChild(spaceRow);
document.getElementById('kbToggle').onclick = (e) => {
  const hidden = kbRows.style.display === 'none';
  kbRows.style.display = hidden ? '' : 'none';
  e.target.textContent = hidden ? 'লুকান' : 'দেখান';
};

// ---- toolbar actions ----
document.getElementById('copyBtn').onclick = async () => {
  await navigator.clipboard.writeText(editor.value);
  setStatus('✅ Copy হয়ে গেছে, যেকোনো জায়গায় Paste করুন।');
};
document.getElementById('saveBtn').onclick = async () => {
  if (window.banglaOmar) {
    const p = await window.banglaOmar.saveFile(editor.value);
    if (p) setStatus('✅ Saved: ' + p);
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([editor.value], { type: 'text/plain;charset=utf-8' }));
    a.download = 'banglaomar.txt'; a.click();
  }
};
document.getElementById('openBtn').onclick = async () => {
  if (!window.banglaOmar) return;
  const t = await window.banglaOmar.openFile();
  if (t !== null) { editor.value = t; commit(); updateCount(); setStatus('📂 File খোলা হয়েছে।'); }
};
document.getElementById('clearBtn').onclick = () => {
  if (editor.value && !confirm('সব লেখা মুছে ফেলবেন?')) return;
  editor.value = ''; commit(); updateCount(); editor.focus();
};
document.getElementById('darkBtn').onclick = () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('bo-dark', document.body.classList.contains('dark') ? '1' : '0');
};
fontRange.oninput = () => { editor.style.fontSize = fontRange.value + 'px'; localStorage.setItem('bo-font', fontRange.value); };

// ---- voice typing (Web Speech API, bn-BD) ----
const voiceBtn = document.getElementById('voiceBtn');
let recog = null, listening = false, voiceBase = '';
voiceBtn.onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { setStatus('⚠️ এই পরিবেশে voice recognition নেই। Windows-এ Win+H চেপে dictation চেষ্টা করুন।'); return; }
  if (listening) { recog.stop(); return; }
  recog = new SR();
  recog.lang = 'bn-BD';
  recog.continuous = true;
  recog.interimResults = true;
  voiceBase = editor.value && !/\s$/.test(editor.value) ? editor.value + ' ' : editor.value;
  let finalText = '';
  recog.onstart = () => { listening = true; voiceBtn.classList.add('listening'); voiceBtn.textContent = '⏹ থামান'; setStatus('🎤 শুনছি… বাংলায় বলুন (internet লাগবে)।'); };
  recog.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) finalText += e.results[i][0].transcript + ' ';
      else interim += e.results[i][0].transcript;
    }
    editor.value = voiceBase + finalText + interim;
    updateCount();
  };
  recog.onerror = (e) => {
    setStatus('⚠️ Voice error: ' + e.error + '। Mic permission + internet চেক করুন, অথবা Win+H dictation ব্যবহার করুন।');
  };
  recog.onend = () => { listening = false; voiceBtn.classList.remove('listening'); voiceBtn.textContent = '🎤 Voice Typing'; commit(); };
  try { recog.start(); } catch (err) { setStatus('⚠️ Voice শুরু হয়নি: ' + err.message); }
};
editor.focus();
