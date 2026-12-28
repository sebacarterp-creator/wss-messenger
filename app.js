/* WSS Messenger — app principal */
'use strict';
const SUPA_URL = 'https://lsrumzymbktvpcvjdrdz.supabase.co';
const SUPA_KEY = 'sb_publishable_OBr27pBmWLuhhsrGiZyPqQ_Jr29UoV2';
const VAPID_PUBLIC = 'BNRRg_A0qV5GDR60ENAZ7fbAd8lFwCTmF1vRuAEi48h3VI3w-gDu244bbYGI7fS1Szeb6CJCTcRhH7iILNxNz7g';
const EMAIL_DOMAIN = '@msn.wss.app';
const DEFAULT_ITEMS = [
  { label: 'Estado planta', ok: 'Operativa', no: 'Detenida' },
  { label: 'Cortador 14', ok: 'Operativo', no: 'Con falla' },
  { label: 'Condiciones de riesgo', ok: 'Sin riesgos', no: 'Hay riesgo' },
];
const DEFAULT_LOCATIONS = [
  { name: 'Sewell · Cortador 14', area: 'Planta Sewell · Molienda · REP', items: [
    { type: 'choice', label: 'Estado planta', ok: 'Operativa', no: 'Detenida' },
    { type: 'choice', label: 'Estado Cortador 14', ok: 'Operativo', no: 'Con falla' },
    { type: 'choice', label: 'Condiciones de riesgo', ok: 'Sin riesgos', no: 'Hay riesgo' }] },
  { name: 'Cascada Barahona', area: 'Cascada Barahona', items: [
    { type: 'choice', label: 'Estado del cortador', ok: 'Operativo', no: 'Con falla' },
    { type: 'choice', label: 'Condiciones de riesgo', ok: 'Sin riesgos', no: 'Hay riesgo' },
    { type: 'choice', label: 'Comunicación e internet', ok: 'Con comunicación', no: 'Sin comunicación' },
    { type: 'number', label: 'Nivel de canal', unit: 'cm' }] },
];
const EMOJIS = ['😀', '😉', '😎', '❤️', '👍', '😮', '😂', '🙏'];
const STICKERS = ['cascos','hola','ok','listo','risa','sorpresa','sueno','enojado','corazon','cafe','duda','fiesta','aplauso','frio','calor','muestra','equipo','en_camino','recibido','gracias','cuidado','sin_novedad','llegue','un_momento','buenos_dias','buenas_noches','colacion','fin_turno','apoyo','sin_senal','reportado','fuerza','seguridad'];
const stkSrc = (id) => (!id || id === 'cascos') ? 'icons/logo.svg?v=2' : `icons/stk/${id}.svg?v=2`;
const EMOJI_SETS = [
  { name: 'Caras', list: '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 😉 😊 😇 🥰 😍 😘 😋 😛 😜 🤪 😝 🤗 🤭 🤫 🤔 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 😌 😔 😪 😴 😷 🤒 🤕 🥵 🥶 😵 🤯 🤠 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😯 😲 😳 🥺 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 💀 🤡 👻 👽 🤖 💩'.split(' ') },
  { name: 'Gestos', list: '👍 👎 👌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 🖖 👋 👏 🙌 👐 🤲 🤝 🙏 💪 🫡 🤷 🙋 🙆 🙅 🤦 🙇'.split(' ') },
  { name: 'Corazones', list: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💯 ✨ ⭐ 🌟 🔥 💥 🎉 🎊'.split(' ') },
  { name: 'Pega', list: '👷 ⛑️ 🦺 🥾 🧤 🥽 🔧 🔨 ⚙️ 🛠️ ⛏️ 🪛 🔩 🧰 🚧 ⚠️ 🛑 ✅ ❌ 📍 🕒 ⏱️ 📊 📶 📡 📻 🔦 🔋 💡 🚚 🚛 🛻 🚜 🏭 ⛰️ 🌧️ ❄️ ☀️ 🌙 💧 🌊'.split(' ') },
  { name: 'Comida', list: '☕ 🍵 🥤 🧃 🍺 🍻 🥪 🍔 🌭 🍕 🌮 🍟 🍗 🥩 🍖 🍝 🍜 🍲 🥗 🍞 🧀 🥚 🍳 🥐 🍪 🍩 🍫 🍰 🎂 🍎 🍌 🍉'.split(' ') },
  { name: 'Otros', list: '⚽ 🏆 🥇 🎮 🎵 🎶 🎸 📱 💻 📷 🎁 🎈 🐶 🐱 🐴 🦅 🌈 🌵 🌲 🏔️ 🚀 ✈️ 🏠 💤 💬 💭 ❓ ❗ ➕ 🆗 🆘'.split(' ') },
];

const sb = supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, storageKey: 'wss-messenger-auth', autoRefreshToken: true } });
const $app = document.getElementById('app');
const S = {
  me: null, profiles: new Map(), convs: [], members: new Map(), unread: {},
  tab: 'contacts', view: 'main', convId: null, msgs: [], channel: null,
  dismissed: {}, lastNudge: 0, overlay: null, pushOn: false,
};

/* ---------- utilidades ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const hhmm = (ts) => ts ? new Date(ts).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false }) : '';
const dayLabel = (ts) => { const d = new Date(ts), t = new Date(); const y = new Date(); y.setDate(t.getDate() - 1);
  if (d.toDateString() === t.toDateString()) return 'Hoy'; if (d.toDateString() === y.toDateString()) return 'Ayer';
  return d.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }); };
const STATUS = { online: 'En línea', away: 'Ausente', busy: 'Ocupado', offline: 'Desconectado' };
const STATUS_COLOR = { online: '#15881f', away: '#8a5a00', busy: '#b30000', offline: '#555' };
const isAdmin = () => S.me?.role === 'admin';
const prof = (id) => S.profiles.get(id) || { display_name: 'Usuario', avatar_color: '#c4ccd6', status: 'offline' };
const conv = (id) => S.convs.find((c) => c.id === id);
const myMember = (cid) => (S.members.get(cid) || []).find((m) => m.user_id === S.me.id);
const isSup = (cid) => isAdmin() || !!myMember(cid)?.is_supervisor;
function avBg(p) {
  const c = p.avatar_color || '#5fb2f0';
  return p.avatar_data && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.avatar_data)
    ? `background:url(${p.avatar_data}) center/cover no-repeat` : `background:linear-gradient(160deg,${c}55 0%,${c} 100%)`;
}
const avTxt = (p) => p.avatar_data ? '' : esc(initials(p.display_name));
function avatar(p, cls = 'av') {
  return `<div class="${cls}" style="${avBg(p)}">${avTxt(p)}</div>`;
}
function photoToData(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const S2 = 160, cv = document.createElement('canvas'); cv.width = cv.height = S2;
      const m = Math.min(img.naturalWidth, img.naturalHeight), sx = (img.naturalWidth - m) / 2, sy = (img.naturalHeight - m) / 2;
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, S2, S2); g.drawImage(img, sx, sy, m, m, 0, 0, S2, S2);
      URL.revokeObjectURL(url); let q = 0.82, d = cv.toDataURL('image/jpeg', q); while (d.length > 60000 && q > 0.4) { q -= 0.1; d = cv.toDataURL('image/jpeg', q); } res(d); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('No se pudo leer la foto')); };
    img.src = url;
  });
}
function photoSheet(uid) {
  const p = uid === S.me.id ? S.me : prof(uid);
  sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>Foto de perfil</b><span>${esc(p.display_name)}</span></div></header>
    <div class="form" style="background:#f3f7fc;align-items:center;text-align:center">
      <div class="ph-big" style="${avBg(p)}">${avTxt(p)}</div>
      <label class="btn-b" style="display:flex;align-items:center;justify-content:center;width:100%;color:#fff">📷 Elegir o tomar foto<input type="file" accept="image/*" id="phin" hidden></label>
      ${p.avatar_data ? `<button class="btn-r" type="button" data-act="photodel" data-id="${p.id}" style="width:100%">Quitar foto</button>` : ''}
      <p class="note">Se recorta cuadrada y se achica para que cargue rápido.</p>
    </div>`);
  document.getElementById('phin').onchange = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    try { const d = await photoToData(f); await savePhoto(p.id, d); } catch (er) { toast(er.message || 'No se pudo guardar la foto'); }
  };
}
async function savePhoto(uid, d) {
  const { error } = await sb.rpc('msn_set_avatar', { p_user: uid, p_data: d });
  if (error) return toast(errMsg(error));
  if (uid === S.me.id) S.me.avatar_data = d;
  const q = S.profiles.get(uid); if (q) q.avatar_data = d;
  toast(d ? 'Foto actualizada' : 'Foto quitada'); await dropSheet();
  if (S.view === 'main') renderMain(); else if (S.view === 'chat') { renderMessages(true); renderStrip(); }
}
function toast(msg, ms = 2600) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function errMsg(e) {
  const m = e?.message || String(e);
  if (/Invalid login/i.test(m)) return 'Usuario o contraseña incorrectos';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Sin conexión. Revisa tu señal e inténtalo de nuevo.';
  return m;
}

/* ---------- íconos ---------- */
const I = {
  back: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 19l-7-7 7-7"/></svg>',
  close: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  dots: '<svg width="6" height="24" viewBox="0 0 6 24" fill="#fff"><circle cx="3" cy="4" r="2.6"/><circle cx="3" cy="12" r="2.6"/><circle cx="3" cy="20" r="2.6"/></svg>',
  caret: '<svg width="14" height="10" viewBox="0 0 14 10"><path d="M1 1h12L7 9z" fill="#fff"/></svg>',
  contacts: '<svg width="28" height="24" viewBox="0 0 30 26"><circle cx="11" cy="7" r="5" fill="#1a5fd0"/><path d="M2 24c0-6 4-9 9-9s9 3 9 9z" fill="#1a5fd0"/><circle cx="20" cy="8" r="4.5" fill="#4d8fe8"/><path d="M14 24c1-5 3-8 7-8s8 3 8 8z" fill="#4d8fe8"/></svg>',
  convs: '<svg width="28" height="24" viewBox="0 0 30 26"><defs><linearGradient id="cbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc4ff"/><stop offset="1" stop-color="#2f7de0"/></linearGradient></defs><path d="M3 3h24a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H12l-6 5v-5H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="url(#cbg)"/></svg>',
  more: '<svg width="28" height="24" viewBox="0 0 30 26"><circle cx="7" cy="13" r="3" fill="#1a5fd0"/><circle cx="15" cy="13" r="3" fill="#1a5fd0"/><circle cx="23" cy="13" r="3" fill="#1a5fd0"/></svg>',
  plus: '<svg width="34" height="34" viewBox="0 0 40 40"><defs><linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cf06a"/><stop offset="1" stop-color="#1e9a12"/></linearGradient></defs><path d="M15 4h10v11h11v10H25v11H15V25H4V15h11z" fill="url(#gp)" stroke="#167a0d"/></svg>',
  mail: '<svg width="38" height="34" viewBox="0 0 44 36"><defs><linearGradient id="ge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc0ff"/><stop offset="1" stop-color="#1a5fd0"/></linearGradient></defs><rect x="2" y="4" width="40" height="28" rx="3" fill="url(#ge)" stroke="#0d47b8"/><path d="M3 6l19 14L41 6" fill="none" stroke="#fff" stroke-width="2.4"/></svg>',
  bolt: (s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><defs><linearGradient id="gz${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset="1" stop-color="#ff8a00"/></linearGradient></defs><path d="M13 1L3 14h8l-1.5 9L21 9h-8z" fill="url(#gz${s})" stroke="#c46a00" stroke-width="1" stroke-linejoin="round"/></svg>`,
  clock: (s = 28, c = '#5a2a00') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/></svg>`,
  chat: (s = 28, c = '#5a2a00') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>`,
  send: '<svg width="32" height="32" viewBox="0 0 24 24"><defs><linearGradient id="gs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5aa8ff"/><stop offset="1" stop-color="#0d47b8"/></linearGradient></defs><path d="M2 21l20-9L2 3l2.5 9z" fill="url(#gs)"/></svg>',
  check: (c = '#15881f') => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>`,
  dcheck: '<svg width="16" height="11" viewBox="0 0 26 16" fill="none" stroke="#1a5fd0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 8l6 6L19 2M11 13l1 1L24 2"/></svg>',
  warn: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b30000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/></svg>',
  bell: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0d47b8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
};
const LOGO = '<img src="icons/logo.svg?v=2" alt="">';
const BRAND = `<div class="brand"><div style="display:flex;flex-direction:column"><span class="w1">wss</span><span class="w2">Messenger</span></div>${LOGO}</div>`;

/* ---------- guiños (animaciones a pantalla completa, diseño propio) ---------- */
const WINKS = {
  rain: { name: 'Lluvia de emojis', icon: '🌧️' },
  workers: { name: 'Trabajadores', icon: '👷' },
  clap: { name: 'Aplausos', icon: '👏' },
  truck: { name: 'Camioneta WSS', icon: '🛻' },
};
const RAIN_CHOICES = ['😂', '❤️', '👍', '🎉', '🔥', '😎', '🥳', '⭐', '💧', '☕', '🍺', '💩', '🙏', '💪', '😍', '🤣'];
const WORKER_SVG = `<svg viewBox="0 0 60 112" width="72" height="134" aria-hidden="true"><defs><linearGradient id="wkh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset="1" stop-color="#ff9a00"/></linearGradient></defs>
  <rect x="21" y="78" width="7" height="30" rx="3" fill="#24406b"/><rect x="32" y="78" width="7" height="30" rx="3" fill="#24406b"/>
  <rect x="18" y="104" width="12" height="7" rx="3" fill="#3b2a1a"/><rect x="31" y="104" width="12" height="7" rx="3" fill="#3b2a1a"/>
  <rect x="16" y="40" width="28" height="42" rx="9" fill="#ff7a00"/><rect x="16" y="58" width="28" height="5" fill="#e9f2ff"/><rect x="16" y="68" width="28" height="4" fill="#e9f2ff"/>
  <rect x="6" y="44" width="10" height="26" rx="5" fill="#ff7a00" transform="rotate(-25 11 46)"/><rect x="44" y="44" width="10" height="26" rx="5" fill="#ff7a00" transform="rotate(25 49 46)"/>
  <circle cx="30" cy="28" r="12" fill="#ffd9a8"/><circle cx="26" cy="29" r="1.6" fill="#3a2200"/><circle cx="34" cy="29" r="1.6" fill="#3a2200"/><path d="M25 34q5 4 10 0" stroke="#3a2200" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M17 24a13 13 0 0 1 26 0z" fill="url(#wkh)"/><rect x="14" y="22" width="32" height="4" rx="2" fill="#e88a00"/>
  <g class="wk-bag"><rect x="-2" y="58" width="16" height="18" rx="3" fill="#fff" stroke="#9fb3cc"/><rect x="0" y="63" width="12" height="5" rx="1" fill="#1a5fd0"/></g></svg>`;
const TRUCK_SVG = `<svg viewBox="0 0 340 150" width="340" height="150" aria-hidden="true">
  <defs><linearGradient id="tkred" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8324a"/><stop offset=".55" stop-color="#c8102e"/><stop offset="1" stop-color="#9d0b22"/></linearGradient>
  <linearGradient id="tkglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b6f86"/><stop offset="1" stop-color="#26323f"/></linearGradient></defs>
  <path d="M262 68 L270 30 H306 L314 68" fill="none" stroke="#1d1f24" stroke-width="7" stroke-linejoin="round"/>
  <rect x="279" y="19" width="18" height="11" rx="4" fill="#3a5bd9"/><rect x="282" y="21" width="6" height="4" rx="2" fill="#a9c1ff"/>
  <g class="tk-bag"><rect x="296" y="46" width="20" height="22" rx="3" fill="#fff" stroke="#8aa0bb"/><rect x="299" y="52" width="14" height="6" rx="1" fill="#1a5fd0"/></g>
  <path d="M146 24 L164 5" stroke="#1d1f24" stroke-width="2" stroke-linecap="round"/>
  <path d="M14 112 V86 Q14 74 30 70 L96 64 L130 26 Q134 22 142 22 H232 Q240 22 242 30 L246 64 H328 V112 Z" fill="url(#tkred)" stroke="#7d0a1c" stroke-width="1.5"/>
  <path d="M104 64 L134 30 H180 V64 Z" fill="url(#tkglass)"/><path d="M186 30 H232 Q236 30 237 34 L240 64 H186 Z" fill="url(#tkglass)"/>
  <path d="M104 66 V107 H242 M183 26 V107 M242 30 V107" stroke="#7d0a1c" stroke-width="1.6" fill="none"/>
  <rect x="112" y="58" width="16" height="10" rx="3" fill="#1d1f24"/>
  <path d="M30 80 L326 72 V79 L30 87 Z" fill="#d4ff1e"/><path d="M60 66 L74 64 L80 76 L66 78 Z" fill="#d4ff1e"/>
  <rect x="133" y="88" width="38" height="17" rx="2" fill="#fff"/><text x="152" y="98.5" font-family="Nunito,sans-serif" font-weight="900" font-size="10" fill="#1f2d5c" text-anchor="middle">WSS</text>
  <path d="M138 101.5 Q146 105 165 97" stroke="#1a5fd0" stroke-width="2" fill="none" stroke-linecap="round"/>
  <rect x="256" y="84" width="58" height="11" rx="1" fill="#fff"/><text x="285" y="92.5" font-family="Nunito,sans-serif" font-weight="900" font-size="7.5" fill="#111" text-anchor="middle">DET-CAMI-067</text>
  <rect x="196" y="82" width="12" height="3" rx="1.5" fill="#1d1f24"/><rect x="250" y="80" width="10" height="3" rx="1.5" fill="#1d1f24"/>
  <path d="M14 88 Q14 76 30 72 L40 71 L42 84 Z" fill="#e9eef5" stroke="#9aa6b5"/><rect x="8" y="86" width="9" height="16" rx="3" fill="#1d1f24"/>
  <rect x="12" y="102" width="26" height="10" rx="3" fill="#9d0b22"/>
  <path d="M42 112 A30 30 0 0 1 102 112" fill="#1d1f24"/><path d="M244 112 A30 30 0 0 1 304 112" fill="#1d1f24"/>
  <g class="tk-wheel" style="transform-origin:72px 116px"><circle cx="72" cy="116" r="24" fill="#22262c"/><circle cx="72" cy="116" r="14" fill="#c9ced6" stroke="#9aa2ad"/><circle cx="72" cy="116" r="5" fill="#8a929d"/>
    <circle cx="72" cy="106" r="2" fill="#8a929d"/><circle cx="82" cy="116" r="2" fill="#8a929d"/><circle cx="72" cy="126" r="2" fill="#8a929d"/><circle cx="62" cy="116" r="2" fill="#8a929d"/></g>
  <g class="tk-wheel" style="transform-origin:274px 116px"><circle cx="274" cy="116" r="24" fill="#22262c"/><circle cx="274" cy="116" r="14" fill="#c9ced6" stroke="#9aa2ad"/><circle cx="274" cy="116" r="5" fill="#8a929d"/>
    <circle cx="274" cy="106" r="2" fill="#8a929d"/><circle cx="284" cy="116" r="2" fill="#8a929d"/><circle cx="274" cy="126" r="2" fill="#8a929d"/><circle cx="264" cy="116" r="2" fill="#8a929d"/></g></svg>`;
function playWink(id, data = {}, who = '') {
  document.getElementById('winkov')?.remove();
  const ov = document.createElement('div'); ov.id = 'winkov'; ov.className = 'wink-ov';
  let html = '', dur = 4200;
  if (id === 'rain') {
    const e = data.emoji || '🎉';
    html = Array.from({ length: 46 }, () => `<span class="wk-drop" style="left:${Math.random() * 96}%;font-size:${26 + Math.random() * 30}px;animation-delay:${(Math.random() * 1.8).toFixed(2)}s;animation-duration:${(2 + Math.random() * 1.6).toFixed(2)}s">${esc(e)}</span>`).join('');
  } else if (id === 'workers') {
    html = `<div class="wk-walk"><div class="wk-bubble">¡Hola equipo! 👋</div><img src="icons/logo.svg?v=2" alt="" style="width:190px"></div>`; dur = 4600;
  } else if (id === 'clap') {
    html = `<div class="wk-clap"><div><span>👏</span><span>👏</span><span>👏</span></div><b>¡Bien ahí!</b></div>` +
      Array.from({ length: 24 }, () => `<span class="wk-drop" style="left:${Math.random() * 96}%;font-size:${18 + Math.random() * 16}px;animation-delay:${(Math.random() * 1.2).toFixed(2)}s">${['✨', '🎉', '⭐'][Math.floor(Math.random() * 3)]}</span>`).join('');
    dur = 3600;
  } else if (id === 'truck') {
    html = `<div class="tk-stage"><div class="tk-road"></div><div class="tk-truck">${TRUCK_SVG}</div><div class="tk-worker">${WORKER_SVG}</div><div class="tk-label">📦 Muestra entregada</div></div>`; dur = 5600;
  } else return;
  ov.innerHTML = html + (who ? `<div class="wk-who">✨ Guiño de ${esc(who)}</div>` : '');
  ov.addEventListener('click', () => ov.remove());
  document.body.appendChild(ov);
  setTimeout(() => ov.remove(), dur);
  vib(60);
}
async function sendWink(id, extra = {}) {
  closeEmoPanel();
  const { error } = await sb.from('msn_messages').insert({ conversation_id: S.convId, sender_id: S.me.id, kind: 'wink', data: { id, ...extra } });
  if (error) return toast('No se pudo enviar el guiño');
  playWink(id, extra);
}
function closeEmoPanel() { document.getElementById('emo')?.classList.add('hidden'); }

/* ---------- sonido y vibración ---------- */
let AC = null;
function unlockAudio() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch {} }
document.addEventListener('pointerdown', () => { unlockAudio(); if (S.pendingFx) { const f = S.pendingFx; S.pendingFx = null; setTimeout(f, 60); } }, { passive: true });
// Reproduce un efecto ahora si el teléfono deja sonar la app; si no, al primer toque en la pantalla
function playWhenAllowed(fx, label = '⚡ ¡Te enviaron un zumbido!') {
  try { unlockAudio(); } catch {}
  setTimeout(() => {
    if (AC && AC.state === 'running') { fx(); return; }
    // El teléfono no deja sonar sin un toque: pedimos uno, grande y claro
    document.getElementById('tapfx')?.remove();
    const d = document.createElement('button'); d.id = 'tapfx'; d.type = 'button';
    d.style.cssText = 'position:fixed;inset:0;z-index:70;border:0;background:rgba(8,30,70,.55);display:flex;align-items:center;justify-content:center;padding:24px';
    d.innerHTML = `<span style="background:linear-gradient(180deg,#fff07a,#ff9a00);border:2px solid #c46a00;color:#3d2200;border-radius:22px;padding:22px 26px;font:800 20px Nunito,sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35)">${esc(label)}<br><span style="font-size:15px;font-weight:700">Toca para recibirlo</span></span>`;
    d.onclick = () => { d.remove(); S.pendingFx = null; unlockAudio(); setTimeout(fx, 60); };
    document.body.appendChild(d);
    S.pendingFx = () => { d.remove(); fx(); };
  }, 150);
}
function buzz() {
  // Zumbido "Rebote x2" (un poco más agudo): sonido que sube y baja rápido, 3 rebotes, repetido dos veces
  try {
    unlockAudio(); if (!AC) return;
    const comp = AC.createDynamicsCompressor(), vol = AC.createGain(); vol.gain.value = 0.6; comp.connect(vol).connect(AC.destination);
    const t0 = AC.currentTime + 0.02;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) {
      const t = t0 + r * 0.82 + i * 0.22;
      const o = AC.createOscillator(); o.type = 'square';
      o.frequency.setValueAtTime(325, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.09); o.frequency.exponentialRampToValueAtTime(300, t + 0.19);
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2250;
      const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.45, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(lp).connect(g).connect(comp); o.start(t); o.stop(t + 0.25);
    }
  } catch {}
}
function beep(pattern = 'msg') {
  if (pattern === 'nudge') return buzz();
  try {
    unlockAudio(); if (!AC) return;
    const seq = { msg: [[880, .08], [1320, .1]], nudge: [[300, .12], [200, .12], [300, .12], [200, .2]], warn: [[988, .18], [0, .08], [988, .18], [0, .08], [1319, .35]], alert: [[1200, .25], [600, .25], [1200, .25], [600, .25], [1200, .4]] }[pattern] || [[880, .1]];
    let t = AC.currentTime;
    for (const [f, d] of seq) {
      if (f) { const o = AC.createOscillator(), g = AC.createGain(); o.type = pattern === 'nudge' ? 'square' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
      t += d;
    }
  } catch {}
}
const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

/* ---------- arranque ---------- */
async function init() {
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      reg.update().catch(() => {});
      // si se instala una versión nueva mientras la app está abierta, recarga una vez
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded) return; reloaded = true; location.reload(); });
    } catch (e) { console.warn('sw', e); }
    navigator.serviceWorker.addEventListener('message', (ev) => {
      const d = ev.data || {};
      if (d.type === 'open' && d.url) { const h = new URL(d.url).hash; const mc = h.match(/#[cr]=([0-9a-f-]{36})/); if (mc && conv(mc[1])) { closeSheet(true); closeOverlay(); openChat(mc[1]).then(() => { if (h.startsWith('#r=')) openCheckin(mc[1]); }); } }
      if (d.type === 'push' && d.payload && (d.payload.kind === 'warn' || d.payload.kind === 'late')) checkMyDue(true);
    });
  }
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return renderLogin();
  await boot();
}

async function boot() {
  $app.innerHTML = `<div class="login" style="align-items:center;justify-content:center">${BRAND}<div class="spin"></div></div>`;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return renderLogin();
  const { data: me, error } = await sb.from('msn_profiles').select('*').eq('id', user.id).maybeSingle();
  if (error || !me || !me.active) {
    await sb.auth.signOut();
    return renderLogin('Esta cuenta no tiene acceso a WSS Messenger. Pide al administrador que te cree un usuario.');
  }
  S.me = me;
  if (me.status === 'offline') { await sb.rpc('msn_update_me', { p_status: 'online' }); S.me.status = 'online'; }
  await loadData();
  subscribeRealtime();
  refreshPushState(true);
  route();
  setInterval(tick, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { loadData().then(rerender); checkMyDue(); refreshPushState(true); } });
  window.addEventListener('popstate', onBack);
}

async function loadData() {
  const [{ data: profiles }, { data: convs }] = await Promise.all([
    sb.from('msn_profiles').select('*').order('display_name'),
    sb.from('msn_conversations').select('*').order('created_at'),
  ]);
  S.profiles = new Map((profiles || []).map((p) => [p.id, p]));
  if (S.profiles.has(S.me.id)) S.me = S.profiles.get(S.me.id);
  S.convs = (convs || []).filter((c) => isAdmin() ? true : true);
  const ids = S.convs.map((c) => c.id);
  S.members = new Map(ids.map((id) => [id, []]));
  if (ids.length) {
    const { data: mem } = await sb.from('msn_members').select('*').in('conversation_id', ids);
    for (const m of mem || []) S.members.get(m.conversation_id)?.push(m);
  }
  // no leídos
  await Promise.all(S.convs.map(async (c) => {
    const mm = myMember(c.id); if (!mm) { S.unread[c.id] = 0; return; }
    const { count } = await sb.from('msn_messages').select('id', { count: 'exact', head: true })
      .eq('conversation_id', c.id).gte('created_at', mm.last_read_at || '1970-01-01').neq('kind', 'system')
      .or(`sender_id.is.null,sender_id.neq.${S.me.id}`);
    S.unread[c.id] = count || 0;
  }));
}

function subscribeRealtime() {
  if (S.channel) sb.removeChannel(S.channel);
  S.channel = sb.channel('msn-live')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'msn_messages' }, (p) => onNewMessage(p.new))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'msn_members' }, (p) => onMemberChange(p))
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'msn_profiles' }, (p) => { S.profiles.set(p.new.id, p.new); if (p.new.id === S.me.id) S.me = p.new; if (S.view !== 'form') rerender(); })
    .subscribe();
}

function onNewMessage(m) {
  if (!conv(m.conversation_id)) { loadData().then(rerender); return; }
  const mine = m.sender_id === S.me.id;
  const targeted = m.kind === 'nudge' && m.data?.target;
  const forMe = !targeted || m.data.target === S.me.id;
  if (S.view === 'chat' && S.convId === m.conversation_id) {
    if (!S.msgs.find((x) => x.id === m.id)) S.msgs.push(m);
    renderMessages(true);
    const mm = myMember(m.conversation_id); if (mm) mm.last_read_at = new Date().toISOString();
    sb.rpc('msn_mark_read', { conv: m.conversation_id });
    if (!mine) {
      if (m.kind === 'nudge' && forMe) doNudgeFx();
      else if (m.kind === 'wink') playWink(m.data?.id, m.data, prof(m.sender_id).display_name);
      else if (m.kind === 'alert') { beep('alert'); vib([400, 150, 400]); }
      else if (m.kind !== 'system') beep('msg');
    }
  } else if (!mine) {
    if (m.kind !== 'system') S.unread[m.conversation_id] = (S.unread[m.conversation_id] || 0) + 1;
    if (m.kind === 'nudge' && forMe) doNudgeFx();
    else if (m.kind === 'alert' && isSup(m.conversation_id)) { beep('alert'); vib([400, 150, 400]); }
    else if (m.kind !== 'system') beep('msg');
    if (S.view === 'main') renderMain();
  }
}
function onMemberChange(p) {
  const row = p.new && p.new.conversation_id ? p.new : p.old;
  const list = S.members.get(row?.conversation_id);
  if (!list) { loadData().then(rerender); return; }
  const i = list.findIndex((x) => x.user_id === row.user_id);
  if (p.eventType === 'DELETE') { if (i >= 0) list.splice(i, 1); }
  else if (i >= 0) list[i] = p.new; else list.push(p.new);
  if (S.view === 'chat' && S.convId === row.conversation_id) { renderStrip(); renderRepbar(); }
  else if (S.view === 'main') renderMain();
}

function rerender() {
  if (S.view === 'main') renderMain();
  else if (S.view === 'chat') { renderChatShell(); renderMessages(false); }
}

function route() {
  const h = location.hash;
  const mc = h.match(/#c=([0-9a-f-]{36})/), mr = h.match(/#r=([0-9a-f-]{36})/);
  if (mr && conv(mr[1])) { setRoot(); openChat(mr[1]).then(() => openCheckin(mr[1])); return; }
  if (mc && conv(mc[1])) { setRoot(); openChat(mc[1]); return; }
  setRoot();
  S.view = 'main'; renderMain();
}

/* ---------- login ---------- */
function renderLogin(msg = '') {
  S.view = 'login';
  $app.innerHTML = `<div class="login">
    <div style="height:20px"></div>${BRAND}
    <p style="text-align:center;margin:0;font-size:15px;opacity:.95">Mensajería del turno · Trabajo en solitario</p>
    <form id="lf" autocomplete="on">
      <label class="fld">Usuario<input name="u" autocapitalize="none" autocomplete="username" required placeholder="ej: pvaldivia"></label>
      <label class="fld">Contraseña<input name="p" type="password" autocomplete="current-password" required></label>
      <div class="err" id="lerr">${esc(msg)}</div>
      <button class="btn-b" type="submit">Iniciar sesión</button>
      <p class="note" style="margin:0;text-align:center">¿No tienes usuario u olvidaste la contraseña? Pídeselo a tu coordinador.</p>
    </form></div>`;
  document.getElementById('lf').onsubmit = async (e) => {
    e.preventDefault(); unlockAudio();
    const f = e.target, btn = f.querySelector('button');
    btn.disabled = true; btn.textContent = 'Entrando…';
    const u = f.u.value.trim().toLowerCase();
    const email = u.includes('@') ? u : u + EMAIL_DOMAIN;
    const { error } = await sb.auth.signInWithPassword({ email, password: f.p.value });
    if (error) { document.getElementById('lerr').textContent = errMsg(error); btn.disabled = false; btn.textContent = 'Iniciar sesión'; return; }
    await boot();
  };
}

/* ---------- pantalla principal ---------- */
function headerBig() {
  const me = S.me;
  return `<header class="hdr"><div class="sw1"></div><div class="sw2"></div>
    <div class="hdr-top">
      <div class="me-av" data-act="photo" data-id="${me.id}"><div style="${avBg(me)}">${avTxt(me)}</div><span class="dot d-${me.status}"></span></div>
      ${BRAND}
    </div>
    <div class="me-row">
      <button class="me-name" data-act="status">${esc(me.display_name)} ${I.caret}</button>
      <span class="me-status"><span class="dot d-${me.status}"></span>${STATUS[me.status]}</span>
      <input class="pmsg" id="pmsg" maxlength="120" placeholder="Escribe un mensaje personal…" value="${esc(me.personal_message || '')}">
    </div></header>`;
}
function tabsBar() {
  const unread = Object.values(S.unread).reduce((a, b) => a + b, 0);
  const t = (k, ic, label, extra = '') => `<button class="tab ${S.tab === k ? 'on' : ''}" data-tab="${k}">${ic}${label}${extra}</button>`;
  return `<nav class="tabs">${t('contacts', I.contacts, 'Contactos')}${t('convs', I.convs, 'Conversaciones', unread ? `<span class="badge">${unread}</span>` : '')}${t('more', I.more, 'Más')}</nav>`;
}
function renderMain() {
  S.view = 'main';
  let body = '';
  if (S.tab === 'contacts') body = contactsHtml();
  else if (S.tab === 'convs') body = convsHtml();
  else body = moreHtml();
  const pushBanner = !S.pushOn && S.tab !== 'more' ? `<button class="row" data-act="push" style="background:#fff7dc;gap:10px">${I.bell}<span class="grow"><b style="font-size:15px">Activa las notificaciones</b><span class="st" style="white-space:normal">Para recibir el aviso de reporte con el teléfono bloqueado</span></span></button>` : '';
  $app.innerHTML = `${headerBig()}${tabsBar()}${pushBanner}<div class="scroll" style="position:relative" id="mainscroll">${body}</div>
    <nav class="bbar">
      <button class="bb" data-act="${isAdmin() ? 'newuser' : 'noop-add'}">${I.plus}Agregar</button>
      <button class="bb" data-act="${isAdmin() ? 'newconv' : 'tabconvs'}">${I.mail}${isAdmin() ? 'Conversación' : 'Mensajes'}</button>
      <button class="bb" data-act="reportquick">${I.clock(32, '#1a5fd0')}Reportarme</button>
      <button class="bb" data-act="nudgequick">${I.bolt(34)}Zumbido</button>
    </nav>`;
  const pm = document.getElementById('pmsg');
  pm.onchange = async () => { await sb.rpc('msn_update_me', { p_message: pm.value }); toast('Mensaje personal actualizado'); };
}
function contactsHtml() {
  const list = [...S.profiles.values()].filter((p) => p.id !== S.me.id && p.active);
  const order = { online: 0, busy: 1, away: 2, offline: 3 };
  list.sort((a, b) => order[a.status] - order[b.status] || a.display_name.localeCompare(b.display_name));
  if (!list.length) return `<h2 class="sec">Mis contactos (0)</h2><div class="empty">Aún no hay contactos.${isAdmin() ? '<br>Toca <b>Agregar</b> para crear los usuarios de tu equipo.' : ''}</div>`;
  const online = list.filter((p) => p.status !== 'offline'), off = list.filter((p) => p.status === 'offline');
  const row = (p) => `<button class="row" data-act="contact" data-id="${p.id}">
    <span class="dot d-${p.status}"></span>${avatar(p)}
    <span class="grow"><span class="nm">${esc(p.display_name)}</span>
    <span class="st"><b style="color:${STATUS_COLOR[p.status]}">${STATUS[p.status]}</b>${p.personal_message ? `<span class="pm">${esc(p.personal_message)}</span>` : (p.area ? `<span class="pm">${esc(p.area)}</span>` : '')}</span></span></button>`;
  return `<h2 class="sec">Mis contactos (${online.length}/${list.length})</h2>${online.map(row).join('')}${off.length ? `<h2 class="sec" style="font-size:15px">Desconectados (${off.length})</h2>${off.map(row).join('')}` : ''}`;
}
function convSummary(c) {
  if (!c.checkin_enabled) return '';
  const ms = (S.members.get(c.id) || []).filter((m) => m.requires_checkin && m.on_shift);
  let g = 0, y = 0, r = 0;
  for (const m of ms) { const st = dueState(c, m).cls; if (st === 'r') r++; else if (st === 'y') y++; else g++; }
  if (!ms.length) return `<span style="display:flex;gap:5px;flex-wrap:wrap;margin-top:3px"><span class="chip b">Reporte cada ${fmtInterval(c.checkin_interval_min)}</span><span class="chip b">Nadie en turno</span></span>`;
  return `<span style="display:flex;gap:5px;flex-wrap:wrap;margin-top:3px">${g ? `<span class="chip g">${g} al día</span>` : ''}${y ? `<span class="chip y">${y} por vencer</span>` : ''}${r ? `<span class="chip r">${r} atrasado${r > 1 ? 's' : ''}</span>` : ''}</span>`;
}
function convsHtml() {
  if (!S.convs.length) return `<h2 class="sec">Mis conversaciones</h2><div class="empty">No estás en ninguna conversación todavía.${isAdmin() ? '<br>Toca <b>Nueva conversación</b> para crear "Trabajo en solitario".' : ''}</div>${isAdmin() ? `<button class="fab" data-act="newconv">＋ Nueva conversación</button>` : ''}`;
  const rows = S.convs.map((c) => {
    const ms = S.members.get(c.id) || [];
    const late = c.checkin_enabled && ms.some((m) => m.requires_checkin && m.on_shift && dueState(c, m).cls === 'r');
    const u = S.unread[c.id] || 0;
    return `<button class="row" data-act="open" data-id="${c.id}" style="align-items:flex-start;padding-top:10px;padding-bottom:10px">
      <span class="dot ${late ? 'd-busy' : 'd-online'}" style="margin-top:22px"></span>
      <div class="av" style="background:linear-gradient(180deg,#fff07a,#ff8a00)">${c.checkin_enabled ? I.clock(32) : I.chat(30)}</div>
      <span class="grow"><span style="display:flex;align-items:center;gap:6px"><span class="nm" style="flex:1">${esc(c.title)}</span>${u ? `<span class="badge">${u}</span>` : ''}</span>
      <span class="st">${ms.length} participante${ms.length === 1 ? '' : 's'}</span>${convSummary(c)}</span></button>`;
  }).join('');
  return `<h2 class="sec">Mis conversaciones</h2>${rows}<div style="height:80px"></div>${isAdmin() ? `<button class="fab" data-act="newconv">＋ Nueva conversación</button>` : ''}`;
}
function moreHtml() {
  const it = (act, label, sub = '') => `<button class="row" data-act="${act}" style="padding:14px 16px"><span class="grow"><span class="nm" style="font-size:17px">${label}</span>${sub ? `<span class="st" style="white-space:normal">${sub}</span>` : ''}</span></button>`;
  return `<h2 class="sec">Más opciones</h2>
    ${it('photo', 'Mi foto de perfil', S.me.avatar_data ? 'Cambiar o quitar tu foto' : 'Agrega una foto para que te reconozcan')}
    ${it('status', 'Cambiar mi estado', STATUS[S.me.status])}
    ${it('push', S.pushOn ? 'Notificaciones activadas ✓' : 'Activar notificaciones', S.pushOn ? 'Toca para enviar una notificación de prueba' : 'Necesarias para el aviso de reporte con el teléfono bloqueado')}
    ${it('install', 'Cómo instalar la app', 'Android y iPhone')}
    ${isAdmin() ? it('users', 'Usuarios', 'Crear usuarios y cambiar contraseñas') : ''}
    ${isAdmin() ? it('newconv', 'Nueva conversación') : ''}
    ${it('password', 'Cambiar mi contraseña')}
    ${it('logout', 'Cerrar sesión', 'Usuario: ' + esc(S.me.username))}
    <p class="note" style="padding:16px;text-align:center">WSS Messenger · v2.8</p>`;
}

/* ---------- estado del reporte ---------- */
function fmtInterval(min) { return min % 60 === 0 ? (min / 60 === 1 ? '1 h' : `${min / 60} h`) : `${min} min`; }
function dueState(c, m) {
  if (!m.on_shift || !m.next_due_at) return { cls: 'off', label: 'Libre', color: '#9aa5b3', ring: '#c4ccd6' };
  const ms = new Date(m.next_due_at) - Date.now();
  if (ms <= 0) return { cls: 'r', label: 'Atrasado', color: '#b30000', ring: '#ff2b2b' };
  const min = Math.ceil(ms / 60000);
  if (min <= c.warn_before_min) return { cls: 'y', label: `${min} min`, color: '#8a5a00', ring: '#ffb800' };
  return { cls: 'g', label: hhmm(m.next_due_at), color: '#15881f', ring: '#2cc11b' };
}

/* ---------- chat ---------- */
async function openChat(cid, fromBack = false) {
  const already = S.view === 'chat' && S.convId === cid;
  S.view = 'chat'; S.convId = cid; S.msgs = [];
  if (!fromBack) {
    if (already || history.state?.v === 'chat' || history.state?.v === 'form') history.replaceState({ v: 'chat' }, '', '#c=' + cid);
    else history.pushState({ v: 'chat' }, '', '#c=' + cid);
  }
  renderChatShell();
  const { data } = await sb.from('msn_messages').select('*').eq('conversation_id', cid).order('created_at', { ascending: false }).limit(150);
  S.msgs = (data || []).reverse();
  renderMessages(false);
  S.unread[cid] = 0;
  // Zumbidos y alertas que llegaron mientras no estabas en esta conversación: se "reciben" al entrar, una vez
  const mm = myMember(cid), prevRead = mm?.last_read_at || null;
  if (prevRead) {
    const fresh = S.msgs.filter((m) => m.created_at > prevRead && m.sender_id !== S.me.id);
    const nudge = fresh.some((m) => m.kind === 'nudge' && (!m.data?.target || m.data.target === S.me.id));
    const alert = isSup(cid) && fresh.some((m) => m.kind === 'alert');
    const wink = [...fresh].reverse().find((m) => m.kind === 'wink');
    if (nudge) playWhenAllowed(() => doNudgeFx());
    else if (wink) setTimeout(() => playWink(wink.data?.id, wink.data, prof(wink.sender_id).display_name), 300);
    else if (alert) playWhenAllowed(() => { beep('alert'); vib([400, 150, 400]); }, '🔴 Hay una alerta de reporte');
  }
  if (mm) mm.last_read_at = new Date().toISOString();
  sb.rpc('msn_mark_read', { conv: cid });
}
function closeChat() { if (history.state?.v === 'chat') { history.back(); return; } showMain(); }
function showMain() { S.view = 'main'; S.convId = null; S.tab = S.tab === 'more' ? 'more' : 'convs'; history.replaceState({ v: 'main' }, '', location.pathname); renderMain(); }
// Dos entradas base: 'root' (si llegas ahí, avisa; la segunda vez sale) y 'main'
function setRoot() { history.replaceState({ v: 'root' }, '', location.pathname); history.pushState({ v: 'main' }, '', location.pathname); }
function pushForm() { if (history.state?.v === 'form') history.replaceState({ v: 'form' }, '', '#f'); else history.pushState({ v: 'form' }, '', '#f'); }
// Botón atrás del teléfono: cierra ventanas, vuelve del chat o formulario, y solo sale desde la pantalla principal
function onBack(e) {
  if (S.skipPop) { S.skipPop = false; return; }
  if (document.getElementById('sheet')) { closeSheet(true); return; }
  if (document.getElementById('wov')) { closeOverlay(); history.pushState(history.state, '', location.href); return; }
  const st = e.state || {}, mc = location.hash.match(/#c=([0-9a-f-]{36})/);
  if (st.v === 'root') {
    if (Date.now() - (S.lastBackAt || 0) < 2500) { history.back(); return; }
    S.lastBackAt = Date.now();
    toast('Presiona atrás otra vez para salir', 2200);
    history.pushState({ v: 'main' }, '', location.pathname);
    if (S.view !== 'main') { S.view = 'main'; S.convId = null; renderMain(); }
    return;
  }
  if (st.v === 'chat' && mc && conv(mc[1])) { openChat(mc[1], true); return; }
  S.view = 'main'; S.convId = null; renderMain();
}
function renderChatShell() {
  const c = conv(S.convId); if (!c) return closeChat();
  const ms = S.members.get(c.id) || [];
  $app.innerHTML = `<header class="shdr">
      <button class="ib" data-act="back" aria-label="Volver">${I.back}</button>
      <div class="gicon"><div>${c.checkin_enabled ? I.clock(26) : I.chat(24)}</div></div>
      <div class="t"><b>${esc(c.title)}</b><span>${ms.length} participantes${c.checkin_enabled ? ' · cada ' + fmtInterval(c.checkin_interval_min) : ''}</span></div>
      <button class="ib" data-act="convmenu" aria-label="Opciones">${I.dots}</button>
    </header>
    <div class="strip ${c.checkin_enabled ? '' : 'hidden'}" id="strip"></div>
    <div class="chat" id="chat"></div>
    <div id="repbar"></div>
    <form class="comp" id="cf">
      <label><button type="button" data-act="emo" style="border:0;background:none;padding:0;font-size:24px;line-height:1">🙂</button><input id="cin" placeholder="Escribe un mensaje..." autocomplete="off" enterkeyhint="send"></label>
      <button type="button" class="ib" data-act="nudge" aria-label="Zumbido" style="width:40px">${I.bolt(30)}</button>
      <button type="submit" class="ib" aria-label="Enviar" style="width:42px">${I.send}</button>
    </form>
    <div class="emo hidden" id="emo">
      <div class="emo-tabs"><button type="button" data-act="winktab">✨ <span>Guiños</span></button>${EMOJI_SETS.map((g, i) => `<button type="button" class="${i === 0 ? 'on' : ''}" data-act="emotab" data-i="${i}">${g.list[0]} <span>${g.name}</span></button>`).join('')}<button type="button" data-act="stktab" title="Stickers"><img src="icons/stk/hola.svg" style="width:22px;vertical-align:middle"> <span>Stickers</span></button></div>
      <div class="emo-grid" id="emogrid">${EMOJI_SETS[0].list.map((e) => `<button type="button" data-act="emoji" data-e="${e}">${e}</button>`).join('')}</div>
    </div>`;
  document.getElementById('cf').onsubmit = (e) => { e.preventDefault(); sendText(); };
  renderStrip(); renderRepbar();
}
function renderStrip() {
  const c = conv(S.convId), el = document.getElementById('strip'); if (!c || !el || !c.checkin_enabled) return;
  const ms = (S.members.get(c.id) || []).filter((m) => m.requires_checkin);
  if (!ms.length) { el.innerHTML = '<span class="note" style="padding:8px">Nadie debe reportarse en esta conversación.</span>'; return; }
  el.innerHTML = ms.map((m) => {
    const p = prof(m.user_id), st = dueState(c, m);
    return `<button class="sp" data-act="member" data-id="${m.user_id}" style="color:${st.color}">
      <div class="sa" style="${avBg(p)};box-shadow:0 0 0 2.5px ${st.ring}">${avTxt(p)}</div>
      <span class="nm2">${esc(p.display_name.split(' ')[0])}</span>${st.label}</button>`;
  }).join('');
}
function renderRepbar() {
  const c = conv(S.convId), el = document.getElementById('repbar'); if (!c || !el) return;
  const m = myMember(c.id);
  if (!c.checkin_enabled || !m || !m.requires_checkin) { el.innerHTML = ''; return; }
  if (!m.on_shift) {
    el.innerHTML = `<div class="repbar"><button class="btn-g" data-act="checkin">${I.check('#fff')} <span style="display:flex;flex-direction:column;line-height:1.1">Hacer mi primer reporte<span style="font-size:12px;font-weight:700;opacity:.9">tu horario parte con este reporte</span></span></button></div>`;
  } else {
    const st = dueState(c, m);
    const sub = st.cls === 'r' ? '<span style="font-size:12px;font-weight:700;opacity:.9">¡Atrasado!</span>' : `<span style="font-size:12px;font-weight:700;opacity:.9">vence ${hhmm(m.next_due_at)}</span>`;
    el.innerHTML = `<div class="repbar"><button class="btn-g" data-act="checkin" style="${st.cls === 'r' ? 'background:linear-gradient(180deg,#e64545,#a80f0f)' : ''}">${I.check('#fff')} <span style="display:flex;flex-direction:column;line-height:1.1">Estoy bien · Reportarme${sub}</span></button></div>`;
  }
}
function itemsOf(c) { return Array.isArray(c.checkin_items) && c.checkin_items.length ? c.checkin_items : DEFAULT_ITEMS; }
// Lugares desde donde se puede reportar; cada uno con sus propios campos
function locationsOf(c) {
  if (Array.isArray(c.checkin_locations) && c.checkin_locations.length) return c.checkin_locations;
  return [{ name: c.title, area: '', items: itemsOf(c).map((i) => ({ type: 'choice', ...i })) }];
}
function fmtAnswer(it, v) {
  if (it.type === 'number') return v === '' || v == null ? '—' : `${esc(v)}${it.unit ? ' ' + esc(it.unit) : ''}`;
  return v === 'no' ? `<span class="bad">${esc(it.no)}</span>` : `<span class="ok">${esc(it.ok)}</span>`;
}
function msgHtml(m, c) {
  const mine = m.sender_id === S.me.id, p = prof(m.sender_id);
  if (m.kind === 'system') return `<div class="sys">${esc(m.body)} · ${hhmm(m.created_at)}</div>`;
  if (m.kind === 'nudge') {
    const tgt = m.data?.target ? ' a ' + esc(prof(m.data.target).display_name) : '';
    return `<div class="nudge-msg">${I.bolt(18)} ${mine ? 'Enviaste un zumbido' + tgt : esc(p.display_name) + ' envió un zumbido' + tgt} · ${hhmm(m.created_at)}</div>`;
  }
  if (m.kind === 'wink') {
    const w = WINKS[m.data?.id] || { name: 'Guiño', icon: '✨' };
    return `<button class="nudge-msg" data-act="winkplay" data-id="${m.id}" style="border:1px solid #b6cdee;background:#eef5ff;color:#0d47b8;cursor:pointer">${w.icon} ${mine ? 'Enviaste un guiño' : esc(p.display_name) + ' envió un guiño'}: ${esc(w.name)}${m.data?.emoji ? ' ' + esc(m.data.emoji) : ''} · ▶ Ver · ${hhmm(m.created_at)}</button>`;
  }
  if (m.kind === 'alert') {
    const u = m.data?.user_id, sup = isSup(c.id);
    const mm = (S.members.get(c.id) || []).find((x) => x.user_id === u);
    const resolved = mm && mm.last_checkin_at && new Date(mm.last_checkin_at) > new Date(m.created_at);
    return `<div class="alert" style="${resolved ? 'opacity:.6' : ''}"><div class="ah"><span class="dot d-busy"></span><span style="flex:1">${esc(m.body)}</span><span style="font-size:12px">${hhmm(m.created_at)}</span></div>
      <span style="font-size:13px;color:#6b1a1a">Le tocaba a las ${hhmm(m.data?.due_at)}${m.data?.last_checkin_at ? ' · último reporte ' + hhmm(m.data.last_checkin_at) : ''}${resolved ? ' · <b>ya se reportó (' + hhmm(mm.last_checkin_at) + ')</b>' : ''}</span>
      ${sup && !resolved && u !== S.me.id ? `<button class="btn-z" data-act="nudgeuser" data-id="${u}">${I.bolt(18)} Enviar zumbido</button>` : ''}</div>`;
  }
  let inner;
  if (m.kind === 'checkin') {
    const d = m.data || {}, ans = d.answers || {}, prev = d.prev || {}, risk = !!d.risk;
    const locs = locationsOf(c), loc = locs.find((l) => l.name === d.location);
    const items = loc ? loc.items : (locs.length === 1 ? locs[0].items : []);
    const when = new Date(m.created_at), hr = when.getHours(), turno = hr >= 8 && hr < 20 ? 1 : 2;
    const fecha = when.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    const icon = (it, v) => it.type === 'number' ? '📊' : /riesgo/i.test(it.label) ? (v === 'no' ? '🛑' : '✅') : /comunicaci|internet|señal|radio/i.test(it.label) ? '📶' : '⚙️';
    const trend = (it) => {
      if (it.type !== 'number') return '';
      const now = parseFloat(String(ans[it.label]).replace(',', '.')), was = parseFloat(String(prev[it.label] ?? '').replace(',', '.'));
      if (isNaN(now) || isNaN(was)) return '';
      const df = Math.round((now - was) * 100) / 100;
      if (df === 0) return ' <span class="note" style="font-size:12px">= igual que el anterior</span>';
      return ` <span style="font-size:12px;font-weight:800;color:${df > 0 ? '#b45309' : '#0b6bcb'}">${df > 0 ? '↑ +' : '↓ '}${String(df).replace('.', ',')}${it.unit ? ' ' + esc(it.unit) : ''}</span>`;
    };
    const row = (ic, html) => `<span style="display:flex;gap:6px;align-items:flex-start"><span style="flex:none;width:20px;text-align:center">${ic}</span><span style="min-width:0">${html}</span></span>`;
    const lines = items.map((it) => ans[it.label] != null ? row(icon(it, ans[it.label]), `${esc(it.label)}: ${fmtAnswer(it, ans[it.label])}${trend(it)}`) : '').join('');
    const extra = Object.keys(ans).filter((k) => !items.find((i) => i.label === k)).map((k) => row('⚙️', `${esc(k)}: <b>${ans[k] === 'no' ? '<span class="bad">No</span>' : ans[k] === 'ok' ? '<span class="ok">OK</span>' : esc(ans[k])}</b>`)).join('');
    const area = d.location ? (d.area && d.area !== d.location ? `${esc(d.area)} <span class="note">(${esc(d.location)})</span>` : esc(d.location)) : esc(d.area || '');
    const status = d.first ? '<span class="chip b">Inicio de turno</span>' : d.late ? `<span class="chip r">Atrasado${d.late_min ? ' ' + d.late_min + ' min' : ''}</span>` : '<span class="chip g">A tiempo</span>';
    const nxt = d.next_due_at ? row('⏱️', `Próximo reporte: <b>${hhmm(d.next_due_at)}</b>`) : '';
    const ack = d.ack_by ? `<span class="ack">${I.dcheck} Recibido por ${esc(d.ack_by)} ${hhmm(d.ack_at)}</span>`
      : (isSup(c.id) && !mine ? `<button class="ackbtn" data-act="ack" data-id="${d.checkin_id}">Marcar recibido</button>` : '');
    inner = `<div class="card ${risk ? 'risk' : ''}"><div class="ch" style="flex-direction:column;align-items:flex-start;gap:3px">
        <span style="display:flex;align-items:center;gap:6px;width:100%">${risk ? I.warn : I.check()}<span style="flex:1;font-size:13px;letter-spacing:.01em">REPORTE TRABAJO EN SOLITARIO</span></span>
        <span style="display:flex;gap:5px;flex-wrap:wrap;align-items:center"><span class="chip b">TURNO ${turno}</span>${d.n ? `<span class="chip b">Reporte ${d.n} de hoy</span>` : ''}${status}</span></div>
      <div class="cb">
        ${row('📅', `Fecha: <b>${fecha}</b>`)}${row('🕒', `Hora: <b>${hhmm(m.created_at)} hrs</b>`)}
        ${row('👷', `Trabajador: <b>${esc(p.display_name)}</b>`)}${area ? row('📍', `Área: ${area}`) : ''}
        ${lines}${extra}${m.body ? row('📝', `Obs: ${esc(m.body)}`) : ''}${nxt}${ack}</div></div>`;
  } else if (m.kind === 'sticker') {
    inner = `<div style="display:flex;align-items:flex-end;gap:6px"><img class="sticker" src="${stkSrc(m.data?.id)}" alt="sticker"><span class="tm" style="float:none">${hhmm(m.created_at)}</span></div>`;
  } else {
    inner = `<div class="${mine ? 'out' : 'in'}">${esc(m.body)}<span class="tm">${hhmm(m.created_at)}${mine ? ' ' + I.dcheck : ''}</span></div>`;
  }
  if (mine) return `<div class="mrow me">${inner}</div>`;
  return `<div class="mrow">${avatar(p, 'av sm')}<div style="display:flex;flex-direction:column;min-width:0"><span class="who">${esc(p.display_name)} dice:</span>${inner}</div></div>`;
}
function renderMessages(keepBottom) {
  const el = document.getElementById('chat'); if (!el) return;
  const c = conv(S.convId);
  const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
  let last = '', html = '';
  for (const m of S.msgs) {
    const d = dayLabel(m.created_at); if (d !== last) { html += `<div class="sys">${d}</div>`; last = d; }
    html += msgHtml(m, c);
  }
  el.innerHTML = html || '<div class="sys">Aún no hay mensajes. ¡Saluda al equipo! 👋</div>';
  if (!keepBottom || nearBottom) el.scrollTop = el.scrollHeight;
}
async function sendText() {
  const inp = document.getElementById('cin'); const body = inp.value.trim(); if (!body) return;
  inp.value = '';
  const { error } = await sb.from('msn_messages').insert({ conversation_id: S.convId, sender_id: S.me.id, kind: 'text', body: body.slice(0, 2000) });
  if (error) { toast('No se pudo enviar: ' + errMsg(error)); inp.value = body; }
}
async function sendNudge(cid, target = null) {
  if (Date.now() - S.lastNudge < 20000) return toast('Espera un poco antes de otro zumbido');
  S.lastNudge = Date.now();
  const { error } = await sb.from('msn_messages').insert({ conversation_id: cid, sender_id: S.me.id, kind: 'nudge', data: target ? { target } : {} });
  if (error) return toast('No se pudo enviar el zumbido');
  doNudgeFx(true);
}
function doNudgeFx(self = false) {
  $app.classList.remove('shake'); void $app.offsetWidth; $app.classList.add('shake');
  buzz(); vib(self ? [150, 60, 150] : [300, 80, 300, 80, 300, 80, 500]);
}

/* ---------- reportarse ---------- */
function sheet(html) {
  const had = !!document.getElementById('sheet');
  closeSheet(true);
  if (!had) history.pushState({ ...(history.state || {}), sheet: 1 }, '', location.href);
  const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'sheet';
  bg.innerHTML = `<div class="sheet">${html}</div>`;
  bg.addEventListener('click', (e) => { if (e.target === bg) closeSheet(); });
  bg.addEventListener('click', onClick);
  document.body.appendChild(bg);
  return bg;
}
// Cierra la ventana sin volver atrás (cuando a continuación se navega a otra pantalla)
function dropSheet() {
  closeSheet(true);
  if (!history.state?.sheet) return Promise.resolve();
  return new Promise((res) => { S.skipPop = true; const done = () => { window.removeEventListener('popstate', done); setTimeout(res, 0); }; window.addEventListener('popstate', done); history.back(); setTimeout(done, 400); });
}
function closeSheet(domOnly = false) {
  const el = document.getElementById('sheet'); if (!el) return;
  el.remove();
  if (!domOnly && history.state?.sheet) { S.skipPop = true; history.back(); }
}
function openCheckin(cid) {
  const c = conv(cid); const m = myMember(cid);
  if (!c || !m || !c.checkin_enabled || !m.requires_checkin) return toast('No tienes reporte en esta conversación');
  closeOverlay();
  const locs = locationsOf(c);
  const pre = locs.find((l) => l.name === m.last_location) || (locs.length === 1 ? locs[0] : null);
  const bg = sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>${m.on_shift ? 'Reportarme' : 'Mi primer reporte'}</b><span>${esc(c.title)}</span></div></header>
    <div class="form" style="background:#f3f7fc">
      <div class="box" style="background:linear-gradient(180deg,#e3eefc,#d4e5fa);border-color:#b6cdee">
        <b style="font-size:17px">${esc(S.me.display_name)}</b>
        <span>${new Date().toLocaleDateString('es-CL')} · <b>${hhmm(new Date())}</b> (hora automática)</span>
        ${m.on_shift ? '' : `<span class="note">Con este reporte parte tu turno: el siguiente te tocará a las <b>${hhmm(new Date(Date.now() + c.checkin_interval_min * 60000))}</b>.</span>`}
      </div>
      ${locs.length > 1 ? `<div class="box"><h3 style="font-size:16px;color:var(--ink)">Quiero reportar desde…</h3><div style="display:flex;flex-direction:column;gap:8px">
        ${locs.map((l, i) => `<button type="button" class="btn-o loc ${pre && pre.name === l.name ? 'on' : ''}" data-act="loc" data-i="${i}" style="text-align:left;height:auto;padding:10px 14px;border-radius:12px;${pre && pre.name === l.name ? 'border-color:#1a5fd0;background:#e3eefc' : ''}">📍 <b>${esc(l.name)}</b>${l.area ? `<br><span class="note">${esc(l.area)}</span>` : ''}</button>`).join('')}</div></div>` : ''}
      <div id="ckfields"></div>
      <label class="fld">Observación (opcional)<textarea id="ckobs" rows="2" maxlength="500" placeholder="Ej: todo normal, área con comunicación…"></textarea></label>
      <div class="err" id="ckerr"></div>
      <button class="btn-g" style="flex:none" data-act="sendcheckin">${I.check('#fff')} Estoy bien · Enviar reporte</button>
      <p class="note" style="text-align:center;margin:0">Lo verá todo el grupo</p>
    </div>`);
  bg._cid = cid; bg._locs = locs; bg._prev = {};
  setCheckinLoc(bg, pre ? locs.indexOf(pre) : -1);
  // último reporte propio por lugar, para "repetir el anterior"
  sb.from('msn_checkins').select('location,answers,created_at').eq('conversation_id', cid).eq('user_id', S.me.id).order('id', { ascending: false }).limit(30)
    .then(({ data }) => { for (const r of data || []) if (!bg._prev[r.location || '']) bg._prev[r.location || ''] = r;
      if (document.getElementById('sheet') === bg) setCheckinLoc(bg, bg._loc ? bg._locs.indexOf(bg._loc) : -1, true); });
}
function setCheckinLoc(bg, i, keep = false) {
  const same = keep && bg._loc && bg._locs[i] === bg._loc;
  bg._loc = i >= 0 ? bg._locs[i] : null;
  if (!same) { bg._ans = {}; bg._confirm = {}; }
  bg.querySelectorAll('.loc').forEach((b) => { const on = +b.dataset.i === i; b.style.borderColor = on ? '#1a5fd0' : ''; b.style.background = on ? '#e3eefc' : ''; });
  const el = bg.querySelector('#ckfields');
  if (!bg._loc) { el.innerHTML = '<p class="note" style="margin:0;text-align:center">Elige desde dónde reportas para ver los campos.</p>'; return; }
  const items = bg._loc.items || [];
  if (!same) items.forEach((it) => { bg._ans[it.label] = it.type === 'number' ? '' : 'ok'; });
  const prev = bg._prev?.[bg._loc.name];
  const hasNum = items.some((it) => it.type === 'number');
  const repeat = prev ? `<button type="button" class="btn-b" data-act="repeatprev" style="height:auto;padding:12px 16px;border-radius:14px;text-align:left;display:flex;align-items:center;gap:10px">
      <span style="font-size:24px">↺</span><span style="display:flex;flex-direction:column;line-height:1.2"><b>${hasNum ? 'Repetir mi reporte anterior' : 'Igual que el anterior · Enviar'}</b><span style="font-size:13px;font-weight:600;opacity:.9">${hasNum ? 'Deja todo igual que a las ' + hhmm(prev.created_at) + ' y te pide confirmar el nivel' : 'Envía al tiro lo mismo que a las ' + hhmm(prev.created_at)}</span></span></button>` : '';
  el.innerHTML = repeat + items.map((it, k) => {
    if (it.type === 'number') {
      const v = bg._ans[it.label] ?? '', pv = prev?.answers?.[it.label];
      const ask = bg._confirm[it.label] === 'ask';
      return `<div class="box" ${ask ? 'style="border:2px solid #ff9a00;background:#fff8e6"' : ''}><h3 style="font-size:16px;color:var(--ink)">${esc(it.label)}</h3>
        ${ask ? `<p style="margin:0;font-weight:800;font-size:16px">¿El ${esc(it.label.toLowerCase())} se mantiene en ${esc(String(v).replace('.', ','))}${it.unit ? ' ' + esc(it.unit) : ''}?</p>
          <div class="pick"><button type="button" class="ok on" data-act="numkeep" data-label="${esc(it.label)}">Sí, se mantiene</button><button type="button" class="no" data-act="numedit" data-label="${esc(it.label)}" style="color:#0d47b8;border-color:#9fc0ea">Cambiar</button></div>` : ''}
        <label style="display:flex;align-items:center;gap:8px"><input class="cknum" data-label="${esc(it.label)}" type="number" inputmode="decimal" step="any" placeholder="${pv != null && pv !== '' ? 'Anterior: ' + esc(pv) : '0'}" value="${esc(v)}" style="flex:1;border:1.5px solid #b9cde8;border-radius:10px;padding:12px;font-size:20px;font-weight:700;width:100%">${it.unit ? `<b style="font-size:18px">${esc(it.unit)}</b>` : ''}</label></div>`;
    }
    const v = bg._ans[it.label] || 'ok';
    return `<div class="box"><h3 style="font-size:16px;color:var(--ink)">${esc(it.label)}</h3><div class="pick" data-k="${k}">
        <button type="button" class="ok ${v === 'ok' ? 'on' : ''}" data-act="pick" data-v="ok">${esc(it.ok)}</button><button type="button" class="no ${v === 'no' ? 'on' : ''}" data-act="pick" data-v="no">${esc(it.no)}</button></div></div>`;
  }).join('');
  el.querySelectorAll('.cknum').forEach((inp) => inp.oninput = () => { bg._ans[inp.dataset.label] = inp.value.trim(); if (bg._confirm[inp.dataset.label] === 'ask') { bg._confirm[inp.dataset.label] = 'ok'; inp.closest('.box').removeAttribute('style'); inp.closest('.box').querySelector('p')?.remove(); inp.closest('.box').querySelector('.pick')?.remove(); } });
}
function repeatPrev(bg) {
  const prev = bg._prev?.[bg._loc?.name]; if (!prev) return;
  const items = bg._loc.items || [];
  let needConfirm = false;
  for (const it of items) {
    const pv = prev.answers?.[it.label];
    if (it.type === 'number') { bg._ans[it.label] = pv ?? ''; if (pv != null && pv !== '') { bg._confirm[it.label] = 'ask'; needConfirm = true; } }
    else bg._ans[it.label] = pv === 'no' ? 'no' : 'ok';
  }
  setCheckinLoc(bg, bg._locs.indexOf(bg._loc), true);
  if (!needConfirm) { const btn = bg.querySelector('[data-act=sendcheckin]'); sendCheckin(btn); return; }
  bg.querySelector('.box[style*="ff9a00"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
async function sendCheckin(btn) {
  const bg = document.getElementById('sheet'); if (!bg) return;
  const err = (t) => { document.getElementById('ckerr').textContent = t; };
  if (!bg._loc) return err('Elige desde dónde reportas');
  const missing = (bg._loc.items || []).filter((it) => it.type === 'number' && it.required !== false && bg._ans[it.label] === '');
  if (missing.length) return err('Completa: ' + missing.map((i) => i.label).join(', '));
  const pend = Object.entries(bg._confirm || {}).filter(([, v]) => v === 'ask').map(([k]) => k);
  if (pend.length) { bg.querySelector('.box[style*="ff9a00"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return err('Confirma si se mantiene: ' + pend.join(', ')); }
  btn.disabled = true; btn.textContent = 'Enviando…';
  const obs = document.getElementById('ckobs').value.trim();
  const { error } = await sb.rpc('msn_checkin', { conv: bg._cid, p_answers: bg._ans, p_observation: obs, p_location: bg._loc.name });
  if (error) { err(errMsg(error)); btn.disabled = false; btn.textContent = 'Reintentar'; return; }
  const goChat = S.view !== 'chat' || S.convId !== bg._cid;
  if (goChat) await dropSheet(); else closeSheet();
  toast('✅ Reporte enviado'); vib(80);
  S.dismissed = {};
  if (goChat) openChat(bg._cid);
}

/* ---------- aviso en pantalla (app abierta) ---------- */
function tick() {
  if (S.view === 'chat') { renderStrip(); renderRepbar(); }
  else if (S.view === 'main' && S.tab === 'convs') { const sc = document.getElementById('mainscroll'); const y = sc?.scrollTop; renderMain(); const sc2 = document.getElementById('mainscroll'); if (sc2) sc2.scrollTop = y; }
  checkMyDue();
}
function checkMyDue(force = false) {
  if (!S.me || document.getElementById('sheet')) return;
  for (const c of S.convs) {
    if (!c.checkin_enabled) continue;
    const m = myMember(c.id); if (!m || !m.requires_checkin || !m.on_shift || !m.next_due_at) continue;
    const ms = new Date(m.next_due_at) - Date.now();
    const key = c.id + '|' + m.next_due_at + '|' + (ms <= 0 ? 'late' : 'warn');
    if (ms <= c.warn_before_min * 60000 && (force || !S.dismissed[key])) { showOverlay(c, m, ms <= 0, key); return; }
  }
}
function showOverlay(c, m, late, key) {
  if (S.overlay === key && document.getElementById('wov')) return;
  closeOverlay(); S.overlay = key;
  const min = Math.max(0, Math.ceil((new Date(m.next_due_at) - Date.now()) / 60000));
  const d = document.createElement('div'); d.className = 'warn-ov' + (late ? ' late' : ''); d.id = 'wov';
  d.innerHTML = `<div class="circ">${late ? '<b>!</b><span style="font-weight:800">atrasado</span>' : `<b>${min}</b><span style="font-weight:800">minuto${min === 1 ? '' : 's'}</span>`}</div>
    <h1>${late ? '¡Repórtate ahora!' : '¡Te toca reportarte!'}</h1>
    <p style="margin:0;font-size:17px;line-height:1.45;opacity:.95">${late ? 'Tu reporte' : 'Tu próximo reporte'} en <b>${esc(c.title)}</b> ${late ? 'venció' : 'vence'} a las <b>${hhmm(m.next_due_at)}</b>.</p>
    <button class="btn-g" style="flex:none;width:260px" data-act="ovreport" data-id="${c.id}">Reportarme ahora</button>
    <button class="btn-o" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.6)" data-act="ovlater" data-key="${esc(key)}">Más tarde</button>
    <p style="margin:0;font-size:13px;opacity:.8">Si no te reportas a tiempo, se avisa al supervisor</p>`;
  d.addEventListener('click', onClick);
  document.body.appendChild(d);
  beep(late ? 'alert' : 'warn'); vib(late ? [600, 200, 600, 200, 900] : [400, 200, 400]);
}
function closeOverlay() { document.getElementById('wov')?.remove(); S.overlay = null; }

/* ---------- notificaciones push ---------- */
function b64ToU8(b64) { const p = '='.repeat((4 - (b64.length % 4)) % 4); const s = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...s].map((c) => c.charCodeAt(0))); }
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
async function refreshPushState(silent) {
  // Revisa que este teléfono siga registrado para notificaciones. Si el servidor ya no tiene su registro
  // (porque el servicio de notificaciones lo dio por vencido), pide uno nuevo automáticamente.
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || Notification.permission !== 'granted') { S.pushOn = false; return; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub) {
      const { data, error } = await sb.from('msn_push_subscriptions').select('id').eq('endpoint', sub.endpoint).maybeSingle();
      if (!error && !data) { try { await sub.unsubscribe(); } catch {} sub = null; }
    }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(VAPID_PUBLIC) });
    await saveSub(sub);
    S.pushOn = true;
  } catch (e) { console.warn('push', e); }
  if (S.view === 'main') renderMain();
}
async function saveSub(sub) {
  const j = sub.toJSON();
  const { error } = await sb.from('msn_push_subscriptions').upsert({ user_id: S.me.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, user_agent: navigator.userAgent.slice(0, 200) }, { onConflict: 'endpoint' });
  if (error) throw error;
}
async function enablePush(quiet = false) {
  if (isIOS() && !isStandalone()) { if (!quiet) showInstall(); return; }
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { if (!quiet) toast('Este navegador no permite notificaciones. Usa Chrome (Android) o Safari instalado en inicio (iPhone).', 4500); return; }
  try {
    const perm = quiet ? Notification.permission : await Notification.requestPermission();
    if (perm !== 'granted') { if (!quiet) toast('Las notificaciones quedaron bloqueadas. Actívalas en los ajustes del teléfono para esta app.', 4500); return; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(VAPID_PUBLIC) });
    await saveSub(sub);
    S.pushOn = true;
    if (!quiet) toast('🔔 Notificaciones activadas');
  } catch (e) { if (!quiet) toast('No se pudieron activar: ' + errMsg(e), 4500); }
  if (S.view === 'main') renderMain();
}
function showInstall() {
  sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>Instalar WSS Messenger</b><span>Para recibir avisos con el teléfono bloqueado</span></div></header>
  <div class="form" style="background:#f3f7fc">
    <div class="box"><h3 style="font-size:16px;color:var(--ink)">iPhone (Safari)</h3>
      <span>1. Abre esta página en <b>Safari</b>.</span><span>2. Toca el botón <b>Compartir</b> (cuadrado con flecha).</span>
      <span>3. Elige <b>"Agregar a pantalla de inicio"</b>.</span><span>4. Abre la app desde el ícono nuevo y entra a <b>Más → Activar notificaciones</b>.</span>
      <span class="note">Requiere iOS 16.4 o más nuevo.</span></div>
    <div class="box"><h3 style="font-size:16px;color:var(--ink)">Android (Chrome)</h3>
      <span>1. Abre esta página en <b>Chrome</b>.</span><span>2. Toca el menú <b>⋮</b> y elige <b>"Instalar app"</b> o "Agregar a pantalla principal".</span>
      <span>3. Abre la app y entra a <b>Más → Activar notificaciones</b>.</span>
      <span class="note">Recomendado: en Ajustes del teléfono → Apps → WSS Messenger → Batería, elige "Sin restricciones" para que los avisos lleguen a tiempo.</span></div>
  </div>`);
}

/* ---------- estado ---------- */
function openStatus() {
  const b = (k) => `<button data-act="setstatus" data-v="${k}"><span class="dot d-${k}"></span>${STATUS[k]}${S.me.status === k ? ' ✓' : ''}</button>`;
  sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>Mi estado</b></div></header><div class="menu">${b('online')}${b('busy')}${b('away')}${b('offline')}</div>`);
}

/* ---------- administración ---------- */
async function openUsers() {
  S.view = 'form'; pushForm();
  const list = [...S.profiles.values()].sort((a, b) => a.display_name.localeCompare(b.display_name));
  $app.innerHTML = `<header class="shdr"><button class="ib" data-act="home">${I.back}</button><div class="t"><b>Usuarios</b><span>${list.length} en total</span></div></header>
    <div class="scroll">${list.map((p) => `<button class="row" data-act="edituser" data-id="${p.id}" style="${p.active ? '' : 'opacity:.5'}">${avatar(p)}<span class="grow"><span class="nm">${esc(p.display_name)}${p.role === 'admin' ? ' <span class="chip b">Admin</span>' : ''}</span><span class="st">usuario: <b>${esc(p.username)}</b>${p.area ? ' · ' + esc(p.area) : ''}${p.active ? '' : ' · desactivado'}</span></span></button>`).join('')}<div style="height:80px"></div></div>
    <nav class="bbar"><button class="bb" data-act="newuser">${I.plus}Nuevo usuario</button></nav>`;
}
function userForm(p = null) {
  sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>${p ? 'Editar usuario' : 'Nuevo usuario'}</b>${p ? `<span>usuario: ${esc(p.username)}</span>` : ''}</div></header>
    <form class="form" id="uf" style="background:#f3f7fc">
      <label class="fld">Nombre (como se verá)<input name="name" required maxlength="40" value="${esc(p?.display_name || '')}" placeholder="ej: Pablo Valdivia"></label>
      ${p ? '' : '<label class="fld">Usuario para entrar<input name="user" required autocapitalize="none" maxlength="30" placeholder="ej: pvaldivia"></label>'}
      <label class="fld">Área / lugar de trabajo (opcional)<input name="area" maxlength="80" value="${esc(p?.area || '')}" placeholder="ej: Planta Sewell · Molienda · REP"></label>
      <label class="fld">${p ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña'}<input name="pass" ${p ? '' : 'required'} minlength="6" placeholder="mínimo 6 caracteres"></label>
      <label class="fld">Rol<select name="role" ${p?.id === S.me.id ? 'disabled' : ''}><option value="worker" ${p?.role !== 'admin' ? 'selected' : ''}>Trabajador</option><option value="admin" ${p?.role === 'admin' ? 'selected' : ''}>Administrador</option></select></label>
      ${p && p.id !== S.me.id ? `<label class="tog"><input type="checkbox" name="active" ${p.active ? 'checked' : ''}> Usuario activo (puede entrar)</label>` : ''}
      ${p ? `<button class="btn-o" type="button" data-act="photo" data-id="${p.id}">📷 ${p.avatar_data ? 'Cambiar o quitar foto' : 'Ponerle foto de perfil'}</button>` : ''}
      <div class="err" id="uerr"></div>
      <button class="btn-b" type="submit">${p ? 'Guardar cambios' : 'Crear usuario'}</button>
    </form>`);
  document.getElementById('uf').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    const err = (m) => { document.getElementById('uerr').textContent = m; btn.disabled = false; };
    if (!p) {
      const { error } = await sb.rpc('msn_admin_create_user', { p_username: f.user.value, p_password: f.pass.value, p_display_name: f.name.value, p_role: f.role.value, p_area: f.area.value || null });
      if (error) return err(errMsg(error));
      toast(`Usuario creado: ${f.user.value.trim().toLowerCase()}`);
    } else {
      const upd = { display_name: f.name.value.trim(), area: f.area.value.trim() || null };
      if (p.id !== S.me.id) { upd.role = f.role.value; upd.active = f.active.checked; }
      const { error } = await sb.from('msn_profiles').update(upd).eq('id', p.id);
      if (error) return err(errMsg(error));
      if (f.pass.value) { const { error: e2 } = await sb.rpc('msn_admin_set_password', { p_user: p.id, p_password: f.pass.value }); if (e2) return err(errMsg(e2)); }
      toast('Cambios guardados');
    }
    await dropSheet(); await loadData(); openUsers();
  };
}
function convForm(c = null) {
  S.view = 'form'; pushForm();
  const ms = c ? (S.members.get(c.id) || []) : [];
  const people = [...S.profiles.values()].filter((p) => p.active).sort((a, b) => a.display_name.localeCompare(b.display_name));
  const st = { checkin: c ? c.checkin_enabled : true, interval: c?.checkin_interval_min || 60, warn: c?.warn_before_min || 5, locs: JSON.parse(JSON.stringify(c ? locationsOf(c) : DEFAULT_LOCATIONS)) };
  const memRow = (p) => { const m = ms.find((x) => x.user_id === p.id); const inC = !!m || (!c && p.id === S.me.id);
    const sup = m ? m.is_supervisor : p.id === S.me.id; const req = m ? m.requires_checkin : p.id !== S.me.id;
    return `<div class="member" data-uid="${p.id}"><input type="checkbox" class="m-in" ${inC ? 'checked' : ''} style="width:22px;height:22px">${avatar(p, 'av sm')}<span class="grow"><b>${esc(p.display_name)}</b>
      <span style="display:flex;gap:12px;margin-top:2px"><label><input type="checkbox" class="m-sup" ${sup ? 'checked' : ''}>Supervisor</label><label class="req-l"><input type="checkbox" class="m-req" ${req ? 'checked' : ''}>Se reporta</label></span></span></div>`; };
  $app.innerHTML = `<header class="shdr"><button class="ib" data-act="${c ? 'backchat' : 'home'}">${I.back}</button><div class="t"><b>${c ? 'Editar conversación' : 'Nueva conversación'}</b></div></header>
    <div class="form">
      <label class="fld">Título<input id="ctitle" maxlength="50" value="${esc(c?.title || 'Trabajo en solitario')}"></label>
      <div class="box"><h3>Participantes</h3>${people.map(memRow).join('') || '<span class="note">Primero crea usuarios en Más → Usuarios.</span>'}</div>
      <div class="box">
        <label class="tog"><span class="grow"><b style="font-size:16px">Reporte horario</b><span class="note">Cada participante que "se reporta" debe hacerlo</span></span><input type="checkbox" id="cchk" ${st.checkin ? 'checked' : ''}></label>
        <div id="ckopts">
          <h3 style="margin-bottom:6px">Frecuencia</h3><div class="seg" id="segint">${[30, 60, 120].map((v) => `<button type="button" data-v="${v}" class="${st.interval === v ? 'on' : ''}">${fmtInterval(v)}</button>`).join('')}</div>
          <h3 style="margin:10px 0 6px">Avisar antes</h3><div class="seg" id="segwarn">${[5, 10, 15].map((v) => `<button type="button" data-v="${v}" class="${st.warn === v ? 'on' : ''}">${v} min</button>`).join('')}</div>
          <h3 style="margin:12px 0 6px">Lugares y formulario de reporte</h3><p class="note" style="margin:0 0 6px">Al reportarse, cada uno elige "Quiero reportar desde…" y ve solo los campos de ese lugar.</p><div id="items"></div>
          <button type="button" class="btn-o" id="addloc" style="margin-top:6px">＋ Agregar lugar</button>
        </div>
      </div>
      <div class="err" id="cerr"></div>
      <button class="btn-b" id="csave">${c ? 'Guardar cambios' : 'Crear conversación'}</button>
      ${c ? '<button class="btn-r" id="cdel">Eliminar conversación</button>' : ''}
      <div style="height:20px"></div>
    </div>`;
  const inp = (cls, li, k, val, ph, extra = '') => `<input class="${cls}" data-l="${li}" data-k="${k}" value="${esc(val ?? '')}" placeholder="${ph}" style="flex:1;min-width:0;border:1.5px solid #b9cde8;border-radius:8px;padding:8px;${extra}">`;
  const drawItems = () => {
    document.getElementById('items').innerHTML = st.locs.map((l, li) => `<div class="box" style="padding:10px;gap:8px;margin-bottom:8px;background:#f7faff;border-color:#9fc0ea">
      <div style="display:flex;gap:6px;align-items:center"><b>📍</b>${inp('lc-n', li, -1, l.name, 'Nombre del lugar', 'font-weight:800')}<button type="button" class="btn-o lc-x" data-l="${li}" style="height:40px;padding:0 12px">✕</button></div>
      ${inp('lc-a', li, -1, l.area, 'Área (ej: Planta Sewell · Molienda · REP)')}
      ${(l.items || []).map((it, k) => `<div style="border-top:1px dashed #c9d6e6;padding-top:8px;display:flex;flex-direction:column;gap:6px">
        <div style="display:flex;gap:6px">${inp('it-l', li, k, it.label, 'Campo (ej: Estado planta)', 'font-weight:700')}
        <select class="it-t" data-l="${li}" data-k="${k}" style="border:1.5px solid #b9cde8;border-radius:8px;padding:6px"><option value="choice" ${it.type !== 'number' ? 'selected' : ''}>Opciones</option><option value="number" ${it.type === 'number' ? 'selected' : ''}>Número</option></select>
        <button type="button" class="btn-o it-x" data-l="${li}" data-k="${k}" style="height:40px;padding:0 10px">✕</button></div>
        <div style="display:flex;gap:6px">${it.type === 'number' ? inp('it-u', li, k, it.unit, 'Unidad (ej: cm)') : inp('it-ok', li, k, it.ok, 'Opción OK', 'border-color:#8fd39a') + inp('it-no', li, k, it.no, 'Opción problema', 'border-color:#e3a3a3')}</div></div>`).join('')}
      <button type="button" class="btn-o it-add" data-l="${li}" style="height:38px">＋ Agregar campo</button></div>`).join('');
  };
  drawItems();
  const syncOpts = () => { document.getElementById('ckopts').style.display = document.getElementById('cchk').checked ? '' : 'none'; document.querySelectorAll('.req-l').forEach((l) => (l.style.display = document.getElementById('cchk').checked ? '' : 'none')); };
  syncOpts();
  document.getElementById('cchk').onchange = syncOpts;
  const seg = (id, key) => document.getElementById(id).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st[key] = +b.dataset.v; [...e.currentTarget.children].forEach((x) => x.classList.toggle('on', x === b)); };
  seg('segint', 'interval'); seg('segwarn', 'warn');
  const itemsEl = document.getElementById('items');
  itemsEl.oninput = (e) => { const t = e.target, li = +t.dataset.l, k = +t.dataset.k, L = st.locs[li]; if (!L) return;
    if (t.classList.contains('lc-n')) L.name = t.value; else if (t.classList.contains('lc-a')) L.area = t.value;
    else if (t.classList.contains('it-l')) L.items[k].label = t.value; else if (t.classList.contains('it-ok')) L.items[k].ok = t.value;
    else if (t.classList.contains('it-no')) L.items[k].no = t.value; else if (t.classList.contains('it-u')) L.items[k].unit = t.value; };
  itemsEl.onchange = (e) => { const t = e.target; if (!t.classList.contains('it-t')) return; const it = st.locs[+t.dataset.l].items[+t.dataset.k];
    it.type = t.value; if (it.type === 'number') { it.unit = it.unit || ''; } else { it.ok = it.ok || 'OK'; it.no = it.no || 'Con problema'; } drawItems(); };
  itemsEl.onclick = (e) => { const t = e.target.closest('button'); if (!t) return; const li = +t.dataset.l;
    if (t.classList.contains('it-x')) { st.locs[li].items.splice(+t.dataset.k, 1); drawItems(); }
    else if (t.classList.contains('lc-x')) { if (st.locs.length > 1 || confirm('¿Quitar el único lugar?')) { st.locs.splice(li, 1); drawItems(); } }
    else if (t.classList.contains('it-add')) { st.locs[li].items.push({ type: 'choice', label: '', ok: 'OK', no: 'Con problema' }); drawItems(); } };
  document.getElementById('addloc').onclick = () => { st.locs.push({ name: '', area: '', items: [{ type: 'choice', label: 'Condiciones de riesgo', ok: 'Sin riesgos', no: 'Hay riesgo' }] }); drawItems(); };
  if (c) document.getElementById('cdel').onclick = async () => {
    if (!confirm(`¿Eliminar "${c.title}" con todos sus mensajes y reportes? No se puede deshacer.`)) return;
    const { error } = await sb.from('msn_conversations').delete().eq('id', c.id);
    if (error) return toast(errMsg(error));
    toast('Conversación eliminada'); await loadData(); S.tab = 'convs'; showMain();
  };
  document.getElementById('csave').onclick = async (ev) => {
    const btn = ev.currentTarget; const errEl = document.getElementById('cerr');
    const title = document.getElementById('ctitle').value.trim(); if (!title) { errEl.textContent = 'Ponle un título'; return; }
    const locs = st.locs.map((l) => ({ name: (l.name || '').trim(), area: (l.area || '').trim(), items: (l.items || []).map((i) => i.type === 'number'
      ? { type: 'number', label: (i.label || '').trim(), unit: (i.unit || '').trim() }
      : { type: 'choice', label: (i.label || '').trim(), ok: (i.ok || '').trim() || 'OK', no: (i.no || '').trim() || 'Con problema' }).filter((i) => i.label) })).filter((l) => l.name);
    if (document.getElementById('cchk').checked && !locs.length) { errEl.textContent = 'Agrega al menos un lugar con nombre'; return; }
    if (new Set(locs.map((l) => l.name)).size !== locs.length) { errEl.textContent = 'Hay lugares con el mismo nombre'; return; }
    for (const l of locs) if (new Set(l.items.map((i) => i.label)).size !== l.items.length) { errEl.textContent = `En "${l.name}" hay campos con el mismo nombre`; return; }
    const sel = [...document.querySelectorAll('.member')].filter((r) => r.querySelector('.m-in').checked).map((r) => ({ user_id: r.dataset.uid, is_supervisor: r.querySelector('.m-sup').checked, requires_checkin: r.querySelector('.m-req').checked }));
    if (!sel.length) { errEl.textContent = 'Agrega al menos un participante'; return; }
    btn.disabled = true; btn.textContent = 'Guardando…';
    const row = { title, checkin_enabled: document.getElementById('cchk').checked, checkin_interval_min: st.interval, warn_before_min: st.warn, checkin_locations: locs, checkin_items: [] };
    let id = c?.id;
    if (c) { const { error } = await sb.from('msn_conversations').update(row).eq('id', c.id); if (error) { errEl.textContent = errMsg(error); btn.disabled = false; btn.textContent = 'Guardar cambios'; return; } }
    else { const { data, error } = await sb.from('msn_conversations').insert({ ...row, created_by: S.me.id }).select().single(); if (error) { errEl.textContent = errMsg(error); btn.disabled = false; btn.textContent = 'Crear conversación'; return; } id = data.id; }
    const keep = sel.map((s) => s.user_id);
    const removed = ms.filter((m) => !keep.includes(m.user_id)).map((m) => m.user_id);
    if (removed.length) await sb.from('msn_members').delete().eq('conversation_id', id).in('user_id', removed);
    const areaOf = (uid) => prof(uid).area || null;
    const { error: me2 } = await sb.from('msn_members').upsert(sel.map((s) => ({ conversation_id: id, ...s, area: (ms.find((m) => m.user_id === s.user_id)?.area) || areaOf(s.user_id) })), { onConflict: 'conversation_id,user_id' });
    if (me2) { errEl.textContent = errMsg(me2); btn.disabled = false; return; }
    if (!c) await sb.from('msn_messages').insert({ conversation_id: id, sender_id: S.me.id, kind: 'text', body: `¡Bienvenidos a ${title}! 👋` });
    toast(c ? 'Conversación actualizada' : 'Conversación creada');
    await loadData(); openChat(id);
  };
}
function convMenu() {
  const c = conv(S.convId); const m = myMember(c.id);
  const items = [];
  if (c.checkin_enabled && m?.requires_checkin) items.push(m.on_shift ? `<button data-act="endshift">Terminar mi turno</button>` : `<button data-act="startshift">Iniciar mi turno</button>`);
  items.push(`<button data-act="people">Ver participantes</button>`);
  if (isAdmin()) items.push(`<button data-act="editconv">Editar conversación</button>`);
  sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>${esc(c.title)}</b></div></header><div class="menu">${items.join('')}</div>`);
}
function memberMenu(uid) {
  const c = conv(S.convId), m = (S.members.get(c.id) || []).find((x) => x.user_id === uid), p = prof(uid);
  const st = dueState(c, m);
  const sup = isSup(c.id) && uid !== S.me.id;
  sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>${esc(p.display_name)}</b><span>${m.on_shift ? 'En turno · ' + (st.cls === 'r' ? 'atrasado' : 'próximo reporte ' + hhmm(m.next_due_at)) : 'Fuera de turno'}${m.last_checkin_at ? ' · último ' + hhmm(m.last_checkin_at) : ''}</span></div></header>
    <div class="menu">${uid !== S.me.id ? `<button data-act="nudgeuser" data-id="${uid}">${I.bolt(22)} Enviar zumbido</button>` : ''}
    ${sup ? (m.on_shift ? `<button data-act="shiftuser" data-id="${uid}" data-on="0">Terminar su turno</button>` : `<button data-act="shiftuser" data-id="${uid}" data-on="1">Iniciar su turno</button>`) : ''}
    ${uid === S.me.id ? (m.on_shift ? `<button data-act="endshift">Terminar mi turno</button>` : `<button data-act="startshift">Iniciar mi turno</button>`) : ''}</div>`);
}
function peopleSheet() {
  const c = conv(S.convId), ms = S.members.get(c.id) || [];
  sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>Participantes</b><span>${ms.length}</span></div></header>
    <div class="scroll" style="max-height:60vh">${ms.map((m) => { const p = prof(m.user_id); return `<div class="row"><span class="dot d-${p.status}"></span>${avatar(p, 'av sm')}<span class="grow"><span class="nm" style="font-size:16px">${esc(p.display_name)}</span><span class="st">${m.is_supervisor ? 'Supervisor · ' : ''}${c.checkin_enabled && m.requires_checkin ? (m.on_shift ? 'en turno' : 'fuera de turno') : 'sin reporte'}</span></span></div>`; }).join('')}</div>`);
}
async function setShift(cid, uid, on) {
  if (!on && !confirm(uid === S.me.id ? '¿Terminar tu turno? Dejarás de recibir avisos de reporte.' : '¿Terminar el turno de esta persona?')) return;
  const { error } = await sb.rpc('msn_set_shift', { conv: cid, target: uid, p_on: on });
  if (error) return toast(errMsg(error));
  closeSheet(); toast(on ? 'Turno iniciado: el primer reporte vence en ' + fmtInterval(conv(cid).checkin_interval_min) : 'Turno terminado');
}
async function changePassword() {
  sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>Cambiar mi contraseña</b></div></header>
    <form class="form" id="pf" style="background:#f3f7fc"><label class="fld">Nueva contraseña<input name="p1" type="password" minlength="6" required></label>
    <label class="fld">Repetir contraseña<input name="p2" type="password" minlength="6" required></label><div class="err" id="perr"></div><button class="btn-b">Guardar</button></form>`);
  document.getElementById('pf').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target;
    if (f.p1.value !== f.p2.value) { document.getElementById('perr').textContent = 'Las contraseñas no coinciden'; return; }
    const { error } = await sb.auth.updateUser({ password: f.p1.value });
    if (error) { document.getElementById('perr').textContent = errMsg(error); return; }
    closeSheet(); toast('Contraseña actualizada');
  };
}
async function logout() {
  if (!confirm('¿Cerrar sesión? Dejarás de recibir notificaciones en este teléfono.')) return;
  try { const reg = await navigator.serviceWorker?.ready; const sub = await reg?.pushManager?.getSubscription(); if (sub) { await sb.from('msn_push_subscriptions').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); } } catch {}
  await sb.rpc('msn_update_me', { p_status: 'offline' });
  await sb.auth.signOut(); location.hash = ''; location.reload();
}
function myCheckinConvs() { return S.convs.filter((c) => c.checkin_enabled && myMember(c.id)?.requires_checkin); }

/* ---------- clics ---------- */
async function onClick(e) {
  const t = e.target.closest('[data-act],[data-tab]'); if (!t) return;
  if (t.dataset.tab) { S.tab = t.dataset.tab; renderMain(); return; }
  const a = t.dataset.act, id = t.dataset.id;
  switch (a) {
    case 'open': return openChat(id);
    case 'back': return closeChat();
    case 'home': if (history.state?.v === 'form') return history.back(); return showMain();
    case 'backchat': if (history.state?.v === 'form') return history.back(); return openChat(S.convId);
    case 'tabconvs': S.tab = 'convs'; return renderMain();
    case 'contact': { const p = prof(id); const shared = S.convs.filter((c) => (S.members.get(c.id) || []).some((m) => m.user_id === id));
      return sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>${esc(p.display_name)}</b><span>${STATUS[p.status]}${p.area ? ' · ' + esc(p.area) : ''}</span></div></header>
        <div class="menu">${p.personal_message ? `<p style="padding:6px 18px;margin:0;color:#0a3fa8;font-style:italic">"${esc(p.personal_message)}"</p>` : ''}${shared.map((c) => `<button data-act="open2" data-id="${c.id}">${I.chat(22, '#1a5fd0')} Abrir ${esc(c.title)}</button>`).join('') || '<p class="note" style="padding:10px 18px">No comparten conversaciones todavía.</p>'}${isAdmin() ? `<button data-act="edituser" data-id="${id}">Editar usuario</button>` : ''}</div>`); }
    case 'open2': await dropSheet(); return openChat(id);
    case 'status': return openStatus();
    case 'setstatus': await sb.rpc('msn_update_me', { p_status: t.dataset.v }); S.me.status = t.dataset.v; closeSheet(); return S.view === 'main' && renderMain();
    case 'push': if (S.pushOn) { await refreshPushState(true); await sb.rpc('msn_test_push'); return toast('Notificación de prueba enviada'); } return enablePush();
    case 'install': return showInstall();
    case 'users': return openUsers();
    case 'newuser': return isAdmin() ? userForm() : null;
    case 'noop-add': return toast('Los usuarios los crea el administrador');
    case 'edituser': await dropSheet(); return userForm(prof(id));
    case 'newconv': return convForm();
    case 'editconv': await dropSheet(); return convForm(conv(S.convId));
    case 'convmenu': return convMenu();
    case 'people': await dropSheet(); return peopleSheet();
    case 'member': return memberMenu(id);
    case 'password': return changePassword();
    case 'logout': return logout();
    case 'closesheet': return closeSheet();
    case 'photo': { const uid = id || S.me.id; if (document.querySelector('.sheet')) await dropSheet(); return photoSheet(uid); }
    case 'photodel': return savePhoto(id, null);
    case 'emo': return document.getElementById('emo').classList.toggle('hidden');
    case 'emoji': { const i = document.getElementById('cin'); i.value += t.dataset.e; return; }
    case 'winktab': { document.querySelectorAll('.emo-tabs button').forEach((b) => b.classList.toggle('on', b === t));
      document.getElementById('emogrid').innerHTML = `<div class="wk-pick">${Object.entries(WINKS).map(([k, w]) => `<button type="button" data-act="${k === 'rain' ? 'winkrain' : 'sendwink'}" data-id="${k}"><span>${w.icon}</span>${w.name}</button>`).join('')}</div>`; return; }
    case 'winkrain': document.getElementById('emogrid').innerHTML = `<p class="note" style="grid-column:1/-1;margin:4px 6px">Elige el emoji que va a llover:</p>${RAIN_CHOICES.map((e) => `<button type="button" data-act="sendrain" data-e="${e}">${e}</button>`).join('')}`; return;
    case 'sendrain': return sendWink('rain', { emoji: t.dataset.e });
    case 'sendwink': return sendWink(id);
    case 'winkplay': { const m = S.msgs.find((x) => String(x.id) === id); if (m) playWink(m.data?.id, m.data, m.sender_id === S.me.id ? '' : prof(m.sender_id).display_name); return; }
    case 'emotab': { const g = EMOJI_SETS[+t.dataset.i]; document.querySelectorAll('.emo-tabs button').forEach((b) => b.classList.toggle('on', b === t));
      document.getElementById('emogrid').innerHTML = g.list.map((e) => `<button type="button" data-act="emoji" data-e="${e}">${e}</button>`).join(''); document.getElementById('emogrid').scrollTop = 0; return; }
    case 'stktab': { document.querySelectorAll('.emo-tabs button').forEach((b) => b.classList.toggle('on', b === t));
      const g = document.getElementById('emogrid'); g.innerHTML = `<div class="stk-pick">${STICKERS.map((k) => `<button type="button" data-act="sticker" data-id="${k}"><img src="${stkSrc(k)}" alt=""></button>`).join('')}</div>`; g.scrollTop = 0; return; }
    case 'sticker': document.getElementById('emo').classList.add('hidden'); return sb.from('msn_messages').insert({ conversation_id: S.convId, sender_id: S.me.id, kind: 'sticker', data: { id: STICKERS.includes(id) ? id : 'cascos' } });
    case 'nudge': return sendNudge(S.convId);
    case 'nudgeuser': closeSheet(); return sendNudge(S.convId, id);
    case 'nudgequick': { const cs = S.convs.filter((c) => myMember(c.id)); if (!cs.length) return toast('No tienes conversaciones');
      if (cs.length === 1) return openChat(cs[0].id).then(() => sendNudge(cs[0].id));
      return sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>Enviar zumbido a…</b></div></header><div class="menu">${cs.map((c) => `<button data-act="nudgeconv" data-id="${c.id}">${I.bolt(22)} ${esc(c.title)}</button>`).join('')}</div>`); }
    case 'nudgeconv': await dropSheet(); await openChat(id); return sendNudge(id);
    case 'reportquick': { const cs = myCheckinConvs(); if (!cs.length) return toast('No tienes reportes asignados');
      if (cs.length === 1) { await openChat(cs[0].id); return openCheckin(cs[0].id); }
      return sheet(`<header class="shdr"><button class="ib" data-act="closesheet">${I.close}</button><div class="t"><b>Reportarme en…</b></div></header><div class="menu">${cs.map((c) => `<button data-act="reportconv" data-id="${c.id}">${I.clock(22, '#1a5fd0')} ${esc(c.title)}</button>`).join('')}</div>`); }
    case 'reportconv': await dropSheet(); await openChat(id); return openCheckin(id);
    case 'checkin': return openCheckin(S.convId);
    case 'pick': { const box = t.parentElement, bg = document.getElementById('sheet'); [...box.children].forEach((x) => x.classList.toggle('on', x === t)); bg._ans[bg._loc.items[+box.dataset.k].label] = t.dataset.v; return; }
    case 'loc': return setCheckinLoc(document.getElementById('sheet'), +t.dataset.i);
    case 'repeatprev': return repeatPrev(document.getElementById('sheet'));
    case 'numkeep': { const bg = document.getElementById('sheet'); bg._confirm[t.dataset.label] = 'ok'; document.getElementById('ckerr').textContent = ''; return setCheckinLoc(bg, bg._locs.indexOf(bg._loc), true); }
    case 'numedit': { const bg = document.getElementById('sheet'); bg._confirm[t.dataset.label] = 'ok'; bg._ans[t.dataset.label] = ''; setCheckinLoc(bg, bg._locs.indexOf(bg._loc), true);
      const inp = [...bg.querySelectorAll('.cknum')].find((x) => x.dataset.label === t.dataset.label); inp?.focus(); return; }
    case 'sendcheckin': return sendCheckin(t);
    case 'ack': { const { error } = await sb.rpc('msn_ack_checkin', { p_id: +id }); if (error) return toast(errMsg(error));
      const { data } = await sb.from('msn_messages').select('*').eq('conversation_id', S.convId).eq('kind', 'checkin').filter('data->>checkin_id', 'eq', id);
      for (const r of data || []) { const i = S.msgs.findIndex((x) => x.id === r.id); if (i >= 0) S.msgs[i] = r; } return renderMessages(true); }
    case 'startshift': closeSheet(); return setShift(S.convId, S.me.id, true);
    case 'endshift': closeSheet(); return setShift(S.convId, S.me.id, false);
    case 'shiftuser': return setShift(S.convId, id, t.dataset.on === '1');
    case 'ovreport': closeOverlay(); await openChat(id); return openCheckin(id);
    case 'ovlater': S.dismissed[t.dataset.key] = true; return closeOverlay();
  }
}
document.addEventListener('click', (e) => { if (!e.target.closest('#sheet,#wov')) onClick(e); });

init();
