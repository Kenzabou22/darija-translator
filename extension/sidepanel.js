const $ = (id) => document.getElementById(id);
const DEFAULTS = { url: 'http://localhost:8080', user: 'admin', pass: 'changeme' };
let autoSpeak = false;

const setStatus = (msg, err = false) => { $('status').textContent = msg; $('status').className = err ? 'err' : ''; };

async function getConfig() {
  return { ...DEFAULTS, ...(await chrome.storage.local.get(Object.keys(DEFAULTS))) };
}

async function translate() {
  const text = $('input').value.trim();
  if (!text) return;
  const { url, user, pass } = await getConfig();
  setStatus('Traduction en cours…');
  try {
    const res = await fetch(`${url.replace(/\/$/, '')}/api/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic ' + btoa(unescape(encodeURIComponent(`${user}:${pass}`)))
      },
      body: JSON.stringify({ text, source: $('lang').value.slice(0, 2), script: $('script').value })
    });
    if (res.status === 401) throw new Error('Identifiants invalides (voir Paramètres)');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    $('output').textContent = data.translation;
    setStatus('');
    if (autoSpeak) speak();
  } catch (e) {
    setStatus(e.message, true);
  } finally {
    autoSpeak = false;
  }
}

function speak() {
  const text = $('output').textContent;
  if (!text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  // ar-MA voices are rare: fall back to any Arabic voice
  const voices = speechSynthesis.getVoices();
  const v = voices.find((x) => x.lang === 'ar-MA') || voices.find((x) => x.lang.startsWith('ar'));
  if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'ar-SA'; }
  speechSynthesis.speak(u);
}

function listen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return setStatus('Reconnaissance vocale non supportée', true);
  const rec = new SR();
  rec.lang = $('lang').value;
  rec.onstart = () => setStatus('🎤 Parlez…');
  rec.onerror = (e) => setStatus(`Micro : ${e.error}`, true);
  rec.onresult = (e) => {
    $('input').value = e.results[0][0].transcript;
    autoSpeak = true;            // voice → text → Darija → voice
    translate();
  };
  rec.start();
}

async function loadSelection() {
  // 1) text sent by the context menu
  const { pendingText } = await chrome.storage.session.get('pendingText');
  if (pendingText) { $('input').value = pendingText; await chrome.storage.session.remove('pendingText'); return translate(); }
  // 2) otherwise: current selection of the active tab (toolbar icon click)
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => String(getSelection()) });
    if (result && result.trim()) { $('input').value = result.trim(); translate(); }
  } catch { /* restricted page (chrome://, web store…) */ }
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'session' && changes.pendingText?.newValue) loadSelection();
});

$('translate').onclick = translate;
$('speak').onclick = speak;
$('mic').onclick = listen;
$('copy').onclick = () => navigator.clipboard.writeText($('output').textContent);
$('save').onclick = async () => {
  await chrome.storage.local.set({ url: $('url').value, user: $('user').value, pass: $('pass').value });
  setStatus('Paramètres enregistrés');
};

(async () => {
  const c = await getConfig();
  $('url').value = c.url; $('user').value = c.user; $('pass').value = c.pass;
  speechSynthesis.getVoices();
  loadSelection();
})();
