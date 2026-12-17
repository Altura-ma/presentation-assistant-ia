import './style.css';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { navigationCommand, matchesNextSlide } from './navigation.js';
import { canvaDesignUrl } from './canva-link.js';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
const el = (id) => document.getElementById(id);
const projection = new URLSearchParams(location.search).has('projection');
async function canvaRequest(action, data) {
  const status = el('canva-status');
  status.textContent = 'Opération Canva en cours…';
  try {
    const response = await fetch('/api/canva', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...data }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    status.textContent = result.observedMs !== undefined
      ? `Modification visible après ${result.observedMs} ms.`
      : 'Copie connectée et projection ouverte.';
    if (result.copyUrl) {
      const link = document.createElement('a');
      link.href = result.copyUrl;
      link.textContent = ' Ouvrir la copie';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      status.append(link);
    }
  } catch (error) { status.textContent = error.message; }
}
el('canva-link').onsubmit = (event) => {
  event.preventDefault();
  const url = canvaDesignUrl(el('canva-url').value);
  if (!url) {
    el('canva-status').textContent = 'Lien de design Canva invalide. Copie le lien depuis Canva.';
    return;
  }
  canvaRequest('connect', { url });
};
el('canva-replace').onsubmit = (event) => {
  event.preventDefault();
  canvaRequest('replace', { before: el('canva-before').value, after: el('canva-after').value });
};
if (projection) document.body.classList.add('projection');
const channel = new BroadcastChannel('presentation-assistant');
let documentPdf;
let page = 1;
let edits = {};
let history = [];
let rendering = 0;
let listening = false;
let recognition;
let incoming = Promise.resolve();
const slideTexts = new Map();
let lastAutomatic = 0;

async function loadPdf(data) {
  documentPdf = await pdfjs.getDocument({ data: new Uint8Array(data) }).promise;
  page = 1;
  edits = {};
  history = [];
  slideTexts.clear();
  el('empty').hidden = true;
  await render();
}

async function render() {
  if (!documentPdf) return;
  const request = ++rendering;
  const current = page;
  const pdfPage = await documentPdf.getPage(current);
  const viewport = pdfPage.getViewport({ scale: 1.6 });
  const buffer = document.createElement('canvas');
  buffer.width = viewport.width;
  buffer.height = viewport.height;
  const context = buffer.getContext('2d');
  await pdfPage.render({ canvasContext: context, canvas: buffer, viewport }).promise;
  const content = await pdfPage.getTextContent();
  slideTexts.set(current, content.items.map((item) => item.str ?? '').join(' '));
  if (request !== rendering) return;
  for (const edit of edits[current] ?? []) {
    if (!edit.before) continue;
    for (const item of content.items) {
      if (!item.str?.includes(edit.before)) continue;
      const transform = pdfjs.Util.transform(viewport.transform, item.transform);
      const size = Math.hypot(transform[2], transform[3]);
      const width = item.width * viewport.scale;
      const x = transform[4], y = transform[5];
      context.fillStyle = 'white';
      context.fillRect(x, y - size, width, size * 1.25);
      context.fillStyle = '#172436';
      context.font = `${size}px sans-serif`;
      context.fillText(item.str.replace(edit.before, edit.after), x, y);
    }
  }
  const canvas = el('canvas');
  canvas.width = buffer.width;
  canvas.height = buffer.height;
  canvas.getContext('2d').drawImage(buffer, 0, 0);
  const additions = (edits[current] ?? []).filter((edit) => !edit.before).map((edit) => edit.after);
  const overlay = el('overlay');
  overlay.textContent = additions.join('\n');
  overlay.hidden = additions.length === 0;
  Object.assign(overlay.style, { bottom: '3%', left: '5%', right: '5%', fontSize: 'clamp(16px, 2vw, 36px)' });
  el('counter').textContent = `${page} / ${documentPdf.numPages}`;
}

function go(target) {
  if (!documentPdf || target < 1 || target > documentPdf.numPages) return;
  page = target;
  render().catch(showError);
  channel.postMessage({ type: 'state', page, edits });
}

function showError(error) {
  el('status').textContent = error.message;
}

channel.onmessage = ({ data }) => {
  incoming = incoming.then(async () => {
    if (data.type === 'ready' && !projection && documentPdf) {
      channel.postMessage({ type: 'pdf', bytes: await documentPdf.getData() });
      channel.postMessage({ type: 'state', page, edits });
    } else if (data.type === 'pdf' && projection) {
      await loadPdf(data.bytes);
    } else if (data.type === 'state' && projection) {
      page = data.page;
      edits = data.edits;
      await render();
    }
  }).catch(showError);
};

el('file').onchange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const bytes = await file.arrayBuffer();
    await loadPdf(bytes);
    channel.postMessage({ type: 'pdf', bytes });
    channel.postMessage({ type: 'state', page, edits });
  } catch (error) { showError(error); }
};
el('project').onclick = () => window.open('/?projection', 'presentation-projection');
el('prev').onclick = () => go(page - 1);
el('next').onclick = () => go(page + 1);
document.addEventListener('keydown', (event) => {
  if (['INPUT', 'BUTTON', 'TEXTAREA'].includes(event.target.tagName) || projection) return;
  if (event.key === 'ArrowRight') go(page + 1);
  if (event.key === 'ArrowLeft') go(page - 1);
});
function change(edit) {
  if (!documentPdf) return;
  edits[page] ??= [];
  edits[page].push(edit);
  history.push(page);
  go(page);
}
el('edit').onsubmit = (event) => {
  event.preventDefault();
  change({ before: el('before').value, after: el('after').value });
};
el('addition').onsubmit = (event) => {
  event.preventDefault();
  change({ after: el('extra').value });
};
el('undo').onclick = () => {
  const target = history.pop();
  if (!target) return;
  edits[target].pop();
  go(target);
};

el('mic').onclick = () => {
  if (listening) { listening = false; recognition.stop(); return; }
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { el('status').textContent = 'Reconnaissance vocale indisponible. Utilise Chrome ou les boutons.'; return; }
  recognition = new SpeechRecognition();
  recognition.lang = 'fr-FR';
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.onstart = () => {
    listening = true;
    el('mic').textContent = 'Couper le micro';
    el('status').textContent = 'Micro actif.';
  };
  recognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (!event.results[i].isFinal) continue;
      const text = event.results[i][0].transcript.trim();
      el('transcript').textContent = text;
      if (el('auto').checked && documentPdf) {
        const target = navigationCommand(text, page, documentPdf.numPages);
        if (target !== null) { go(target); continue; }
        if (el('follow').checked && page < documentPdf.numPages && Date.now() - lastAutomatic > 5000) {
          const currentPage = page;
          documentPdf.getPage(currentPage + 1).then((next) => next.getTextContent()).then((content) => {
            if (page !== currentPage || !el('auto').checked || !el('follow').checked) return;
            const nextText = content.items.map((item) => item.str ?? '').join(' ');
            if (matchesNextSlide(text, nextText, slideTexts.get(currentPage) ?? '')) {
              lastAutomatic = Date.now();
              go(currentPage + 1);
            }
          }).catch(showError);
        }
      }
    }
  };
  recognition.onerror = (event) => {
    listening = false;
    el('status').textContent = `Micro indisponible : ${event.error}. Navigation manuelle disponible.`;
  };
  recognition.onend = () => {
    if (listening) { try { recognition.start(); return; } catch { listening = false; } }
    el('mic').textContent = 'Activer le micro';
    if (!el('status').textContent.includes('indisponible')) el('status').textContent = 'Micro désactivé.';
  };
  try { recognition.start(); } catch (error) { showError(error); }
};
if (projection) channel.postMessage({ type: 'ready' });
