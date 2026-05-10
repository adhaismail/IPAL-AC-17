/* ================================================================
   BUMI — Building Maintenance Monitoring Integration
   script.js v2.0 — Industrial Monitoring Edition
   ================================================================
   ARSITEKTUR:
   • Halaman login tidak memiliki elemen dashboard sama sekali.
   • Setelah login → buildAppShell() inject layout ke #app-root.
   • Setiap role mendapatkan layout & data yang berbeda.
   • Supervisor membaca data realtime dari Google Apps Script.
   • Teknisi mengirim data ke GAS (Spreadsheet + Drive).
   ================================================================ */

'use strict';

/* ── ─────────────────────────────────────────────────────────── */
/*  KONFIGURASI — Ubah URL ini setelah deploy Apps Script         */
/* ─────────────────────────────────────────────────────────────── */
const GAS_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';
/* ─────────────────────────────────────────────────────────────── */

/* ─────────────────────────────────────────────────────────────── */
/*  DATA STATIS                                                     */
/* ─────────────────────────────────────────────────────────────── */

const AC_UNITS = [
  'AC 1 (R. PW 2 - 1.5 PK)','AC 2 (R. PW 3 - 1.5 PK)','AC 3 (Tempat Alat BM - 1.5 PK)',
  'AC 4 (Office BM - 2 PK)','AC 5 (Serbaguna GA - 2 PK)','AC 6 (Serbaguna GA - 2 PK)',
  'AC 7 (R. Gudang Peralatan GA - 1 PK)','AC 8 (R. Karaoke - 1 PK)','AC 9 (Panel PAC - 1 PK)',
  'AC 10 (Arsip - 1 PK)','AC 11 (R. CS - 1 PK)','AC 12 (R. Olahraga - 2 PK)',
  'AC 13 (PPIC - 2 PK)','AC 14 (PPIC - 1 PK)','AC 15 (Area Office TS - 5 PK)',
  'AC 16 (Area Office TS - 2.5 PK)','AC 17 (Area Office TS - 1 PK)','AC 18 (Area Office TS - 1 PK)',
  'AC 19 (Manager TS - 1 PK)','AC 20 (Ruang Kerja TS - 1.5 PK)','AC 21 (Ruang Kerja TS - 1.5 PK)',
  'AC 22 (R. Meeting Puyer - 2 PK)','AC 23 (R. Meeting Puyer - 2 PK)','AC 24 (Office HRD - 2 PK)',
  'AC 25 (Office QS - 5 PK)','AC 26 (Office QS - 2 PK)','AC 27 (Lab TS - 5 PK)',
  'AC 28 (Lab TS - 1.5 PK)','AC 29 (R. Sensory - 1 PK)','AC 30 (Gudang - 2 PK)',
  'AC 31 (Gudang - 2 PK)','AC 32 (Office QA - 5 PK)','AC 33 (Office QA - 5 PK)',
  'AC 34 (Office QA - 5 PK)','AC 35 (Manager QA Operation - 2 PK)','AC 36 (Manager QA Compliance - 2 PK)',
  'AC 37 (Instrumen - 5 PK)','AC 38 (Instrumen - 5 PK)','AC 39 (PDCA QC - 1 PK)',
  'AC 40 (PDCA QC - 1 PK)','AC 41 (QC Analis - 5 PK)','AC 42 (QC Analis - 5 PK)',
  'AC 43 (QC Analis - 2 PK)','AC 44 (QC Analis - 2 PK)','AC 45 (QC Analis - 2 PK)',
  'AC 46 (QC Analis - 2 PK)','AC 47 (QC Analis - 2 PK)',
  'AC 48 (Retained Sample Suhu Kamar (<30 C) - 2 PK)','AC 49 (Retained Sample Suhu Kamar (<30 C) - 2 PK)',
  'AC 50 (Koperasi - 1 PK)','AC 51 (Server - 1 PK)','AC 52 (QO Head - 1 PK)',
  'AC 53 (UPS - 1 PK)','AC 54 (Supervisor QC dan Admin - 1 PK)','AC 55 (Supervisor QC dan Admin - 1 PK)',
  'AC 56 (AAS - 1 PK)','AC 57 (BOD Head - 2 PK)','AC 58 (Site Senior Manager - 1.5 PK)',
  'AC 59 (Site PG Head - 1.5 PK)','AC 60 (GA - 5 PK)','AC 61 (R. Meeting Komix - 5 PK)',
  'AC 62 (R. Meeting Komix - 2 PK)','AC 63 (R. Meeting Komix - 2 PK)',
  'AC 64 (Batch Record QA 1 - 1 PK)','AC 65 (Batch Record QA 1 - 1 PK)','AC 66 (Batch Record QA 1 - 1 PK)',
  'AC 67 (R. Alat QA - 1.5 PK)','AC 68 (Manager QC - 1 PK)','AC 69 (Arsip QC dan Bahan Kemas - 1 PK)',
  'AC 70 (Arsip QC dan Bahan Kemas - 1 PK)','AC 71 (R. Retained Sample Bahan Baku AC - 1 PK)',
  'AC 72 (Reagent - 2 PK)','AC 73 (R. Asam - 2 PK)','AC 74 (R. Timbang 1 - 1 PK)',
  'AC 75 (R. Timbang 2 - 1 PK)','AC 76 (R. Tanur - 1 PK)','AC 77 (Packaging 3 - 5 PK)',
  'AC 78 (Packaging 3 - 5 PK)','AC 79 (Packaging 3 - 5 PK)','AC 80 (Packaging 3 - 5 PK)',
  'AC 81 (Packaging 3 - 5 PK)','AC 82 (Packaging 3 - 5 PK)','AC 83 (Packaging 3 - 5 PK)',
  'AC 84 (Packaging 3 - 2.5 PK)','AC 85 (Packaging 3 - 1 PK)',
  'AC 86 (Server - 2 PK)','AC 87 (Server - 1 PK)','AC 88 (Sparepart - 1 PK)',
  'AC 89 (R. PW 1 - 2.5 PK)','AC 90 (R. Repair - 2.5 PK)','AC 91 (Workshop - 1.5 PK)',
  'AC 92 (Office Teknik - 2.5 PK)','AC 93 (Office Utility - 2 PK)',
  'AC 94 (Packaging 1 - 5 PK)','AC 95 (Packaging 1 - 5 PK)','AC 96 (Packaging 1 - 5 PK)',
  'AC 97 (Packaging 1 - 5 PK)','AC 98 (Packaging 2 - 5 PK)','AC 99 (Packaging 2 - 5 PK)',
  'AC 100 (Packaging 2 - 5 PK)','AC 101 (Packaging 2 - 5 PK)','AC 102 (Packaging 2 - 5 PK)',
  'AC 103 (Packaging 2 - 5 PK)','AC 104 (Packaging 2 - 5 PK)','AC 105 (Packaging 2 - 2.5 PK)',
  'AC 106 (R. Office 2 - 2 PK)','AC 107 (Manager Liquid - 2 PK)','AC 108 (R. Office 1 - 2 PK)',
  'AC 109 (R. Meeting - 1.5 PK)','AC 110 (Gudang Bahan Baku 2 (AC) - 2 PK)',
  'AC 111 (Gudang Bahan Baku 1 (AC) - 2 PK)','AC 112 (Gudang Bahan Baku 1 (AC) - 1.5 PK)',
  'AC 113 (GD Bahan Baku 4 (AC) - 2 PK)','AC 114 (GD Bahan Baku 4 (AC) - 1.5 PK)',
  'AC 115 (Manager Warehouse - 1 PK)','AC 116 (Gudang Bahan Baku 3 (AC) - 5 PK)',
  'AC 117 (Gudang Bahan Baku 3 (AC) - 2 PK)','AC 118 (Gudang Bahan Baku 3 (AC) - 1 PK)',
  'AC 119 (Lobby - 5 PK)','AC 120 (Booth 1 - 2 PK)','AC 121 (Booth 2 - 2 PK)',
  'AC 122 (R. CCTV - 1 PK)','AC 123 (R. Office OMC - 2 PK)','AC 124 (Gudang Bahan Baku - 2 PK)',
  'AC 125 (Gudang Bahan Baku - 1 PK)','AC 126 (R. Office IMC - 2 PK)',
];

const IPAL_TANKS = [
  { id: 'inlet',     name: 'Inlet',       params: ['debit','ph'] },
  { id: 'outlet',    name: 'Outlet',      params: ['debit','ph'] },
  { id: 'ras',       name: 'RAS',         params: ['debit','ph'] },
  { id: 'recycle',   name: 'Recycle',     params: ['debit','ph'] },
  { id: 'ekual2',    name: 'Ekualisasi 2',params: ['ph','suhu'] },
  { id: 'anaerob',   name: 'Anaerob',     params: ['ph','suhu'] },
  { id: 'aerasi1',   name: 'Aerasi 1',    params: ['ph','suhu'] },
  { id: 'aerasi2',   name: 'Aerasi 2',    params: ['ph','suhu'] },
  { id: 'aerasi4',   name: 'Aerasi 4',    params: ['ph','suhu','svi30'] },
];

const IPAL_THRESHOLD = { ph: 7.0, debit: 150, suhu: 32.5, svi30: 50 };

const USERS = [
  { nik: '1001', password: 'ipal123',   nama: 'Saepul',   role: 'teknisi-ipal',    avatarLetter: 'S' },
  { nik: '1002', password: 'ac123',     nama: 'Nasikin',  role: 'teknisi-ac',      avatarLetter: 'N' },
  { nik: '2001', password: 'svipal123', nama: 'Darmawan', role: 'supervisor-ipal', avatarLetter: 'D' },
  { nik: '2002', password: 'svac123',   nama: 'Riyanto',  role: 'supervisor-ac',   avatarLetter: 'R' },
];

const ROLE_LABELS = {
  'teknisi-ipal':    'Teknisi IPAL',
  'teknisi-ac':      'Teknisi AC',
  'supervisor-ipal': 'Supervisor IPAL',
  'supervisor-ac':   'Supervisor AC',
};

/* ─────────────────────────────────────────────────────────────── */
/*  STATE                                                           */
/* ─────────────────────────────────────────────────────────────── */
let currentUser   = null;
let clockInterval = null;
let chartInstances = {};

/* ─────────────────────────────────────────────────────────────── */
/*  DOM HELPERS                                                     */
/* ─────────────────────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const qs = (sel, ctx = document) => ctx.querySelector(sel);

/* ─────────────────────────────────────────────────────────────── */
/*  THEME                                                           */
/* ─────────────────────────────────────────────────────────────── */
const html = document.documentElement;

function initTheme() {
  setTheme(localStorage.getItem('bumi-theme') || 'light');
}
function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('bumi-theme', theme);
  ['icon-sun-login','icon-moon-login','icon-sun','icon-moon'].forEach(id => {
    const el = $(id);
    if (!el) return;
    const isSun = id.includes('sun');
    el.style.display = (theme === 'light') === isSun ? 'block' : 'none';
  });
}

/* ─────────────────────────────────────────────────────────────── */
/*  CLOCK                                                           */
/* ─────────────────────────────────────────────────────────────── */
function startClock() {
  if (clockInterval) clearInterval(clockInterval);
  tick(); clockInterval = setInterval(tick, 1000);
}
function tick() {
  const now = new Date();
  const pad = n => String(n).padStart(2,'0');
  const t = $('topbar-time');
  const d = $('topbar-date');
  if (t) t.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  if (d) d.textContent = now.toLocaleDateString('id-ID', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
}

function getNowTimestamp() {
  return new Date().toLocaleString('id-ID', {
    year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false
  }).replace(/\//g,'-');
}
function getTodayDate() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
}
function getCurrentTime() {
  const n = new Date();
  return `${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}:${String(n.getSeconds()).padStart(2,'0')}`;
}
function getGreeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi,';
  if (h < 15) return 'Selamat siang,';
  if (h < 18) return 'Selamat sore,';
  return 'Selamat malam,';
}

/* ─────────────────────────────────────────────────────────────── */
/*  NOTIFICATION                                                    */
/* ─────────────────────────────────────────────────────────────── */
let notifTO = null;
function showNotif(type, title, desc) {
  const notif = $('notification');
  if (!notif) return;
  $('notif-title').textContent = title;
  $('notif-desc').textContent  = desc;
  const ok = $('notif-icon-success'), er = $('notif-icon-error');
  if (type === 'success') { notif.classList.remove('error'); ok.style.display='block'; er.style.display='none'; }
  else                    { notif.classList.add('error');    ok.style.display='none';  er.style.display='block'; }
  notif.classList.add('show');
  if (notifTO) clearTimeout(notifTO);
  notifTO = setTimeout(() => notif.classList.remove('show'), 5000);
}
function hideNotif() { $('notification')?.classList.remove('show'); }

/* ─────────────────────────────────────────────────────────────── */
/*  UTILITY                                                         */
/* ─────────────────────────────────────────────────────────────── */
const delay = ms => new Promise(r => setTimeout(r, ms));

function setButtonLoading(btn, loading) {
  if (!btn) return;
  const t = btn.querySelector('.btn-text'), l = btn.querySelector('.btn-loader');
  btn.disabled = loading;
  if (t) t.style.display = loading ? 'none' : 'inline';
  if (l) l.style.display = loading ? 'inline-flex' : 'none';
}

async function fileToBase64(file) {
  if (!file) return '';
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload  = () => res(r.result.split(',')[1]);
    r.onerror = () => rej(new Error('Gagal membaca file.'));
    r.readAsDataURL(file);
  });
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ─────────────────────────────────────────────────────────────── */
/*  GAS COMMUNICATION                                               */
/* ─────────────────────────────────────────────────────────────── */
const IS_DEMO = !GAS_URL || GAS_URL.includes('YOUR_DEPLOYMENT_ID');

async function gasFetch(params) {
  if (IS_DEMO) {
    console.log('[DEMO] GAS request:', params);
    await delay(900);
    return getDemoData(params);
  }
  const url = new URL(GAS_URL);
  Object.entries(params).forEach(([k,v]) => url.searchParams.append(k, v));
  const res = await fetch(url.toString());
  return res.json();
}

async function gasPost(payload) {
  if (IS_DEMO) {
    console.log('[DEMO] GAS POST:', payload);
    await delay(1200);
    return { status: 'ok', message: 'Demo mode — data tidak benar-benar dikirim.' };
  }
  const res = await fetch(GAS_URL, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { status: 'ok' };
}

/* ─────────────────────────────────────────────────────────────── */
/*  DEMO DATA GENERATOR                                             */
/* ─────────────────────────────────────────────────────────────── */
function getDemoData(params) {
  if (params.action === 'getIPALLatest') return buildDemoIPALLatest();
  if (params.action === 'getIPALChart')  return buildDemoIPALChart(params.date);
  if (params.action === 'getACHistory')  return buildDemoACHistory(params.period, params.unit);
  if (params.action === 'getIPALHistory')return buildDemoIPALHistory();
  if (params.action === 'getACStats')    return buildDemoACStats(params.period);
  if (params.action === 'getOwnHistory') return buildDemoOwnHistory(params.nik, params.role);
  return { status: 'ok', data: [] };
}

function rnd(min, max, dec=1) { return +((Math.random()*(max-min)+min).toFixed(dec)); }
function demoTs(minutesAgo=0) {
  const d = new Date(Date.now() - minutesAgo*60000);
  return d.toLocaleString('id-ID',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'});
}

function buildDemoIPALLatest() {
  const tanks = {};
  IPAL_TANKS.forEach(t => {
    tanks[t.id] = {
      ph:    rnd(6.2, 8.1),
      suhu:  rnd(26, 35),
      debit: rnd(80, 180),
      svi30: rnd(20, 80),
      ts:    demoTs(rnd(0, 120, 0)),
    };
  });
  return { status:'ok', data: tanks };
}

function buildDemoIPALChart(date) {
  const hours = Array.from({length:12}, (_,i)=>`${String(i*2).padStart(2,'0')}:00`);
  return {
    status: 'ok',
    data: {
      labels: hours,
      ph:    hours.map(() => rnd(6.0, 8.5)),
      debit: hours.map(() => rnd(60, 200)),
      suhu:  hours.map(() => rnd(25, 36)),
      svi30: hours.map(() => rnd(18, 75)),
    }
  };
}

function buildDemoACHistory(period='monthly', unit='') {
  const gangguan = ['AC tidak dingin','AC bocor','AC berisik','AC mati total','Remote tidak berfungsi','AC sering trip','AC bau tidak sedap'];
  const tindakan = ['Pengisian Freon','Pembersihan Drainase','Perbaikan Kelistrikan','Reset Sistem','Pencucian AC'];
  const rows = [];
  const count = period==='weekly'?12 : period==='monthly'?35 : 90;
  for (let i=0; i<count; i++) {
    const ac = unit || AC_UNITS[Math.floor(Math.random()*AC_UNITS.length)];
    rows.push({
      timestamp:   demoTs(rnd(0, count*60*24/count, 0)),
      namaTeknisi: ['Nasikin','Ahmad','Budi'][i%3],
      unitAC:      ac,
      jenisGangguan: gangguan[Math.floor(Math.random()*gangguan.length)],
      tindakan:    tindakan[Math.floor(Math.random()*tindakan.length)],
      kambuh:      Math.random()>0.85 ? 'Ya' : 'Tidak',
      fotoRusakUrl:'',
      fotoFixUrl:  '',
    });
  }
  return { status:'ok', data: rows };
}

function buildDemoIPALHistory() {
  const rows = [];
  for (let i=0; i<30; i++) {
    rows.push({
      timestamp:   demoTs(rnd(0, 1440*i/10, 0)),
      namaTeknisi: ['Saepul','Eko'][i%2],
      inletDebit:  rnd(80,180), outletDebit: rnd(60,150),
      eq2Ph: rnd(6,8.5), eq2Suhu: rnd(27,35),
      aer1Ph: rnd(6,8.2), aer1Suhu: rnd(27,34),
      aer2Ph: rnd(6,8.0), aer2Suhu: rnd(27,34),
      svi30: rnd(18,75), fotoSviUrl:'',
      status: Math.random()>0.8 ? 'Perlu Perhatian' : 'Normal',
    });
  }
  return { status:'ok', data: rows };
}

function buildDemoACStats(period='monthly') {
  const byUnit = {};
  const byType = {};
  AC_UNITS.slice(0,20).forEach((u,i) => { byUnit[u] = Math.floor(Math.random()*8)+1; });
  ['AC tidak dingin','AC bocor','AC berisik','AC mati total','Remote rusak'].forEach(t => {
    byType[t] = Math.floor(Math.random()*20)+2;
  });
  return { status:'ok', data: { byUnit, byType, totalReports: period==='weekly'?12:period==='monthly'?35:90, berhasil: period==='weekly'?10:30:78 } };
}

function buildDemoOwnHistory(nik, role) {
  const rows = [];
  for (let i=0; i<10; i++) {
    if (role==='teknisi-ac') {
      rows.push({
        timestamp: demoTs(rnd(0, 1440*(i+1), 0)),
        unitAC: AC_UNITS[Math.floor(Math.random()*AC_UNITS.length)],
        jenisGangguan: 'AC tidak dingin',
        tindakan: 'Pengisian Freon',
        kambuh: Math.random()>0.85?'Ya':'Tidak',
      });
    } else {
      rows.push({
        timestamp: demoTs(rnd(0, 1440*(i+1), 0)),
        eq2Ph: rnd(6,8.5), inletDebit: rnd(80,180), svi30: rnd(18,70),
        status: Math.random()>0.8?'Perlu Perhatian':'Normal',
      });
    }
  }
  return { status:'ok', data: rows };
}

/* ─────────────────────────────────────────────────────────────── */
/*  SECTION ROUTER                                                  */
/* ─────────────────────────────────────────────────────────────── */
function showSection(id) {
  document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active-section'));
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.remove('active');
    if (n.dataset.section === id) n.classList.add('active');
  });
  $(`section-${id}`)?.classList.add('active-section');
}

function updateTopbar(title, sub) {
  const t = $('topbar-title'), s = $('topbar-sub');
  if (t) t.textContent = title;
  if (s) s.textContent = sub;
}

function closeSidebar() {
  $('sidebar')?.classList.remove('open');
  $('sidebar-overlay')?.classList.remove('visible');
}

/* ─────────────────────────────────────────────────────────────── */
/*  APP SHELL HTML TEMPLATES                                        */
/* ─────────────────────────────────────────────────────────────── */
function getSidebarHTML(user) {
  const roleCls = user.role.replace(/-/g,'_');
  return `
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <div class="sidebar-logo">
        <div class="logo-mark logo-mark-sm">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="22" r="13" stroke="url(#sEarth2)" stroke-width="1.8" fill="none"/>
            <ellipse cx="20" cy="22" rx="6.5" ry="13" stroke="url(#sEarth2)" stroke-width="1.1" fill="none" opacity="0.4"/>
            <line x1="7" y1="22" x2="33" y2="22" stroke="url(#sEarth2)" stroke-width="1.1" opacity="0.4"/>
            <rect x="28" y="26" width="16" height="16" rx="2.5" fill="url(#sBuild2)"/>
            <rect x="31" y="20" width="4" height="8" rx="1.5" fill="url(#sBuild2)"/>
            <rect x="37" y="22" width="4" height="6" rx="1.5" fill="url(#sBuild2)"/>
            <rect x="30" y="29" width="3" height="3" rx="0.8" fill="white" opacity="0.7"/>
            <rect x="35" y="29" width="3" height="3" rx="0.8" fill="white" opacity="0.7"/>
            <rect x="34" y="34" width="4" height="8" rx="1" fill="white" opacity="0.55"/>
            <defs>
              <linearGradient id="sEarth2" x1="7" y1="9" x2="33" y2="35"><stop offset="0%" stop-color="#93C5FD"/><stop offset="100%" stop-color="#2563EB"/></linearGradient>
              <linearGradient id="sBuild2" x1="28" y1="20" x2="44" y2="42"><stop offset="0%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient>
            </defs>
          </svg>
        </div>
        <div><span class="sidebar-brand">BUMI</span><span class="sidebar-brand-sub">Maintenance Integrated</span></div>
      </div>
      <button class="sidebar-close" id="sidebar-close">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="sidebar-user">
      <div class="user-avatar" id="sidebar-avatar">${escHtml(user.avatarLetter)}</div>
      <div class="user-info">
        <span class="user-name">${escHtml(user.nama)}</span>
        <span class="user-role-badge role-${escHtml(user.role)}">${escHtml(ROLE_LABELS[user.role])}</span>
      </div>
    </div>
    <nav class="sidebar-nav">
      <span class="nav-section-label">Menu Utama</span>
      <button class="nav-item active" data-section="dashboard">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
        <span>Dashboard</span>
      </button>
      <button class="nav-item" data-section="input">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
        <span>Input Data</span>
      </button>
    </nav>
    <div class="sidebar-footer">
      <button class="btn-logout" id="logout-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        <span>Keluar</span>
      </button>
    </div>
  </aside>
  <div class="sidebar-overlay" id="sidebar-overlay"></div>`;
}

function getTopbarHTML(user) {
  return `
  <header class="topbar">
    <div class="topbar-left">
      <button class="menu-toggle" id="menu-toggle">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <div>
        <h1 class="topbar-title" id="topbar-title">Dashboard</h1>
        <p class="topbar-sub" id="topbar-sub">Selamat datang kembali</p>
      </div>
    </div>
    <div class="topbar-right">
      <div class="topbar-datetime">
        <span class="topbar-date" id="topbar-date"></span>
        <span class="topbar-time" id="topbar-time">--:--:--</span>
      </div>
      <button class="theme-toggle" id="theme-toggle" title="Ganti tema">
        <svg id="icon-sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
        <svg id="icon-moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
      </button>
      <div class="topbar-user">
        <div class="user-avatar user-avatar-sm">${escHtml(user.avatarLetter)}</div>
        <span class="topbar-username">${escHtml(user.nama)}</span>
      </div>
    </div>
  </header>`;
}

/* ─────────────────────────────────────────────────────────────── */
/*  BUILD APP SHELL                                                 */
/* ─────────────────────────────────────────────────────────────── */
function buildAppShell(user) {
  const root = $('app-root');
  if (!root) return;

  const dashboardHTML = getDashboardHTML(user);
  const inputHTML     = getInputFormHTML(user);

  root.innerHTML = `
  <div id="page-app" class="page active">
    ${getSidebarHTML(user)}
    <main class="main-content" id="main-content">
      ${getTopbarHTML(user)}
      <div class="content-body">
        <section id="section-dashboard" class="form-section active-section">
          ${dashboardHTML}
        </section>
        <section id="section-input" class="form-section">
          ${inputHTML}
        </section>
      </div>
    </main>
  </div>`;

  const loginPage = $('page-login');
  if (loginPage) { loginPage.style.display = 'none'; loginPage.classList.remove('active'); }

  setTheme(html.getAttribute('data-theme') || 'light');
  attachAppListeners(user);
  startClock();
}

function destroyAppShell() {
  if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
  Object.values(chartInstances).forEach(c => { try { c.destroy(); } catch(e){} });
  chartInstances = {};
  const root = $('app-root');
  if (root) root.innerHTML = '';
  const lp = $('page-login');
  if (lp) { lp.style.display = ''; lp.classList.add('active'); }
  const nik = $('nik'), pw = $('password');
  if (nik) nik.value = '';
  if (pw) pw.value = '';
  if ($('login-error')) $('login-error').textContent = '';
}

/* ─────────────────────────────────────────────────────────────── */
/*  DASHBOARD HTML — Role-based                                     */
/* ─────────────────────────────────────────────────────────────── */
function getDashboardHTML(user) {
  const greetings = `
    <div class="welcome-hero">
      <div class="welcome-hero-content">
        <p class="welcome-greeting">${getGreeting()}</p>
        <h2 class="welcome-name">${escHtml(user.nama)} 👋</h2>
        <p class="welcome-desc">Anda login sebagai <strong>${escHtml(ROLE_LABELS[user.role])}</strong>.</p>
      </div>
      <div class="welcome-hero-deco">
        <div class="deco-circle deco-c1"></div>
        <div class="deco-circle deco-c2"></div>
        <div class="deco-badge">${getRoleBadgeSVG(user.role)}</div>
      </div>
    </div>`;

  if (user.role === 'teknisi-ac')      return greetings + getDashTeknisiAC(user);
  if (user.role === 'teknisi-ipal')    return greetings + getDashTeknisiIPAL(user);
  if (user.role === 'supervisor-ac')   return greetings + getDashSupervisorAC();
  if (user.role === 'supervisor-ipal') return greetings + getDashSupervisorIPAL();
  return greetings;
}

function getRoleBadgeSVG(role) {
  if (role.includes('ipal')) return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`;
  return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg>`;
}

/* ── Teknisi Dashboard ────────────────────────────────────────── */
function getDashTeknisiAC(user) {
  return `
  <div class="stats-grid-3" id="teknisi-stats">
    <div class="stat-card">
      <div class="stat-icon stat-sky"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg></div>
      <div class="stat-info"><span class="stat-label">Total Report Saya</span><span class="stat-value" id="tstat-total">—</span><span class="stat-sub">Semua waktu</span></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
      <div class="stat-info"><span class="stat-label">Berhasil Diperbaiki</span><span class="stat-value" id="tstat-ok">—</span><span class="stat-sub">Tidak kambuh</span></div>
    </div>
    <div class="stat-card stat-card-warning">
      <div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
      <div class="stat-info"><span class="stat-label">Perlu Perhatian</span><span class="stat-value" id="tstat-attn">—</span><span class="stat-sub">Kambuh / belum selesai</span></div>
    </div>
  </div>
  <div class="dash-card">
    <div class="dash-card-header">
      <h3>Riwayat Input Saya</h3>
      <span class="dash-badge">10 terakhir</span>
    </div>
    <div class="history-table-wrap" id="teknisi-history">
      <div class="history-loading"><div class="spinner"></div> Memuat data…</div>
    </div>
  </div>`;
}

function getDashTeknisiIPAL(user) {
  return `
  <div class="stats-grid-3" id="teknisi-stats">
    <div class="stat-card">
      <div class="stat-icon stat-blue"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
      <div class="stat-info"><span class="stat-label">Total Monitoring</span><span class="stat-value" id="tstat-total">—</span><span class="stat-sub">Semua waktu</span></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
      <div class="stat-info"><span class="stat-label">Status Normal</span><span class="stat-value" id="tstat-ok">—</span><span class="stat-sub">Semua parameter OK</span></div>
    </div>
    <div class="stat-card stat-card-warning">
      <div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div>
      <div class="stat-info"><span class="stat-label">Perlu Perhatian</span><span class="stat-value" id="tstat-attn">—</span><span class="stat-sub">Threshold terlampaui</span></div>
    </div>
  </div>
  <div class="dash-card">
    <div class="dash-card-header">
      <h3>Riwayat Input Saya</h3>
      <span class="dash-badge">10 terakhir</span>
    </div>
    <div id="teknisi-history">
      <div class="history-loading"><div class="spinner"></div> Memuat data…</div>
    </div>
  </div>`;
}

/* ── Supervisor IPAL Dashboard ───────────────────────────────── */
function getDashSupervisorIPAL() {
  const tanksHtml = IPAL_TANKS.map(t => `
    <div class="tank-card" id="tank-${t.id}">
      <div class="tank-header">
        <span class="tank-name">${t.name}</span>
        <div class="tank-status">
          <div class="tank-dot tank-dot-ok" id="tdot-${t.id}"></div>
          <span class="tank-status-text ok" id="tstat-${t.id}">Memuat…</span>
        </div>
      </div>
      <div class="tank-params" id="tparams-${t.id}">
        <div class="tank-param"><span class="tank-param-label">—</span><span class="tank-param-value">—</span></div>
      </div>
      <div class="tank-timestamp" id="tts-${t.id}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Memuat…
      </div>
    </div>`).join('');

  return `
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-icon stat-blue"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><div class="stat-info"><span class="stat-label">Total Data Hari Ini</span><span class="stat-value" id="sup-stat-today">—</span><span class="stat-sub">Entry monitoring</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div><div class="stat-info"><span class="stat-label">Bak Normal</span><span class="stat-value" id="sup-stat-ok">—</span><span class="stat-sub">Semua parameter OK</span></div></div>
    <div class="stat-card stat-card-warning"><div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div><div class="stat-info"><span class="stat-label">Perlu Perhatian</span><span class="stat-value" id="sup-stat-attn">—</span><span class="stat-sub">Threshold terlampaui</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-sky"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/></svg></div><div class="stat-info"><span class="stat-label">Bak Dipantau</span><span class="stat-value">${IPAL_TANKS.length}</span><span class="stat-sub">Unit aktif</span></div></div>
  </div>

  <h3 style="font-size:0.82rem;font-weight:700;color:var(--text-secondary);margin-bottom:10px;letter-spacing:0.04em;text-transform:uppercase;">Status Real-Time Semua Bak</h3>
  <div class="ipal-tanks-grid">${tanksHtml}</div>

  <div class="dashboard-grid-2">
    <div class="dash-card">
      <div class="dash-card-header">
        <h3>Grafik Parameter Hari Ini</h3>
        <div class="chart-controls">
          <button class="chart-filter-btn active" data-chart-param="ph">pH</button>
          <button class="chart-filter-btn" data-chart-param="debit">Debit</button>
          <button class="chart-filter-btn" data-chart-param="suhu">Suhu</button>
          <button class="chart-filter-btn" data-chart-param="svi30">SVI30</button>
        </div>
      </div>
      <div class="chart-container"><canvas id="ipal-chart"></canvas></div>
    </div>
    <div class="dash-card dash-card-attention">
      <div class="dash-card-header">
        <h3>Perlu Perhatian</h3>
        <span class="dash-badge-warning" id="attn-count">0</span>
      </div>
      <div class="attention-list" id="ipal-attention-list">
        <div class="attention-empty">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg>
          <p>Semua Parameter Normal</p>
          <span>Tidak ada threshold yang terlampaui</span>
        </div>
      </div>
    </div>
  </div>

  <div class="dash-card" style="margin-top:16px">
    <div class="dash-card-header">
      <h3>History Monitoring IPAL</h3>
      <button class="btn-secondary btn-sm" id="refresh-ipal-history">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
        Refresh
      </button>
    </div>
    <div id="ipal-history-wrap">
      <div class="history-loading"><div class="spinner"></div> Memuat data…</div>
    </div>
  </div>`;
}

/* ── Supervisor AC Dashboard ──────────────────────────────────── */
function getDashSupervisorAC() {
  return `
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-icon stat-sky"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg></div><div class="stat-info"><span class="stat-label">Total Report</span><span class="stat-value" id="ac-stat-total">—</span><span class="stat-sub">Periode terpilih</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-green"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div><div class="stat-info"><span class="stat-label">Perbaikan Berhasil</span><span class="stat-value" id="ac-stat-ok">—</span><span class="stat-sub">Tidak kambuh</span></div></div>
    <div class="stat-card stat-card-warning"><div class="stat-icon stat-orange"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div><div class="stat-info"><span class="stat-label">Gangguan Berlanjut</span><span class="stat-value" id="ac-stat-attn">—</span><span class="stat-sub">Perlu tindak lanjut</span></div></div>
    <div class="stat-card"><div class="stat-icon stat-violet"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg></div><div class="stat-info"><span class="stat-label">Unit AC</span><span class="stat-value">126</span><span class="stat-sub">Total terdaftar</span></div></div>
  </div>

  <div class="dash-card" style="margin-bottom:14px">
    <div class="dash-card-header">
      <h3>Filter Periode & Unit</h3>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
      <div class="period-tabs" id="ac-period-tabs">
        <button class="period-tab" data-period="weekly">Mingguan</button>
        <button class="period-tab active" data-period="monthly">Bulanan</button>
        <button class="period-tab" data-period="yearly">Tahunan</button>
      </div>
      <div class="searchable-dropdown" id="sup-ac-unit-filter-wrap" style="flex:1;min-width:220px;max-width:360px">
        <div class="searchable-input-wrapper" id="sup-filter-wrapper">
          <span class="searchable-input-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/></svg></span>
          <input type="text" class="searchable-input" id="sup-ac-search" placeholder="Semua unit AC…" autocomplete="off" />
          <button class="searchable-clear-btn" id="sup-ac-clear" style="display:none">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <span class="searchable-chevron" id="sup-ac-chevron"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg></span>
        </div>
        <div class="searchable-dropdown-list" id="sup-ac-dropdown"></div>
      </div>
    </div>
  </div>

  <div class="ac-analytics-grid">
    <div class="dash-card">
      <div class="dash-card-header"><h3>AC Kerusakan Terbanyak</h3></div>
      <div id="ac-top-units" class="ac-top-list">
        <div class="history-loading"><div class="spinner"></div> Memuat…</div>
      </div>
    </div>
    <div class="dash-card">
      <div class="dash-card-header"><h3>Jenis Kerusakan Terbanyak</h3></div>
      <div id="ac-top-types" class="ac-top-list">
        <div class="history-loading"><div class="spinner"></div> Memuat…</div>
      </div>
    </div>
  </div>

  <div class="dashboard-grid-2">
    <div class="dash-card">
      <div class="dash-card-header"><h3>Grafik Maintenance</h3></div>
      <div class="chart-container"><canvas id="ac-chart"></canvas></div>
    </div>
    <div class="dash-card">
      <div class="dash-card-header"><h3>Statistik Perbaikan</h3></div>
      <div class="chart-container"><canvas id="ac-pie-chart"></canvas></div>
    </div>
  </div>

  <div class="dash-card" style="margin-top:14px">
    <div class="dash-card-header">
      <h3 id="ac-history-title">History Maintenance AC</h3>
      <button class="btn-secondary btn-sm" id="refresh-ac-history">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
        Refresh
      </button>
    </div>
    <div id="ac-history-wrap">
      <div class="history-loading"><div class="spinner"></div> Memuat data…</div>
    </div>
  </div>`;
}

/* ─────────────────────────────────────────────────────────────── */
/*  INPUT FORM HTML — Role-based                                    */
/* ─────────────────────────────────────────────────────────────── */
function getInputFormHTML(user) {
  if (user.role === 'teknisi-ac')      return getACFormHTML();
  if (user.role === 'teknisi-ipal')    return getIPALFormHTML();
  if (user.role === 'supervisor-ac')   return `<div class="dash-card"><p style="color:var(--text-secondary);font-size:0.85rem;padding:12px 0">Supervisor tidak melakukan input data langsung. Gunakan dashboard untuk monitoring.</p></div>`;
  if (user.role === 'supervisor-ipal') return `<div class="dash-card"><p style="color:var(--text-secondary);font-size:0.85rem;padding:12px 0">Supervisor tidak melakukan input data langsung. Gunakan dashboard untuk monitoring.</p></div>`;
  return '';
}

function getACFormHTML() {
  return `
  <div class="section-header">
    <div><h2 class="section-title">Input Laporan Maintenance AC</h2><p class="section-sub">Dokumentasi perbaikan unit AC</p></div>
  </div>
  <form id="form-ac" novalidate>
    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
        <div><h3 class="card-title">Informasi Laporan</h3><p class="card-subtitle">Tanggal, waktu, dan timestamp otomatis</p></div>
      </div>
      <div class="form-grid form-grid-3">
        <div class="form-group"><label class="form-label required">Tanggal</label><input type="date" id="ac-tanggal" class="form-input" required /><span class="field-error" id="err-ac-tanggal"></span></div>
        <div class="form-group"><label class="form-label required">Waktu</label><input type="time" id="ac-waktu" class="form-input" step="1" required /><span class="field-error" id="err-ac-waktu"></span></div>
        <div class="form-group"><label class="form-label">Timestamp Sistem</label><input type="text" id="ac-timestamp" class="form-input input-readonly" readonly /></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg></div>
        <div><h3 class="card-title">Unit AC</h3><p class="card-subtitle">Pilih unit AC dari daftar</p></div>
      </div>
      <div class="form-grid form-grid-2">
        <div class="form-group">
          <label class="form-label required">Unit AC</label>
          <div class="searchable-dropdown" id="ac-unit-dropdown">
            <div class="searchable-input-wrapper" id="ac-unit-wrapper">
              <span class="searchable-input-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="3"/></svg></span>
              <input type="text" class="searchable-input" id="ac-unit-search" placeholder="Ketik nama atau nomor AC…" autocomplete="off" />
              <button type="button" class="searchable-clear-btn" id="ac-unit-clear" style="display:none">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
              <span class="searchable-chevron" id="ac-unit-chevron"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg></span>
            </div>
            <div class="searchable-dropdown-list" id="ac-unit-list"></div>
          </div>
          <input type="hidden" id="ac-unit-value" />
          <span class="field-error" id="err-ac-unit"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Jenis Gangguan</label>
          <div class="select-wrapper">
            <select id="ac-gangguan" class="form-select" required>
              <option value="">— Pilih Gangguan —</option>
              <option>AC tidak dingin / kurang dingin</option>
              <option>AC mengeluarkan air / bocor</option>
              <option>AC tidak mau hidup / mati total</option>
              <option>AC berisik / mengeluarkan suara aneh</option>
              <option>Remote AC tidak berfungsi</option>
              <option>AC mengeluarkan bau tidak sedap</option>
              <option>AC sering trip / mati sendiri</option>
              <option>Lampu indikator berkedip / error code</option>
              <option>Lainnya</option>
            </select>
            <svg class="select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          <span class="field-error" id="err-ac-gangguan"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Waktu Mulai Kerusakan</label>
          <input type="time" id="ac-waktu-rusak" class="form-input" step="1" required />
          <span class="field-error" id="err-ac-waktu-rusak"></span>
        </div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-indigo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
        <div><h3 class="card-title">Dokumentasi Kerusakan</h3><p class="card-subtitle">Foto dan deskripsi kondisi kerusakan</p></div>
      </div>
      <div class="form-grid form-grid-1">
        <div class="form-group">
          <label class="form-label required">Upload Foto Kerusakan</label>
          <div class="upload-area" id="ac-rusak-area">
            <input type="file" id="ac-foto-rusak" accept="image/*" class="upload-input" />
            <div class="upload-placeholder"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><p>Klik atau seret foto kerusakan</p><span>PNG, JPG — Maks. 5MB</span></div>
            <div class="upload-preview" id="ac-rusak-preview" style="display:none"><img id="ac-rusak-img" src="" alt="Preview" /><button type="button" class="upload-remove" id="ac-rusak-remove">✕ Hapus</button></div>
          </div>
          <span class="field-error" id="err-ac-foto-rusak"></span>
        </div>
        <div class="form-group"><label class="form-label required">Deskripsi Penyebab / Gejala</label><textarea id="ac-deskripsi-rusak" class="form-textarea" rows="3" placeholder="Jelaskan gejala dan penyebab kerusakan secara detail…" required></textarea><span class="field-error" id="err-ac-deskripsi-rusak"></span></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg></div>
        <div><h3 class="card-title">Tindakan Perbaikan</h3><p class="card-subtitle">Langkah dan hasil perbaikan</p></div>
      </div>
      <div class="form-grid form-grid-1">
        <div class="form-group">
          <label class="form-label required">Tindakan Perbaikan</label>
          <div class="select-wrapper">
            <select id="ac-tindakan" class="form-select" required>
              <option value="">— Pilih Tindakan —</option>
              <option>Pengisian Freon dan Pembersihan Evaporator</option>
              <option>Pembersihan Saluran Drainase AC</option>
              <option>Perbaikan Sistem Kelistrikan / Penggantian Fuse</option>
              <option>Pengencangan Baut dan Pemeriksaan Kipas Blower</option>
              <option>Penggantian Baterai atau Remote AC</option>
              <option>Pencucian AC dan Pembersihan Filter Udara</option>
              <option>Reset Sistem dan Pemeriksaan Kode Error</option>
              <option>Perbaikan Korsleting / Pemeriksaan Kompresor</option>
              <option>Lainnya</option>
            </select>
            <svg class="select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          <span class="field-error" id="err-ac-tindakan"></span>
        </div>
        <div class="form-group"><label class="form-label required">Deskripsi Perbaikan</label><textarea id="ac-deskripsi-perbaikan" class="form-textarea" rows="3" placeholder="Jelaskan langkah perbaikan yang dilakukan…" required></textarea><span class="field-error" id="err-ac-deskripsi-perbaikan"></span></div>
        <div class="form-group">
          <label class="form-label required">Upload Foto Setelah Perbaikan</label>
          <div class="upload-area" id="ac-fix-area">
            <input type="file" id="ac-foto-fix" accept="image/*" class="upload-input" />
            <div class="upload-placeholder"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><p>Klik atau seret foto setelah perbaikan</p><span>PNG, JPG — Maks. 5MB</span></div>
            <div class="upload-preview" id="ac-fix-preview" style="display:none"><img id="ac-fix-img" src="" alt="Preview" /><button type="button" class="upload-remove" id="ac-fix-remove">✕ Hapus</button></div>
          </div>
          <span class="field-error" id="err-ac-foto-fix"></span>
        </div>
        <div class="form-group">
          <label class="form-label required">Apakah gangguan kembali terjadi setelah 15 menit?</label>
          <div class="radio-group">
            <label class="radio-card"><input type="radio" name="ac-kambuh" value="Ya" /><span class="radio-box"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span class="radio-label">Ya, kambuh</span></label>
            <label class="radio-card"><input type="radio" name="ac-kambuh" value="Tidak" /><span class="radio-box"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span><span class="radio-label">Tidak, berhasil</span></label>
          </div>
          <span class="field-error" id="err-ac-kambuh"></span>
        </div>
      </div>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" id="ac-reset-btn">Reset Form</button>
      <button type="submit" class="btn-primary" id="ac-submit-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
        <span class="btn-text">Kirim Laporan</span>
        <span class="btn-loader" style="display:none"><span class="spinner"></span></span>
      </button>
    </div>
  </form>`;
}

function getIPALFormHTML() {
  return `
  <div class="section-header">
    <div><h2 class="section-title">Input Data Monitoring IPAL</h2><p class="section-sub">Form input data parameter real-time</p></div>
  </div>
  <form id="form-ipal" novalidate>
    <div class="form-card glass-card">
      <div class="card-header">
        <div class="card-icon card-icon-blue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
        <div><h3 class="card-title">Informasi Monitoring</h3><p class="card-subtitle">Tanggal, waktu, dan timestamp otomatis</p></div>
      </div>
      <div class="form-grid form-grid-3">
        <div class="form-group"><label class="form-label required">Tanggal</label><input type="date" id="ipal-tanggal" class="form-input" required /><span class="field-error" id="err-ipal-tanggal"></span></div>
        <div class="form-group"><label class="form-label required">Waktu</label><input type="time" id="ipal-waktu" class="form-input" step="1" required /><span class="field-error" id="err-ipal-waktu"></span></div>
        <div class="form-group"><label class="form-label">Timestamp Sistem</label><input type="text" id="ipal-timestamp" class="form-input input-readonly" readonly /></div>
      </div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header"><div class="card-icon card-icon-sky"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M5 12l4-4M5 12l4 4"/></svg></div><div><h3 class="card-title">Data Flowmeter</h3><p class="card-subtitle">Debit aliran Inlet, Outlet, RAS, Recycle</p></div></div>
      <div class="param-section"><div class="param-label">Inlet</div><div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Flowmeter Inlet</label><input type="number" id="ipal-inlet-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-inlet-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Inlet (m³)</label><div class="input-wrapper"><input type="number" id="ipal-inlet-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-inlet-debit"></span></div>
      </div></div>
      <div class="param-section"><div class="param-label">Outlet</div><div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Flowmeter Outlet</label><input type="number" id="ipal-outlet-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-outlet-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Outlet (m³)</label><div class="input-wrapper"><input type="number" id="ipal-outlet-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-outlet-debit"></span></div>
      </div></div>
      <div class="param-section"><div class="param-label">RAS</div><div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Flowmeter RAS</label><input type="number" id="ipal-ras-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-ras-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit RAS (m³)</label><div class="input-wrapper"><input type="number" id="ipal-ras-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-ras-debit"></span></div>
      </div></div>
      <div class="param-section"><div class="param-label">Recycle</div><div class="form-grid form-grid-2">
        <div class="form-group"><label class="form-label required">Flowmeter Recycle</label><input type="number" id="ipal-rec-flow" class="form-input" placeholder="0.00" step="0.01" required /><span class="field-error" id="err-ipal-rec-flow"></span></div>
        <div class="form-group"><label class="form-label required">Debit Recycle (m³)</label><div class="input-wrapper"><input type="number" id="ipal-rec-debit" class="form-input" placeholder="0.00" step="0.01" required /><span class="input-suffix">m³</span></div><span class="field-error" id="err-ipal-rec-debit"></span></div>
      </div></div>
    </div>

    <div class="form-card glass-card">
      <div class="card-header"><div class="card-icon card-icon-teal"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><div><h3 class="card-title">Parameter Air Limbah</h3><p class="card-subtitle">pH, suhu setiap zona + SVI30 Aerasi 4</p></div></div>
      ${['Ekualisasi 2','Anaerob','Aerasi 1','Aerasi 2'].map((zone, i) => {
        const id = ['eq2','anaerob','aer1','aer2'][i];
        return `<div class="param-section"><div class="param-label">${zone}</div><div class="form-grid form-grid-2">
          <div class="form-group"><label class="form-label required">pH ${zone}</label><input type="number" id="ipal-${id}-ph" class="form-input" placeholder="7.0" step="0.1" min="0" max="14" required /><span class="field-error" id="err-ipal-${id}-ph"></span></div>
          <div class="form-group"><label class="form-label required">Suhu ${zone} (°C)</label><div class="input-wrapper"><input type="number" id="ipal-${id}-suhu" class="form-input" placeholder="0.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-${id}-suhu"></span></div>
        </div></div>`;
      }).join('')}
      <div class="param-section"><div class="param-label">Aerasi 4 — pH, Suhu &amp; SVI30</div><div class="form-grid form-grid-3">
        <div class="form-group"><label class="form-label required">pH Aerasi 4</label><input type="number" id="ipal-aer4-ph" class="form-input" placeholder="7.0" step="0.1" min="0" max="14" required /><span class="field-error" id="err-ipal-aer4-ph"></span></div>
        <div class="form-group"><label class="form-label required">Suhu Aerasi 4 (°C)</label><div class="input-wrapper"><input type="number" id="ipal-aer4-suhu" class="form-input" placeholder="0.0" step="0.1" required /><span class="input-suffix">°C</span></div><span class="field-error" id="err-ipal-aer4-suhu"></span></div>
        <div class="form-group"><label class="form-label required">SVI30 (mL/g)</label><div class="input-wrapper"><input type="number" id="ipal-svi30" class="form-input" placeholder="0.0" step="0.1" required /><span class="input-suffix">mL/g</span></div><span class="field-error" id="err-ipal-svi30"></span></div>
      </div></div>
      <div class="param-section"><div class="param-label">Upload Foto SVI30</div>
        <div class="form-group">
          <label class="form-label required">Foto Hasil SVI30</label>
          <div class="upload-area" id="ipal-svi-area">
            <input type="file" id="ipal-foto-svi" accept="image/*" class="upload-input" />
            <div class="upload-placeholder"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><p>Klik atau seret foto SVI30</p><span>PNG, JPG — Maks. 5MB</span></div>
            <div class="upload-preview" id="ipal-svi-preview" style="display:none"><img id="ipal-svi-img" src="" alt="Preview" /><button type="button" class="upload-remove" id="ipal-svi-remove">✕ Hapus</button></div>
          </div>
          <span class="field-error" id="err-ipal-foto-svi"></span>
        </div>
      </div>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" id="ipal-reset-btn">Reset Form</button>
      <button type="submit" class="btn-primary" id="ipal-submit-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></svg>
        <span class="btn-text">Kirim Data Monitoring</span>
        <span class="btn-loader" style="display:none"><span class="spinner"></span></span>
      </button>
    </div>
  </form>`;
}

/* ─────────────────────────────────────────────────────────────── */
/*  ATTACH APP EVENT LISTENERS                                      */
/* ─────────────────────────────────────────────────────────────── */
function attachAppListeners(user) {
  /* ── Navigation ── */
  document.querySelectorAll('.nav-item[data-section]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sec = btn.dataset.section;
      showSection(sec);
      const titles = { dashboard: ['Dashboard','Selamat datang kembali'], input: ['Input Data', user.role.includes('ipal') ? 'Form Monitoring IPAL' : 'Form Maintenance AC'] };
      updateTopbar(...(titles[sec] || ['Dashboard','']));
      closeSidebar();
    });
  });

  /* ── Sidebar mobile ── */
  $('menu-toggle')?.addEventListener('click', () => { $('sidebar')?.classList.toggle('open'); $('sidebar-overlay')?.classList.toggle('visible'); });
  $('sidebar-close')?.addEventListener('click', closeSidebar);
  $('sidebar-overlay')?.addEventListener('click', closeSidebar);

  /* ── Theme toggle ── */
  $('theme-toggle')?.addEventListener('click', () => setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  /* ── Logout ── */
  $('logout-btn')?.addEventListener('click', () => {
    if (!confirm('Yakin ingin keluar?')) return;
    currentUser = null;
    destroyAppShell();
  });

  /* ── Notification close ── */
  $('notif-close')?.addEventListener('click', hideNotif);

  /* ── Role-specific setup ── */
  if (user.role === 'teknisi-ac') {
    initSearchableDropdown('ac-unit-dropdown', 'ac-unit-search', 'ac-unit-list', 'ac-unit-clear', 'ac-unit-chevron', 'ac-unit-value', AC_UNITS);
    initUpload('ac-foto-rusak','ac-rusak-preview','ac-rusak-img','ac-rusak-remove','ac-rusak-area');
    initUpload('ac-foto-fix','ac-fix-preview','ac-fix-img','ac-fix-remove','ac-fix-area');
    attachACForm(user);
    loadOwnHistory(user);
    setAutoTimestamps();
  }
  if (user.role === 'teknisi-ipal') {
    initUpload('ipal-foto-svi','ipal-svi-preview','ipal-svi-img','ipal-svi-remove','ipal-svi-area');
    attachIPALForm(user);
    loadOwnHistory(user);
    setAutoTimestamps();
  }
  if (user.role === 'supervisor-ipal') {
    loadIPALDashboard();
  }
  if (user.role === 'supervisor-ac') {
    initSearchableDropdown('sup-ac-unit-filter-wrap', 'sup-ac-search', 'sup-ac-dropdown', 'sup-ac-clear', 'sup-ac-chevron', null, AC_UNITS, { allowEmpty: true, emptyLabel: 'Semua Unit AC' });
    attachACDashboardFilters();
    loadACDashboard('monthly', '');
  }
}

/* ─────────────────────────────────────────────────────────────── */
/*  SEARCHABLE DROPDOWN                                             */
/* ─────────────────────────────────────────────────────────────── */
function initSearchableDropdown(wrapperId, searchId, listId, clearId, chevronId, hiddenId, options, opts = {}) {
  const searchEl  = $(searchId);
  const listEl    = $(listId);
  const clearEl   = $(clearId);
  const chevronEl = $(chevronId);
  const hiddenEl  = hiddenId ? $(hiddenId) : null;
  const wrapper   = document.querySelector(`#${wrapperId} .searchable-input-wrapper`) || qs('.searchable-input-wrapper', $(`${wrapperId}`.includes('-wrap') ? $(wrapperId) : $(wrapperId)));

  if (!searchEl || !listEl) return;

  let selectedValue = '';
  let isOpen = false;

  function renderList(query='') {
    const q = query.toLowerCase();
    const filtered = options.filter(o => o.toLowerCase().includes(q));
    let html = '';
    if (opts.allowEmpty) html += `<div class="searchable-option${!selectedValue?' selected':''}" data-value="">${escHtml(opts.emptyLabel||'Semua')}</div>`;
    if (filtered.length === 0) {
      html += `<div class="searchable-option no-result">Tidak ditemukan</div>`;
    } else {
      filtered.slice(0,80).forEach(o => {
        const num = o.match(/^AC (\d+)/)?.[1] || '';
        html += `<div class="searchable-option${selectedValue===o?' selected':''}" data-value="${escHtml(o)}"><span class="opt-num">AC ${escHtml(num)}</span>${escHtml(o.replace(/^AC \d+ /,''))}</div>`;
      });
    }
    listEl.innerHTML = html;
  }

  function openList() {
    renderList(searchEl.value);
    listEl.classList.add('open');
    if (chevronEl) chevronEl.classList.add('open');
    isOpen = true;
  }
  function closeList() {
    listEl.classList.remove('open');
    if (chevronEl) chevronEl.classList.remove('open');
    isOpen = false;
  }
  function selectValue(val) {
    selectedValue = val;
    searchEl.value = val;
    if (hiddenEl) hiddenEl.value = val;
    clearEl && (clearEl.style.display = val ? 'flex' : 'none');
    closeList();
    // clear error
    const errEl = document.querySelector(`[id="err-${hiddenId ? hiddenId.replace('-value','') : 'ac-unit'}"]`);
    if (errEl) errEl.textContent = '';
  }

  searchEl.addEventListener('focus', openList);
  searchEl.addEventListener('input', () => { renderList(searchEl.value); if (!isOpen) openList(); });
  clearEl?.addEventListener('click', (e) => { e.stopPropagation(); selectValue(''); searchEl.focus(); });
  listEl.addEventListener('mousedown', e => {
    const opt = e.target.closest('.searchable-option');
    if (!opt || opt.classList.contains('no-result')) return;
    e.preventDefault();
    selectValue(opt.dataset.value);
  });
  document.addEventListener('click', e => {
    if (isOpen && !e.target.closest(`#${wrapperId}`)) closeList();
  });
}

/* ─────────────────────────────────────────────────────────────── */
/*  UPLOAD PREVIEW                                                  */
/* ─────────────────────────────────────────────────────────────── */
function initUpload(inputId, previewId, imgId, removeId, areaId) {
  const input   = $(inputId), preview = $(previewId), img = $(imgId), remove = $(removeId), area = $(areaId);
  if (!input) return;
  const ph = area?.querySelector('.upload-placeholder');
  input.addEventListener('change', () => {
    const f = input.files[0];
    if (!f) return;
    if (f.size > 5*1024*1024) { showNotif('error','File Terlalu Besar','Ukuran file maksimal 5MB.'); input.value=''; return; }
    img.src = URL.createObjectURL(f);
    if (ph) ph.style.display = 'none';
    preview.style.display = 'flex';
  });
  remove?.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    input.value=''; img.src='';
    preview.style.display='none';
    if (ph) ph.style.display='flex';
  });
}

/* ─────────────────────────────────────────────────────────────── */
/*  TIMESTAMPS                                                      */
/* ─────────────────────────────────────────────────────────────── */
function setAutoTimestamps() {
  const today = getTodayDate(), time = getCurrentTime(), ts = getNowTimestamp();
  [['ac-tanggal',today],['ac-waktu',time],['ac-timestamp',ts],
   ['ipal-tanggal',today],['ipal-waktu',time],['ipal-timestamp',ts]].forEach(([id,val]) => {
    const el = $(id);
    if (el && !el.value) el.value = val;
    if (el?.readOnly) el.value = val;
  });
}

/* ─────────────────────────────────────────────────────────────── */
/*  VALIDATION HELPERS                                              */
/* ─────────────────────────────────────────────────────────────── */
function vField(el, errId, msg) {
  if (!el || !el.value.trim()) { showErr(errId,msg); el?.classList.add('has-error'); return false; }
  clrErr(errId); el.classList.remove('has-error'); return true;
}
function vSelect(el, errId, msg) {
  if (!el || !el.value) { showErr(errId,msg); el?.classList.add('has-error'); return false; }
  clrErr(errId); el.classList.remove('has-error'); return true;
}
function vFile(el, errId, msg) {
  if (!el || !el.files?.[0]) { showErr(errId,msg); return false; }
  clrErr(errId); return true;
}
function vRadio(name, errId, msg) {
  if (!document.querySelector(`input[name="${name}"]:checked`)) { showErr(errId,msg); return false; }
  clrErr(errId); return true;
}
function vHidden(id, errId, msg) {
  const el = $(id);
  if (!el || !el.value.trim()) { showErr(errId, msg); return false; }
  clrErr(errId); return true;
}
function showErr(id, msg) { const e=$(id); if(e) e.textContent=msg; }
function clrErr(id) { const e=$(id); if(e) e.textContent=''; }
function scrollToErr() { document.querySelector('.has-error, .field-error:not(:empty)')?.scrollIntoView({behavior:'smooth',block:'center'}); }
function clearFormErrors(formId) {
  $(formId)?.querySelectorAll('.field-error').forEach(e=>e.textContent='');
  $(formId)?.querySelectorAll('.has-error').forEach(e=>e.classList.remove('has-error'));
}

/* ─────────────────────────────────────────────────────────────── */
/*  AC FORM SUBMIT                                                  */
/* ─────────────────────────────────────────────────────────────── */
function attachACForm(user) {
  $('ac-reset-btn')?.addEventListener('click', () => {
    if (!confirm('Reset semua data form?')) return;
    $('form-ac').reset();
    $('ac-unit-value').value = '';
    $('ac-unit-search').value = '';
    $('ac-unit-clear').style.display = 'none';
    setAutoTimestamps(); clearFormErrors('form-ac');
    resetUpload('ac-rusak'); resetUpload('ac-fix');
  });

  $('form-ac')?.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    ok &= vField($('ac-tanggal'),'err-ac-tanggal','Tanggal wajib diisi.');
    ok &= vField($('ac-waktu'),'err-ac-waktu','Waktu wajib diisi.');
    ok &= vHidden('ac-unit-value','err-ac-unit','Pilih unit AC.');
    ok &= vSelect($('ac-gangguan'),'err-ac-gangguan','Pilih jenis gangguan.');
    ok &= vField($('ac-waktu-rusak'),'err-ac-waktu-rusak','Waktu mulai kerusakan wajib diisi.');
    ok &= vFile($('ac-foto-rusak'),'err-ac-foto-rusak','Foto kerusakan wajib diunggah.');
    ok &= vField($('ac-deskripsi-rusak'),'err-ac-deskripsi-rusak','Deskripsi kerusakan wajib diisi.');
    ok &= vSelect($('ac-tindakan'),'err-ac-tindakan','Pilih tindakan perbaikan.');
    ok &= vField($('ac-deskripsi-perbaikan'),'err-ac-deskripsi-perbaikan','Deskripsi perbaikan wajib diisi.');
    ok &= vFile($('ac-foto-fix'),'err-ac-foto-fix','Foto setelah perbaikan wajib diunggah.');
    ok &= vRadio('ac-kambuh','err-ac-kambuh','Pilih apakah gangguan kambuh.');
    if (!ok) { scrollToErr(); return; }

    const btn = $('ac-submit-btn');
    setButtonLoading(btn, true);
    try {
      const [rusakB64, fixB64] = await Promise.all([
        fileToBase64($('ac-foto-rusak').files[0]),
        fileToBase64($('ac-foto-fix').files[0]),
      ]);
      const kambuh = document.querySelector('input[name="ac-kambuh"]:checked')?.value || '';
      const payload = {
        formType: 'AC',
        namaTeknisi: user.nama, nikTeknisi: user.nik,
        tanggal: $('ac-tanggal').value, waktu: $('ac-waktu').value,
        timestamp: getNowTimestamp(),
        unitAC: $('ac-unit-value').value,
        jenisGangguan: $('ac-gangguan').value,
        waktuMulaiRusak: $('ac-waktu-rusak').value,
        fotoRusakBase64: rusakB64, namaFotoRusak: $('ac-foto-rusak').files[0].name,
        deskripsiRusak: $('ac-deskripsi-rusak').value,
        tindakanPerbaikan: $('ac-tindakan').value,
        deskripsiPerbaikan: $('ac-deskripsi-perbaikan').value,
        fotoFixBase64: fixB64, namaFotoFix: $('ac-foto-fix').files[0].name,
        gangguanKambuh: kambuh,
      };
      await gasPost(payload);
      setButtonLoading(btn, false);
      showNotif('success','Laporan Berhasil Dikirim!','Data maintenance AC tersimpan ke Google Spreadsheet & foto ke Google Drive.');
      $('form-ac').reset();
      $('ac-unit-value').value = ''; $('ac-unit-search').value = ''; $('ac-unit-clear').style.display='none';
      setAutoTimestamps(); clearFormErrors('form-ac');
      resetUpload('ac-rusak'); resetUpload('ac-fix');
    } catch(err) {
      setButtonLoading(btn, false);
      showNotif('error','Gagal Mengirim',err.message||'Periksa koneksi internet.');
    }
  });
}

function resetUpload(prefix) {
  const preview = $(`${prefix}-preview`), ph = document.querySelector(`#${prefix}-area .upload-placeholder`);
  const input = $(`ac-foto-${prefix==='ac-rusak'?'rusak':prefix==='ac-fix'?'fix':prefix}`);
  if (preview) preview.style.display = 'none';
  if (ph) ph.style.display = 'flex';
}

/* ─────────────────────────────────────────────────────────────── */
/*  IPAL FORM SUBMIT                                               */
/* ─────────────────────────────────────────────────────────────── */
function attachIPALForm(user) {
  $('ipal-reset-btn')?.addEventListener('click', () => {
    if (!confirm('Reset semua data form?')) return;
    $('form-ipal').reset(); setAutoTimestamps(); clearFormErrors('form-ipal');
    const pr = $('ipal-svi-preview'), ph = document.querySelector('#ipal-svi-area .upload-placeholder');
    if (pr) pr.style.display='none'; if (ph) ph.style.display='flex';
  });

  $('form-ipal')?.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    ok &= vField($('ipal-tanggal'),'err-ipal-tanggal','Tanggal wajib diisi.');
    ok &= vField($('ipal-waktu'),'err-ipal-waktu','Waktu wajib diisi.');
    ok &= vField($('ipal-inlet-flow'),'err-ipal-inlet-flow','Flowmeter inlet wajib diisi.');
    ok &= vField($('ipal-inlet-debit'),'err-ipal-inlet-debit','Debit inlet wajib diisi.');
    ok &= vField($('ipal-outlet-flow'),'err-ipal-outlet-flow','Flowmeter outlet wajib diisi.');
    ok &= vField($('ipal-outlet-debit'),'err-ipal-outlet-debit','Debit outlet wajib diisi.');
    ok &= vField($('ipal-ras-flow'),'err-ipal-ras-flow','Flowmeter RAS wajib diisi.');
    ok &= vField($('ipal-ras-debit'),'err-ipal-ras-debit','Debit RAS wajib diisi.');
    ok &= vField($('ipal-rec-flow'),'err-ipal-rec-flow','Flowmeter recycle wajib diisi.');
    ok &= vField($('ipal-rec-debit'),'err-ipal-rec-debit','Debit recycle wajib diisi.');
    ok &= vField($('ipal-eq2-ph'),'err-ipal-eq2-ph','pH Ekualisasi 2 wajib diisi.');
    ok &= vField($('ipal-eq2-suhu'),'err-ipal-eq2-suhu','Suhu Ekualisasi 2 wajib diisi.');
    ok &= vField($('ipal-anaerob-ph'),'err-ipal-anaerob-ph','pH Anaerob wajib diisi.');
    ok &= vField($('ipal-anaerob-suhu'),'err-ipal-anaerob-suhu','Suhu Anaerob wajib diisi.');
    ok &= vField($('ipal-aer1-ph'),'err-ipal-aer1-ph','pH Aerasi 1 wajib diisi.');
    ok &= vField($('ipal-aer1-suhu'),'err-ipal-aer1-suhu','Suhu Aerasi 1 wajib diisi.');
    ok &= vField($('ipal-aer2-ph'),'err-ipal-aer2-ph','pH Aerasi 2 wajib diisi.');
    ok &= vField($('ipal-aer2-suhu'),'err-ipal-aer2-suhu','Suhu Aerasi 2 wajib diisi.');
    ok &= vField($('ipal-aer4-ph'),'err-ipal-aer4-ph','pH Aerasi 4 wajib diisi.');
    ok &= vField($('ipal-aer4-suhu'),'err-ipal-aer4-suhu','Suhu Aerasi 4 wajib diisi.');
    ok &= vField($('ipal-svi30'),'err-ipal-svi30','SVI30 wajib diisi.');
    ok &= vFile($('ipal-foto-svi'),'err-ipal-foto-svi','Foto SVI30 wajib diunggah.');
    if (!ok) { scrollToErr(); return; }

    const btn = $('ipal-submit-btn');
    setButtonLoading(btn, true);
    try {
      const sviB64 = await fileToBase64($('ipal-foto-svi').files[0]);

      // Hitung status
      const checks = [
        { v: parseFloat($('ipal-eq2-ph').value), t: IPAL_THRESHOLD.ph, name:'pH Ekualisasi 2' },
        { v: parseFloat($('ipal-inlet-debit').value), t: IPAL_THRESHOLD.debit, name:'Debit Inlet' },
        { v: parseFloat($('ipal-aer4-suhu').value), t: IPAL_THRESHOLD.suhu, name:'Suhu Aerasi 4' },
        { v: parseFloat($('ipal-svi30').value), t: IPAL_THRESHOLD.svi30, name:'SVI30' },
      ];
      const perluPerhatian = checks.filter(c => c.v > c.t).map(c=>c.name);
      const status = perluPerhatian.length > 0 ? 'Perlu Perhatian' : 'Normal';

      const payload = {
        formType: 'IPAL',
        namaTeknisi: user.nama, nikTeknisi: user.nik,
        tanggal: $('ipal-tanggal').value, waktu: $('ipal-waktu').value, timestamp: getNowTimestamp(),
        inletFlow: $('ipal-inlet-flow').value, inletDebit: $('ipal-inlet-debit').value,
        outletFlow: $('ipal-outlet-flow').value, outletDebit: $('ipal-outlet-debit').value,
        rasFlow: $('ipal-ras-flow').value, rasDebit: $('ipal-ras-debit').value,
        recycleFlow: $('ipal-rec-flow').value, recycleDebit: $('ipal-rec-debit').value,
        eq2Ph: $('ipal-eq2-ph').value, eq2Suhu: $('ipal-eq2-suhu').value,
        anarobPh: $('ipal-anaerob-ph').value, anarobSuhu: $('ipal-anaerob-suhu').value,
        aer1Ph: $('ipal-aer1-ph').value, aer1Suhu: $('ipal-aer1-suhu').value,
        aer2Ph: $('ipal-aer2-ph').value, aer2Suhu: $('ipal-aer2-suhu').value,
        aer4Ph: $('ipal-aer4-ph').value, aer4Suhu: $('ipal-aer4-suhu').value,
        svi30: $('ipal-svi30').value,
        fotoSviBase64: sviB64, namaFotoSvi: $('ipal-foto-svi').files[0].name,
        status: status, perluPerhatian: perluPerhatian.join(', '),
      };
      await gasPost(payload);
      setButtonLoading(btn, false);
      const msg = status==='Perlu Perhatian' ? `⚠️ Data tersimpan. Perlu perhatian: ${perluPerhatian.join(', ')}` : 'Data monitoring IPAL tersimpan ke Google Spreadsheet.';
      showNotif(status==='Normal'?'success':'error','Data Berhasil Dikirim!', msg);
      $('form-ipal').reset(); setAutoTimestamps(); clearFormErrors('form-ipal');
      const pr=$('ipal-svi-preview'), ph=document.querySelector('#ipal-svi-area .upload-placeholder');
      if(pr) pr.style.display='none'; if(ph) ph.style.display='flex';
    } catch(err) {
      setButtonLoading(btn, false);
      showNotif('error','Gagal Mengirim',err.message||'Periksa koneksi internet.');
    }
  });
}

/* ─────────────────────────────────────────────────────────────── */
/*  LOAD OWN HISTORY — Teknisi                                      */
/* ─────────────────────────────────────────────────────────────── */
async function loadOwnHistory(user) {
  try {
    const res = await gasFetch({ action:'getOwnHistory', nik:user.nik, role:user.role });
    const data = res.data || [];

    const total = data.length;
    let ok = 0, attn = 0;
    if (user.role === 'teknisi-ac') {
      ok   = data.filter(d => d.kambuh === 'Tidak').length;
      attn = data.filter(d => d.kambuh === 'Ya').length;
    } else {
      ok   = data.filter(d => d.status === 'Normal').length;
      attn = data.filter(d => d.status === 'Perlu Perhatian').length;
    }
    if ($('tstat-total')) $('tstat-total').textContent = total;
    if ($('tstat-ok'))    $('tstat-ok').textContent    = ok;
    if ($('tstat-attn'))  $('tstat-attn').textContent  = attn;

    const wrap = $('teknisi-history');
    if (!wrap) return;
    if (data.length === 0) { wrap.innerHTML = `<div class="activity-empty"><p>Belum ada data</p><span>Data akan tampil setelah input pertama</span></div>`; return; }

    const cols = user.role==='teknisi-ac'
      ? ['Waktu','Unit AC','Gangguan','Tindakan','Status']
      : ['Waktu','Debit Inlet','pH Eq2','SVI30','Status'];

    const rows = data.slice(0,10).map(d => {
      if (user.role === 'teknisi-ac') {
        const st = d.kambuh==='Ya' ? '<span class="history-badge badge-attention">Kambuh</span>' : '<span class="history-badge badge-normal">Berhasil</span>';
        return `<tr><td>${escHtml(d.timestamp||'')}</td><td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(d.unitAC||'')}</td><td>${escHtml(d.jenisGangguan||'')}</td><td>${escHtml(d.tindakan||'')}</td><td>${st}</td></tr>`;
      } else {
        const st = d.status==='Perlu Perhatian' ? '<span class="history-badge badge-attention">Perhatian</span>' : '<span class="history-badge badge-normal">Normal</span>';
        return `<tr><td>${escHtml(d.timestamp||'')}</td><td>${escHtml(String(d.inletDebit||''))}</td><td>${escHtml(String(d.eq2Ph||''))}</td><td>${escHtml(String(d.svi30||''))}</td><td>${st}</td></tr>`;
      }
    }).join('');

    wrap.innerHTML = `<div class="history-table-wrap"><table class="history-table"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  } catch(e) {
    const wrap = $('teknisi-history');
    if (wrap) wrap.innerHTML = `<div class="activity-empty"><p>Gagal memuat data</p><span>${e.message}</span></div>`;
  }
}

/* ─────────────────────────────────────────────────────────────── */
/*  IPAL DASHBOARD — Supervisor                                     */
/* ─────────────────────────────────────────────────────────────── */
async function loadIPALDashboard() {
  try {
    const [latestRes, chartRes] = await Promise.all([
      gasFetch({ action:'getIPALLatest' }),
      gasFetch({ action:'getIPALChart', date: getTodayDate() }),
    ]);

    const tanks = latestRes.data || {};
    let okCount = 0, attnCount = 0;
    const attentionItems = [];

    IPAL_TANKS.forEach(t => {
      const d = tanks[t.id] || {};
      const { ph, suhu, debit, svi30, ts } = d;

      // Determine status
      const warnings = [];
      if (ph !== undefined   && ph > IPAL_THRESHOLD.ph)    warnings.push({ param:'pH', val:ph, limit: IPAL_THRESHOLD.ph });
      if (debit !== undefined && debit > IPAL_THRESHOLD.debit) warnings.push({ param:'Debit', val:debit, limit: IPAL_THRESHOLD.debit });
      if (suhu !== undefined  && suhu > IPAL_THRESHOLD.suhu)  warnings.push({ param:'Suhu', val:suhu, limit: IPAL_THRESHOLD.suhu });
      if (svi30 !== undefined && svi30 > IPAL_THRESHOLD.svi30) warnings.push({ param:'SVI30', val:svi30, limit: IPAL_THRESHOLD.svi30 });

      const isWarning = warnings.length > 0;
      if (isWarning) { attnCount++; warnings.forEach(w => attentionItems.push({ tank: t.name, ...w, ts: ts||'—' })); }
      else okCount++;

      // Update tank card
      const card = $(`tank-${t.id}`);
      if (card) {
        card.className = `tank-card ${isWarning ? 'tank-card-warning' : 'tank-card-normal'}`;
      }
      const dot = $(`tdot-${t.id}`), statTxt = $(`tstat-${t.id}`);
      if (dot) { dot.className = `tank-dot ${isWarning ? 'tank-dot-warning' : 'tank-dot-ok'}`; }
      if (statTxt) { statTxt.className = `tank-status-text ${isWarning ? 'warning' : 'ok'}`; statTxt.textContent = isWarning ? 'Perhatian' : 'Normal'; }

      const paramsEl = $(`tparams-${t.id}`);
      if (paramsEl) {
        const params = [];
        if (ph !== undefined)    params.push({ label:'pH',    val: ph, warn: ph > IPAL_THRESHOLD.ph });
        if (debit !== undefined) params.push({ label:'Debit', val: debit, warn: debit > IPAL_THRESHOLD.debit, unit:'m³' });
        if (suhu !== undefined)  params.push({ label:'Suhu',  val: suhu, warn: suhu > IPAL_THRESHOLD.suhu, unit:'°C' });
        if (svi30 !== undefined) params.push({ label:'SVI30', val: svi30, warn: svi30 > IPAL_THRESHOLD.svi30, unit:'mL/g' });
        if (params.length === 0) params.push({ label:'—', val:'—', warn:false });
        paramsEl.innerHTML = params.map(p =>
          `<div class="tank-param"><span class="tank-param-label">${p.label}</span><span class="tank-param-value${p.warn?' warn':''}">${p.val !== undefined ? p.val : '—'}<span class="tank-param-unit">${p.unit||''}</span></span></div>`
        ).join('');
      }

      const tsEl = $(`tts-${t.id}`);
      if (tsEl) tsEl.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ${ts||'—'}`;
    });

    if ($('sup-stat-ok'))   $('sup-stat-ok').textContent = okCount;
    if ($('sup-stat-attn')) $('sup-stat-attn').textContent = attnCount;
    if ($('sup-stat-today'))$('sup-stat-today').textContent = IS_DEMO ? rnd(5,30,0) : '—';
    if ($('attn-count'))    $('attn-count').textContent = attentionItems.length;

    renderAttentionList(attentionItems);
    renderIPALChart(chartRes.data || {}, 'ph');
    attachIPALChartFilters(chartRes.data || {});
    loadIPALHistory();

    $('refresh-ipal-history')?.addEventListener('click', loadIPALHistory);

  } catch(e) {
    console.error('IPAL dashboard error:', e);
  }
}

function renderAttentionList(items) {
  const list = $('ipal-attention-list');
  if (!list) return;
  if (items.length === 0) {
    list.innerHTML = `<div class="attention-empty"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="20 6 9 17 4 12"/></svg><p>Semua Parameter Normal</p><span>Tidak ada threshold yang terlampaui</span></div>`;
    return;
  }
  list.innerHTML = items.slice(0,8).map(a => `
    <div class="attention-item">
      <div class="attention-item-icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg></div>
      <div class="attention-item-body">
        <div class="attention-item-label">${escHtml(a.tank)} — ${escHtml(a.param)}</div>
        <div class="attention-item-detail">
          <span class="attention-val">${escHtml(String(a.val))}</span>
          <span class="attention-sep">›</span>
          <span class="attention-limit">Batas: ${escHtml(String(a.limit))}</span>
        </div>
      </div>
      <div class="attention-item-time">${escHtml(a.ts)}</div>
    </div>`).join('');
}

function renderIPALChart(data, param) {
  const canvas = $('ipal-chart');
  if (!canvas) return;
  if (chartInstances['ipal-main']) { chartInstances['ipal-main'].destroy(); }

  const thresholds = { ph: IPAL_THRESHOLD.ph, debit: IPAL_THRESHOLD.debit, suhu: IPAL_THRESHOLD.suhu, svi30: IPAL_THRESHOLD.svi30 };
  const labels = { ph:'pH', debit:'Debit (m³)', suhu:'Suhu (°C)', svi30:'SVI30 (mL/g)' };
  const colors = { ph:'#3B82F6', debit:'#0EA5E9', suhu:'#F59E0B', svi30:'#14B8A6' };

  chartInstances['ipal-main'] = new Chart(canvas, {
    type: 'line',
    data: {
      labels: data.labels || [],
      datasets: [{
        label: labels[param] || param,
        data: data[param] || [],
        borderColor: colors[param] || '#3B82F6',
        backgroundColor: (colors[param] || '#3B82F6') + '18',
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.4,
        fill: true,
      }, {
        label: 'Batas',
        data: (data.labels||[]).map(() => thresholds[param]),
        borderColor: '#EF444488',
        borderWidth: 1.5,
        borderDash: [5,4],
        pointRadius: 0,
        fill: false,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: true, position:'top', labels:{ boxWidth:10, font:{size:11} } } },
      scales: {
        x: { grid:{color:'rgba(148,163,184,0.1)'}, ticks:{font:{size:10}} },
        y: { grid:{color:'rgba(148,163,184,0.1)'}, ticks:{font:{size:10}} }
      }
    }
  });
}

function attachIPALChartFilters(data) {
  document.querySelectorAll('[data-chart-param]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-chart-param]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderIPALChart(data, btn.dataset.chartParam);
    });
  });
}

async function loadIPALHistory() {
  const wrap = $('ipal-history-wrap');
  if (!wrap) return;
  wrap.innerHTML = `<div class="history-loading"><div class="spinner"></div> Memuat data…</div>`;
  try {
    const res = await gasFetch({ action:'getIPALHistory' });
    const data = res.data || [];
    if (data.length === 0) { wrap.innerHTML = `<div class="activity-empty"><p>Belum ada data</p></div>`; return; }
    const cols = ['Waktu','Teknisi','Inlet Debit','pH Eq2','Suhu','SVI30','Status','Foto'];
    const rows = data.slice(0,30).map(d => {
      const st = d.status==='Perlu Perhatian' ? '<span class="history-badge badge-attention">Perhatian</span>' : '<span class="history-badge badge-normal">Normal</span>';
      const foto = d.fotoSviUrl ? `<a href="${escHtml(d.fotoSviUrl)}" target="_blank" class="history-link">Lihat <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a>` : '—';
      return `<tr><td>${escHtml(d.timestamp||'')}</td><td>${escHtml(d.namaTeknisi||'')}</td><td>${escHtml(String(d.inletDebit||''))}</td><td>${escHtml(String(d.eq2Ph||''))}</td><td>${escHtml(String(d.eq2Suhu||''))}</td><td>${escHtml(String(d.svi30||''))}</td><td>${st}</td><td>${foto}</td></tr>`;
    }).join('');
    wrap.innerHTML = `<div class="history-table-wrap"><table class="history-table"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  } catch(e) {
    wrap.innerHTML = `<div class="activity-empty"><p>Gagal memuat: ${escHtml(e.message)}</p></div>`;
  }
}

/* ─────────────────────────────────────────────────────────────── */
/*  AC DASHBOARD — Supervisor                                       */
/* ─────────────────────────────────────────────────────────────── */
let acCurrentPeriod = 'monthly';
let acCurrentUnit   = '';

function attachACDashboardFilters() {
  document.querySelectorAll('#ac-period-tabs .period-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#ac-period-tabs .period-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      acCurrentPeriod = tab.dataset.period;
      loadACDashboard(acCurrentPeriod, acCurrentUnit);
    });
  });

  // Supervisor unit filter — listen for unit selection changes
  const searchEl = $('sup-ac-search');
  const listEl   = $('sup-ac-dropdown');
  if (searchEl && listEl) {
    listEl.addEventListener('mousedown', e => {
      const opt = e.target.closest('.searchable-option');
      if (!opt || opt.classList.contains('no-result')) return;
      acCurrentUnit = opt.dataset.value || '';
      const titleEl = $('ac-history-title');
      if (titleEl) titleEl.textContent = acCurrentUnit ? `History: ${acCurrentUnit}` : 'History Maintenance AC';
      loadACDashboard(acCurrentPeriod, acCurrentUnit);
    });
  }

  $('refresh-ac-history')?.addEventListener('click', () => loadACDashboard(acCurrentPeriod, acCurrentUnit));
}

async function loadACDashboard(period, unit) {
  try {
    const [statsRes, histRes] = await Promise.all([
      gasFetch({ action:'getACStats', period }),
      gasFetch({ action:'getACHistory', period, unit }),
    ]);

    const stats = statsRes.data || {};
    if ($('ac-stat-total')) $('ac-stat-total').textContent = stats.totalReports || 0;
    if ($('ac-stat-ok'))    $('ac-stat-ok').textContent    = stats.berhasil || 0;
    if ($('ac-stat-attn'))  $('ac-stat-attn').textContent  = (stats.totalReports||0) - (stats.berhasil||0);

    // Top units
    renderACTopList('ac-top-units', stats.byUnit || {});
    renderACTopList('ac-top-types', stats.byType || {});

    // Charts
    renderACBarChart(stats, period);
    renderACPieChart(stats);

    // History
    renderACHistory(histRes.data || [], unit);
  } catch(e) {
    console.error('AC Dashboard error:', e);
  }
}

function renderACTopList(containerId, dataObj) {
  const el = $(containerId);
  if (!el) return;
  const entries = Object.entries(dataObj).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const max = entries[0]?.[1] || 1;
  if (entries.length === 0) { el.innerHTML = `<div class="activity-empty"><p>Belum ada data</p></div>`; return; }
  el.innerHTML = entries.map(([name, count], i) => `
    <div class="ac-top-item">
      <span class="ac-top-rank">#${i+1}</span>
      <div style="flex:1;min-width:0">
        <div class="ac-top-name">${escHtml(name)}</div>
        <div class="ac-top-bar"><div class="ac-top-fill" style="width:${Math.round(count/max*100)}%"></div></div>
      </div>
      <span class="ac-top-count">${count}×</span>
    </div>`).join('');
}

function renderACBarChart(stats, period) {
  const canvas = $('ac-chart');
  if (!canvas) return;
  if (chartInstances['ac-bar']) chartInstances['ac-bar'].destroy();
  const count = stats.totalReports || 0;
  const ok    = stats.berhasil    || 0;
  const labels = period==='weekly' ? ['Sen','Sel','Rab','Kam','Jum','Sab','Min'] : period==='monthly' ? ['M1','M2','M3','M4'] : ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  const total = labels.map((_,i) => Math.max(0, Math.floor(count/labels.length) + rnd(-3,3,0)));
  const berhasil = total.map(v => Math.floor(v * (ok/Math.max(count,1))));
  chartInstances['ac-bar'] = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label:'Total Laporan', data: total, backgroundColor:'#BFDBFE', borderColor:'#3B82F6', borderWidth:1.5, borderRadius:4 },
        { label:'Perbaikan Berhasil', data: berhasil, backgroundColor:'#A7F3D0', borderColor:'#10B981', borderWidth:1.5, borderRadius:4 },
      ]
    },
    options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{position:'top',labels:{boxWidth:10,font:{size:11}}} }, scales:{ x:{grid:{display:false},ticks:{font:{size:10}}}, y:{grid:{color:'rgba(148,163,184,0.1)'},ticks:{font:{size:10}}} } }
  });
}

function renderACPieChart(stats) {
  const canvas = $('ac-pie-chart');
  if (!canvas) return;
  if (chartInstances['ac-pie']) chartInstances['ac-pie'].destroy();
  const ok   = stats.berhasil    || 0;
  const fail = (stats.totalReports||0) - ok;
  chartInstances['ac-pie'] = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: ['Berhasil','Kambuh'],
      datasets: [{ data: [ok, fail], backgroundColor:['#10B981','#F59E0B'], borderWidth:0 }]
    },
    options: { responsive:true, maintainAspectRatio:false, cutout:'68%', plugins:{ legend:{position:'bottom',labels:{boxWidth:10,font:{size:11}}} } }
  });
}

function renderACHistory(data, unit) {
  const wrap = $('ac-history-wrap');
  if (!wrap) return;
  if (data.length === 0) { wrap.innerHTML = `<div class="activity-empty"><p>Belum ada data untuk filter ini.</p></div>`; return; }
  const cols = ['Waktu','Teknisi','Unit AC','Gangguan','Tindakan','Status','Foto'];
  const rows = data.slice(0,50).map(d => {
    const st = d.kambuh==='Ya' ? '<span class="history-badge badge-attention">Kambuh</span>' : '<span class="history-badge badge-normal">Berhasil</span>';
    const foto = d.fotoRusakUrl ? `<a href="${escHtml(d.fotoRusakUrl)}" target="_blank" class="history-link">Rusak</a>` : '';
    const foto2 = d.fotoFixUrl ? ` <a href="${escHtml(d.fotoFixUrl)}" target="_blank" class="history-link">Fix</a>` : '';
    return `<tr><td style="white-space:nowrap">${escHtml(d.timestamp||'')}</td><td>${escHtml(d.namaTeknisi||'')}</td><td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(d.unitAC||'')}</td><td>${escHtml(d.jenisGangguan||'')}</td><td>${escHtml(d.tindakan||'')}</td><td>${st}</td><td>${foto}${foto2}</td></tr>`;
  }).join('');
  wrap.innerHTML = `<div class="history-table-wrap"><table class="history-table"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ─────────────────────────────────────────────────────────────── */
/*  LOGIN                                                           */
/* ─────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();

  $('theme-toggle-login')?.addEventListener('click', () => setTheme(html.getAttribute('data-theme')==='dark'?'light':'dark'));

  const passEl = $('password'), togglePassBtn = $('toggle-pass');
  togglePassBtn?.addEventListener('click', () => {
    const isP = passEl.type === 'password';
    passEl.type = isP ? 'text' : 'password';
    $('eye-open').style.display  = isP ? 'none' : 'block';
    $('eye-closed').style.display= isP ? 'block': 'none';
  });

  $('nik')?.addEventListener('input', () => { $('nik-error').textContent=''; $('login-error').textContent=''; $('nik').classList.remove('has-error'); });
  passEl?.addEventListener('input', () => { $('pass-error').textContent=''; $('login-error').textContent=''; passEl.classList.remove('has-error'); });

  $('login-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const nikEl = $('nik'), loginBtn = $('login-btn');
    const nik = nikEl.value.trim(), pass = passEl.value;
    let valid = true;
    if (!nik)  { $('nik-error').textContent='NIK tidak boleh kosong.'; nikEl.classList.add('has-error'); valid=false; }
    if (!pass) { $('pass-error').textContent='Password tidak boleh kosong.'; passEl.classList.add('has-error'); valid=false; }
    if (!valid) return;

    setButtonLoading(loginBtn, true);
    await delay(700);

    const user = USERS.find(u => u.nik===nik && u.password===pass);
    if (!user) {
      setButtonLoading(loginBtn, false);
      $('login-error').textContent = 'NIK atau password salah.';
      nikEl.classList.add('has-error'); passEl.classList.add('has-error'); passEl.value='';
      return;
    }
    currentUser = user;
    setButtonLoading(loginBtn, false);
    buildAppShell(user);
  });

  $('notif-close')?.addEventListener('click', hideNotif);

  if (IS_DEMO) {
    console.log('%cBUMI v2.0 — Demo Mode Aktif', 'color:#3B82F6;font-weight:800;font-size:14px;');
    console.log('%cDemo accounts:', 'color:#10B981;font-size:11px;');
    console.log('%c  Teknisi IPAL    : NIK 1001 / ipal123', 'color:#64748B;font-size:11px;');
    console.log('%c  Teknisi AC      : NIK 1002 / ac123', 'color:#64748B;font-size:11px;');
    console.log('%c  Supervisor IPAL : NIK 2001 / svipal123', 'color:#64748B;font-size:11px;');
    console.log('%c  Supervisor AC   : NIK 2002 / svac123', 'color:#64748B;font-size:11px;');
    console.log('%cGanti GAS_URL di script.js untuk mode produksi.', 'color:#F59E0B;font-size:11px;');
  }
});
