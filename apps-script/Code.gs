/**
 * Borang Pilihan Mata Pelajaran 2027 – SK Kiandongo
 * Backend Google Apps Script (Web App) untuk GitHub Pages.
 *
 * Sheet "Pilihan" : satu baris bagi setiap guru (dikemas kini jika guru hantar semula).
 * Sheet "Agihan"  : satu baris bagi setiap pilihan (kelas × subjek) – sedia untuk pivot/tapis.
 *
 * Script Property wajib: ADMIN_KEY (kunci untuk memuat rumusan di tab Tetapan).
 */

const SHEET_P = 'Pilihan';
const SHEET_A = 'Agihan';
const HDR_P = ['Masa', 'Nama', 'Jawatan', 'Opsyen', 'Catatan', 'Pilihan (JSON)', 'Sumber'];
const HDR_A = ['Masa', 'Nama', 'Jawatan', 'Kelas', 'Tahun', 'Mata Pelajaran', 'Tahap Pilihan'];

/** Jalankan sekali dari editor untuk mencipta kedua-dua sheet. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensure_(ss, SHEET_P, HDR_P);
  ensure_(ss, SHEET_A, HDR_A);
}

function ensure_(ss, name, hdr) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(hdr);
    sh.getRange(1, 1, 1, hdr.length).setFontWeight('bold').setBackground('#2147a8').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, hdr.length).createFilter();
  }
  return sh;
}

/** Teks selamat: had panjang + elak formula injection. */
function s_(v) {
  let t = String(v == null ? '' : v).slice(0, 500);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Terima borang guru (POST JSON). */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const nama = String(d.nama || '').trim();
    if (!nama) return out_({ ok: false, error: 'Nama kosong' });
    if (d.action === 'padam') return padam_(nama, d.key);
    if (!Array.isArray(d.picks) || !d.picks.length) return out_({ ok: false, error: 'Tiada pilihan' });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const p = ensure_(ss, SHEET_P, HDR_P);
    const a = ensure_(ss, SHEET_A, HDR_A);
    const now = new Date();
    const key = nama.toLowerCase();

    // Hanya simpan pilihan yang sah {k: "Kelas|KOD", v: 1|2}
    const picks = d.picks
      .filter(x => x && typeof x.k === 'string' && (x.v === 1 || x.v === 2))
      .slice(0, 300)
      .map(x => ({ k: x.k.slice(0, 80), v: x.v }));

    // 1) Sheet Pilihan – kemas kini baris sedia ada atau tambah baharu
    const rec = [now, s_(nama), s_(d.jawatan), s_(d.opsyen), s_(d.catatan), JSON.stringify(picks), s_(d.src || 'web')];
    const vals = p.getDataRange().getValues();
    let row = -1;
    for (let i = 1; i < vals.length; i++) {
      if (String(vals[i][1]).replace(/^'/, '').trim().toLowerCase() === key) { row = i + 1; break; }
    }
    if (row > 0) p.getRange(row, 1, 1, rec.length).setValues([rec]);
    else p.appendRow(rec);

    // 2) Sheet Agihan – buang baris lama guru ini, tambah baris baharu
    const av = a.getDataRange().getValues();
    for (let i = av.length - 1; i >= 1; i--) {
      if (String(av[i][1]).replace(/^'/, '').trim().toLowerCase() === key) a.deleteRow(i + 1);
    }
    const rows = (Array.isArray(d.rows) ? d.rows : []).slice(0, 300)
      .map(r => [now, s_(nama), s_(d.jawatan), s_(r.kelas), Number(r.tahun) || '', s_(r.subjek), s_(r.tahap)]);
    if (rows.length) a.getRange(a.getLastRow() + 1, 1, rows.length, HDR_A.length).setValues(rows);

    return out_({ ok: true, updated: row > 0 });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Padam semua baris seorang guru daripada kedua-dua sheet (perlu ADMIN_KEY). Dipanggil di dalam kunci doPost. */
function padam_(nama, kunci) {
  const k = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!k || kunci !== k) return out_({ ok: false, error: 'Kunci pentadbir salah' });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const key = nama.toLowerCase();
  let n = 0;
  [ensure_(ss, SHEET_P, HDR_P), ensure_(ss, SHEET_A, HDR_A)].forEach((sh, idx) => {
    const v = sh.getDataRange().getValues();
    for (let i = v.length - 1; i >= 1; i--) {
      if (String(v[i][1]).replace(/^'/, '').trim().toLowerCase() === key) {
        sh.deleteRow(i + 1);
        if (idx === 0) n++;
      }
    }
  });
  return out_({ ok: true, deleted: n });
}

/** Pulangkan semua borang untuk tab Rumusan (perlu ?key=ADMIN_KEY). */
function doGet(e) {
  const k = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!k || !e || !e.parameter || e.parameter.key !== k) return out_({ ok: false, error: 'Kunci pentadbir salah' });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const p = ensure_(ss, SHEET_P, HDR_P);
  const v = p.getDataRange().getValues().slice(1);
  const data = v.filter(r => r[1]).map(r => {
    let picks = [];
    try { picks = JSON.parse(r[5]); } catch (x) {}
    const un = t => String(t).replace(/^'/, '');
    return { nama: un(r[1]), jawatan: un(r[2]), opsyen: un(r[3]), catatan: un(r[4]), picks: picks, at: new Date(r[0]).getTime() };
  });
  return out_({ ok: true, data: data });
}
