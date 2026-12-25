(function () {
'use strict';

/* ============================================================
   AvtoZiyo — Admin panel (alohida sahifa)
   Ma'lumotlar index.html bilan bir xil localStorage'da saqlanadi.
   ============================================================ */

var DB_KEY = 'avtoimtihon_offline_profiles_v1';
var LEGACY_KEY = 'avtoimtihon_offline_v1';
var DAY = 86400000;
var DATA = window.OFFLINE_DATA || {};
var ROLE_LABEL = { student: 'Talaba', teacher: 'Ustoz', admin: 'Administrator' };
var ROLE_ORDER = { admin: 0, teacher: 1, student: 2 };
var MODE_LABEL = { practice: 'Mashq', exam: 'Imtihon', wrong: 'Xatolar' };

var ICONS = {
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  settings: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  unlock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  crown: '<path d="M2 18h20l-2-9-5 4-3-7-3 7-5-4-2 9z"/><line x1="2" y1="21" x2="22" y2="21"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  check: '<polyline points="20 6 9 17 4 12"/>'
};

function ic(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function norm(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/[\u2018\u2019\u02BB\u02BC\u00B4`']/g, "'");
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function fmtDate(ts) { var d = new Date(ts); return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.' + d.getFullYear(); }
function fmtClock(ts) { var d = new Date(ts); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
function fmtWhen(ts) {
  if (!ts) return '—';
  var n = new Date();
  var day0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  if (ts >= day0) return 'Bugun, ' + fmtClock(ts);
  if (ts >= day0 - DAY) return 'Kecha, ' + fmtClock(ts);
  return fmtDate(ts);
}
function fmtDur(sec) {
  if (sec == null || isNaN(sec)) return '—';
  sec = Math.max(0, Math.round(sec));
  return Math.floor(sec / 60) + ':' + pad2(sec % 60);
}
function initials(name) {
  return String(name || '').trim().split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0).toUpperCase(); }).join('') || '?';
}
function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ---------- Saqlash (index.html bilan bir xil format) ---------- */
function emptyStore() {
  return { progress: {}, history: [], wrong: {}, examBest: null, schema: (DATA.meta && DATA.meta.schema) || 1 };
}
function normalizeStore(o) {
  o = o || {};
  return {
    progress: (o.progress && typeof o.progress === 'object') ? o.progress : {},
    history: Array.isArray(o.history) ? o.history : [],
    wrong: (o.wrong && typeof o.wrong === 'object') ? o.wrong : {},
    examBest: (typeof o.examBest === 'number' ? o.examBest : null),
    schema: (DATA.meta && DATA.meta.schema) || 1
  };
}
function normalizeUser(u) {
  if (u.role === 'student' && !u.login) { u.login = String(u.id).replace(/^stu_/, ''); u.password = '1234'; }
  if (u.role === 'teacher' && !u.login) { u.login = 'ustoz'; u.password = 'ustoz123'; }
  if (u.role === 'admin' && !u.login) { u.login = 'admin'; u.password = 'admin'; }
  if (typeof u.phone !== 'string') u.phone = '';
  if (typeof u.vipUntil !== 'number') u.vipUntil = 0;
  if (typeof u.lastSeen !== 'number') u.lastSeen = 0;
  u.blocked = !!u.blocked;
  return u;
}
function createDefaultDB() {
  var db = {
    version: 1,
    adminPin: 'admin',
    users: [
      { id: 'admin_1', name: 'Administrator', role: 'admin', group: '', login: 'admin', password: 'admin', phone: '', vipUntil: 0, blocked: false, lastSeen: 0 },
      { id: 'tea_ustoz', name: 'Ustoz', role: 'teacher', group: '', login: 'ustoz', password: 'ustoz123', phone: '', vipUntil: 0, blocked: false, lastSeen: 0 },
      { id: 'stu_talaba1', name: 'Talaba 1', role: 'student', group: '1-guruh', login: 'talaba1', password: '1234', phone: '', vipUntil: 0, blocked: false, lastSeen: 0 }
    ],
    data: {},
    topicMoves: {},
    topicCopies: {}
  };
  db.data.stu_talaba1 = emptyStore();
  try {
    var leg = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
    if (leg && typeof leg === 'object') db.data.stu_talaba1 = normalizeStore(leg);
  } catch (e) {}
  return db;
}
function loadDB() {
  try {
    var saved = JSON.parse(localStorage.getItem(DB_KEY) || 'null');
    if (saved && Array.isArray(saved.users)) {
      var users = saved.users.filter(function (u) {
        return u && u.id && u.name && (u.role === 'teacher' || u.role === 'student' || u.role === 'admin');
      }).map(normalizeUser);
      return {
        version: 1,
        adminPin: saved.adminPin || 'admin',
        users: users,
        data: (saved.data && typeof saved.data === 'object') ? saved.data : {},
        topicMoves: (saved.topicMoves && typeof saved.topicMoves === 'object' && !Array.isArray(saved.topicMoves)) ? saved.topicMoves : {},
        topicCopies: (saved.topicCopies && typeof saved.topicCopies === 'object' && !Array.isArray(saved.topicCopies)) ? saved.topicCopies : {}
      };
    }
  } catch (e) {}
  var db = createDefaultDB();
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {}
  return db;
}

var DB = loadDB();
function saveDB() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(DB)); }
  catch (e) { toast('Saqlashda xatolik: brauzer xotirasi to‘lgan bo‘lishi mumkin'); }
}
function userById(id) {
  for (var i = 0; i < DB.users.length; i++) { if (DB.users[i].id === id) return DB.users[i]; }
  return null;
}
function getStore(id) {
  if (!DB.data[id] || typeof DB.data[id] !== 'object') DB.data[id] = emptyStore();
  if (!Array.isArray(DB.data[id].history)) DB.data[id].history = [];
  return DB.data[id];
}
function isStudent(u) { return !!(u && u.role === 'student'); }
function historyOf(u) { return isStudent(u) ? getStore(u.id).history : []; }
function entryPct(h) {
  if (!h) return 0;
  if (typeof h.pct === 'number') return h.pct;
  if (h.total) return Math.round((h.correct || 0) / h.total * 100);
  return 0;
}
function avgPctOf(u) {
  if (!isStudent(u)) return null;
  var h = getStore(u.id).history;
  if (!h.length) return null;
  var sum = 0, cnt = 0;
  h.forEach(function (x) { if (x) { sum += entryPct(x); cnt++; } });
  return cnt ? Math.round(sum / cnt) : null;
}
function lastActivityOf(u) {
  var last = u.lastSeen || 0;
  if (isStudent(u)) {
    getStore(u.id).history.forEach(function (x) { if (x && x.date > last) last = x.date; });
  }
  return last;
}
function vipDays(u) {
  return (u.vipUntil && u.vipUntil > Date.now()) ? Math.ceil((u.vipUntil - Date.now()) / DAY) : 0;
}
function pctChip(p) {
  if (p == null) return '<span class="adm-muted">—</span>';
  var cls = p >= 80 ? 'ok' : (p >= 50 ? 'warn' : 'bad');
  return '<span class="adm-chip ' + cls + '">' + p + '%</span>';
}

function allAttempts() {
  var rows = [];
  DB.users.forEach(function (u) {
    if (!isStudent(u)) return;
    getStore(u.id).history.forEach(function (x) { if (x) rows.push({ user: u, h: x }); });
  });
  rows.sort(function (a, b) { return (b.h.date || 0) - (a.h.date || 0); });
  return rows;
}

/* ---------- State ---------- */
var state = { tab: 'users', userQ: '', userRole: 'all', resQ: '', resStudent: '', modal: null };
var toastTimer = null;
function toast(msg) {
  var el = document.getElementById('adm-toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.hidden = true; }, 2700);
}
function tabFromHash() {
  var h = location.hash.replace(/^#\/?/, '').split('?')[0];
  return (h === 'results' || h === 'settings') ? h : 'users';
}
function syncNav() {
  var links = document.querySelectorAll('.adm-nav a[data-tab]');
  for (var i = 0; i < links.length; i++) {
    links[i].classList.toggle('on', links[i].getAttribute('data-tab') === state.tab);
  }
}

/* ---------- Foydalanuvchilar ---------- */
function roleOptions(selected) {
  var opts = [
    ['all', 'Barcha rollar'],
    ['student', 'Talabalar'],
    ['teacher', 'Ustozlar'],
    ['admin', 'Administratorlar']
  ];
  return opts.map(function (o) {
    return '<option value="' + o[0] + '"' + (selected === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
  }).join('');
}
function filteredUsers() {
  var q = norm(state.userQ).trim();
  var list = DB.users.slice().sort(function (a, b) {
    return ((ROLE_ORDER[a.role] || 9) - (ROLE_ORDER[b.role] || 9)) || String(a.name).localeCompare(String(b.name), 'uz');
  });
  if (state.userRole !== 'all') list = list.filter(function (u) { return u.role === state.userRole; });
  if (q) {
    list = list.filter(function (u) {
      return norm([u.name, u.login, u.phone, u.group || '', ROLE_LABEL[u.role] || ''].join(' ')).indexOf(q) >= 0;
    });
  }
  return list;
}
function usersPageHtml() {
  return '<div class="adm-head-row">' +
      '<div><h2>' + ic('users') + ' Foydalanuvchilar <span class="adm-count">' + DB.users.length + '</span></h2>' +
        '<p>Hisoblarni qo‘shing, VIP bering, bloklang yoki tahrirlang</p></div>' +
      '<div class="adm-head-actions">' +
        '<button type="button" class="adm-btn adm-btn-ghost" data-act="new-admin">' + ic('shield') + ' Yangi administrator</button>' +
        '<button type="button" class="adm-btn adm-btn-ghost" data-act="new-teacher">' + ic('users') + ' Yangi ustoz</button>' +
        '<button type="button" class="adm-btn adm-btn-primary" data-act="new-user">' + ic('plus') + ' Yangi foydalanuvchi</button>' +
      '</div>' +
    '</div>' +
    '<div id="adm-users-stats"></div>' +
    '<div class="adm-toolbar">' +
      '<div class="adm-search">' + ic('search') + '<input id="adm-user-q" type="search" placeholder="Ism, login yoki telefon bo‘yicha qidirish..." value="' + esc(state.userQ) + '" autocomplete="off"></div>' +
      '<select id="adm-role-filter" class="adm-select" aria-label="Rol bo‘yicha filtr">' + roleOptions(state.userRole) + '</select>' +
    '</div>' +
    '<div id="adm-users-body"></div>';
}
function usersStatsHtml() {
  var st = 0, vip = 0, blocked = 0;
  DB.users.forEach(function (u) {
    if (isStudent(u)) st++;
    if (vipDays(u) > 0) vip++;
    if (u.blocked) blocked++;
  });
  return '<div class="adm-stats">' +
    '<div class="adm-stat cyan"><b>' + DB.users.length + '</b><span>Jami foydalanuvchilar</span></div>' +
    '<div class="adm-stat green"><b>' + st + '</b><span>Talabalar</span></div>' +
    '<div class="adm-stat gold"><b>' + vip + '</b><span>Faol VIP</span></div>' +
    '<div class="adm-stat red"><b>' + blocked + '</b><span>Bloklangan</span></div>' +
  '</div>';
}
function userRowHtml(u) {
  var st = isStudent(u), hist = historyOf(u), avg = avgPctOf(u), vd = vipDays(u), la = lastActivityOf(u), blocked = !!u.blocked;
  var roleCls = u.role === 'student' ? 'student' : (u.role === 'teacher' ? 'teacher' : 'admin');
  return '<tr' + (blocked ? ' class="adm-row-blocked"' : '') + '>' +
    '<td><div class="adm-user">' +
      '<span class="adm-ava ' + roleCls + '">' + esc(initials(u.name)) + '</span>' +
      '<div><b>' + esc(u.name) + (blocked ? ' <span class="adm-chip blocked">Bloklangan</span>' : '') + '</b>' +
        '<small>@' + esc(u.login || '—') + (u.group ? ' · ' + esc(u.group) : '') + '</small></div>' +
    '</div></td>' +
    '<td>' + (u.phone ? esc(u.phone) : '<span class="adm-muted">—</span>') + '</td>' +
    '<td><span class="adm-chip ' + roleCls + '">' + (ROLE_LABEL[u.role] || esc(u.role)) + '</span></td>' +
    '<td>' + (vd ? '<span class="adm-chip gold">' + ic('crown') + ' VIP · ' + vd + ' kun</span>' : '<span class="adm-muted">—</span>') + '</td>' +
    '<td>' + (st ? '<b>' + hist.length + '</b>' : '<span class="adm-muted">—</span>') + '</td>' +
    '<td>' + pctChip(avg) + '</td>' +
    '<td class="adm-nowrap">' + (la ? '<span title="' + esc(fmtDate(la) + ' ' + fmtClock(la)) + '">' + fmtWhen(la) + '</span>' : '<span class="adm-muted">—</span>') + '</td>' +
    '<td><div class="adm-acts">' +
      '<button type="button" class="adm-act ' + (blocked ? 'cyan' : 'red') + '" data-act="block" data-id="' + esc(u.id) + '" title="' + (blocked ? 'Blokdan chiqarish' : 'Bloklash') + '">' + ic(blocked ? 'unlock' : 'lock') + '<span>' + (blocked ? 'Blokdan' : 'Bloklash') + '</span></button>' +
      '<button type="button" class="adm-act gold" data-act="vip15" data-id="' + esc(u.id) + '" title="VIP +15 kun">VIP+15</button>' +
      '<button type="button" class="adm-act gold" data-act="vip30" data-id="' + esc(u.id) + '" title="VIP +30 kun">VIP+30</button>' +
      '<button type="button" class="adm-act" data-act="vipclear" data-id="' + esc(u.id) + '" title="VIPni olib tashlash">VIP✕</button>' +
      '<button type="button" class="adm-act icon" data-act="edit" data-id="' + esc(u.id) + '" title="Tahrirlash">' + ic('edit') + '</button>' +
      '<button type="button" class="adm-act red icon" data-act="delete" data-id="' + esc(u.id) + '" title="O‘chirish">' + ic('trash') + '</button>' +
    '</div></td>' +
  '</tr>';
}
function usersBodyHtml(list) {
  if (!list.length) {
    return '<div class="adm-table-wrap"><div class="adm-empty">' + ic('users') + '<div>Foydalanuvchi topilmadi. Qidiruv yoki filtrni o‘zgartirib ko‘ring.</div></div></div>';
  }
  return '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
    '<th>Foydalanuvchi</th><th>Telefon</th><th>Rol</th><th>VIP</th><th>Urinishlar</th><th>O‘rtacha %</th><th>Oxirgi faollik</th><th>Amallar</th>' +
    '</tr></thead><tbody>' + list.map(userRowHtml).join('') + '</tbody></table></div>';
}
function renderUsersChrome() {
  var statsEl = document.getElementById('adm-users-stats');
  if (statsEl) statsEl.innerHTML = usersStatsHtml();
  var bodyEl = document.getElementById('adm-users-body');
  if (bodyEl) bodyEl.innerHTML = usersBodyHtml(filteredUsers());
}

/* ---------- Natijalar ---------- */
function filteredAttempts() {
  var rows = allAttempts();
  if (state.resStudent) rows = rows.filter(function (r) { return r.user.id === state.resStudent; });
  var q = norm(state.resQ).trim();
  if (q) {
    rows = rows.filter(function (r) {
      return norm([r.user.name, r.user.group || '', r.h.title || '', MODE_LABEL[r.h.mode] || ''].join(' ')).indexOf(q) >= 0;
    });
  }
  return rows;
}
function resultsPageHtml() {
  var sts = DB.users.filter(isStudent);
  var opts = '<option value="">Barcha talabalar</option>' + sts.map(function (u) {
    return '<option value="' + esc(u.id) + '"' + (state.resStudent === u.id ? ' selected' : '') + '>' + esc(u.name) + (u.group ? ' · ' + esc(u.group) : '') + '</option>';
  }).join('');
  return '<div class="adm-head-row">' +
      '<div><h2>' + ic('chart') + ' Natijalar <span class="adm-count">' + allAttempts().length + '</span></h2>' +
        '<p>Har bir talabaning test topshirish tarixi va natijalari</p></div>' +
    '</div>' +
    '<div class="adm-toolbar">' +
      '<div class="adm-search">' + ic('search') + '<input id="adm-res-q" type="search" placeholder="Talaba, test nomi yoki turi..." value="' + esc(state.resQ) + '" autocomplete="off"></div>' +
      '<select id="adm-res-student" class="adm-select" aria-label="Talaba bo‘yicha filtr">' + opts + '</select>' +
    '</div>' +
    '<div id="adm-res-body"></div>';
}
function resultsBodyHtml(rows) {
  var avg = rows.length ? Math.round(rows.reduce(function (a, r) { return a + entryPct(r.h); }, 0) / rows.length) : 0;
  var exams = rows.filter(function (r) { return r.h.mode === 'exam'; });
  var passed = exams.filter(function (r) { return entryPct(r.h) >= 90; }).length;
  var h = '<div class="adm-stats">' +
    '<div class="adm-stat cyan"><b>' + rows.length + '</b><span>Urinishlar</span></div>' +
    '<div class="adm-stat green"><b>' + avg + '%</b><span>O‘rtacha foiz</span></div>' +
    '<div class="adm-stat gold"><b>' + exams.length + '</b><span>Imtihonlar</span></div>' +
    '<div class="adm-stat red"><b>' + passed + '</b><span>Muvaffaqiyatli imtihon</span></div>' +
  '</div>';
  if (!rows.length) {
    return h + '<div class="adm-table-wrap"><div class="adm-empty">' + ic('chart') + '<div>Hozircha natijalar yo‘q.</div></div></div>';
  }
  var trs = rows.map(function (r) {
    var u = r.user, x = r.h, p = entryPct(x), mode = x.mode || 'practice';
    var mCls = mode === 'exam' ? 'teacher' : (mode === 'wrong' ? 'bad' : 'student');
    var when = x.date ? fmtDate(x.date) + '<br><small class="adm-muted">' + fmtClock(x.date) + '</small>' : '—';
    return '<tr>' +
      '<td class="adm-nowrap">' + when + '</td>' +
      '<td><div class="adm-user"><span class="adm-ava">' + esc(initials(u.name)) + '</span>' +
        '<div><b>' + esc(u.name) + '</b><small>' + esc(u.group || 'Guruhsiz') + '</small></div></div></td>' +
      '<td>' + esc(x.title || '—') + '</td>' +
      '<td><span class="adm-chip ' + mCls + '">' + (MODE_LABEL[mode] || esc(mode)) + '</span></td>' +
      '<td><b>' + (x.correct || 0) + ' / ' + (x.total || 0) + '</b></td>' +
      '<td>' + pctChip(p) + '</td>' +
      '<td>' + fmtDur(x.dur) + '</td>' +
    '</tr>';
  }).join('');
  return h + '<div class="adm-table-wrap"><table class="adm-table" style="min-width:960px"><thead><tr>' +
    '<th>Sana</th><th>Talaba</th><th>Test</th><th>Turi</th><th>Natija</th><th>Foiz</th><th>Davomiylik</th>' +
    '</tr></thead><tbody>' + trs + '</tbody></table></div>';
}
function renderResultsBody() {
  var body = document.getElementById('adm-res-body');
  if (body) body.innerHTML = resultsBodyHtml(filteredAttempts());
}

/* ---------- Sozlamalar ---------- */
function settingsPageHtml() {
  return '<div class="adm-head-row">' +
      '<div><h2>' + ic('settings') + ' Sozlamalar</h2><p>Ma’lumotlarni eksport qilish, import qilish va tozalash</p></div>' +
    '</div>' +
    '<div class="adm-cols">' +
      '<div class="adm-panel">' +
        '<h3>' + ic('download') + ' Eksport</h3>' +
        '<p>Barcha foydalanuvchilar, natijalar, mavzu o‘tkazmalari va nusxalari bitta JSON faylga saqlanadi. Boshqa kompyuterga ko‘chirish yoki zaxira uchun ishlatiladi.</p>' +
        '<div class="adm-panel-actions"><button type="button" class="adm-btn adm-btn-primary" data-act="export">' + ic('download') + ' JSON eksport qilish</button></div>' +
      '</div>' +
      '<div class="adm-panel">' +
        '<h3>' + ic('upload') + ' Import</h3>' +
        '<p>JSON fayldan ma’lumotlarni yuklash. Mavjud profillar, natijalar va sozlamalar almashtiriladi — avval eksport qilib zaxira olish tavsiya etiladi.</p>' +
        '<div class="adm-panel-actions"><label class="adm-btn" for="adm-import-input">' + ic('upload') + ' Fayl tanlash</label>' +
        '<input id="adm-import-input" type="file" accept="application/json,.json" hidden></div>' +
      '</div>' +
      '<div class="adm-panel">' +
        '<h3>' + ic('trash') + ' Natijalarni tozalash</h3>' +
        '<p>Barcha talabalarning progressi, urinishlar tarixi va xatolari o‘chiriladi. Foydalanuvchi profillari saqlanib qoladi.</p>' +
        '<div class="adm-panel-actions"><button type="button" class="adm-btn adm-btn-danger" data-act="clear-results">' + ic('trash') + ' Barcha natijalarni tozalash</button></div>' +
      '</div>' +
      '<div class="adm-panel">' +
        '<h3>' + ic('target') + ' Admin panel haqida</h3>' +
        '<p>Admin panel alohida manzilda ochiladi: onlayn saytda <b data-raw>/admin</b>, oflayn rejimda <b data-raw>admin.html</b> fayli orqali. Oddiy foydalanuvchilar va ustozlar <b data-raw>index.html</b> sahifasida login va parol bilan kirishadi.</p>' +
        '<p>Ma’lumotlar shu brauzerning <b>localStorage</b> xotirasida saqlanadi, shuning uchun admin panel va sayt bir xil brauzerda bir xil ma’lumotlarni ko‘radi.</p>' +
        '<div class="adm-panel-actions"><a class="adm-btn adm-btn-ghost" href="index.html">' + ic('home') + ' Saytga o‘tish</a></div>' +
      '</div>' +
    '</div>';
}

/* ---------- Modal ---------- */
function closeModal() {
  state.modal = null;
  var root = document.getElementById('adm-modal-root');
  if (root) root.innerHTML = '';
  document.body.classList.remove('adm-modal-open');
}
function openUserModal(mode, id) {
  var u = id ? userById(id) : null;
  if (id && !u) return;
  state.modal = { mode: mode, id: id || null };
  var isEdit = mode === 'edit';
  var isTeacher = mode === 'new-teacher';
  var role = u ? u.role : (mode === 'new-admin' ? 'admin' : (isTeacher ? 'teacher' : 'student'));
  var title = isEdit ? 'Foydalanuvchini tahrirlash' : (mode === 'new-admin' ? 'Yangi administrator' : (isTeacher ? 'Yangi ustoz' : 'Yangi foydalanuvchi'));
  var roleHtml;
  if (mode === 'new-admin' || isTeacher) {
    roleHtml = '<select id="adm-f-role" disabled><option value="' + (isTeacher ? 'teacher' : 'admin') + '" selected>' + (isTeacher ? 'Ustoz' : 'Administrator') + '</option></select>';
  } else {
    roleHtml = '<select id="adm-f-role">' +
      '<option value="student"' + (role === 'student' ? ' selected' : '') + '>Talaba</option>' +
      '<option value="teacher"' + (role === 'teacher' ? ' selected' : '') + '>Ustoz</option>' +
      (isEdit ? '<option value="admin"' + (role === 'admin' ? ' selected' : '') + '>Administrator</option>' : '') +
    '</select>';
  }
  var html = '<div class="adm-modal-backdrop" data-backdrop="1">' +
    '<div class="adm-modal" role="dialog" aria-modal="true" aria-labelledby="adm-modal-title">' +
      '<div class="adm-modal-head"><h3 id="adm-modal-title">' + title + '</h3>' +
        '<button type="button" class="adm-x" data-modal-close aria-label="Yopish">×</button></div>' +
      '<form class="adm-form" id="adm-user-form" novalidate>' +
        '<input type="hidden" id="adm-f-id" value="' + esc(u ? u.id : '') + '">' +
        '<div class="adm-field"><label for="adm-f-name">Ism va familiya *</label>' +
          '<input id="adm-f-name" type="text" value="' + esc(u ? u.name : '') + '" placeholder="Masalan: Ali Valiyev" autocomplete="off"></div>' +
        '<div class="adm-grid2">' +
          '<div class="adm-field"><label for="adm-f-phone">Telefon</label>' +
            '<input id="adm-f-phone" type="text" value="' + esc(u ? (u.phone || '') : '') + '" placeholder="+998 90 123 45 67" autocomplete="off"></div>' +
          '<div class="adm-field"><label for="adm-f-role">Rol *</label>' + roleHtml + '</div>' +
        '</div>' +
        '<div class="adm-grid2">' +
          '<div class="adm-field"><label for="adm-f-group">Guruh</label>' +
            '<input id="adm-f-group" type="text" value="' + esc(u ? (u.group || '') : '') + '" placeholder="Masalan: 1-guruh" autocomplete="off"></div>' +
          '<div class="adm-field"><label for="adm-f-login">Login *</label>' +
            '<input id="adm-f-login" type="text" value="' + esc(u ? (u.login || '') : '') + '" placeholder="kamida 3 belgi" autocomplete="off"></div>' +
        '</div>' +
        '<div class="adm-field"><label for="adm-f-pass">Parol *</label>' +
          '<input id="adm-f-pass" type="text" value="' + esc(u ? (u.password || '') : '') + '" placeholder="kamida 4 belgi" autocomplete="off">' +
          '<small>' + (isEdit ? 'Hozirgi parol ko‘rsatilgan — o‘zgartirmasangiz shundayligicha qoladi.' : (isTeacher ? 'Ustoz shu login va parol bilan asosiy saytga kirib, talabalar natijalarini kuzatadi.' : (mode === 'new-admin' ? 'Administrator hisobi admin panelda ko‘rinadi.' : 'Foydalanuvchi shu login va parol bilan saytga kiradi.'))) + '</small></div>' +
        '<p class="adm-form-error" id="adm-f-error" hidden></p>' +
        '<div class="adm-modal-foot">' +
          (isEdit && u && u.role === 'student' ? '<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-act="reset-user" data-id="' + esc(u.id) + '">' + ic('refresh') + ' Natijalarni tozalash</button>' : '') +
          '<span class="adm-spacer"></span>' +
          '<button type="button" class="adm-btn adm-btn-ghost" data-modal-close>Bekor qilish</button>' +
          '<button type="submit" class="adm-btn adm-btn-primary">' + ic('check') + ' Saqlash</button>' +
        '</div>' +
      '</form>' +
    '</div></div>';
  var root = document.getElementById('adm-modal-root');
  if (!root) return;
  root.innerHTML = html;
  document.body.classList.add('adm-modal-open');
  var first = document.getElementById('adm-f-name');
  if (first) setTimeout(function () { try { first.focus(); first.select(); } catch (e) {} }, 20);
}
function val(id) {
  var el = document.getElementById(id);
  return el ? String(el.value == null ? '' : el.value).trim() : '';
}
function formError(msg) {
  var el = document.getElementById('adm-f-error');
  if (!el) return;
  el.textContent = msg || '';
  el.hidden = !msg;
}
function focusId(id) { var el = document.getElementById(id); if (el) el.focus(); }
function saveUserForm() {
  formError('');
  var id = val('adm-f-id');
  var name = val('adm-f-name');
  var phone = val('adm-f-phone');
  var role = val('adm-f-role') || 'student';
  var group = val('adm-f-group');
  var login = val('adm-f-login');
  var passEl = document.getElementById('adm-f-pass');
  var pass = passEl ? String(passEl.value) : '';

  if (!name) { formError('Ism va familiyani kiriting'); focusId('adm-f-name'); return; }
  if (role !== 'student' && role !== 'teacher' && role !== 'admin') { formError('Rolni tanlang'); return; }
  if (login.length < 3) { formError('Login kamida 3 belgidan iborat bo‘lsin'); focusId('adm-f-login'); return; }
  if (/\s/.test(login)) { formError('Loginda bo‘sh joy bo‘lmasin'); focusId('adm-f-login'); return; }
  if (pass.length < 4) { formError('Parol kamida 4 belgidan iborat bo‘lsin'); if (passEl) passEl.focus(); return; }

  var dup = DB.users.some(function (x) {
    return x.id !== id && String(x.login || '').toLowerCase() === login.toLowerCase();
  });
  if (dup) { formError('Bu login allaqachon band. Boshqa login tanlang.'); focusId('adm-f-login'); return; }

  if (id) {
    var u = userById(id);
    if (!u) { closeModal(); return; }
    var oldRole = u.role;
    u.name = name;
    u.phone = phone;
    u.role = role;
    u.group = (role === 'student' || role === 'teacher') ? group : '';
    u.login = login;
    u.password = pass;
    if (role === 'student' && oldRole !== 'student' && !DB.data[id]) DB.data[id] = emptyStore();
    saveDB();
    toast('Saqlandi');
    closeModal();
    render();
  } else {
    var nu = {
      id: newId(role === 'student' ? 'stu_' : (role === 'teacher' ? 'tea_' : 'adm_')),
      name: name, role: role, group: (role === 'student' || role === 'teacher') ? group : '',
      login: login, password: pass, phone: phone, vipUntil: 0, blocked: false, lastSeen: 0
    };
    DB.users.push(nu);
    if (role === 'student') DB.data[nu.id] = emptyStore();
    saveDB();
    toast(role === 'admin' ? 'Administrator qo‘shildi' : (role === 'teacher' ? 'Ustoz qo‘shildi' : 'Foydalanuvchi qo‘shildi'));
    closeModal();
    render();
  }
}

/* ---------- Amallar ---------- */
function toggleBlock(id) {
  var u = userById(id);
  if (!u) return;
  var willBlock = !u.blocked;
  if (willBlock && !window.confirm('«' + u.name + '» bloklansinmi? U saytga kira olmaydi.')) return;
  u.blocked = willBlock;
  saveDB();
  toast(willBlock ? 'Foydalanuvchi bloklandi' : 'Blokdan chiqarildi');
  render();
}
function addVip(id, days) {
  var u = userById(id);
  if (!u) return;
  var base = Math.max(Date.now(), u.vipUntil || 0);
  u.vipUntil = base + days * DAY;
  saveDB();
  toast(u.name + ': VIP +' + days + ' kun (jami ' + vipDays(u) + ' kun qoldi)');
  render();
}
function clearVip(id) {
  var u = userById(id);
  if (!u) return;
  if (!u.vipUntil) { toast('Bu foydalanuvchida VIP yo‘q'); return; }
  u.vipUntil = 0;
  saveDB();
  toast('VIP olib tashlandi');
  render();
}
function deleteUser(id) {
  var u = userById(id);
  if (!u) return;
  if (u.role === 'admin' && DB.users.filter(function (x) { return x.role === 'admin'; }).length <= 1) {
    toast('Kamida bitta administrator qolishi kerak');
    return;
  }
  if (!window.confirm('«' + u.name + '» o‘chirilsinmi? Uning natijalari ham o‘chiriladi.')) return;
  DB.users = DB.users.filter(function (x) { return x.id !== id; });
  delete DB.data[id];
  saveDB();
  toast('O‘chirildi');
  render();
}
function resetUser(id) {
  var u = userById(id);
  if (!u) return;
  if (!window.confirm('«' + u.name + '» natijalari va progressi tozalansinmi?')) return;
  DB.data[id] = emptyStore();
  saveDB();
  toast('Natijalar tozalandi');
  closeModal();
  render();
}
function exportDB() {
  var data = {
    app: 'AvtoZiyo offline', exportedAt: new Date().toISOString(),
    users: DB.users, data: DB.data, adminPin: DB.adminPin,
    topicMoves: DB.topicMoves || {}, topicCopies: DB.topicCopies || {}
  };
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  var d = new Date();
  a.href = url;
  a.download = 'avtoziyo-admin-' + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  toast('Eksport qilindi');
}
function importDB(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function () {
    var obj;
    try { obj = JSON.parse(reader.result); }
    catch (e) { toast('Fayl noto‘g‘ri JSON'); return; }
    if (!obj || !Array.isArray(obj.users) || !obj.data || typeof obj.data !== 'object') {
      toast('Fayl formati mos emas'); return;
    }
    if (!window.confirm('Import qilinsinmi? Mavjud profillar, natijalar va sozlamalar almashtiriladi.')) return;
    var users = obj.users.filter(function (u) {
      return u && u.id && u.name && (u.role === 'teacher' || u.role === 'student' || u.role === 'admin');
    }).map(normalizeUser);
    var data = {};
    users.forEach(function (u) {
      if (u.role === 'student') data[u.id] = normalizeStore(obj.data[u.id]);
    });
    DB.users = users;
    DB.data = data;
    if (typeof obj.adminPin === 'string' && obj.adminPin) DB.adminPin = obj.adminPin;
    if (obj.topicMoves && typeof obj.topicMoves === 'object' && !Array.isArray(obj.topicMoves)) DB.topicMoves = obj.topicMoves;
    if (obj.topicCopies && typeof obj.topicCopies === 'object' && !Array.isArray(obj.topicCopies)) DB.topicCopies = obj.topicCopies;
    saveDB();
    toast('Import yakunlandi');
    render();
  };
  reader.onerror = function () { toast('Faylni o‘qishda xatolik'); };
  reader.readAsText(file);
}
function clearAllResults() {
  if (!window.confirm('Barcha talabalarning natijalari va progressi o‘chirilsinmi? Bu amalni qaytarib bo‘lmaydi.')) return;
  DB.users.forEach(function (u) { if (isStudent(u)) DB.data[u.id] = emptyStore(); });
  saveDB();
  toast('Barcha natijalar tozalandi');
  render();
}

/* ---------- Render ---------- */
function render() {
  syncNav();
  var titleEl = document.getElementById('adm-title');
  var subEl = document.getElementById('adm-sub');
  var main = document.getElementById('adm-main');
  if (!main) return;
  if (state.tab === 'results') {
    if (titleEl) titleEl.textContent = 'Natijalar';
    if (subEl) subEl.textContent = 'Talabalarning barcha test urinishlari';
    main.innerHTML = resultsPageHtml();
    renderResultsBody();
    return;
  }
  if (state.tab === 'settings') {
    if (titleEl) titleEl.textContent = 'Sozlamalar';
    if (subEl) subEl.textContent = 'Ma’lumotlarni saqlash, eksport va import';
    main.innerHTML = settingsPageHtml();
    return;
  }
  state.tab = 'users';
  if (titleEl) titleEl.textContent = 'Foydalanuvchilar';
  if (subEl) subEl.textContent = 'Talaba, ustoz va administratorlarni boshqarish';
  main.innerHTML = usersPageHtml();
  renderUsersChrome();
}

/* ---------- Events ---------- */
document.addEventListener('click', function (e) {
  var t = e.target;
  if (!t || !t.closest) return;
  var closeEl = t.closest('[data-modal-close]');
  if (closeEl) { closeModal(); return; }
  if (t.getAttribute && t.getAttribute('data-backdrop')) { closeModal(); return; }
  var el = t.closest('[data-act]');
  if (!el) return;
  var act = el.getAttribute('data-act');
  var id = el.getAttribute('data-id');
  if (act === 'new-user') openUserModal('new-user');
  else if (act === 'new-teacher') openUserModal('new-teacher');
  else if (act === 'new-admin') openUserModal('new-admin');
  else if (act === 'edit') openUserModal('edit', id);
  else if (act === 'block') toggleBlock(id);
  else if (act === 'vip15') addVip(id, 15);
  else if (act === 'vip30') addVip(id, 30);
  else if (act === 'vipclear') clearVip(id);
  else if (act === 'delete') deleteUser(id);
  else if (act === 'reset-user') resetUser(id);
  else if (act === 'export') exportDB();
  else if (act === 'clear-results') clearAllResults();
});
document.addEventListener('input', function (e) {
  if (!e.target) return;
  if (e.target.id === 'adm-user-q') { state.userQ = e.target.value; renderUsersChrome(); }
  else if (e.target.id === 'adm-res-q') { state.resQ = e.target.value; renderResultsBody(); }
});
document.addEventListener('change', function (e) {
  if (!e.target) return;
  if (e.target.id === 'adm-role-filter') { state.userRole = e.target.value; renderUsersChrome(); }
  else if (e.target.id === 'adm-res-student') { state.resStudent = e.target.value; renderResultsBody(); }
  else if (e.target.id === 'adm-import-input') { importDB(e.target.files && e.target.files[0]); e.target.value = ''; }
});
document.addEventListener('submit', function (e) {
  if (e.target && e.target.id === 'adm-user-form') { e.preventDefault(); saveUserForm(); }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && state.modal) closeModal();
});
window.addEventListener('hashchange', function () {
  closeModal();
  state.tab = tabFromHash();
  render();
});
window.addEventListener('storage', function (e) {
  if (e.key === DB_KEY) { DB = loadDB(); render(); }
});

/* ---------- Init ---------- */
state.tab = tabFromHash();
render();

})();
