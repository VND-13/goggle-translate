if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

let deferredPrompt = null;
const downloadBtn = document.getElementById('downloadBtn');
const installedBadge = document.getElementById('installedBadge');

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  downloadBtn.classList.remove('hidden');
});

downloadBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') {
    downloadBtn.classList.add('hidden');
    installedBadge.classList.add('show');
    setTimeout(() => installedBadge.classList.remove('show'), 3000);
  }
  deferredPrompt = null;
});

window.addEventListener('appinstalled', () => {
  downloadBtn.classList.add('hidden');
  installedBadge.classList.add('show');
  setTimeout(() => installedBadge.classList.remove('show'), 3000);
});

const LANGS = [
  {val:'uz',label:'Uzbek',    flag:'🇺🇿',sr:'uz-UZ',tts:'uz-UZ'},
  {val:'ru',label:'Russian',  flag:'🇷🇺',sr:'ru-RU',tts:'ru-RU'},
  {val:'en',label:'English',  flag:'🇺🇸',sr:'en-US',tts:'en-US'},
  {val:'kz',label:'Kazakh',   flag:'🇰🇿',sr:'kk-KZ',tts:'kk-KZ'},
  {val:'tr',label:'Turkish',  flag:'🇹🇷',sr:'tr-TR',tts:'tr-TR'},
  {val:'de',label:'German',   flag:'🇩🇪',sr:'de-DE',tts:'de-DE'},
  {val:'fr',label:'French',   flag:'🇫🇷',sr:'fr-FR',tts:'fr-FR'},
  {val:'ar',label:'Arabic',   flag:'🇸🇦',sr:'ar-SA',tts:'ar-SA'},
  {val:'zh',label:'Chinese',  flag:'🇨🇳',sr:'zh-CN',tts:'zh-CN'},
  {val:'ko',label:'Korean',   flag:'🇰🇷',sr:'ko-KR',tts:'ko-KR'},
  {val:'ja',label:'Japanese', flag:'🇯🇵',sr:'ja-JP',tts:'ja-JP'},
  {val:'es',label:'Spanish',  flag:'🇪🇸',sr:'es-ES',tts:'es-ES'},
];

class Car {
  constructor(trackId, prevId, nextId, def, onChange) {
    this.track = document.getElementById(trackId);
    this.prev  = document.getElementById(prevId);
    this.next  = document.getElementById(nextId);
    this.active = def; this.onChange = onChange;
    this.offset = 0; this.step = 130;
    this._build(); this._arrows();
  }
  _build() {
    this.track.innerHTML = '';
    LANGS.forEach(l => {
      const b = document.createElement('button');
      b.className = 'lang-btn' + (l.val === this.active ? ' active' : '');
      b.innerHTML = `<span class="flag">${l.flag}</span>${l.label}`;
      b.dataset.val = l.val;
      b.onclick = () => this._pick(l.val);
      this.track.appendChild(b);
    });
    this._upd();
  }
  _pick(val) {
    if (val === this.active) return;
    this.active = val;
    this.track.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.val === val));
    this.onChange(val); this._scroll();
  }
  _scroll() {
    const ab = this.track.querySelector('.active'); if (!ab) return;
    const wr = this.track.parentElement.getBoundingClientRect();
    const br = ab.getBoundingClientRect();
    const l = br.left - wr.left + this.offset;
    const r = l + br.width;
    if (l - this.offset < 0) this._move(l);
    else if (r - this.offset > wr.width) this._move(r - wr.width);
  }
  _move(px) {
    const mx = Math.max(0, this.track.scrollWidth - this.track.parentElement.clientWidth);
    this.offset = Math.max(0, Math.min(px, mx));
    this.track.style.transform = `translateX(-${this.offset}px)`;
    this._upd();
  }
  _arrows() {
    this.prev.onclick = () => this._move(this.offset - this.step);
    this.next.onclick = () => this._move(this.offset + this.step);
  }
  _upd() {
    const mx = Math.max(0, this.track.scrollWidth - this.track.parentElement.clientWidth);
    this.prev.classList.toggle('hidden', this.offset <= 0);
    this.next.classList.toggle('hidden', this.offset >= mx - 1);
  }
  set(val) { this._pick(val); }
  lang() { return LANGS.find(l => l.val === this.active); }
}

let FL = 'uz', TL = 'ru';
const fCar = new Car('fTrack','fPrev','fNext', FL, v => FL = v);
const tCar = new Car('tTrack','tPrev','tNext', TL, v => TL = v);

document.getElementById('swapBtn').addEventListener('click', function() {
  this.classList.toggle('spin');
  [FL, TL] = [TL, FL];
  fCar.set(FL); tCar.set(TL);
  const pr = result.dataset.t || '';
  const pi = inp.value;
  inp.value = pr; cc.textContent = inp.value.length;
  if (pi) { result.textContent = pi; result.dataset.t = pi; result.classList.remove('empty'); }
  else { result.textContent = 'Tarjima bu yerda...'; result.classList.add('empty'); }
});

const inp      = document.getElementById('inputText');
const cc       = document.getElementById('charCount');
const transBtn = document.getElementById('transBtn');
const result   = document.getElementById('result');
const copyBtn  = document.getElementById('copyBtn');
const ttsBtn   = document.getElementById('ttsBtn');
const clearBtn = document.getElementById('clearBtn');
const toast    = document.getElementById('toast');
const micBtn   = document.getElementById('micBtn');
const micLabel = document.getElementById('micLabel');
const wave     = document.getElementById('wave');

inp.addEventListener('input', () => cc.textContent = inp.value.length);

clearBtn.addEventListener('click', () => {
  inp.value = ''; cc.textContent = 0;
  result.textContent = 'Tarjima bu yerda...';
  result.classList.add('empty'); result.dataset.t = '';
});

async function translate(text, src, dst) {
  try {
    const r = await fetch('https://google-translate113.p.rapidapi.com/api/v1/translator/text', {
      method: 'POST',
      headers: {
        'x-rapidapi-key': '1fe401fcfcmsh422452f41efedacp198897jsna70e8480f6a8',
        'x-rapidapi-host': 'google-translate113.p.rapidapi.com',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from: src, to: dst, text })
    });
    const d = await r.json(); return d.trans || null;
  } catch { return null; }
}

transBtn.addEventListener('click', async () => {
  const text = inp.value.trim();
  if (!text) { showToast('⚠️ Matn kiriting!'); return; }
  transBtn.classList.add('loading'); result.style.opacity = '0.5';
  const tr = await translate(text, FL, TL);
  transBtn.classList.remove('loading'); result.style.opacity = '1';
  if (tr) { result.textContent = tr; result.dataset.t = tr; result.classList.remove('empty'); }
  else { result.textContent = '❌ Xatolik'; result.classList.add('empty'); }
});

inp.addEventListener('keydown', e => { if (e.key === 'Enter' && e.ctrlKey) transBtn.click(); });

copyBtn.addEventListener('click', () => {
  if (result.classList.contains('empty')) return;
  navigator.clipboard.writeText(result.textContent).then(() => showToast('📋 Nusxa olindi!'));
});

function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function speak(text, langVal) {
  if (!text || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const li = LANGS.find(l => l.val === langVal);
  u.lang = li?.tts || 'en-US'; u.rate = 0.95;
  const vs = window.speechSynthesis.getVoices();
  const m = vs.find(v => v.lang.startsWith(u.lang.split('-')[0]));
  if (m) u.voice = m;
  window.speechSynthesis.speak(u);
}
ttsBtn.addEventListener('click', () => {
  if (!result.classList.contains('empty')) speak(result.textContent, TL);
});

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) { document.getElementById('warn').classList.add('show'); micBtn.disabled = true; micBtn.style.opacity = '0.4'; }

let rec = null, listening = false;

micBtn.addEventListener('click', () => {
  if (!SR) return;
  if (listening) { rec?.stop(); return; }
  const li = fCar.lang() || LANGS[0];
  rec = new SR();
  rec.lang = li.sr;
  rec.continuous = false;
  rec.interimResults = true;

  rec.onstart = () => {
    listening = true;
    micBtn.classList.add('listening');
    wave.classList.add('active');
    micLabel.textContent = 'Tinglanyapti...';
    micLabel.classList.add('active');
  };

  rec.onresult = e => {
    let interim = '', final = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) final += e.results[i][0].transcript;
      else interim += e.results[i][0].transcript;
    }
    inp.value = final || interim;
    cc.textContent = inp.value.length;
  };

  rec.onend = async () => {
    listening = false;
    micBtn.classList.remove('listening');
    wave.classList.remove('active');
    micLabel.textContent = 'Mikrofon';
    micLabel.classList.remove('active');
    const text = inp.value.trim();
    if (text) {
      transBtn.classList.add('loading'); result.style.opacity = '0.5';
      const tr = await translate(text, FL, TL);
      transBtn.classList.remove('loading'); result.style.opacity = '1';
      if (tr) {
        result.textContent = tr; result.dataset.t = tr; result.classList.remove('empty');
        speak(tr, TL);
      }
    }
  };

  rec.onerror = e => {
    listening = false;
    micBtn.classList.remove('listening');
    wave.classList.remove('active');
    micLabel.textContent = 'Mikrofon';
    micLabel.classList.remove('active');
    if (e.error === 'not-allowed') showToast('🎙 Mikrofon ruxsati berilmagan');
    else if (e.error === 'no-speech') showToast('🔇 Ovoz eshitilmadi');
  };

  rec.start();
});