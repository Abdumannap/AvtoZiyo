(function () {
'use strict';

/* ---------- Language (Lotin / Кирилл) & transliteration ---------- */
var LANG_KEY = 'avtoziyo_lang';
var LANG = 'lat';
try { var savedLang = localStorage.getItem(LANG_KEY); if (savedLang === 'cyr' || savedLang === 'lat') LANG = savedLang; } catch (e) {}
var APOS_RE = /[\u2018\u2019\u02BB\u02BC\u00B4\u0060\u0027]/;
var APOS_FIND_RE = /[\u2018\u2019\u02BB\u02BC\u00B4\u0060\u0027]/g;
var PROTECT_RE = /(Test\.xuss\.uz|localStorage|JSON|AvtoZiyo|OFFLINE)/g;
var CYR_MAP = { a:'а', b:'б', c:'с', d:'д', e:'е', f:'ф', g:'г', h:'ҳ', i:'и', j:'ж', k:'к', l:'л', m:'м', n:'н', o:'о', p:'п', q:'қ', r:'р', s:'с', t:'т', u:'у', v:'в', w:'в', x:'х', y:'й', z:'з' };
var CYR_FIX = [
  ['Франсия', 'Франция'], ['франсия', 'франция'],
  ['Швейтсария', 'Швейцария'], ['швейтсария', 'швейцария'],
  ['Белгия', 'Бельгия'], ['белгия', 'бельгия'],
  ['Полша', 'Польша'], ['полша', 'польша'],
  ['Компютер', 'Компьютер'], ['компютер', 'компьютер'],
  ['Пулсация', 'Пульсация'], ['пулсация', 'пульсация'],
  ['Аеропорт', 'Аэропорт'], ['аеропорт', 'аэропорт'],
  ['Коеффи', 'Коэффи'], ['коеффи', 'коэффи'],
  ['Оффлине', 'Оффлайн'], ['оффлине', 'оффлайн'],
  ['Онлине', 'Онлайн'], ['онлине', 'онлайн']
];
var CYR_TO_LAT = {
  'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y',
  'к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f',
  'х':'x','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ъ':"'",'ы':'i','ь':'','э':'e','ю':'yu','я':'ya',
  'ў':"o'",'ғ':"g'",'қ':'q','ҳ':'h','ү':'u','ң':'ng'
};
function latToCyr(str) {
  if (str == null) return str;
  str = String(str);
  if (!/[A-Za-z]/.test(str)) return str;
  var tokens = [];
  var s = str.replace(PROTECT_RE, function (m) { tokens.push(m); return '\uE000' + (tokens.length - 1) + '\uE001'; });
  var out = '', i = 0, n = s.length;
  while (i < n) {
    var ch = s.charAt(i), lo = ch.toLowerCase(), up = ch !== lo;
    if (APOS_RE.test(ch)) {
      var prev0 = i > 0 ? s.charAt(i - 1) : '';
      out += /[A-Za-z]/.test(prev0) ? 'ъ' : ch;
      i++; continue;
    }
    if (!/[A-Za-z]/.test(ch)) { out += ch; i++; continue; }
    var c1lo = (i + 1 < n ? s.charAt(i + 1) : '').toLowerCase();
    var c2raw = i + 2 < n ? s.charAt(i + 2) : '';
    var c2lo = c2raw.toLowerCase();
    var c3lo = (i + 3 < n ? s.charAt(i + 3) : '').toLowerCase();
    if (lo === 'y') {
      if (c1lo === 'o' && APOS_RE.test(c2raw)) { out += up ? 'Й' : 'й'; i++; continue; }
      if (c1lo === 'a') { out += up ? 'Я' : 'я'; i += 2; continue; }
      if (c1lo === 'u') { out += up ? 'Ю' : 'ю'; i += 2; continue; }
      if (c1lo === 'o') { out += up ? 'Ё' : 'ё'; i += 2; continue; }
      if (c1lo === 'e') { out += up ? 'Е' : 'е'; i += 2; continue; }
      out += up ? 'Й' : 'й'; i++; continue;
    }
    if (lo === 's' && c1lo === 'h') { out += up ? 'Ш' : 'ш'; i += 2; continue; }
    if (lo === 'c' && c1lo === 'h') { out += up ? 'Ч' : 'ч'; i += 2; continue; }
    if (lo === 't' && c1lo === 's' && !(c2lo === 'a' || (c2lo === 'i' && c3lo === 'z'))) { out += up ? 'Ц' : 'ц'; i += 2; continue; }
    if ((lo === 'o' || lo === 'g' || lo === 'l') && i + 1 < n && APOS_RE.test(s.charAt(i + 1))) {
      if (lo === 'o') out += up ? 'Ў' : 'ў';
      else if (lo === 'g') out += up ? 'Ғ' : 'ғ';
      else out += up ? 'ЛЬ' : 'ль';
      i += 2; continue;
    }
    if (lo === 'e') {
      var prev2 = i > 0 ? s.charAt(i - 1) : '';
      if (!/[A-Za-z]/.test(prev2)) { out += up ? 'Э' : 'э'; i++; continue; }
      out += up ? 'Е' : 'е'; i++; continue;
    }
    var map = CYR_MAP[lo];
    if (map) out += up ? map.toUpperCase() : map; else out += ch;
    i++;
  }
  for (var f = 0; f < CYR_FIX.length; f++) out = out.split(CYR_FIX[f][0]).join(CYR_FIX[f][1]);
  if (tokens.length) out = out.replace(/\uE000(\d+)\uE001/g, function (_, k) { return tokens[+k]; });
  return out;
}
function cyrToLat(str) {
  if (str == null) return '';
  str = String(str);
  if (!/[\u0400-\u04FF]/.test(str)) return str;
  var out = '';
  for (var i = 0; i < str.length; i++) {
    var ch = str.charAt(i), lo = ch.toLowerCase(), m = CYR_TO_LAT[lo];
    if (m == null) { out += ch; continue; }
    if (ch !== lo && m) out += m.charAt(0).toUpperCase() + m.slice(1);
    else out += m;
  }
  return out;
}
function T(s) {
  if (s == null) return '';
  s = String(s);
  return LANG === 'cyr' ? latToCyr(s) : s;
}
function askConfirm(msg) { return window.confirm(T(msg)); }
function askPrompt(msg, def) { return window.prompt(T(msg), def); }
var TR_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
function trSubtree(root) {
  if (!root) return;
  var stack = [root], node, i;
  while ((node = stack.pop())) {
    if (node.nodeType === 3) {
      var v = node.nodeValue;
      if (v && /[A-Za-z]/.test(v)) {
        var t = latToCyr(v);
        if (t !== v) node.nodeValue = t;
      }
    } else if (node.nodeType === 1) {
      /* Elements marked data-raw keep their exact text (e.g. passwords, file names). */
      if (node.hasAttribute && node.hasAttribute('data-raw')) continue;
      for (i = 0; i < TR_ATTRS.length; i++) {
        var a = TR_ATTRS[i];
        if (node.hasAttribute && node.hasAttribute(a)) {
          var av = node.getAttribute(a);
          if (av && /[A-Za-z]/.test(av)) {
            var at = latToCyr(av);
            if (at !== av) node.setAttribute(a, at);
          }
        }
      }
      for (i = node.childNodes.length - 1; i >= 0; i--) stack.push(node.childNodes[i]);
    }
  }
}
function setHtml(el, html) {
  if (typeof el === 'string') el = document.getElementById(el);
  if (!el) return null;
  el.innerHTML = html;
  if (LANG === 'cyr') trSubtree(el);
  return el;
}
function applyChrome() {
  var cyr = LANG === 'cyr';
  document.title = cyr ? 'АвтоЗиё — Оффлайн' : 'AvtoZiyo — Offline';
  var el;
  el = document.getElementById('brand-name'); if (el) el.textContent = cyr ? 'Авто' : 'Avto';
  el = document.getElementById('brand-em'); if (el) el.textContent = cyr ? 'Зиё' : 'Ziyo';
  el = document.getElementById('brand-link'); if (el) el.setAttribute('aria-label', cyr ? 'Бош саҳифа' : 'Bosh sahifa');
  el = document.getElementById('foot-text'); if (el) el.textContent = cyr ? 'Test.xuss.uz базасидан оффлайн нусха ·' : 'Test.xuss.uz bazasidan offline nusxa ·';
  el = document.getElementById('foot-unit'); if (el) el.textContent = cyr ? 'савол' : 'savol';
  el = document.getElementById('foot-note'); if (el) el.textContent = cyr ? 'Интернет талаб қилмайди' : 'Internet talab qilmaydi';
  el = document.getElementById('topnav'); if (el) el.setAttribute('aria-label', cyr ? 'Асосий навигация' : 'Asosiy navigatsiya');
  el = document.getElementById('lang-switch'); if (el) el.setAttribute('aria-label', cyr ? 'Алифбо танлаш' : 'Alifbo tanlash');
  /* Sidebar footer */
  el = document.getElementById('side-foot-text'); if (el) el.textContent = cyr ? 'Test.xuss.uz базасидан оффлайн нусха ·' : 'Test.xuss.uz bazasidan offline nusxa ·';
  el = document.getElementById('side-foot-total'); if (el) el.textContent = (DATA.meta && DATA.meta.total) ? DATA.meta.total : ALL_IDS.length;
  el = document.getElementById('side-foot-unit'); if (el) el.textContent = cyr ? 'савол' : 'savol';
  el = document.getElementById('side-foot-note'); if (el) el.textContent = cyr ? 'Интернет талаб қилмайди' : 'Internet talab qilmaydi';
  var btns = document.querySelectorAll('#lang-switch [data-lang]');
  for (var i = 0; i < btns.length; i++) {
    var lang = btns[i].getAttribute('data-lang'), on = lang === LANG;
    btns[i].classList.toggle('on', on);
    btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    var ttl = lang === 'lat' ? (cyr ? 'Лотин алифбоси' : 'Lotin alifbosi') : (cyr ? 'Кирилл алифбоси' : 'Kirill alifbosi');
    btns[i].setAttribute('title', ttl);
  }
}
function setLang(lang) {
  lang = lang === 'cyr' ? 'cyr' : 'lat';
  if (lang === LANG) return;
  LANG = lang;
  try { localStorage.setItem(LANG_KEY, LANG); } catch (e) {}
  applyChrome();
  if (ROLE) { renderNav(); route(); }
  else if (DATA) { renderRoleSelect(); }
}

var DATA = window.OFFLINE_DATA;
var app = document.getElementById('app');
if (!DATA || !DATA.sections) {
  setHtml(app, '<p class="ph">data.js topilmadi yoki noto‘g‘ri.</p>');
  return;
}
var Q = DATA.questions;
var SECTIONS = DATA.sections;
var SEC = {}, ITEM = {};
SECTIONS.forEach(function (s) {
  SEC[s.id] = s;
  s.items.forEach(function (it, i) {
    ITEM[it.id] = { sec: s.id, item: it, idx: i };
  });
});
var ALL_IDS = Object.keys(Q);
/* Storage keys stay as before so existing profiles/results are preserved. */
var KEY = 'avtoimtihon_offline_v1';
var TOPIC_SEC = SEC.topics3 || null;
var ORIG_TOPIC_LISTS = {}, ORIG_TOPIC_OF = {};
if (TOPIC_SEC) {
  TOPIC_SEC.items.forEach(function (it) {
    ORIG_TOPIC_LISTS[it.id] = it.qs.slice();
    it.qs.forEach(function (qid) { ORIG_TOPIC_OF[qid] = it.id; });
  });
}

/* ---------- Icons ---------- */
var ICONS = {
  back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  alert: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.4L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.4L3 16"/><path d="M3 21v-5h5"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2"/><path d="M9 10h6"/><path d="M9 14h6"/><path d="M9 18h4"/>',
  timer: '<path d="M10 2h4"/><path d="M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  flag: '<path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/>',
  arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  fullscreen: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  fullscreenExit: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 8 5-5 5 5"/><path d="M12 3v12"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.8-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>'
};
function ic(name, cls) {
  return '<svg class="' + (cls || 'icon') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
}

/* ---------- Utils ---------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function norm(s) {
  return cyrToLat(String(s || '')).replace(/[‘’`ʻʼ´]/g, "'").toLowerCase();
}
function shuffle(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}
function fmtDate(ts) {
  var d = new Date(ts);
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
var toastT = null;
function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) return;
  el.textContent = T(msg); el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(function () { el.hidden = true; }, 2200);
}

/* ---------- Store / profiles ---------- */
var SCHEMA = (DATA.meta && DATA.meta.schema) || 1;
var DB_KEY = 'avtoimtihon_offline_profiles_v1';
var ROLE = null, ACTIVE = null, roleStep = 'home';
var DB = loadDB();
var store = emptyStore();
var MOVES = normalizeMoves(DB.topicMoves);
var COPIES = normalizeCopies(DB.topicCopies, MOVES);
rebuildTopics();

function emptyStore() {
  return { progress: {}, history: [], wrong: {}, examBest: null, schema: SCHEMA };
}
function normalizeStore(o) {
  o = o || {};
  var wrong = o.wrong || {};
  if (DATA.qaliases && o.schema !== SCHEMA) {
    var nw = {};
    Object.keys(wrong).forEach(function (k) {
      var to = DATA.qaliases[k];
      if (to && Q[to]) nw[to] = (nw[to] || 0) + wrong[k];
    });
    wrong = nw;
  }
  return {
    progress: o.progress || {},
    history: o.history || [],
    wrong: wrong,
    examBest: (typeof o.examBest === 'number' ? o.examBest : null),
    schema: SCHEMA
  };
}
function loadLegacyStore() {
  try { return normalizeStore(JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { return emptyStore(); }
}
function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function loadDB() {
  try {
    var saved = JSON.parse(localStorage.getItem(DB_KEY) || 'null');
    if (saved && Array.isArray(saved.users)) {
      var users = saved.users.filter(function (u) { return u && u.id && u.name && (u.role === 'teacher' || u.role === 'student' || u.role === 'admin'); });
      // Add default login/password for existing users without them
      users.forEach(function (u) {
        if (u.role === 'student' && !u.login) {
          u.login = u.id.replace('stu_', '').replace('talaba', 'talaba');
          u.password = '1234';
        }
        if (u.role === 'teacher' && !u.login) {
          u.login = 'ustoz';
          u.password = 'ustoz123';
        }
        if (u.role === 'admin' && !u.login) {
          u.login = 'admin';
          u.password = 'admin';
        }
      });
      return {
        version: 1,
        adminPin: saved.adminPin || 'admin',
        users: users,
        data: saved.data || {},
        topicMoves: (saved.topicMoves && typeof saved.topicMoves === 'object' && !Array.isArray(saved.topicMoves)) ? saved.topicMoves : {},
        topicCopies: (saved.topicCopies && typeof saved.topicCopies === 'object' && !Array.isArray(saved.topicCopies)) ? saved.topicCopies : {}
      };
    }
  } catch (e) {}
  var db = {
    version: 1,
    adminPin: 'admin',
    users: [
      { id: 'admin_1', name: 'Administrator', role: 'admin', group: '', login: 'admin', password: 'admin' },
      { id: 'tea_ustoz', name: 'Ustoz', role: 'teacher', group: '', login: 'ustoz', password: 'ustoz123' },
      { id: 'stu_talaba1', name: 'Talaba 1', role: 'student', group: '1-guruh', login: 'talaba1', password: '1234' }
    ],
    data: {},
    topicMoves: {},
    topicCopies: {}
  };
  db.data.stu_talaba1 = loadLegacyStore();
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {}
  return db;
}
function saveDB() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(DB)); } catch (e) {}
}
function getStudentData(id) {
  if (!DB.data[id]) DB.data[id] = emptyStore();
  return DB.data[id];
}
function saveStore() {
  if (ROLE === 'student' && ACTIVE && ACTIVE.role === 'student') {
    DB.data[ACTIVE.id] = store;
    ACTIVE.lastSeen = Date.now();
    saveDB();
  }
}
function wrongCount() {
  return Object.keys(store.wrong).filter(function (k) { return Q[k]; }).length;
}

/* ---------- Topic moves & copies (Ustoz > Mavzular) ---------- */
function normalizeMoves(o) {
  var out = {};
  if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
  Object.keys(o).forEach(function (qid) {
    var target = o[qid];
    if (!Q[qid] || !ORIG_TOPIC_OF[qid]) return;
    if (!ITEM[target] || ITEM[target].sec !== 'topics3') return;
    if (target !== ORIG_TOPIC_OF[qid]) out[qid] = target;
  });
  return out;
}
function normalizeCopies(o, moves) {
  var out = {};
  if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
  Object.keys(o).forEach(function (qid) {
    if (!Q[qid] || !ORIG_TOPIC_OF[qid]) return;
    var arr = o[qid];
    if (!Array.isArray(arr)) return;
    var base = (moves && moves[qid]) || ORIG_TOPIC_OF[qid];
    var seen = {}, list = [];
    arr.forEach(function (tid) {
      if (tid == null) return;
      tid = String(tid);
      if (tid === base) return;
      if (!ITEM[tid] || ITEM[tid].sec !== 'topics3') return;
      if (seen[tid]) return;
      seen[tid] = 1; list.push(tid);
    });
    if (list.length) out[qid] = list;
  });
  return out;
}
function rebuildTopics() {
  if (!TOPIC_SEC) return;
  TOPIC_SEC.items.forEach(function (it) {
    it.qs = ORIG_TOPIC_LISTS[it.id].filter(function (qid) { return !MOVES[qid]; });
  });
  Object.keys(MOVES).forEach(function (qid) {
    var meta = ITEM[MOVES[qid]];
    if (meta && meta.sec === 'topics3' && meta.item && Q[qid]) meta.item.qs.push(qid);
  });
  Object.keys(COPIES).forEach(function (qid) {
    if (!Q[qid]) return;
    COPIES[qid].forEach(function (tid) {
      var meta = ITEM[tid];
      if (meta && meta.sec === 'topics3' && meta.item && meta.item.qs.indexOf(qid) < 0) meta.item.qs.push(qid);
    });
  });
  SEARCH_INDEX = null;
}
function persistTopics() {
  MOVES = normalizeMoves(MOVES);
  COPIES = normalizeCopies(COPIES, MOVES);
  DB.topicMoves = MOVES;
  DB.topicCopies = COPIES;
  saveDB();
  rebuildTopics();
}
function baseTopicOf(qid) {
  return MOVES[qid] || ORIG_TOPIC_OF[qid];
}
function isCopyIn(qid, tid) {
  var arr = COPIES[qid];
  return !!(arr && arr.indexOf(tid) >= 0);
}
function topicHasQuestion(qid, tid) {
  return baseTopicOf(qid) === tid || isCopyIn(qid, tid);
}
function addCopy(qid, tid) {
  if (tid === baseTopicOf(qid)) return;
  var arr = COPIES[qid] || (COPIES[qid] = []);
  if (arr.indexOf(tid) < 0) arr.push(tid);
}
function removeCopy(qid, tid) {
  var arr = COPIES[qid];
  if (!arr) return;
  var i = arr.indexOf(tid);
  if (i >= 0) arr.splice(i, 1);
  if (!arr.length) delete COPIES[qid];
}
function currentTopicOf(qid) {
  if (!TOPIC_SEC) return null;
  var base = baseTopicOf(qid);
  if (base && ITEM[base] && ITEM[base].item.qs.indexOf(qid) >= 0) return ITEM[base].item;
  for (var i = 0; i < TOPIC_SEC.items.length; i++) {
    if (TOPIC_SEC.items[i].qs.indexOf(qid) >= 0) return TOPIC_SEC.items[i];
  }
  return null;
}
function topicMoveStats() {
  var inn = {}, out = {}, copyIn = {}, copies = 0;
  Object.keys(MOVES).forEach(function (qid) {
    var to = MOVES[qid], from = ORIG_TOPIC_OF[qid];
    if (to) inn[to] = (inn[to] || 0) + 1;
    if (from) out[from] = (out[from] || 0) + 1;
  });
  Object.keys(COPIES).forEach(function (qid) {
    COPIES[qid].forEach(function (tid) {
      copyIn[tid] = (copyIn[tid] || 0) + 1;
      copies++;
    });
  });
  var total = Object.keys(MOVES).length;
  return { inn: inn, out: out, copyIn: copyIn, total: total, copies: copies, changes: total + copies };
}
function applyTopicMoveFrom(qid, fromTid, targetTid) {
  if (!Q[qid] || !ORIG_TOPIC_OF[qid] || !ITEM[targetTid] || ITEM[targetTid].sec !== 'topics3') return { ok: false, code: 'bad' };
  if (targetTid === fromTid) return { ok: false, code: 'same' };
  var base = baseTopicOf(qid);
  if (isCopyIn(qid, fromTid)) {
    removeCopy(qid, fromTid);
    var already = topicHasQuestion(qid, targetTid);
    if (!already) addCopy(qid, targetTid);
    persistTopics();
    return { ok: true, code: already ? 'moved-existing' : 'moved', targetTid: targetTid };
  }
  if (base !== fromTid) return { ok: false, code: 'bad' };
  removeCopy(qid, targetTid);
  if (targetTid === ORIG_TOPIC_OF[qid]) delete MOVES[qid]; else MOVES[qid] = targetTid;
  persistTopics();
  return { ok: true, code: targetTid === ORIG_TOPIC_OF[qid] ? 'restored' : 'moved', targetTid: targetTid };
}
function applyTopicCopyFrom(qid, fromTid, targetTid) {
  if (!Q[qid] || !ORIG_TOPIC_OF[qid] || !ITEM[targetTid] || ITEM[targetTid].sec !== 'topics3') return { ok: false, code: 'bad' };
  if (targetTid === fromTid) return { ok: false, code: 'same' };
  if (topicHasQuestion(qid, targetTid)) return { ok: false, code: 'exists', targetTid: targetTid };
  addCopy(qid, targetTid);
  persistTopics();
  return { ok: true, code: 'copied', targetTid: targetTid };
}
function applyTopicRestoreFrom(qid, fromTid) {
  if (!Q[qid] || !ORIG_TOPIC_OF[qid]) return false;
  if (isCopyIn(qid, fromTid)) {
    removeCopy(qid, fromTid);
    persistTopics();
    return true;
  }
  if (MOVES[qid] === fromTid) {
    delete MOVES[qid];
    removeCopy(qid, ORIG_TOPIC_OF[qid]);
    persistTopics();
    return true;
  }
  return false;
}
function resetAllTopicMoves() {
  MOVES = {}; COPIES = {};
  persistTopics();
}

/* ---------- Global state ---------- */
var session = null, lastResult = null, timerId = null, activeView = null;
var filters = {};
var search = { q: '', sec: '', shown: 20, res: null, timer: null };
var curSection = null;
var SEARCH_INDEX = null;
var teacherFilter = '';
var resFilter = { q: '', student: '' };
var teacherTopicQ = '', teacherTopicFilter = '', teacherTopicTimer = null, curTeacherTopic = null;

/* ---------- Test ko‘rinish sozlamalari (shrift qalinligi va o‘lchami) ---------- */
var QUIZ_PREFS_KEY = 'avtoziyo_quiz_prefs_v1';
var QUIZ_PREFS = { w: '600', s: 'medium' };
try {
  var qpSaved = JSON.parse(localStorage.getItem(QUIZ_PREFS_KEY) || 'null');
  if (qpSaved && /^(400|600|800)$/.test(String(qpSaved.w))) QUIZ_PREFS.w = String(qpSaved.w);
  if (qpSaved && /^(small|medium|large)$/.test(String(qpSaved.s))) QUIZ_PREFS.s = String(qpSaved.s);
} catch (e) {}
function saveQuizPrefs() {
  try { localStorage.setItem(QUIZ_PREFS_KEY, JSON.stringify(QUIZ_PREFS)); } catch (e) {}
}
function applyQuizPrefs() {
  var shell = document.querySelector('.op-shell');
  if (shell) { shell.setAttribute('data-fw', QUIZ_PREFS.w); shell.setAttribute('data-fs', QUIZ_PREFS.s); }
  var wb = document.querySelectorAll('[data-action="set-weight"]');
  for (var i = 0; i < wb.length; i++) wb[i].classList.toggle('on', wb[i].getAttribute('data-v') === QUIZ_PREFS.w);
  var sb = document.querySelectorAll('[data-action="set-size"]');
  for (var j = 0; j < sb.length; j++) sb[j].classList.toggle('on', sb[j].getAttribute('data-v') === QUIZ_PREFS.s);
}
function syncFullscreenUI() {
  var on = !!(window.AvtoZiyo && window.AvtoZiyo.fullscreenMode);
  var btns = document.querySelectorAll('[data-action="fullscreen"]');
  for (var i = 0; i < btns.length; i++) {
    var b = btns[i];
    var label = on ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', label);
    b.setAttribute('title', label);
    b.innerHTML = ic(on ? 'fullscreenExit' : 'fullscreen');
  }
}

/* ---------- Savol rasmini kattalashtirish (lightbox) ---------- */
var lastZoomTrigger = null;
function openLightbox(src, alt, trigger) {
  var lb = document.getElementById('op-lightbox');
  if (!lb || !src) return;
  var im = lb.querySelector('img');
  if (im) { im.src = src; im.alt = alt || 'Savol rasmi'; }
  lastZoomTrigger = trigger || null;
  lb.removeAttribute('hidden');
  document.body.classList.add('op-zoom-open');
  var cb = lb.querySelector('.op-lightbox-close');
  if (cb && cb.focus) { try { cb.focus({ preventScroll: true }); } catch (e) { cb.focus(); } }
}
function closeLightbox(restoreFocus) {
  var lb = document.getElementById('op-lightbox');
  if (!lb || lb.hasAttribute('hidden')) return;
  lb.setAttribute('hidden', '');
  document.body.classList.remove('op-zoom-open');
  if (restoreFocus && lastZoomTrigger && document.body.contains(lastZoomTrigger) && lastZoomTrigger.focus) {
    try { lastZoomTrigger.focus({ preventScroll: true }); } catch (e) { lastZoomTrigger.focus(); }
  }
}

/* ---------- Router ---------- */
function setNav(key) {
  document.querySelectorAll('#topnav a').forEach(function (a) {
    a.classList.toggle('on', a.getAttribute('data-nav') === key);
  });
}
function route() {
  closeLightbox(false);
  if (timerId) { clearInterval(timerId); timerId = null; }
  document.body.classList.remove('quiz-mode');
  var _tb = document.querySelector('.topbar'); if (_tb) _tb.style.display = '';
  var _sb = document.getElementById('sidebar'); if (_sb) _sb.style.display = '';
  var hash = location.hash.replace(/^#\/?/, '');
  var parts = hash.split('/').filter(Boolean);
  var view = parts[0] || 'home';
  // Admin panel alohida sahifada: #/admin yoki #/a -> admin.html
  if (!ROLE && (view === 'admin' || view === 'a')) { location.replace('admin.html'); return; }
  if (!ROLE) {
    activeView = 'roles';
    roleStep = 'home';
    document.body.classList.add('no-role');
    if (_sb) _sb.style.display = 'none';
    window.scrollTo(0, 0);
    renderNav();
    renderRoleSelect();
    setNav(null);
    return;
  }
  document.body.classList.remove('no-role');
  var prev = activeView;
  if (prev === 'quiz' && view !== 'quiz') {
    session = null;
  }
  activeView = view;
  window.scrollTo(0, 0);

  if (ROLE === 'teacher') { teacherRoute(parts); return; }
  if (ROLE === 'admin') { adminRoute(parts); return; }

  if (view === 'exam') { startExam(); return; }
  if (view === 'quiz') {
    if (!session) { location.replace('#/'); return; }
    renderQuiz();
    if (session.mode === 'exam') ensureTimer();
    var navKey = session.mode === 'exam' ? 'exam' : 'topics';
    if (session.mode !== 'exam' && session.tid && ITEM[session.tid] && ITEM[session.tid].sec.indexOf('test') === 0) navKey = 'tests';
    if (session.mode === 'wrong') navKey = 'history';
    setNav(navKey);
    return;
  }
  if (view === 'result') {
    if (!lastResult) { location.replace('#/'); return; }
    renderResult();
    var rk = lastResult.mode === 'exam' ? 'exam' : (lastResult.mode === 'wrong' ? 'history' : 'topics');
    if (lastResult.mode === 'practice' && lastResult.tid && ITEM[lastResult.tid] && ITEM[lastResult.tid].sec.indexOf('test') === 0) rk = 'tests';
    setNav(rk);
    return;
  }
  if (view === 's') {
    var sid = parts[1];
    if (!SEC[sid]) { location.replace('#/'); return; }
    curSection = sid;
    renderSection(sid);
    setNav(SEC[sid].group === 'tests' ? 'tests' : 'topics');
    return;
  }
  if (view === 'search') {
    renderSearch();
    setNav('search');
    return;
  }
  if (view === 'history') {
    renderHistory();
    setNav('history');
    return;
  }
  renderHome();
  setNav('home');
}

/* ---------- Roles / mode selection ---------- */
function userById(id) {
  for (var i = 0; i < DB.users.length; i++) { if (DB.users[i].id === id) return DB.users[i]; }
  return null;
}
function studentsList() { return DB.users.filter(function (u) { return u.role === 'student'; }); }
function teachersList() { return DB.users.filter(function (u) { return u.role === 'teacher'; }); }
function sameDay(a, b) {
  var x = new Date(a), y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}
function readinessOf(id) {
  var st = getStudentData(id), sec = SEC.topics3, best = 0, total = 0, seen = {};
  if (!sec) return { best: 0, total: 0, pct: 0 };
  sec.items.forEach(function (it) {
    it.qs.forEach(function (qid) { if (!seen[qid]) { seen[qid] = 1; total++; } });
    var p = st.progress[it.id];
    if (p && typeof p.best === 'number') best += Math.max(0, Math.min(p.best, it.qs.length));
  });
  if (best > total) best = total;
  return { best: best, total: total, pct: pct(best, total) };
}
function lastDateOf(id) {
  var h = getStudentData(id).history, m = 0;
  h.forEach(function (x) { if (x && x.date > m) m = x.date; });
  return m;
}
function allAttempts() {
  var out = [];
  studentsList().forEach(function (u) {
    getStudentData(u.id).history.forEach(function (h) { out.push({ user: u, h: h }); });
  });
  out.sort(function (a, b) { return (b.h.date || 0) - (a.h.date || 0); });
  return out;
}
function roleChip(p) {
  return '<span class="chip ' + (p >= 80 ? 'ok' : (p >= 50 ? 'warn' : 'bad')) + '">' + p + '%</span>';
}
function initials(name) {
  return String(name || '').trim().split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0).toUpperCase(); }).join('');
}
function renderNav() {
  var nav = document.getElementById('topnav'), ub = document.getElementById('userbox');
  var sideNav = document.getElementById('sidenav');
  if (!nav || !ub) return;
  if (!ROLE) { setHtml(nav, ''); setHtml(ub, ''); if (sideNav) setHtml(sideNav, ''); return; }
  var links = '', sideLinks = '';
  if (ROLE === 'student') {
    links = '<a href="#/" data-nav="home">Bosh</a>' +
      '<a href="#/s/topics3" data-nav="topics">Mavzular</a>' +
      '<a href="#/s/test10" data-nav="tests">Testlar</a>' +
      '<a href="#/exam" data-nav="exam">Imtihon</a>' +
      '<a href="#/search" data-nav="search">Qidiruv</a>' +
      '<a href="#/history" data-nav="history">Tarix</a>';
    sideLinks = '<div class="nav-label">Talaba</div>' +
      '<a href="#/" data-nav="home" class="on"><span class="icon">' + ic('home') + '</span>Bosh sahifa</a>' +
      '<a href="#/s/topics3" data-nav="topics"><span class="icon">' + ic('layers') + '</span>Mavzular</a>' +
      '<a href="#/s/test10" data-nav="tests"><span class="icon">' + ic('clipboard') + '</span>Testlar</a>' +
      '<a href="#/exam" data-nav="exam"><span class="icon">' + ic('timer') + '</span>Imtihon</a>' +
      '<a href="#/search" data-nav="search"><span class="icon">' + ic('search') + '</span>Qidiruv</a>' +
      '<a href="#/history" data-nav="history"><span class="icon">' + ic('history') + '</span>Tarix</a>';
  } else if (ROLE === 'teacher') {
    links = '<a href="#/t" data-nav="t-home">Nazorat</a>' +
      '<a href="#/t/topics" data-nav="t-topics">Mavzular</a>' +
      '<a href="#/t/results" data-nav="t-results">Natijalar</a>';
    sideLinks = '<div class="nav-label">Ustoz</div>' +
      '<a href="#/t" data-nav="t-home" class="on"><span class="icon">' + ic('home') + '</span>Nazorat</a>' +
      '<a href="#/t/topics" data-nav="t-topics"><span class="icon">' + ic('layers') + '</span>Mavzular</a>' +
      '<a href="#/t/results" data-nav="t-results"><span class="icon">' + ic('clipboard') + '</span>Natijalar</a>';
  } else {
    links = '<a href="#/a" data-nav="a-home">Boshqaruv</a>' +
      '<a href="#/a/users" data-nav="a-users">Foydalanuvchilar</a>' +
      '<a href="#/a/results" data-nav="a-results">Natijalar</a>' +
      '<a href="#/a/settings" data-nav="a-settings">Sozlamalar</a>';
    sideLinks = '<div class="nav-label">Admin</div>' +
      '<a href="#/a" data-nav="a-home" class="on"><span class="icon">' + ic('home') + '</span>Boshqaruv</a>' +
      '<a href="#/a/users" data-nav="a-users"><span class="icon">' + ic('users') + '</span>Foydalanuvchilar</a>' +
      '<a href="#/a/results" data-nav="a-results"><span class="icon">' + ic('clipboard') + '</span>Natijalar</a>' +
      '<a href="#/a/settings" data-nav="a-settings"><span class="icon">' + ic('settings') + '</span>Sozlamalar</a>';
  }
  setHtml(nav, links);
  if (sideNav) setHtml(sideNav, sideLinks);
  var label = ROLE === 'admin' ? 'Admin' : (ROLE === 'teacher' ? 'Ustoz' : 'Talaba');
  setHtml(ub, '<span class="user-chip"><b>' + esc(ACTIVE ? ACTIVE.name : '') + '</b><small>' + label + '</small></span>' +
    '<button type="button" class="btn btn-sm mode-btn" data-action="switch-mode" title="Rejimni almashtirish">' + ic('logout') + '<span>Rejim</span></button>');
}
function renderRoleSelect() {
  var h = '<section class="role-hero">' +
    '<div class="hero-badge"><i></i> Offline rejim — internet shart emas</div>' +
    '<h1>AvtoZiyo <span>kirish</span></h1>' +
    '<p>Login va parol bilan kiring: talabalar test yechadi, ustozlar natijalarni kuzatadi.</p>' +
    '</section>';
  h += renderStudentAuth();
  setHtml(app, h);
  var focusEl = roleStep === 'register' ? document.getElementById('reg-name') : document.getElementById('student-login');
  if (focusEl) focusEl.focus();
}

function renderStudentPick() {
  var sts = studentsList();
  var h = '<button type="button" class="back-link" data-action="role-back">' + ic('back') + ' Orqaga</button>' +
    '<div class="page-head"><div><h1>Talaba rejimi</h1><div class="sub">O‘zingizni tanlang yoki yangi profil yarating — hozircha parolsiz.</div></div></div>';
  h += '<div class="role-list">';
  if (!sts.length) h += '<p class="ph">Hozircha talaba profili yo‘q. Quyida yangi profil yarating.</p>';
  sts.forEach(function (u) {
    h += '<button type="button" class="role-person" data-action="pick-student" data-id="' + esc(u.id) + '">' +
      '<span class="role-avatar">' + esc(initials(u.name)) + '</span>' +
      '<span class="role-person-main"><b>' + esc(u.name) + '</b><small>' + esc(u.group || 'Guruhsiz') + ' · ' + getStudentData(u.id).history.length + ' ta urinish</small></span>' +
      '<span class="chip acc">Kirish →</span></button>';
  });
  h += '</div>';
  h += '<div class="panel" style="margin-top:18px;max-width:680px"><div class="panel-head"><h2>Yangi talaba</h2><span class="chip">' + ic('plus') + ' qo‘shish</span></div>' +
    '<div class="form-row">' +
      '<input id="quick-stu-name" class="input no-ico" placeholder="Ism va familiya" autocomplete="off">' +
      '<input id="quick-stu-group" class="input no-ico" placeholder="Guruh (ixtiyoriy)" autocomplete="off">' +
      '<button type="button" class="btn btn-primary" data-action="student-quick-add">' + ic('plus') + ' Qo‘shish va kirish</button>' +
    '</div></div>';
  return h;
}
function renderStudentAuth() {
  if (roleStep === 'register') {
    return '<div class="auth-box panel">' +
      '<h2>Ro‘yxatdan o‘tish</h2>' +
      '<p class="auth-sub">Yangi talaba profili yarating — keyin shu login va parol bilan kirasiz.</p>' +
      '<div class="form-row"><input id="reg-name" class="input no-ico" type="text" placeholder="Ism va familiya" autocomplete="name"></div>' +
      '<div class="form-row"><input id="reg-group" class="input no-ico" type="text" placeholder="Guruh (ixtiyoriy)" autocomplete="off"></div>' +
      '<div class="form-row"><input id="reg-login" class="input no-ico" type="text" placeholder="Login (kamida 3 belgi)" autocomplete="username"></div>' +
      '<div class="form-row"><input id="reg-pass" class="input no-ico" type="password" placeholder="Parol (kamida 4 belgi)" autocomplete="new-password"></div>' +
      '<div class="form-row"><input id="reg-pass2" class="input no-ico" type="password" placeholder="Parolni tasdiqlang" autocomplete="new-password"></div>' +
      '<button type="button" class="btn btn-primary" data-action="student-register" style="width:100%">Profil yaratish</button>' +
      '<p class="auth-switch">Profilingiz bormi? <a href="#" data-action="student-login-switch">Kirish</a></p>' +
    '</div>';
  }
  return '<div class="auth-box panel">' +
    '<h2>Kirish</h2>' +
    '<p class="auth-sub">Login va parolingizni kiriting</p>' +
    '<div class="form-row"><input id="student-login" class="input no-ico" type="text" placeholder="Login" autocomplete="username"></div>' +
    '<div class="form-row"><input id="student-pass" class="input no-ico" type="password" placeholder="Parol" autocomplete="current-password"></div>' +
    '<button type="button" class="btn btn-primary" data-action="student-login" style="width:100%">Kirish</button>' +
    '<p class="auth-switch">Profilingiz yo‘qmi? <a href="#" data-action="student-register-switch">Ro‘yxatdan o‘tish</a></p>' +
  '</div>';
}

function tryStudentLogin() {
  var loginEl = document.getElementById('student-login');
  var passEl = document.getElementById('student-pass');
  if (!loginEl || !passEl) return;
  var login = loginEl.value.trim();
  var pass = passEl.value;
  if (!login || !pass) { toast('Login va parolni kiriting'); return; }
  var user = DB.users.find(function (u) {
    return (u.role === 'student' || u.role === 'teacher') && u.login === login && u.password === pass;
  });
  if (!user) {
    toast('Login yoki parol noto‘g‘ri');
    passEl.value = ''; passEl.focus();
    return;
  }
  if (user.blocked) {
    toast('Hisobingiz bloklangan. Administrator bilan bog‘laning.');
    passEl.value = ''; passEl.focus();
    return;
  }
  if (user.role === 'teacher') enterTeacher(user.id);
  else enterStudent(user.id);
}

function tryStudentRegister() {
  var nameEl = document.getElementById('reg-name');
  var groupEl = document.getElementById('reg-group');
  var loginEl = document.getElementById('reg-login');
  var passEl = document.getElementById('reg-pass');
  var pass2El = document.getElementById('reg-pass2');
  if (!nameEl || !loginEl || !passEl || !pass2El) return;
  var name = nameEl.value.trim();
  var group = groupEl ? groupEl.value.trim() : '';
  var login = loginEl.value.trim();
  var pass = passEl.value;
  var pass2 = pass2El.value;
  if (!name) { toast('Ism va familiya kiriting'); nameEl.focus(); return; }
  if (login.length < 3) { toast('Login kamida 3 belgi bo‘lishi kerak'); loginEl.focus(); return; }
  if (pass.length < 4) { toast('Parol kamida 4 belgi bo‘lishi kerak'); passEl.focus(); return; }
  if (pass !== pass2) { toast('Parollar mos kelmaydi'); pass2El.focus(); return; }
  if (DB.users.some(function (u) { return (u.login || '').toLowerCase() === login.toLowerCase(); })) { toast('Bu login band'); loginEl.focus(); return; }
  var id = 'stu_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  var newUser = { id: id, name: name, role: 'student', group: group, login: login, password: pass, phone: '', vipUntil: 0, blocked: false, lastSeen: Date.now() };
  DB.users.push(newUser);
  DB.data[id] = emptyStore();
  saveDB();
  toast('Profil yaratildi');
  enterStudent(id);
}

function goRoleHome(hash) {
  if (location.hash === hash) { route(); } else { location.hash = hash; }
}
function enterStudent(id) {
  var u = userById(id);
  if (!u || u.role !== 'student') return;
  ROLE = 'student'; ACTIVE = u; store = getStudentData(u.id);
  u.lastSeen = Date.now(); saveDB();
  session = null; lastResult = null; roleStep = 'home';
  renderNav(); goRoleHome('#/');
}
function enterTeacher(id) {
  var u = userById(id);
  if (!u || u.role !== 'teacher') return;
  ROLE = 'teacher'; ACTIVE = u; store = emptyStore();
  u.lastSeen = Date.now(); saveDB();
  session = null; lastResult = null; roleStep = 'home';
  renderNav(); goRoleHome('#/t');
}
function enterAdmin() {
  ROLE = 'admin'; ACTIVE = { id: 'admin', name: 'Administrator', role: 'admin' };
  store = emptyStore(); session = null; lastResult = null; roleStep = 'home';
  renderNav(); goRoleHome('#/a');
}
function logout() {
  ROLE = null; ACTIVE = null; store = emptyStore();
  session = null; lastResult = null; roleStep = 'home';
  renderNav();
  if (location.hash === '#/') { route(); } else { location.hash = '#/'; }
}
function tryAdminLogin() {
  var el = document.getElementById('admin-pin');
  if (!el) return;
  if (el.value === DB.adminPin) { enterAdmin(); return; }
  el.value = ''; el.focus();
  toast('Parol noto‘g‘ri');
}

/* ---------- Home ---------- */
function sectionStats(s) {
  var totalQ = 0, done = 0, seen = {};
  s.items.forEach(function (it) {
    it.qs.forEach(function (qid) { if (!seen[qid]) { seen[qid] = 1; totalQ++; } });
    if (store.progress[it.id]) done++;
  });
  return { totalQ: totalQ, done: done, pct: pct(done, s.items.length) };
}
function sectionIcon(s) {
  return s.group === 'tests' ? 'clipboard' : 'layers';
}
function renderHome() {
  var wc = wrongCount();
  var totalQ = DATA.meta && DATA.meta.total ? DATA.meta.total : ALL_IDS.length;
  var h = '<section class="hero">' +
    '<div class="hero-badge"><i></i> Offline rejim — internet shart emas</div>' +
    '<h1>Yo‘l qoidalari testlari <span>to‘liq offline</span></h1>' +
    '<p>Test.xuss.uz saytining to‘liq bazasi: mavzu testlari, biletlar, imtihon va qidiruv. Barcha savollar, javoblar va rasmlar kompyuteringizda saqlanadi.</p>' +
    '<div class="hero-stats">' +
      '<div class="hstat"><b>' + totalQ.toLocaleString('ru-RU') + '</b><span>savol</span></div>' +
      '<div class="hstat"><b>' + SECTIONS.reduce(function (a, s) { return a + s.items.length; }, 0) + '</b><span>mavzu va shablon</span></div>' +
      '<div class="hstat"><b>' + (DATA.meta && DATA.meta.images ? DATA.meta.images : '') + '</b><span>rasm</span></div>' +
      '<div class="hstat"><b>' + store.history.length + '</b><span>sizning urinishlaringiz</span></div>' +
    '</div>' +
  '</section>';

  h += '<div class="sec-title"><h2>Bo‘limlar</h2></div><div class="cards">';
  SECTIONS.forEach(function (s) {
    var st = sectionStats(s);
    var unit = s.unit || (s.group === 'tests' ? 'shablon' : 'mavzu');
    h += '<a class="card" href="#/s/' + esc(s.id) + '">' +
      '<span class="card-ico">' + ic(sectionIcon(s)) + '</span>' +
      '<h3>' + esc(s.title) + '</h3>' +
      '<p>' + esc(s.desc || '') + '</p>' +
      '<div class="card-foot"><span>' + s.items.length + ' ta ' + unit + ' · ' + st.totalQ + ' savol</span><span class="arrow">Kirish →</span></div>' +
      '<div class="pbar"><i style="width:' + st.pct + '%"></i></div>' +
      '<div class="card-foot" style="padding-top:0"><span>' + st.done + '/' + s.items.length + ' yakunlangan</span><span>' + st.pct + '%</span></div>' +
    '</a>';
  });
  h += '<button type="button" class="card" data-action="start-exam">' +
      '<span class="card-ico">' + ic('timer') + '</span>' +
      '<h3>Imtihon</h3>' +
      '<p>20 ta tasodifiy savol · 25 daqiqa · 2 ta xatoga yo‘l qo‘yiladi.</p>' +
      '<div class="card-foot"><span>20 savol · 25 daqiqa</span><span class="arrow">Boshlash →</span></div>' +
      '<div class="pbar"><i style="width:' + (store.examBest != null ? store.examBest : 0) + '%"></i></div>' +
      '<div class="card-foot" style="padding-top:0"><span>' + (store.examBest != null ? 'Eng yaxshi natija: ' + store.examBest + '%' : 'Hali topshirilmagan') + '</span><span>' + (store.examBest != null ? store.examBest + '%' : '') + '</span></div>' +
    '</button>';
  h += '</div>';

  if (wc > 0) {
    h += '<div class="banner">' +
      '<div><h3>' + ic('alert') + ' Xatolar ustida ishlash</h3><p>Siz xato qilgan ' + wc + ' ta savol yig‘ilgan. Ularni takroran yechib, mustahkamlang.</p></div>' +
      '<button type="button" class="btn btn-primary" data-action="start-wrong">Boshlash →</button>' +
    '</div>';
  }

  h += '<div class="quick-row">' +
    '<a class="card" href="#/search"><span class="card-ico">' + ic('search') + '</span><h3>Savollar qidiruvi</h3><p>' + totalQ + ' savol ichidan matn bo‘yicha qidiring va to‘g‘ri javobni ko‘ring.</p></a>' +
    '<a class="card" href="#/history"><span class="card-ico">' + ic('history') + '</span><h3>Natijalar tarixi</h3><p>' + (store.history.length ? 'Oxirgi ' + store.history.length + ' ta urinish saqlangan.' : 'Urinishlaringiz shu yerda saqlanadi.') + '</p></a>' +
  '</div>';

  setHtml(app, h);
}

/* ---------- Section view ---------- */
function itemHtml(it, i) {
  var p = store.progress[it.id];
  var percent = p ? pct(p.best, p.total) : 0;
  return '<button type="button" class="item" data-action="start-item" data-tid="' + esc(it.id) + '">' +
    '<div class="item-top"><span class="item-no">' + (i + 1) + '</span><span class="item-name">' + esc(it.name) + '</span></div>' +
    '<div class="item-meta"><span>' + it.qs.length + ' ta savol</span><span class="st' + (p ? ' done' : '') + '">' + (p ? 'Natija: ' + p.best + '/' + p.total + ' · ' + percent + '%' : 'Yechilmagan') + '</span></div>' +
    (p ? '<div class="pbar"><i style="width:' + percent + '%"></i></div>' : '') +
  '</button>';
}
function renderSectionItems(sid) {
  var s = SEC[sid];
  var q = norm(filters[sid] || '').trim();
  var html = '', n = 0;
  s.items.forEach(function (it, i) {
    if (q && norm(it.name).indexOf(q) < 0) return;
    n++;
    html += itemHtml(it, i);
  });
  var box = document.getElementById('sec-items');
  if (box) setHtml(box, n ? html : '<p class="ph">Hech narsa topilmadi.</p>');
}
function renderSection(sid) {
  var s = SEC[sid];
  if (filters[sid] === undefined) filters[sid] = '';
  var groupSecs = SECTIONS.filter(function (x) { return x.group === s.group; });
  var st = sectionStats(s);
  var unit = s.unit || (s.group === 'tests' ? 'shablon' : 'mavzu');
  var h = '<a class="back-link" href="#/">' + ic('back') + ' Bosh sahifa</a>' +
    '<div class="page-head"><div><h1>' + esc(s.title) + '</h1><div class="sub">' + s.items.length + ' ta ' + unit + ' · ' + st.totalQ + ' ta savol · ' + st.done + ' ta yakunlangan</div></div></div>' +
    '<div class="tabs">' + groupSecs.map(function (x) {
      return '<a href="#/s/' + esc(x.id) + '" class="' + (x.id === sid ? 'on' : '') + '">' + esc(x.title) + '</a>';
    }).join('') + '</div>' +
    '<div class="toolbar"><div class="searchbox">' + ic('search') +
      '<input id="sec-filter" class="input" type="search" placeholder="Nom bo‘yicha qidirish..." value="' + esc(filters[sid]) + '" autocomplete="off">' +
    '</div></div>' +
    '<div id="sec-items" class="items"></div>';
  setHtml(app, h);
  renderSectionItems(sid);
}

/* ---------- Quiz logic ---------- */
function startPractice(tid) {
  var meta = ITEM[tid];
  if (!meta) return;
  var s = SEC[meta.sec], it = meta.item;
  if (!it.qs.length) { toast('Bu bo‘limda savollar yo‘q'); return; }
  session = {
    mode: 'practice', tid: tid, title: it.name, sub: s.title,
    qids: it.qs.slice(), answers: new Array(it.qs.length).fill(null), locked: new Array(it.qs.length).fill(false),
    idx: 0, startedAt: Date.now(), deadline: null, back: '#/s/' + s.id
  };
  location.hash = '#/quiz';
}
function startWrongQuiz(qidsOverride) {
  var ids = (qidsOverride || Object.keys(store.wrong)).filter(function (q) { return !!Q[q]; });
  if (!ids.length) { toast('Hozircha xato savollar yo‘q'); return; }
  shuffle(ids);
  session = {
    mode: 'wrong', tid: null, title: 'Xatolar ustida ishlash', sub: ids.length + ' ta savol',
    qids: ids, answers: new Array(ids.length).fill(null), locked: new Array(ids.length).fill(false),
    idx: 0, startedAt: Date.now(), deadline: null, back: '#/history'
  };
  location.hash = '#/quiz';
}
function startExam() {
  var ids = shuffle(ALL_IDS.slice()).slice(0, 20);
  session = {
    mode: 'exam', tid: null, title: 'Imtihon', sub: '20 savol · 25 daqiqa · 2 xatoga yo‘l qo‘yiladi',
    qids: ids, answers: new Array(20).fill(null), locked: new Array(20).fill(false),
    idx: 0, startedAt: Date.now(), deadline: Date.now() + 25 * 60 * 1000, back: '#/'
  };
  if (location.hash === '#/quiz') { route(); } else { location.hash = '#/quiz'; }
}
function timeLeft() {
  return session && session.deadline ? Math.max(0, Math.round((session.deadline - Date.now()) / 1000)) : 0;
}
function ensureTimer() {
  if (timerId) return;
  timerId = setInterval(tick, 500);
}
function tick() {
  if (!session || session.mode !== 'exam') { clearInterval(timerId); timerId = null; return; }
  var left = timeLeft();
  var el = document.getElementById('timer'), val = document.getElementById('timer-val');
  if (val) val.textContent = fmtTime(left);
  if (el) el.classList.toggle('low', left <= 60);
  if (left <= 0) { clearInterval(timerId); timerId = null; finishQuiz(true); }
}
function rememberScroll(fn) {
  var y = window.scrollY;
  fn();
  window.scrollTo(0, y);
}
function choose(j) {
  if (!session) return;
  var i = session.idx;
  if (session.mode === 'exam') {
    if (j < 0 || j >= Q[session.qids[i]][1].length) return;
    session.answers[i] = j;
    rememberScroll(renderQuiz);
    return;
  }
  if (session.locked[i]) return;
  var qid = session.qids[i], r = Q[qid];
  if (j < 0 || j >= r[1].length) return;
  session.answers[i] = j;
  session.locked[i] = true;
  if (j === r[2]) {
    if (store.wrong[qid]) { delete store.wrong[qid]; saveStore(); }
  } else {
    store.wrong[qid] = (store.wrong[qid] || 0) + 1;
    saveStore();
  }
  rememberScroll(renderQuiz);
}
function prevQ() {
  if (!session || session.idx <= 0) return;
  session.idx--;
  renderQuiz(); window.scrollTo(0, 0);
}
function nextQ() {
  if (!session) return;
  if (session.idx < session.qids.length - 1) {
    session.idx++;
    renderQuiz(); window.scrollTo(0, 0);
  } else {
    askFinish();
  }
}
function jumpQ(i) {
  if (!session || i < 0 || i >= session.qids.length) return;
  session.idx = i;
  renderQuiz(); window.scrollTo(0, 0);
}
function askFinish() {
  if (!session) return;
  var un = session.answers.filter(function (x) { return x === null; }).length;
  if (un > 0) {
    if (!askConfirm(un + ' ta savolga javob berilmagan. Baribir yakunlansinmi?')) return;
  } else if (session.mode === 'exam') {
    if (!askConfirm('Imtihonni yakunlaysizmi?')) return;
  }
  finishQuiz(false);
}
function exitQuiz() {
  if (!session) { location.hash = '#/'; return; }
  var msg = session.mode === 'exam' ? 'Imtihondan chiqasizmi? Javoblaringiz saqlanmaydi.' : 'Testdan chiqasizmi? Javoblaringiz saqlanmaydi.';
  if (!askConfirm(msg)) return;
  window.AvtoZiyo.fullscreenMode = false;
  var back = session.back || '#/';
  session = null;
  location.hash = back;
}
function finishQuiz(auto) {
  if (!session) return;
  var s = session, correct = 0, wrongQids = [], unanswered = [];
  s.qids.forEach(function (qid, i) {
    var j = s.answers[i], c = Q[qid][2];
    if (j === null) unanswered.push(qid);
    if (j === c) correct++; else wrongQids.push(qid);
  });
  var total = s.qids.length, percent = pct(correct, total);
  var dur = Math.round((Date.now() - s.startedAt) / 1000);
  if (s.mode === 'practice' && s.tid) {
    var p = store.progress[s.tid] || { best: 0, total: total, tries: 0 };
    if (typeof p.best !== 'number') p.best = 0;
    p.best = Math.max(p.best, correct);
    p.total = total; p.last = correct; p.tries = (p.tries || 0) + 1;
    store.progress[s.tid] = p;
  }
  if (s.mode === 'exam') {
    wrongQids.forEach(function (qid) { store.wrong[qid] = (store.wrong[qid] || 0) + 1; });
    if (store.examBest == null || percent > store.examBest) store.examBest = percent;
  }
  if (s.mode === 'practice') {
    unanswered.forEach(function (qid) { store.wrong[qid] = (store.wrong[qid] || 0) + 1; });
  }
  lastResult = {
    mode: s.mode, tid: s.tid || null, title: s.title, sub: s.sub || '',
    qids: s.qids.slice(), answers: s.answers.slice(),
    correct: correct, total: total, pct: percent, wrongQids: wrongQids, unanswered: unanswered,
    dur: dur, passed: s.mode === 'exam' ? correct >= 18 : null, auto: !!auto
  };
  store.history.unshift({ mode: s.mode, title: s.title, correct: correct, total: total, pct: percent, date: Date.now(), dur: dur });
  if (store.history.length > 150) store.history.length = 150;
  saveStore();
  session = null;
  window.AvtoZiyo.fullscreenMode = false;
  if (timerId) { clearInterval(timerId); timerId = null; }
  if (location.hash === '#/result') route(); else location.hash = '#/result';
}

function renderQuiz() {
  var s = session;
  if (!s) { location.hash = '#/'; return; }
  document.body.classList.add('quiz-mode');
  var _qtb = document.querySelector('.topbar'); if (_qtb) _qtb.style.display = 'none';
  var _qsb = document.getElementById('sidebar'); if (_qsb) _qsb.style.display = 'none';
  var n = s.qids.length, i = s.idx, r = Q[s.qids[i]];
  var text = r[0], opts = r[1], correct = r[2], img = r[3];
  var isExam = s.mode === 'exam';
  var locked = !isExam && s.locked[i];
  var picked = s.answers[i];

  // Savol raqamlari qatori
  var questionListHtml = '';
  for (var k = 0; k < n; k++) {
    var cls = 'qnum';
    var qid = s.qids[k];
    var ans = s.answers[k];
    var isCorrect = ans !== null && ans === Q[qid][2];
    var isWrong = ans !== null && ans !== Q[qid][2];
    if (k === i) cls += ' current';
    if (isCorrect) cls += ' correct';
    else if (isWrong) cls += ' wrong';
    else if (ans !== null) cls += ' answered';
    questionListHtml += '<button type="button" class="' + cls + '" data-action="jump" data-i="' + k + '" title="Savol ' + (k + 1) + '">' + (k + 1) + '</button>';
  }

  // Javob variantlari (F1, F2, F3, F4)
  var optsHtml = opts.map(function (o, j) {
    var cls = 'opt-btn op-opt';
    if (isExam) {
      if (picked === j) cls += ' picked';
    } else if (locked) {
      if (j === correct) cls += ' right';
      else if (picked === j) cls += ' wrong';
      else cls += ' dim';
    }
    var badge = 'F' + (j + 1);
    return '<button type="button" class="' + cls + '" data-action="opt" data-j="' + j + '"' + (locked ? ' disabled' : '') + '>' +
      '<span class="opt-num">' + badge + '</span><span class="opt-text">' + esc(o) + '</span></button>';
  }).join('');

  var feedback = '';
  if (locked) {
    if (picked === correct) {
      feedback = '<div class="feedback ok">' + ic('check') + ' <span>To‘g‘ri javob!</span></div>';
    } else {
      feedback = '<div class="feedback bad">' + ic('x') + ' <span>Noto‘g‘ri. To‘g‘ri javob: <b>F' + (correct + 1) + ')</b> ' + esc(opts[correct]) + '</span></div>';
    }
  }

  var imgHtml = img
    ? '<button type="button" class="op-img-card" data-zoom="1" aria-label="Rasmni kattalashtirish" title="Kattalashtirish uchun bosing"><img src="' + esc(img) + '" alt="Savol rasmi" loading="lazy" onerror="this.parentNode.classList.add(\'img-fail\');this.remove()"></button>'
    : '';

  var fsOn = !!(window.AvtoZiyo && window.AvtoZiyo.fullscreenMode);
  var fsLabel = fsOn ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran';
  var topbarHtml = '<div class="op-topbar"><div class="op-topbar-in">' +
      '<span class="op-topic-name" title="' + esc(s.title || '') + '">' + ic('layers') + '<span>' + esc(s.title || 'Test') + '</span></span>' +
      '<div class="op-top-actions">' +
        (isExam ? '<span id="timer" class="op-exam-timer' + (timeLeft() <= 60 ? ' low' : '') + '">' + ic('timer') + '<span id="timer-val">' + fmtTime(timeLeft()) + '</span></span>' : '') +
        '<button type="button" class="op-icon-btn" data-action="fullscreen" aria-label="' + fsLabel + '" title="' + fsLabel + '" aria-pressed="' + (fsOn ? 'true' : 'false') + '">' + ic(fsOn ? 'fullscreenExit' : 'fullscreen') + '</button>' +
        '<button type="button" class="op-icon-btn op-set-toggle" data-action="test-settings" aria-label="Sozlamalar" title="Sozlamalar" aria-expanded="false" aria-controls="op-settings">' + ic('settings') + '</button>' +
      '</div>' +
    '</div></div>';

  var settingsHtml = '<div class="op-settings" id="op-settings" hidden>' +
      '<div class="op-set-title">' + ic('settings') + '<span>Sozlamalar</span><button type="button" class="op-set-close" data-action="test-settings" aria-label="Yopish">' + ic('x') + '</button></div>' +
      '<div class="op-set-group">' +
        '<div class="op-set-label">Shrift qalinligi</div>' +
        '<div class="op-set-row">' +
          '<button type="button" class="op-set-btn' + (QUIZ_PREFS.w === '400' ? ' on' : '') + '" data-action="set-weight" data-v="400" style="font-weight:400">Yupqaroq</button>' +
          '<button type="button" class="op-set-btn' + (QUIZ_PREFS.w === '600' ? ' on' : '') + '" data-action="set-weight" data-v="600" style="font-weight:600">O‘rta</button>' +
          '<button type="button" class="op-set-btn' + (QUIZ_PREFS.w === '800' ? ' on' : '') + '" data-action="set-weight" data-v="800" style="font-weight:800">Qalin</button>' +
        '</div>' +
      '</div>' +
      '<div class="op-set-group">' +
        '<div class="op-set-label">Shrift o‘lchami</div>' +
        '<div class="op-set-row">' +
          '<button type="button" class="op-set-btn' + (QUIZ_PREFS.s === 'small' ? ' on' : '') + '" data-action="set-size" data-v="small">Kichik</button>' +
          '<button type="button" class="op-set-btn' + (QUIZ_PREFS.s === 'medium' ? ' on' : '') + '" data-action="set-size" data-v="medium">O‘rta</button>' +
          '<button type="button" class="op-set-btn' + (QUIZ_PREFS.s === 'large' ? ' on' : '') + '" data-action="set-size" data-v="large">Katta</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var prevStripEl = document.querySelector('.op-qstrip-in');
  var prevStripScroll = prevStripEl ? prevStripEl.scrollLeft : 0;

  setHtml(app,
    '<div class="quiz-container op-shell" data-fw="' + QUIZ_PREFS.w + '" data-fs="' + QUIZ_PREFS.s + '">' +
      topbarHtml +
      settingsHtml +

      '<div class="op-qstrip"><div class="op-qstrip-in" id="question-list">' + questionListHtml + '</div></div>' +

      '<main class="op-main" role="main">' +
        '<div class="op-content' + (img ? ' has-img' : '') + '">' +
          '<section class="op-left">' +
            '<h1 class="op-question">' + esc(text) + '</h1>' +
            '<div class="op-options">' + optsHtml + '</div>' +
            feedback +
            '<nav class="op-nav' + (i === n - 1 ? ' op-nav-last' : '') + '" aria-label="Savollar navigatsiyasi">' +
              '<button type="button" class="op-nav-btn op-nav-prev" data-action="prev"' + (i === 0 ? ' disabled' : '') + '>' + ic('back') + ' Oldingi</button>' +
              (i < n - 1 ? '<button type="button" class="op-nav-btn op-nav-finish" data-action="finish-quiz">' + ic('check') + ' Yakunlash</button>' : '') +
              '<button type="button" class="op-nav-btn op-nav-next" data-action="next">' + (i < n - 1 ? 'Keyingi ' + ic('arrow') : (isExam ? 'Testni tugatish' : 'Natijani ko‘rish')) + '</button>' +
            '</nav>' +
          '</section>' +
          (img ? '<section class="op-right">' + imgHtml + '</section>' : '') +
        '</div>' +
      '</main>' +

      '<a class="op-study" href="#/s/topics3">' + ic('book') + ' O‘rganish</a>' +
      '<div class="fullscreen-hint">ESC — To‘liq ekrandan chiqish</div>' +
    '</div>');

  // Timer (imtihon rejimi)
  var t = document.getElementById('timer'), tv = document.getElementById('timer-val');
  if (isExam && t) { if (tv) tv.textContent = fmtTime(timeLeft()); t.classList.toggle('low', timeLeft() <= 60); }

  // Joriy savol raqamini ko‘rinishda ushlash: oldingi surilish saqlanadi,
  // faqat joriy raqam ko‘rinmay qolsa, qator minimal (darhol) suriladi — raqamlar sakrab o‘ynamaydi.
  var stripEl = document.querySelector('.op-qstrip-in');
  var currentBtn = stripEl ? stripEl.querySelector('.qnum.current') : null;
  if (stripEl && currentBtn) {
    stripEl.scrollLeft = prevStripScroll;
    var sRect = stripEl.getBoundingClientRect(), bRect = currentBtn.getBoundingClientRect();
    var edgePad = 8, delta = 0;
    if (bRect.left < sRect.left + edgePad) delta = bRect.left - sRect.left - edgePad;
    else if (bRect.right > sRect.right - edgePad) delta = bRect.right - sRect.right + edgePad;
    if (delta) {
      var maxLeft = Math.max(0, stripEl.scrollWidth - stripEl.clientWidth);
      stripEl.scrollLeft = Math.max(0, Math.min(prevStripScroll + delta, maxLeft));
    }
  }
}


/* ---------- Result ---------- */
function renderResult() {
  var r = lastResult;
  var col = r.pct >= 80 ? '#34d399' : (r.pct >= 50 ? '#fbbf24' : '#fb7185');
  var title = r.mode === 'exam' ? 'Imtihon yakunlandi' : (r.mode === 'wrong' ? 'Xatolar ustida ishlash' : r.title);
  var msg, msgCls = '';
  if (r.mode === 'exam') {
    if (r.passed) { msg = 'O‘tdingiz! Tabriklaymiz 🎉'; msgCls = ' pass'; }
    else { msg = 'O‘ta olmadingiz. O‘tish uchun kamida 18 ta to‘g‘ri javob kerak.'; msgCls = ' fail'; }
  } else {
    if (r.pct === 100) msg = 'A’lo! Barcha savollarga to‘g‘ri javob berdingiz.';
    else if (r.pct >= 80) msg = 'Yaxshi natija! Yana ozgina mashq qilsangiz bo‘ldi.';
    else if (r.pct >= 50) msg = 'Yaxshi, lekin xatolar ustida ishlash kerak.';
    else msg = 'Takrorlash kerak. Xatolarni ko‘rib chiqing va yana urinib ko‘ring.';
  }
  var wrongCountR = r.wrongQids.length;
  var rstats = '<div class="rstats">' +
    '<div class="rstat ok"><b>' + r.correct + '</b><span>To‘g‘ri</span></div>' +
    '<div class="rstat bad"><b>' + (r.total - r.correct) + '</b><span>Xato</span></div>' +
    '<div class="rstat"><b>' + fmtTime(r.dur) + '</b><span>Sarflangan vaqt</span></div>' +
    '<div class="rstat"><b>' + r.correct + '/' + r.total + '</b><span>Natija</span></div>' +
  '</div>';

  var actions = '<button type="button" class="btn btn-primary" data-action="retry">' + ic('refresh') + (r.mode === 'exam' ? 'Yana imtihon' : 'Qaytadan urinish') + '</button>';
  if (wrongCountR > 0 && r.mode !== 'exam') {
    actions += '<button type="button" class="btn btn-ok" data-action="retry-wrong">' + ic('target') + ' Faqat xatolarni takrorlash (' + wrongCountR + ')</button>';
  }
  if (r.mode === 'practice' && r.tid && ITEM[r.tid]) actions += '<a class="btn" href="#/s/' + esc(ITEM[r.tid].sec) + '">Ro‘yxatga qaytish</a>';
  actions += '<a class="btn" href="#/">' + ic('home') + ' Bosh sahifa</a>';

  var review = '';
  if (wrongCountR) {
    review = '<div class="sec-title"><h2>Xato javoblar (' + wrongCountR + ')</h2></div><div class="review-list">';
    r.wrongQids.forEach(function (qid) {
      var idx = r.qids.indexOf(qid);
      var q = Q[qid], ua = idx >= 0 ? r.answers[idx] : null;
      review += '<div class="review">' +
        '<div class="rq-no">Savol ' + (idx + 1) + (ua === null ? ' · Javob berilmagan' : '') + '</div>' +
        (q[3] ? '<div class="q-img"><img src="' + esc(q[3]) + '" alt="Savol rasmi" loading="lazy" onerror="this.parentNode.classList.add(\'img-fail\');this.remove()"></div>' : '') +
        '<div class="rq">' + esc(q[0]) + '</div>' +
        (ua !== null ? '<div class="ans-line you"><b>Sizning javobingiz:</b> ' + 'ABCDE'[ua] + ') ' + esc(q[1][ua]) + '</div>' : '') +
        '<div class="ans-line right"><b>To‘g‘ri javob:</b> ' + 'ABCDE'[q[2]] + ') ' + esc(q[1][q[2]]) + '</div>' +
      '</div>';
    });
    review += '</div>';
  } else {
    review = '<p class="ph">Xatolar yo‘q — barcha savollar to‘g‘ri! 🎉</p>';
  }

  setHtml(app, '<div class="result-wrap">' +
    '<div class="result-top">' +
      '<div class="ring" style="background:conic-gradient(' + col + ' ' + (r.pct * 3.6) + 'deg, rgba(255,255,255,.08) 0)"><div><b>' + r.pct + '%</b><span>' + r.correct + ' / ' + r.total + '</span></div></div>' +
      '<div class="result-info">' +
        '<h1>' + esc(title) + '</h1>' +
        '<div class="msg' + msgCls + '">' + msg + (r.auto ? ' (vaqt tugadi)' : '') + '</div>' +
        rstats +
      '</div>' +
    '</div>' +
    '<div class="result-actions">' + actions + '</div>' +
    (r.mode === 'wrong' && wrongCount() > 0 ? '<p class="ph" style="text-align:left;padding:0 0 14px;font-size:13.5px">Hali o‘zlashtirilmagan xato savollar: ' + wrongCount() + ' ta. Ularni bosh sahifadagi «Xatolar ustida ishlash» tugmasi orqali davom ettirishingiz mumkin.</p>' : '') +
    review +
  '</div>');
}
function retry() {
  var r = lastResult;
  if (!r) { location.hash = '#/'; return; }
  if (r.mode === 'exam') { startExam(); return; }
  if (r.mode === 'wrong') { startWrongQuiz(r.qids); return; }
  if (r.tid) startPractice(r.tid);
}

/* ---------- Search ---------- */
function buildSearchIndex() {
  SEARCH_INDEX = [];
  SECTIONS.forEach(function (s) {
    s.items.forEach(function (it, ix) {
      it.qs.forEach(function (qid) {
        var r = Q[qid];
        SEARCH_INDEX.push({
          qid: qid, sec: s.id, secTitle: s.title, secGroup: s.group, itemId: it.id, itemName: it.name,
          n: norm(r[0] + ' ' + r[1].join(' '))
        });
      });
    });
  });
}
function hl(text, rawTerms) {
  var out = esc(text);
  rawTerms.forEach(function (raw) {
    var t = cyrToLat(String(raw || '')).replace(APOS_FIND_RE, "'");
    if (t.length < 2) return;
    var pat = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "(?:&#39;|[\\u2018\\u2019\\u02BB\\u02BC\\u00B4\\u0060'])");
    var re = new RegExp('(' + pat + ')', 'gi');
    out = out.replace(re, '<mark>$1</mark>');
  });
  return out;
}
function renderSearch() {
  var opts = '<option value="">Barcha bo‘limlar</option>' + SECTIONS.map(function (s) {
    return '<option value="' + esc(s.id) + '"' + (search.sec === s.id ? ' selected' : '') + '>' + esc(s.title) + '</option>';
  }).join('');
  var totalAll = (DATA.meta && DATA.meta.total) ? DATA.meta.total : ALL_IDS.length;
  setHtml(app, '<a class="back-link" href="#/">' + ic('back') + ' Bosh sahifa</a>' +
    '<div class="page-head"><div><h1>Savollar qidiruvi</h1><div class="sub">Barcha ' + totalAll + ' savol matni va variantlari bo‘yicha qidiruv</div></div></div>' +
    '<div class="toolbar">' +
      '<div class="searchbox">' + ic('search') + '<input id="search-q" class="input" type="search" placeholder="Savol yoki javob matnini kiriting..." value="' + esc(search.q) + '" autocomplete="off"></div>' +
      '<select id="search-sec" class="select">' + opts + '</select>' +
    '</div>' +
    '<div id="search-results"></div>');
  runSearch();
}
function runSearch() {
  if (!SEARCH_INDEX) buildSearchIndex();
  search.shown = 20;
  var nq = norm(search.q).trim();
  var terms = nq ? nq.split(/\s+/).filter(Boolean) : [];
  var res = [];
  if (terms.length) {
    var seen = search.sec ? null : {};
    for (var i = 0; i < SEARCH_INDEX.length; i++) {
      var e = SEARCH_INDEX[i];
      if (search.sec && e.sec !== search.sec) continue;
      var ok = true;
      for (var k = 0; k < terms.length; k++) { if (e.n.indexOf(terms[k]) < 0) { ok = false; break; } }
      if (ok) {
        if (seen) { if (seen[e.qid]) continue; seen[e.qid] = 1; }
        res.push(e);
      }
    }
  }
  search.res = res;
  search.terms = search.q.trim().split(/\s+/).filter(Boolean);
  renderSearchResults();
}
function renderSearchResults() {
  var box = document.getElementById('search-results');
  if (!box) return;
  var res = search.res || [];
  var terms = search.terms || [];
  if (!search.q.trim()) {
    setHtml(box, '<p class="ph">Qidirish uchun so‘z kiriting. Masalan: «quvib o‘tish», «chorraha», «tormoz»...</p>');
    return;
  }
  if (!res.length) {
    setHtml(box, '<p class="ph">Hech narsa topilmadi. Boshqa so‘z yoki bo‘limni sinab ko‘ring.</p>');
    return;
  }
  var end = Math.min(res.length, search.shown);
  var h = '<div class="search-meta"><span><b>' + res.length + '</b> ta savol topildi</span><span>' + end + ' / ' + res.length + ' ko‘rsatilmoqda</span></div><div class="res-list">';
  for (var i = 0; i < end; i++) {
    var e = res[i], r = Q[e.qid];
    var opts = r[1].map(function (o, j) {
      var c = j === r[2] ? ' correct' : '';
      return '<div class="ro' + c + '"><b>' + 'ABCDE'[j] + ')</b><span>' + hl(o, terms) + '</span></div>';
    }).join('');
    h += '<div class="res">' +
      '<div class="res-meta"><span class="chip acc">' + esc(e.secTitle) + '</span><span class="chip">' + esc(e.itemName) + '</span></div>' +
      '<div class="q-text">' + hl(r[0], terms) + '</div>' +
      (r[3] ? '<div class="q-img"><img src="' + esc(r[3]) + '" alt="Savol rasmi" loading="lazy" onerror="this.parentNode.classList.add(\'img-fail\');this.remove()"></div>' : '') +
      '<div class="res-opts">' + opts + '</div>' +
      '<div class="res-foot"><button type="button" class="btn btn-sm" data-action="start-item" data-tid="' + esc(e.itemId) + '">Shu mavzuni boshlash →</button></div>' +
    '</div>';
  }
  h += '</div>';
  if (end < res.length) h += '<div class="more-row"><button type="button" class="btn" data-action="search-more">Yana 20 ta ko‘rsatish</button></div>';
  setHtml(box, h);
}

/* ---------- History ---------- */
var MODE_LABEL = { exam: 'Imtihon', wrong: 'Xatolar ustida ishlash', practice: 'Mashq' };
function renderHistory() {
  var h = '<a class="back-link" href="#/">' + ic('back') + ' Bosh sahifa</a>' +
    '<div class="page-head"><div><h1>Natijalar tarixi</h1><div class="sub">' + (store.history.length ? 'Oxirgi ' + store.history.length + ' ta urinish (brauzerda saqlanadi)' : 'Hali urinishlar yo‘q') + '</div></div>' +
    (store.history.length ? '<button type="button" class="btn btn-danger btn-sm" data-action="clear-history">Tozalash</button>' : '') + '</div>';
  var wc = wrongCount();
  if (wc > 0) {
    h += '<div class="banner" style="margin:0 0 16px"><div><h3>' + ic('alert') + ' Xatolar ustida ishlash</h3><p>' + wc + ' ta xato savol yig‘ilgan — ularni takroran yeching.</p></div>' +
      '<button type="button" class="btn btn-primary" data-action="start-wrong">Boshlash →</button></div>';
  }
  if (!store.history.length) {
    h += '<p class="ph">Test yechganingizdan so‘ng natijalar shu yerda ko‘rinadi.</p>';
  } else {
    h += '<div class="hist">';
    store.history.forEach(function (it) {
      var cls = it.pct >= 80 ? 'good' : (it.pct >= 50 ? 'mid' : 'low');
      h += '<div class="hist-item">' +
        '<div class="hist-score ' + cls + '">' + it.pct + '%</div>' +
        '<div class="hist-main"><h3>' + esc(it.title) + '</h3><p>' + esc(MODE_LABEL[it.mode] || 'Test') + ' · ' + it.correct + '/' + it.total + ' to‘g‘ri · ' + fmtTime(it.dur) + ' · ' + fmtDate(it.date) + '</p></div>' +
      '</div>';
    });
    h += '</div>';
  }
  setHtml(app, h);
}

/* ---------- Teacher / Admin panels ---------- */
function attemptTableHtml(rows, showUser) {
  if (!rows.length) return '<p class="ph">Hali test urinishlari yo‘q.</p>';
  var h = '<div class="table-wrap"><table class="table"><thead><tr>' +
    (showUser ? '<th>O‘quvchi</th>' : '') +
    '<th>Sana</th><th>Test</th><th>Natija</th><th>Foiz</th><th>Vaqt</th></tr></thead><tbody>';
  rows.forEach(function (x) {
    var u = x.user || {}, a = x.h || {};
    var p = typeof a.pct === 'number' ? a.pct : pct(a.correct || 0, a.total || 0);
    h += '<tr>' +
      (showUser ? '<td><b>' + esc(u.name || '—') + '</b><small class="muted">' + esc(u.group || 'Guruhsiz') + '</small></td>' : '') +
      '<td>' + (a.date ? fmtDate(a.date) : '—') + '</td>' +
      '<td>' + esc(a.title || 'Test') + '<small class="muted">' + esc(MODE_LABEL[a.mode] || 'Test') + '</small></td>' +
      '<td>' + (a.correct || 0) + ' / ' + (a.total || 0) + '</td>' +
      '<td>' + roleChip(p) + '</td>' +
      '<td>' + fmtTime(a.dur || 0) + '</td>' +
    '</tr>';
  });
  return h + '</tbody></table></div>';
}
function teacherRowsHtml() {
  var q = norm(teacherFilter).trim();
  var list = studentsList().filter(function (u) {
    return !q || norm(u.name + ' ' + (u.group || '')).indexOf(q) >= 0;
  });
  if (!list.length) return '<p class="ph">Talaba topilmadi. Admin panelidan yangi talaba qo‘shishingiz mumkin.</p>';
  var h = '<div class="table-wrap"><table class="table"><thead><tr>' +
    '<th>O‘quvchi</th><th>Tayyorlik</th><th>Urinishlar</th><th>Oxirgi faollik</th><th></th></tr></thead><tbody>';
  list.forEach(function (u) {
    var rd = readinessOf(u.id), cnt = getStudentData(u.id).history.length, last = lastDateOf(u.id);
    h += '<tr class="rowlink" data-action="teacher-student" data-id="' + esc(u.id) + '">' +
      '<td><b>' + esc(u.name) + '</b><small class="muted">' + esc(u.group || 'Guruhsiz') + '</small></td>' +
      '<td>' + roleChip(rd.pct) + '</td>' +
      '<td>' + cnt + '</td>' +
      '<td>' + (last ? fmtDate(last) : '—') + '</td>' +
      '<td class="right">' + ic('arrow') + '</td>' +
    '</tr>';
  });
  return h + '</tbody></table></div>';
}
function renderTeacherHome() {
  activeView = 'teacher'; setNav('t-home');
  var sts = studentsList(), atts = allAttempts();
  var avg = sts.length ? Math.round(sts.reduce(function (a, u) { return a + readinessOf(u.id).pct; }, 0) / sts.length) : 0;
  var today = atts.filter(function (x) { return sameDay(x.h.date, Date.now()); }).length;
  setHtml(app, '<div class="page-head"><div><h1>Ustoz paneli</h1><div class="sub">' + esc(ACTIVE.name) + ' · talabalar nazorati va tayyorlik darajasi</div></div></div>' +
    '<div class="stats-grid">' +
      '<div class="stat-box"><b>' + sts.length + '</b><span>talaba</span></div>' +
      '<div class="stat-box"><b>' + avg + '%</b><span>o‘rtacha tayyorlik</span></div>' +
      '<div class="stat-box"><b>' + atts.length + '</b><span>test urinishi</span></div>' +
      '<div class="stat-box"><b>' + today + '</b><span>bugungi urinish</span></div>' +
    '</div>' +
    '<div class="panel">' +
      '<div class="panel-head"><h2>Talabalar</h2><span class="chip">' + sts.length + ' ta</span></div>' +
      '<div class="toolbar"><div class="searchbox">' + ic('search') +
        '<input id="teacher-filter" class="input" type="search" placeholder="Talaba yoki guruh bo‘yicha qidirish..." value="' + esc(teacherFilter) + '" autocomplete="off"></div></div>' +
      '<div id="teacher-list">' + teacherRowsHtml() + '</div>' +
    '</div>');
}
function renderTeacherStudent(id) {
  var u = userById(id);
  if (!u || u.role !== 'student') { location.replace('#/t'); return; }
  activeView = 'teacher'; setNav('t-home');
  var st = getStudentData(id), rd = readinessOf(id);
  var hist = st.history.slice().sort(function (a, b) { return (b.date || 0) - (a.date || 0); });
  var avg = hist.length ? Math.round(hist.reduce(function (a, x) { return a + (x.pct || 0); }, 0) / hist.length) : 0;
  var last = lastDateOf(id);
  var topicRows = SEC.topics3.items.map(function (it) {
    var p = st.progress[it.id], b = p && typeof p.best === 'number' ? p.best : null;
    return '<tr><td>' + esc(it.name) + '</td>' +
      '<td>' + (b === null ? '—' : b + ' / ' + it.qs.length) + '</td>' +
      '<td>' + (b === null ? '<span class="chip">Boshlanmagan</span>' : roleChip(pct(b, it.qs.length))) + '</td></tr>';
  }).join('');
  setHtml(app, '<a class="back-link" href="#/t">' + ic('back') + ' Talabalar</a>' +
    '<div class="page-head"><div><h1>' + esc(u.name) + '</h1><div class="sub">' + esc(u.group || 'Guruhsiz') + ' · ' + esc(ACTIVE.name) + ' nazorati</div></div>' + roleChip(rd.pct) + '</div>' +
    '<div class="stats-grid">' +
      '<div class="stat-box"><b>' + rd.pct + '%</b><span>tayyorlik</span></div>' +
      '<div class="stat-box"><b>' + hist.length + '</b><span>urinish</span></div>' +
      '<div class="stat-box"><b>' + avg + '%</b><span>o‘rtacha natija</span></div>' +
      '<div class="stat-box"><b>' + (st.examBest == null ? '—' : st.examBest + '%') + '</b><span>imtihon eng yaxshi</span></div>' +
      '<div class="stat-box"><b>' + (last ? fmtDate(last) : '—') + '</b><span>oxirgi faollik</span></div>' +
    '</div>' +
    '<div class="panel"><div class="panel-head"><h2>Tayyorlik</h2><span class="chip acc">' + rd.best + ' / ' + rd.total + ' savol</span></div>' +
      '<div class="pbar big"><i style="width:' + rd.pct + '%"></i></div>' +
      '<p class="hint">Mavzu testlaridagi eng yaxshi natijalar asosida hisoblanadi. 100% — barcha ' + rd.total + ' savol bo‘yicha eng yaxshi natija.</p></div>' +
    '<div class="panel"><div class="panel-head"><h2>Test natijalari</h2><span class="chip">' + hist.length + ' ta</span></div>' +
      attemptTableHtml(hist.map(function (x) { return { user: u, h: x }; }), false) + '</div>' +
    '<div class="panel"><div class="panel-head"><h2>Mavzular bo‘yicha</h2></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>Mavzu</th><th>Natija</th><th>Foiz</th></tr></thead><tbody>' + topicRows + '</tbody></table></div></div>');
}
/* ---------- Ustoz > Mavzular ---------- */
function topicSelectHtml(currentTid) {
  return TOPIC_SEC.items.map(function (it) {
    return '<option value="' + esc(it.id) + '"' + (it.id === currentTid ? ' selected' : '') + '>' +
      esc(it.name) + ' (' + it.qs.length + ' ta savol)</option>';
  }).join('');
}
function topicFlagsHtml(tid) {
  var stats = topicMoveStats(), inn = stats.inn[tid] || 0, out = stats.out[tid] || 0, cin = stats.copyIn[tid] || 0;
  return (inn ? '<span class="chip warn">+' + inn + ' kirgan</span>' : '') +
    (out ? '<span class="chip">−' + out + ' chiqqan</span>' : '') +
    (cin ? '<span class="chip copy">+' + cin + ' nusxa</span>' : '');
}
function resetMovesBtnHtml(total) {
  return total ? '<button type="button" class="btn btn-sm btn-danger" data-action="t-reset-moves">' + ic('refresh') + ' Barcha o‘zgarishlarni bekor qilish (' + total + ')</button>' : '';
}
function syncTeacherTopicChrome(tid) {
  var meta = ITEM[tid];
  if (!meta || meta.sec !== 'topics3') return;
  var it = meta.item;
  var sub = document.getElementById('t-topic-sub');
  if (sub) sub.textContent = T(it.qs.length + ' ta savol · Savolni ko‘rib, nusxalang yoki boshqa mavzuga o‘tkazing');
  var flags = document.getElementById('t-topic-flags');
  if (flags) setHtml(flags, topicFlagsHtml(tid));
  var list = document.getElementById('t-item-list');
  if (list) setHtml(list, teacherTopicListHtml(tid));
}
function syncTeacherTopicsChrome() {
  var stats = topicMoveStats();
  var b = document.getElementById('t-moved-stat');
  if (b) b.textContent = stats.total;
  var c = document.getElementById('t-copied-stat');
  if (c) c.textContent = stats.copies;
  var slot = document.getElementById('t-topics-reset-slot');
  if (slot) setHtml(slot, resetMovesBtnHtml(stats.changes));
}
function afterTopicMove(qid) {
  var h = location.hash || '';
  if (h.indexOf('#/t/q/') === 0) { renderTeacherQuestion(qid); return; }
  if (h.indexOf('#/t/topics/') === 0 && curTeacherTopic) { syncTeacherTopicChrome(curTeacherTopic); return; }
  var box = document.getElementById('t-topic-results');
  if (box) setHtml(box, teacherTopicsBodyHtml());
  syncTeacherTopicsChrome();
}
function teacherQuestionCardHtml(qid, curTid, index, terms) {
  var r = Q[qid];
  var cm = ITEM[curTid];
  var cur = cm && cm.sec === 'topics3' ? cm.item : currentTopicOf(qid);
  if (!r || !cur) return '';
  var moved = MOVES[qid] === cur.id;
  var copied = isCopyIn(qid, cur.id);
  var origMeta = ITEM[ORIG_TOPIC_OF[qid]];
  var orig = origMeta ? origMeta.item : null;
  var correct = r[2], img = r[3];
  var opts = r[1].map(function (o, j) {
    return '<div class="opt' + (j === correct ? ' right' : '') + '">' +
      '<span class="letter">' + 'ABCDE'[j] + '</span><span>' + esc(o) + '</span>' +
      (j === correct ? '<span class="q-correct-tag">To‘g‘ri javob</span>' : '') + '</div>';
  }).join('');
  return '<article class="tq-card' + (moved ? ' moved' : (copied ? ' copied' : '')) + '" data-qcard="' + esc(qid) + '" data-tid="' + esc(cur.id) + '">' +
    '<div class="tq-head">' +
      '<span class="tq-id">' + (index == null ? '#' + esc(qid) : index) + '</span>' +
      '<div class="tq-head-meta">' +
        '<span class="chip">Savol #' + esc(qid) + '</span>' +
        '<span class="chip acc">' + esc(cur.name) + '</span>' +
        (moved && orig ? '<span class="chip warn">ko‘chirilgan · asli: ' + esc(orig.name) + '</span>' : '') +
        (copied && orig ? '<span class="chip copy">nusxa · asli: ' + esc(orig.name) + '</span>' : '') +
        (img ? '<span class="chip">rasmli</span>' : '') +
      '</div>' +
    '</div>' +
    '<div class="tq-question">' + ((terms && terms.length) ? hl(r[0], terms) : esc(r[0])) + '</div>' +
    (img ? '<div class="q-img tq-q-img"><img src="' + esc(img) + '" alt="Savol rasmi" loading="lazy" onerror="this.parentNode.classList.add(\'img-fail\');this.remove()"></div>' : '') +
    '<div class="opts static compact">' + opts + '</div>' +
    '<div class="tq-move-row">' +
      '<span class="tq-move-label">Mavzuni almashtirish:</span>' +
      '<select class="select t-move-select" data-qid="' + esc(qid) + '" aria-label="Savol mavzusi">' + topicSelectHtml(cur.id) + '</select>' +
      '<button type="button" class="btn btn-copy btn-sm" data-action="t-copy-q" data-qid="' + esc(qid) + '" data-tid="' + esc(cur.id) + '">' + ic('plus') + ' Nusxalash</button>' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="t-move-q" data-qid="' + esc(qid) + '" data-tid="' + esc(cur.id) + '">' + ic('arrow') + ' O‘tkazish</button>' +
      (moved ? '<button type="button" class="btn btn-sm" data-action="t-reset-q" data-qid="' + esc(qid) + '" data-tid="' + esc(cur.id) + '">' + ic('refresh') + ' Asl mavzuga qaytarish</button>' : '') +
      (copied ? '<button type="button" class="btn btn-sm" data-action="t-remove-copy" data-qid="' + esc(qid) + '" data-tid="' + esc(cur.id) + '">' + ic('x') + ' Nusxani olib tashlash</button>' : '') +
    '</div>' +
  '</article>';
}
function teacherTopicsBodyHtml() {
  var q = norm(teacherTopicQ).trim();
  if (q) {
    var terms = q.split(/\s+/).filter(Boolean), hits = [];
    TOPIC_SEC.items.forEach(function (it) {
      it.qs.forEach(function (qid) {
        var r = Q[qid], n = norm(r[0] + ' ' + r[1].join(' ')), ok = true;
        terms.forEach(function (t) { if (n.indexOf(t) < 0) ok = false; });
        if (ok) hits.push({ qid: qid, it: it });
      });
    });
    if (!hits.length) return '<p class="ph">Savol topilmadi. Boshqa so‘z bilan qidirib ko‘ring.</p>';
    var shown = hits.slice(0, 50);
    return '<div class="search-meta"><span><b>' + hits.length + '</b> ta savol topildi</span>' +
      (hits.length > 50 ? '<span>Birinchi 50 tasi ko‘rsatilgan</span>' : '') + '</div>' +
      '<div class="tq-list">' + shown.map(function (x) {
        return teacherQuestionCardHtml(x.qid, x.it.id, null, terms);
      }).join('') + '</div>';
  }
  var stats = topicMoveStats();
  var h = '<div class="cards">';
  TOPIC_SEC.items.forEach(function (it, i) {
    var inn = stats.inn[it.id] || 0, out = stats.out[it.id] || 0, cin = stats.copyIn[it.id] || 0;
    var fp = [];
    if (inn) fp.push('+' + inn + ' kirgan');
    if (out) fp.push('−' + out + ' chiqqan');
    if (cin) fp.push('+' + cin + ' nusxa');
    var flags = fp.length ? fp.join(' · ') : 'O‘zgarishsiz';
    h += '<button type="button" class="card topic-card" data-action="t-open-topic" data-tid="' + esc(it.id) + '">' +
      '<div class="topic-top"><span class="item-no">' + (i + 1) + '</span>' +
        '<span class="chip">' + it.qs.length + ' ta savol</span></div>' +
      '<h3>' + esc(it.name) + '</h3>' +
      '<div class="card-foot"><span>' + flags + '</span><span class="arrow">Savollar →</span></div>' +
    '</button>';
  });
  return h + '</div>';
}
function renderTeacherTopics() {
  activeView = 'teacher'; setNav('t-topics');
  teacherTopicQ = '';
  var stats = topicMoveStats();
  setHtml(app, '<div class="page-head"><div><h1>Mavzular</h1>' +
      '<div class="sub">Har bir mavzu savollarini to‘liq ko‘ring, kerak bo‘lsa boshqa mavzuga o‘tkazing yoki nusxalang. O‘zgartirishlar avtomatik saqlanadi.</div></div>' +
      '<span id="t-topics-reset-slot">' + resetMovesBtnHtml(stats.changes) + '</span>' +
    '</div>' +
    '<div class="stats-grid">' +
      '<div class="stat-box"><b>' + TOPIC_SEC.items.length + '</b><span>mavzu</span></div>' +
      '<div class="stat-box"><b>' + ((DATA.meta && DATA.meta.total) || ALL_IDS.length) + '</b><span>savol</span></div>' +
      '<div class="stat-box"><b id="t-moved-stat">' + stats.total + '</b><span>ko‘chirilgan savol</span></div>' +
      '<div class="stat-box"><b id="t-copied-stat">' + stats.copies + '</b><span>nusxalangan savol</span></div>' +
    '</div>' +
    '<div class="toolbar"><div class="searchbox">' + ic('search') +
      '<input id="t-topic-q" class="input" type="search" placeholder="Savol matni bo‘yicha qidirish..." value="' + esc(teacherTopicQ) + '" autocomplete="off"></div></div>' +
    '<div id="t-topic-results">' + teacherTopicsBodyHtml() + '</div>');
}
function teacherTopicListHtml(tid) {
  var meta = ITEM[tid];
  if (!meta || meta.sec !== 'topics3') return '<p class="ph">Mavzu topilmadi.</p>';
  var it = meta.item, total = it.qs.length;
  var f = norm(teacherTopicFilter).trim(), terms = f.split(/\s+/).filter(Boolean);
  var cards = [];
  it.qs.forEach(function (qid, i) {
    var r = Q[qid], n = norm(r[0] + ' ' + r[1].join(' ')), ok = true;
    terms.forEach(function (t) { if (n.indexOf(t) < 0) ok = false; });
    if (!ok) return;
    cards.push(teacherQuestionCardHtml(qid, tid, i + 1, terms));
  });
  if (!cards.length) return '<p class="ph">' + (total === 0 ? 'Bu mavzuda hozir savol yo‘q — barchasi boshqa mavzuga o‘tkazilgan.' : 'Savol topilmadi.') + '</p>';
  return '<div class="search-meta"><span><b>' + cards.length + '</b> ta savol' + (f ? ' (jami ' + total + ')' : '') + '</span>' +
    '<span>Kerakli mavzuni tanlab «Nusxalash» yoki «O‘tkazish» tugmasini bosing</span></div>' +
    '<div class="tq-list">' + cards.join('') + '</div>';
}
function renderTeacherTopic(tid) {
  var meta = ITEM[tid];
  if (!meta || meta.sec !== 'topics3') { location.replace('#/t/topics'); return; }
  curTeacherTopic = tid;
  teacherTopicFilter = '';
  activeView = 'teacher'; setNav('t-topics');
  var it = meta.item;
  setHtml(app, '<a class="back-link" href="#/t/topics">' + ic('back') + ' Mavzular</a>' +
    '<div class="page-head"><div><h1>' + esc(it.name) + '</h1>' +
      '<div class="sub" id="t-topic-sub">' + it.qs.length + ' ta savol · Savolni ko‘rib, nusxalang yoki boshqa mavzuga o‘tkazing</div></div>' +
      '<div class="topic-flags" id="t-topic-flags">' + topicFlagsHtml(tid) + '</div>' +
    '</div>' +
    '<div class="toolbar"><div class="searchbox">' + ic('search') +
      '<input id="t-item-filter" class="input" type="search" placeholder="Shu mavzudagi savollar ichidan qidirish..." autocomplete="off"></div></div>' +
    '<div id="t-item-list">' + teacherTopicListHtml(tid) + '</div>');
}
function renderTeacherQuestion(qid) {
  if (!Q[qid]) { location.replace('#/t/topics'); return; }
  var cur = currentTopicOf(qid);
  if (!cur) { location.replace('#/t/topics'); return; }
  activeView = 'teacher'; setNav('t-topics');
  var origTid = ORIG_TOPIC_OF[qid], orig = ITEM[origTid] ? ITEM[origTid].item : null;
  var moved = !!MOVES[qid], r = Q[qid], opts = r[1], correct = r[2], img = r[3];
  var idx = cur.qs.indexOf(qid), total = cur.qs.length;
  var prevQid = idx > 0 ? cur.qs[idx - 1] : null;
  var nextQid = idx >= 0 && idx < total - 1 ? cur.qs[idx + 1] : null;
  var optsHtml = opts.map(function (o, j) {
    return '<div class="opt' + (j === correct ? ' right' : '') + '">' +
      '<span class="letter">' + 'ABCDE'[j] + '</span><span>' + esc(o) + '</span>' +
      (j === correct ? '<span class="q-correct-tag">To‘g‘ri javob</span>' : '') + '</div>';
  }).join('');
  setHtml(app, '<a class="back-link" href="#/t/topics/' + esc(cur.id) + '">' + ic('back') + ' ' + esc(cur.name) + ' savollari</a>' +
    '<div class="page-head"><div><h1>Savol #' + esc(qid) + '</h1>' +
      '<div class="sub">Joriy mavzu: ' + esc(cur.name) + ' · ' + (idx + 1) + ' / ' + total + '</div></div>' +
      '<span class="chip ' + (moved ? 'warn' : 'acc') + '">' + (moved ? 'Mavzusi o‘zgartirilgan' : 'Asl mavzusida') + '</span></div>' +
    '<div class="q-card teach-q">' +
      '<div class="q-meta"><span class="chip acc">Mavzu: ' + esc(cur.name) + '</span>' +
        '<span class="chip">Savol #' + esc(qid) + '</span>' + (img ? '<span class="chip">rasmli</span>' : '') + '</div>' +
      '<div class="q-text">' + esc(r[0]) + '</div>' +
      (img ? '<div class="q-img"><img src="' + esc(img) + '" alt="Savol rasmi" loading="lazy" onerror="this.parentNode.classList.add(\'img-fail\');this.remove()"></div>' : '') +
      '<div class="opts static">' + optsHtml + '</div>' +
    '</div>' +
    '<div class="panel move-panel"><div class="panel-head"><h2>Mavzuni almashtirish yoki nusxalash</h2>' +
      '<span class="chip acc">Hozir: ' + esc(cur.name) + '</span></div>' +
      '<p class="muted">Agar savol boshqa mavzuga tegishli bo‘lsa, yangi mavzuni tanlab «Nusxalash» (ikkala mavzuda qoladi) yoki «O‘tkazish» (shu mavzudan o‘tadi) tugmasini bosing.</p>' +
      '<div class="form-row move-row">' +
        '<select id="t-move-select" class="select t-move-select">' + topicSelectHtml(cur.id) + '</select>' +
        '<button type="button" class="btn btn-copy" data-action="t-copy-q" data-qid="' + esc(qid) + '" data-tid="' + esc(cur.id) + '">' + ic('plus') + ' Nusxalash</button>' +
        '<button type="button" class="btn btn-primary" data-action="t-move-q" data-qid="' + esc(qid) + '" data-tid="' + esc(cur.id) + '">' + ic('arrow') + ' O‘tkazish</button>' +
        (moved ? '<button type="button" class="btn" data-action="t-reset-q" data-qid="' + esc(qid) + '" data-tid="' + esc(cur.id) + '">' + ic('refresh') + ' Asl mavzuga qaytarish</button>' : '') +
      '</div>' +
      '<p class="hint">Asl mavzusi: <b>' + esc(orig ? orig.name : '—') + '</b>' +
        (moved ? ' · Hozir «' + esc(cur.name) + '» mavzusida.' : '') + '</p>' +
    '</div>' +
    '<div class="q-nav">' +
      '<button type="button" class="btn btn-sm" data-action="t-open-q" data-qid="' + esc(prevQid || '') + '"' + (prevQid ? '' : ' disabled') + '>← Oldingi</button>' +
      '<span class="chip">' + (idx + 1) + ' / ' + total + ' savol</span>' +
      '<button type="button" class="btn btn-sm" data-action="t-open-q" data-qid="' + esc(nextQid || '') + '"' + (nextQid ? '' : ' disabled') + '>Keyingi →</button>' +
    '</div>');
}
function resultsListHtml() {
  var rows = allAttempts();
  if (resFilter.student) rows = rows.filter(function (x) { return x.user.id === resFilter.student; });
  var q = norm(resFilter.q).trim();
  if (q) rows = rows.filter(function (x) { return norm(x.user.name + ' ' + (x.user.group || '') + ' ' + x.h.title).indexOf(q) >= 0; });
  return '<div class="search-meta"><span><b>' + rows.length + '</b> ta urinish</span><span>Eng yangilari yuqorida</span></div>' +
    attemptTableHtml(rows, true);
}
function renderResultsPage(admin) {
  activeView = admin ? 'admin' : 'teacher';
  setNav(admin ? 'a-results' : 't-results');
  var opts = '<option value="">Barcha talabalar</option>' + studentsList().map(function (u) {
    return '<option value="' + esc(u.id) + '"' + (resFilter.student === u.id ? ' selected' : '') + '>' + esc(u.name) + (u.group ? ' · ' + esc(u.group) : '') + '</option>';
  }).join('');
  setHtml(app, '<div class="page-head"><div><h1>Natijalar</h1><div class="sub">Qaysi talaba qaysi testni qachon va necha foiz bajargani</div></div></div>' +
    '<div class="toolbar">' +
      '<div class="searchbox">' + ic('search') + '<input id="res-q" class="input" type="search" placeholder="Talaba, guruh yoki test nomi..." value="' + esc(resFilter.q) + '" autocomplete="off"></div>' +
      '<select id="res-student" class="select">' + opts + '</select>' +
    '</div>' +
    '<div id="res-list">' + resultsListHtml() + '</div>');
}
function renderTeacherResults() { renderResultsPage(false); }
function teacherRoute(parts) {
  if (parts[0] !== 't') { location.replace('#/t'); return; }
  if (parts[1] === 'results') { renderTeacherResults(); return; }
  if (parts[1] === 'topics') {
    if (parts[2]) { renderTeacherTopic(parts[2]); return; }
    renderTeacherTopics(); return;
  }
  if (parts[1] === 'q' && parts[2]) { renderTeacherQuestion(parts[2]); return; }
  if (parts[1] === 's' && parts[2]) { renderTeacherStudent(parts[2]); return; }
  renderTeacherHome();
}
function usersTableHtml() {
  var h = '<div class="table-wrap"><table class="table"><thead><tr>' +
    '<th>F.I.Sh.</th><th>Rol</th><th>Guruh</th><th>Tayyorlik</th><th>Urinish</th><th></th></tr></thead><tbody>';
  DB.users.forEach(function (u) {
    var isSt = u.role === 'student';
    var rd = isSt ? readinessOf(u.id) : null;
    var cnt = isSt ? getStudentData(u.id).history.length : null;
    h += '<tr>' +
      '<td><b>' + esc(u.name) + '</b></td>' +
      '<td>' + (isSt ? '<span class="chip acc">Talaba</span>' : '<span class="chip ok">Ustoz</span>') + '</td>' +
      '<td>' + esc(u.group || '—') + '</td>' +
      '<td>' + (isSt ? roleChip(rd.pct) : '—') + '</td>' +
      '<td>' + (isSt ? cnt : '—') + '</td>' +
      '<td class="right actions-cell">' +
        '<button type="button" class="btn btn-sm" data-action="admin-edit-user" data-id="' + esc(u.id) + '" title="Tahrirlash">' + ic('edit') + '</button>' +
        (isSt ? '<button type="button" class="btn btn-sm" data-action="admin-reset-user" data-id="' + esc(u.id) + '" title="Natijalarni tozalash">' + ic('refresh') + '</button>' : '') +
        '<button type="button" class="btn btn-sm btn-danger" data-action="admin-del-user" data-id="' + esc(u.id) + '" title="O‘chirish">' + ic('trash') + '</button>' +
      '</td></tr>';
  });
  return h + '</tbody></table></div>';
}
function renderAdminHome() {
  activeView = 'admin'; setNav('a-home');
  var sts = studentsList(), tchs = teachersList(), atts = allAttempts();
  var avg = sts.length ? Math.round(sts.reduce(function (a, u) { return a + readinessOf(u.id).pct; }, 0) / sts.length) : 0;
  setHtml(app, '<div class="page-head"><div><h1>Admin paneli</h1><div class="sub">Foydalanuvchilar, natijalar va tizim boshqaruvi</div></div></div>' +
    '<div class="stats-grid">' +
      '<div class="stat-box"><b>' + sts.length + '</b><span>talaba</span></div>' +
      '<div class="stat-box"><b>' + tchs.length + '</b><span>ustoz</span></div>' +
      '<div class="stat-box"><b>' + avg + '%</b><span>o‘rtacha tayyorlik</span></div>' +
      '<div class="stat-box"><b>' + atts.length + '</b><span>test urinishi</span></div>' +
    '</div>' +
    '<div class="cards">' +
      '<a class="card" href="#/a/users"><span class="card-ico">' + ic('users') + '</span><h3>Foydalanuvchilar</h3><p>Talaba va ustozlarni qo‘shish, tahrirlash, natijalarini tozalash.</p><div class="card-foot"><span>' + DB.users.length + ' ta profil</span><span class="arrow">Kirish →</span></div></a>' +
      '<a class="card" href="#/a/results"><span class="card-ico">' + ic('clipboard') + '</span><h3>Natijalar</h3><p>Barcha talabalarning test urinishlari: sana, test, foiz.</p><div class="card-foot"><span>' + atts.length + ' ta urinish</span><span class="arrow">Kirish →</span></div></a>' +
      '<a class="card" href="#/a/settings"><span class="card-ico">' + ic('settings') + '</span><h3>Sozlamalar</h3><p>Admin paroli, eksport/import va natijalarni tozalash.</p><div class="card-foot"><span>Tizim</span><span class="arrow">Kirish →</span></div></a>' +
    '</div>' +
    '<div class="panel" style="margin-top:18px"><div class="panel-head"><h2>So‘nggi urinishlar</h2><a class="chip acc" href="#/a/results">Barchasi →</a></div>' +
      attemptTableHtml(atts.slice(0, 10), true) + '</div>');
}
function renderAdminUsers() {
  activeView = 'admin'; setNav('a-users');
  setHtml(app, '<div class="page-head"><div><h1>Foydalanuvchilar</h1><div class="sub">Talaba va ustoz profillarini boshqarish</div></div></div>' +
    '<div class="panel"><div class="panel-head"><h2>Yangi foydalanuvchi</h2><span class="chip">' + ic('plus') + ' qo‘shish</span></div>' +
      '<div class="form-row">' +
        '<input id="new-name" class="input no-ico" placeholder="Ism va familiya" autocomplete="off">' +
        '<select id="new-role" class="select"><option value="student">Talaba</option><option value="teacher">Ustoz</option></select>' +
        '<input id="new-group" class="input no-ico" placeholder="Guruh (ixtiyoriy)" autocomplete="off">' +
        '<button type="button" class="btn btn-primary" data-action="admin-add-user">' + ic('plus') + ' Qo‘shish</button>' +
      '</div>' +
      '<p class="hint">Guruh nomi ustoz panelida talabalarni filtrlash uchun ishlatiladi.</p>' +
    '</div>' +
    '<div class="panel"><div class="panel-head"><h2>Profillar</h2><span class="chip">' + DB.users.length + ' ta</span></div>' + usersTableHtml() + '</div>');
}
function renderAdminResults() { renderResultsPage(true); }
function renderAdminSettings() {
  activeView = 'admin'; setNav('a-settings');
  setHtml(app, '<div class="page-head"><div><h1>Sozlamalar</h1><div class="sub">Admin paroli, ma’lumotlarni ko‘chirish va tozalash</div></div></div>' +
    '<div class="panel"><h2>Admin paroli</h2><p class="muted">Rejim tanlash ekranida Admin bo‘limiga kirish uchun ishlatiladi.</p>' +
      '<div class="form-row"><input id="admin-pin-new" class="input no-ico" type="text" placeholder="Yangi parol (kamida 3 belgi)" autocomplete="new-password">' +
      '<button type="button" class="btn btn-primary" data-action="admin-save-pin">Saqlash</button></div>' +
      (DB.adminPin === 'admin' ? '<p class="hint">Hozirgi parol boshlang‘ich holatda: <b data-raw>admin</b></p>' : '') +
    '</div>' +
    '<div class="panel"><h2>Eksport / import</h2><p class="muted">Barcha profillar, natijalar, savol o‘tkazmalari va nusxalari bitta JSON faylda saqlanadi. Boshqa kompyuterga ko‘chirish yoki zaxira uchun ishlatiladi.</p>' +
      '<div class="form-row"><button type="button" class="btn" data-action="admin-export">' + ic('download') + ' Eksport qilish</button>' +
      '<label class="btn" for="admin-import">' + ic('upload') + ' Import qilish</label>' +
      '<input id="admin-import" type="file" accept="application/json,.json" hidden></div>' +
      '<p class="hint">Import mavjud profillarni va natijalarni almashtiradi. Faylda savol o‘tkazmalari va nusxalari bo‘lsa, ular ham yuklanadi. Hozirda <b>' + topicMoveStats().total + '</b> ta savol boshqa mavzuga o‘tkazilgan, <b>' + topicMoveStats().copies + '</b> ta nusxa qo‘shilgan (Ustoz → Mavzular bo‘limida boshqariladi). Avval eksport qilib zaxira olish tavsiya etiladi.</p>' +
    '</div>' +
    '<div class="panel"><h2>Natijalarni tozalash</h2><p class="muted">Barcha talabalarning progressi, natijalar tarixi va xatolari o‘chiriladi. Profillar saqlanadi.</p>' +
      '<button type="button" class="btn btn-danger" data-action="admin-clear-results">' + ic('trash') + ' Barcha natijalarni tozalash</button></div>' +
    '<div class="panel"><h2>Ma’lumot qayerda saqlanadi?</h2><p class="muted">Barcha profillar va natijalar shu brauzerning <b>localStorage</b> xotirasida saqlanadi. Sayt to‘liq offline ishlaydi; internet talab qilinmaydi. Boshqa kompyuterda ko‘rish uchun eksport/importdan foydalaning.</p></div>');
}
function addUser() {
  var nameEl = document.getElementById('new-name'), roleEl = document.getElementById('new-role'), groupEl = document.getElementById('new-group');
  var name = nameEl ? nameEl.value.trim() : '';
  var role = roleEl ? roleEl.value : 'student';
  var group = groupEl ? groupEl.value.trim() : '';
  if (!name) { toast('Ism va familiyani kiriting'); if (nameEl) nameEl.focus(); return; }
  var u = { id: newId(role === 'student' ? 'stu_' : 'tea_'), name: name, role: role, group: group };
  DB.users.push(u);
  if (role === 'student') DB.data[u.id] = emptyStore();
  saveDB(); toast('Foydalanuvchi qo‘shildi'); renderAdminUsers();
}
function editUser(id) {
  var u = userById(id); if (!u) return;
  var name = askPrompt('Ism va familiya:', u.name);
  if (name === null) return;
  name = name.trim();
  if (!name) { toast('Ism bo‘sh bo‘lmasligi kerak'); return; }
  u.name = name;
  if (u.role === 'student') {
    var group = askPrompt('Guruh:', u.group || '');
    if (group !== null) u.group = group.trim();
  }
  saveDB(); toast('Saqlandi'); renderAdminUsers();
}
function deleteUser(id) {
  var u = userById(id); if (!u) return;
  if (!askConfirm('«' + u.name + '» o‘chirilsinmi? Uning natijalari ham o‘chiriladi.')) return;
  DB.users = DB.users.filter(function (x) { return x.id !== id; });
  delete DB.data[id];
  saveDB(); toast('O‘chirildi'); renderAdminUsers();
}
function resetUser(id) {
  var u = userById(id); if (!u) return;
  if (!askConfirm('«' + u.name + '» natijalari va progressi tozalansinmi?')) return;
  DB.data[id] = emptyStore();
  saveDB(); toast('Natijalar tozalandi'); renderAdminUsers();
}
function saveAdminPin() {
  var el = document.getElementById('admin-pin-new');
  var val = el ? el.value.trim() : '';
  if (val.length < 3) { toast('Parol kamida 3 belgidan iborat bo‘lsin'); if (el) el.focus(); return; }
  DB.adminPin = val; saveDB(); toast('Admin paroli yangilandi');
  if (el) el.value = '';
  renderAdminSettings();
}
function exportDB() {
  var data = { app: 'AvtoZiyo offline', exportedAt: new Date().toISOString(), users: DB.users, data: DB.data, topicMoves: DB.topicMoves || MOVES || {}, topicCopies: DB.topicCopies || COPIES || {} };
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  var d = new Date();
  a.href = url;
  a.download = 'avtoziyo-natijalar-' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
}
function importDB(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function () {
    var obj;
    try { obj = JSON.parse(reader.result); } catch (e) { toast('Fayl noto‘g‘ri JSON'); return; }
    if (!obj || !Array.isArray(obj.users) || !obj.data || typeof obj.data !== 'object') {
      toast('Fayl formati mos emas'); return;
    }
    if (!askConfirm('Import qilinsinmi? Mavjud profillar va natijalar almashtiriladi. Faylda savol o‘tkazmalari va nusxalari bo‘lsa, ular ham yuklanadi.')) return;
    DB.users = obj.users.filter(function (u) { return u && u.id && u.name && (u.role === 'teacher' || u.role === 'student' || u.role === 'admin'); });
    DB.data = {};
    DB.users.forEach(function (u) {
      if (u.role === 'student') DB.data[u.id] = normalizeStore(obj.data[u.id]);
    });
    if (obj.topicMoves && typeof obj.topicMoves === 'object' && !Array.isArray(obj.topicMoves)) MOVES = normalizeMoves(obj.topicMoves);
    if (obj.topicCopies && typeof obj.topicCopies === 'object' && !Array.isArray(obj.topicCopies)) COPIES = normalizeCopies(obj.topicCopies, MOVES);
    MOVES = normalizeMoves(MOVES);
    COPIES = normalizeCopies(COPIES, MOVES);
    DB.topicMoves = MOVES;
    DB.topicCopies = COPIES;
    rebuildTopics();
    saveDB(); toast('Import yakunlandi'); renderAdminSettings();
  };
  reader.onerror = function () { toast('Faylni o‘qishda xatolik'); };
  reader.readAsText(file);
}
function clearAllResults() {
  if (!askConfirm('Barcha talabalarning natijalari va progressi o‘chirilsinmi? Bu amalni qaytarib bo‘lmaydi.')) return;
  studentsList().forEach(function (u) { DB.data[u.id] = emptyStore(); });
  saveDB(); toast('Barcha natijalar tozalandi'); renderAdminSettings();
}
function adminRoute(parts) {
  if (parts[0] !== 'a') { location.replace('#/a'); return; }
  if (parts[1] === 'users') { renderAdminUsers(); return; }
  if (parts[1] === 'results') { renderAdminResults(); return; }
  if (parts[1] === 'settings') { renderAdminSettings(); return; }
  renderAdminHome();
}

/* ---------- Events ---------- */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-action]');
  if (!el) return;
  var a = el.getAttribute('data-action');
  if (a === 'opt') { choose(+el.getAttribute('data-j')); }
  else if (a === 'next') { nextQ(); }
  else if (a === 'prev') { prevQ(); }
  else if (a === 'jump') { jumpQ(+el.getAttribute('data-i')); }
  else if (a === 'finish') { askFinish(); }
  else if (a === 'exit-quiz') { exitQuiz(); }
  else if (a === 'toggle-left-sidebar') { 
    var sidebar = document.getElementById('quiz-sidebar-left');
    if (sidebar) sidebar.classList.toggle('open'); 
  }
  else if (a === 'goto-unanswered') {
    if (!session) return;
    var unansweredIdx = session.answers.findIndex(function (x) { return x === null; });
    if (unansweredIdx >= 0) { jumpQ(unansweredIdx); }
    else { toast('Barcha savollarga javob berilgan'); }
    var sidebar = document.getElementById('quiz-sidebar-left');
    if (sidebar && window.innerWidth <= 1024) sidebar.classList.remove('open');
  }
  else if (a === 'bookmark') { 
    // Future: bookmark functionality
    toast('Belgilash funksiyasi yaqin orada qo‘shiladi'); 
  }
  else if (a === 'finish-quiz') { askFinish(); }
  else if (a === 'report-error') { 
    toast('Xatolik xabari yuborish funksiyasi yaqin orada qo‘shiladi'); 
  }
  else if (a === 'fullscreen') { 
    window.AvtoZiyo.toggleFullscreen();
  }
  else if (a === 'test-settings') { 
    var setPanel = document.getElementById('op-settings');
    if (setPanel) {
      var willOpen = setPanel.hasAttribute('hidden');
      if (willOpen) setPanel.removeAttribute('hidden'); else setPanel.setAttribute('hidden', '');
      var setToggles = document.querySelectorAll('.op-set-toggle');
      for (var sti = 0; sti < setToggles.length; sti++) setToggles[sti].setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }
  }
  else if (a === 'set-weight') {
    var wv = el.getAttribute('data-v');
    if (/^(400|600|800)$/.test(wv)) { QUIZ_PREFS.w = wv; saveQuizPrefs(); applyQuizPrefs(); }
  }
  else if (a === 'set-size') {
    var sv = el.getAttribute('data-v');
    if (/^(small|medium|large)$/.test(sv)) { QUIZ_PREFS.s = sv; saveQuizPrefs(); applyQuizPrefs(); }
  }
  else if (a === 'start-item') { e.preventDefault(); startPractice(el.getAttribute('data-tid')); }
  else if (a === 'start-exam') { e.preventDefault(); startExam(); }
  else if (a === 'start-wrong') { e.preventDefault(); startWrongQuiz(null); }
  else if (a === 'retry') { e.preventDefault(); retry(); }
  else if (a === 'retry-wrong') { e.preventDefault(); if (lastResult) startWrongQuiz(lastResult.wrongQids); }
  else if (a === 'search-more') { search.shown += 20; renderSearchResults(); }
  else if (a === 'clear-history') {
    if (askConfirm('Barcha natijalar tarixi o‘chirilsinmi?')) { store.history = []; saveStore(); renderHistory(); }
  }
  else if (a === 'switch-mode') {
    if (session && !askConfirm('Rejimni almashtirasizmi? Joriy test javoblari saqlanmaydi.')) return;
    logout();
  }
  else if (a === 'role-pick') {
    var pickedRole = el.getAttribute('data-role') || 'home';
    if (pickedRole === 'admin') { enterAdmin(); return; }
    roleStep = pickedRole; window.scrollTo(0, 0); renderRoleSelect();
  }
  else if (a === 'role-back') { roleStep = 'home'; window.scrollTo(0, 0); renderRoleSelect(); }
  else if (a === 'pick-student') { enterStudent(el.getAttribute('data-id')); }
  else if (a === 'pick-teacher') { enterTeacher(el.getAttribute('data-id')); }
  else if (a === 'admin-login') { tryAdminLogin(); }
  else if (a === 'student-login') { tryStudentLogin(); }
  else if (a === 'student-register') { tryStudentRegister(); }
  else if (a === 'student-quick-add') {
    var qn = document.getElementById('quick-stu-name');
    var qg = document.getElementById('quick-stu-group');
    var nm = qn ? qn.value.trim() : '';
    if (!nm) { toast('Ism va familiyani kiriting'); if (qn) qn.focus(); return; }
    var qid = 'stu_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    DB.users.push({ id: qid, name: nm, role: 'student', group: qg ? qg.value.trim() : '' });
    DB.data[qid] = emptyStore();
    saveDB();
    toast('Profil yaratildi');
    enterStudent(qid);
  }
  else if (a === 'student-login-switch') { e.preventDefault(); roleStep = 'login'; window.scrollTo(0, 0); renderRoleSelect(); }
  else if (a === 'student-register-switch') { e.preventDefault(); roleStep = 'register'; window.scrollTo(0, 0); renderRoleSelect(); }
  else if (a === 'teacher-student') { e.preventDefault(); location.hash = '#/t/s/' + el.getAttribute('data-id'); }
  else if (a === 't-open-topic') { location.hash = '#/t/topics/' + el.getAttribute('data-tid'); }
  else if (a === 't-open-q') {
    var tqid = el.getAttribute('data-qid');
    if (tqid) location.hash = '#/t/q/' + tqid;
  }
  else if (a === 't-move-q' || a === 't-copy-q') {
    var tqid2 = el.getAttribute('data-qid');
    var tcard = el.closest ? el.closest('.tq-card') : null;
    var tsel = tcard ? tcard.querySelector('.t-move-select') : document.getElementById('t-move-select');
    if (!tsel || !tqid2) return;
    var tfrom = el.getAttribute('data-tid') || (tcard && tcard.getAttribute('data-tid'));
    if (!tfrom) tfrom = ((location.hash || '').indexOf('#/t/topics/') === 0 && curTeacherTopic) ? curTeacherTopic : baseTopicOf(tqid2);
    var ttarget = tsel.value;
    var ttargetName = ITEM[ttarget] && ITEM[ttarget].item ? ITEM[ttarget].item.name : '';
    var tres;
    if (a === 't-copy-q') {
      tres = applyTopicCopyFrom(tqid2, tfrom, ttarget);
      if (!tres.ok) {
        if (tres.code === 'same') toast('Savol allaqachon shu mavzuda');
        else if (tres.code === 'exists') toast('Savol «' + ttargetName + '» mavzusida allaqachon bor');
        return;
      }
      afterTopicMove(tqid2);
      toast('Savol «' + ttargetName + '» mavzusiga nusxalandi');
    } else {
      tres = applyTopicMoveFrom(tqid2, tfrom, ttarget);
      if (!tres.ok) {
        if (tres.code === 'same') toast('Savol allaqachon shu mavzuda');
        return;
      }
      afterTopicMove(tqid2);
      if (tres.code === 'restored') toast('Savol asl mavzusiga qaytarildi');
      else if (tres.code === 'moved-existing') toast('Savol «' + ttargetName + '» mavzusida bor — nusxa olib tashlandi');
      else toast('Savol «' + ttargetName + '» mavzusiga o‘tkazildi');
    }
  }
  else if (a === 't-reset-q' || a === 't-remove-copy') {
    var trq = el.getAttribute('data-qid');
    var trcard = el.closest ? el.closest('.tq-card') : null;
    var trfrom = el.getAttribute('data-tid') || (trcard && trcard.getAttribute('data-tid'));
    if (!trfrom) trfrom = ((location.hash || '').indexOf('#/t/topics/') === 0 && curTeacherTopic) ? curTeacherTopic : baseTopicOf(trq);
    if (trq && trfrom) {
      var trWasCopy = isCopyIn(trq, trfrom);
      if (applyTopicRestoreFrom(trq, trfrom)) {
        afterTopicMove(trq);
        toast(trWasCopy ? 'Nusxa olib tashlandi' : 'Savol asl mavzusiga qaytarildi');
      }
    }
  }
  else if (a === 't-reset-moves') {
    if (!askConfirm('Barcha savollar asl mavzulariga qaytarilsinmi? Qo‘shilgan nusxalar ham olib tashlanadi.')) return;
    resetAllTopicMoves();
    var ttRoot = document.getElementById('t-topic-results');
    if (ttRoot) setHtml(ttRoot, teacherTopicsBodyHtml());
    syncTeacherTopicsChrome();
    var ttItem = document.getElementById('t-item-list');
    if (ttItem && curTeacherTopic) {
      syncTeacherTopicChrome(curTeacherTopic);
    }
    toast('Barcha o‘zgarishlar bekor qilindi');
  }
  else if (a === 'admin-add-user') { addUser(); }
  else if (a === 'admin-edit-user') { editUser(el.getAttribute('data-id')); }
  else if (a === 'admin-del-user') { deleteUser(el.getAttribute('data-id')); }
  else if (a === 'admin-reset-user') { resetUser(el.getAttribute('data-id')); }
  else if (a === 'admin-save-pin') { saveAdminPin(); }
  else if (a === 'admin-export') { exportDB(); }
  else if (a === 'admin-clear-results') { clearAllResults(); }
  else if (a === 'img-close') { closeLightbox(true); }
});
/* Savol rasmini bosganda katta ko‘rinishda ochish (test, natija va o‘qituvchi ko‘rinishlarida) */
document.addEventListener('click', function (e) {
  if (!e.target || !e.target.closest) return;
  var lb = document.getElementById('op-lightbox');
  if (lb && !lb.hasAttribute('hidden')) return;
  var img = e.target.closest('.op-img-card img, .q-img img, .quiz-img img');
  var trigger = img ? (img.closest('.op-img-card') || img) : null;
  if (!img) {
    var card = e.target.closest('.op-img-card');
    if (card) { img = card.querySelector('img'); trigger = card; }
  }
  if (img) openLightbox(img.currentSrc || img.src, img.alt, trigger);
});
document.addEventListener('click', function (e) {
  var panel = document.getElementById('op-settings');
  if (!panel || panel.hasAttribute('hidden')) return;
  if (e.target && e.target.closest && (e.target.closest('#op-settings') || e.target.closest('[data-action="test-settings"]'))) return;
  panel.setAttribute('hidden', '');
  var toggles = document.querySelectorAll('.op-set-toggle');
  for (var i = 0; i < toggles.length; i++) toggles[i].setAttribute('aria-expanded', 'false');
});
document.addEventListener('input', function (e) {
  if (e.target.id === 'sec-filter' && curSection) {
    filters[curSection] = e.target.value;
    renderSectionItems(curSection);
  } else if (e.target.id === 'search-q') {
    search.q = e.target.value;
    clearTimeout(search.timer);
    search.timer = setTimeout(runSearch, 160);
  } else if (e.target.id === 'teacher-filter') {
    teacherFilter = e.target.value;
    var tbox = document.getElementById('teacher-list');
    if (tbox) setHtml(tbox, teacherRowsHtml());
  } else if (e.target.id === 'res-q') {
    resFilter.q = e.target.value;
    var rbox = document.getElementById('res-list');
    if (rbox) setHtml(rbox, resultsListHtml());
  } else if (e.target.id === 't-topic-q') {
    teacherTopicQ = e.target.value;
    clearTimeout(teacherTopicTimer);
    teacherTopicTimer = setTimeout(function () {
      var tbox2 = document.getElementById('t-topic-results');
      if (tbox2) setHtml(tbox2, teacherTopicsBodyHtml());
    }, 120);
  } else if (e.target.id === 't-item-filter') {
    teacherTopicFilter = e.target.value;
    var tlist = document.getElementById('t-item-list');
    if (tlist && curTeacherTopic) setHtml(tlist, teacherTopicListHtml(curTeacherTopic));
  }
});
document.addEventListener('change', function (e) {
  if (e.target.id === 'search-sec') { search.sec = e.target.value; runSearch(); }
  else if (e.target.id === 'res-student') {
    resFilter.student = e.target.value;
    var rbox = document.getElementById('res-list');
    if (rbox) setHtml(rbox, resultsListHtml());
  } else if (e.target.id === 'admin-import') {
    importDB(e.target.files && e.target.files[0]);
    e.target.value = '';
  }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target) {
    if (e.target.id === 'admin-pin') { e.preventDefault(); tryAdminLogin(); return; }
    if (e.target.id === 'new-name') { e.preventDefault(); addUser(); return; }
    if (e.target.id === 'student-login' || e.target.id === 'student-pass') { e.preventDefault(); tryStudentLogin(); return; }
    if (e.target.id === 'reg-name' || e.target.id === 'reg-group' || e.target.id === 'reg-login' || e.target.id === 'reg-pass' || e.target.id === 'reg-pass2') { e.preventDefault(); tryStudentRegister(); return; }
  }
  var lbEl = document.getElementById('op-lightbox');
  if (lbEl && !lbEl.hasAttribute('hidden')) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeLightbox(true); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') { e.preventDefault(); }
    return;
  }
  if (activeView !== 'quiz' || !session) return;
  var tag = (e.target && e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (e.key === 'Escape') {
    var escPanel = document.getElementById('op-settings');
    if (escPanel && !escPanel.hasAttribute('hidden')) {
      escPanel.setAttribute('hidden', '');
      var escToggles = document.querySelectorAll('.op-set-toggle');
      for (var esi = 0; esi < escToggles.length; esi++) escToggles[esi].setAttribute('aria-expanded', 'false');
      return;
    }
    if (window.AvtoZiyo.fullscreenMode) {
      window.AvtoZiyo.toggleFullscreen();
    }
    return;
  }
  if (e.key === 'ArrowLeft') { e.preventDefault(); prevQ(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); nextQ(); }
  else if (/^[1-5]$/.test(e.key)) {
    var j = +e.key - 1;
    if (j < Q[session.qids[session.idx]][1].length) choose(j);
  }
  else if (/^F[1-4]$/.test(e.key)) {
    e.preventDefault();
    var fj = +e.key.charAt(1) - 1;
    if (fj < Q[session.qids[session.idx]][1].length) choose(fj);
  }
});
window.addEventListener('hashchange', route);
document.addEventListener('fullscreenchange', function () {
  if (document.fullscreenElement || !window.AvtoZiyo || !window.AvtoZiyo.fullscreenMode) return;
  /* Brauzer to‘liq ekrandan chiqarildi (ESC yoki tizim tugmasi) */
  window.AvtoZiyo.fullscreenMode = false;
  var fc = document.querySelector('.quiz-container');
  if (fc) fc.classList.remove('fullscreen-mode');
  syncFullscreenUI();
});

/* init */
applyChrome();
var ft = document.getElementById('foot-total');
if (ft) ft.textContent = (DATA.meta && DATA.meta.total) ? DATA.meta.total : ALL_IDS.length;
var langSwitch = document.getElementById('lang-switch');
if (langSwitch) {
  langSwitch.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-lang]') : null;
    if (btn) setLang(btn.getAttribute('data-lang'));
  });
}
/* Sidebar toggle for mobile */
var menuToggle = document.getElementById('menu-toggle');
var sidebar = document.getElementById('sidebar');
function updateMenuToggle() {
  if (menuToggle) menuToggle.style.display = window.innerWidth <= 900 ? 'inline-flex' : 'none';
  if (sidebar && window.innerWidth > 900) sidebar.classList.remove('open');
}
updateMenuToggle();
window.addEventListener('resize', updateMenuToggle);
if (menuToggle && sidebar) {
  menuToggle.addEventListener('click', function () {
    var open = sidebar.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) {
    if (window.innerWidth <= 900 && sidebar.classList.contains('open')) {
      if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    }
  });
  /* Close sidebar when clicking a nav link on mobile */
  sidebar.addEventListener('click', function (e) {
    var link = e.target.closest('a[data-nav]');
    if (link && window.innerWidth <= 900) {
      sidebar.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}
window.AvtoZiyo = {
  latToCyr: latToCyr,
  cyrToLat: cyrToLat,
  getLang: function () { return LANG; },
  setLang: setLang,
  // Quiz functions for external access
  jumpQ: function (i) { jumpQ(i); },
  nextQ: function () { nextQ(); },
  prevQ: function () { prevQ(); },
  choose: function (j) { choose(j); },
  finishQuiz: function (auto) { finishQuiz(auto); },
  exitQuiz: function () { exitQuiz(); },
  gotoUnanswered: function () {
    if (!session) return;
    var unansweredIdx = session.answers.findIndex(function (x) { return x === null; });
    if (unansweredIdx >= 0) { jumpQ(unansweredIdx); }
    else { toast('Barcha savollarga javob berilgan'); }
    var sidebar = document.getElementById('quiz-sidebar-left');
    if (sidebar && window.innerWidth <= 1024) sidebar.classList.remove('open');
  },
  getSession: function () { return session; },
  getStore: function () { return store; },
  fullscreenMode: false,
  toggleFullscreen: function () {
    this.fullscreenMode = !this.fullscreenMode;
    var container = document.querySelector('.quiz-container');
    if (container) container.classList.toggle('fullscreen-mode', this.fullscreenMode);
    syncFullscreenUI();
    try {
      if (this.fullscreenMode) {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          var rq = document.documentElement.requestFullscreen();
          if (rq && rq.catch) rq.catch(function () {});
        }
        toast('To‘liq ekran rejimi. Chiqish uchun ESC yoki tugmani bosing.');
      } else if (document.fullscreenElement && document.exitFullscreen) {
        var ex = document.exitFullscreen();
        if (ex && ex.catch) ex.catch(function () {});
      }
    } catch (e) {}
  }
};
/* /admin manzili orqali kirilganda alohida admin panelga yoвЂnaltirish */
if (!ROLE && /\/admin\/?$/i.test(location.pathname)) {
  location.replace(location.pathname.replace(/\/+$/, '') + '.html' + location.search + location.hash);
  return;
}
route();

})();
