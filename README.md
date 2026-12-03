# Borang Pilihan Mata Pelajaran 2027 – SK Kiandongo

Borang web statik (GitHub Pages) untuk guru SK Kiandongo memilih mata pelajaran dan kelas bagi sesi 2027.
Guru **tidak perlu akaun**. Pilihan dihantar terus ke Google Sheets sekolah melalui Google Apps Script.
Jika penghantaran gagal, pilihan kekal sebagai draf dalam pelayar guru dan boleh dihantar semula.

- Tahun 1 (1 BAIDURI): subjek **Kurikulum Persekolahan 2027 (KP2027)**
- Tahun 2–6 (NILAM, INTAN, KRISTAL, MUTIARA, DELIMA): subjek **KSSR Semakan 2017**

## Struktur repo

```
index.html            Borang + rumusan (satu fail, tiada dependency)
apps-script/Code.gs   Backend Google Apps Script
apps-script/appsscript.json  Manifest (zon masa, skop, tetapan Web App)
README.md
.gitignore
LICENSE
```

---

## Deployment semasa (melalui clasp)

Sheet dan Web App sudah dicipta dengan `clasp` (fail `.clasp.json` tempatan, tidak di-commit):

- Google Sheet: <https://docs.google.com/spreadsheets/d/1vkkXPRPlmfblEU8KqiqsnD5zi5PLLt-X3gjIzsP2ZMM/edit>
- Editor Apps Script: <https://script.google.com/d/1JSiOtX8DTNkf6tZDFd06QCTqieho4JwHoHKBR0D1wwZUNXbBaJuQNgQ0/edit>

Kemas kini backend selepas mengubah `Code.gs` (URL `/exec` kekal sama):

```powershell
clasp push -f
clasp deploy -i AKfycby3i6LM4CsJvZsfbve294UfnOK6Q059eRn5otjKeAIJNAS-s7St2KJNgd2dpng21ZJ5 -d "kemas kini"
```

Langkah 1–2 di bawah ialah cara manual (tanpa clasp) jika perlu menyediakan semula dari awal.

## Langkah 1 – Sediakan Google Sheets + Apps Script

1. Cipta Google Sheet baharu, contoh: `Pilihan Subjek 2027 – SK Kiandongo`.
2. **Extensions → Apps Script**. Padam kod asal, tampal seluruh isi `apps-script/Code.gs`, dan **Save**.
3. **Project Settings (ikon gear) → Script Properties → Add script property**
   - Property: `ADMIN_KEY`
   - Value: kata kunci rahsia anda sendiri (contoh 12 aksara rawak). Kunci ini digunakan untuk memuat rumusan.
4. Kembali ke **Editor**, pilih fungsi `setup`, dan tekan **Run**. Benarkan akses (Authorize).
   Sheet `Pilihan` dan `Agihan` akan dicipta.
5. **Deploy → New deployment → Select type: Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Tekan **Deploy**, kemudian salin **Web app URL** (berakhir dengan `/exec`).

> Jika `Code.gs` diubah kemudian: **Deploy → Manage deployments → Edit (pensel) → Version: New version → Deploy**.
> URL kekal sama.

## Langkah 2 – Isi konfigurasi dalam `index.html`

Cari bahagian `KONFIGURASI` di dalam `<script>`:

```js
const SCRIPT_URL='https://script.google.com/macros/s/XXXXXXXX/exec';
const TUTUP='2026-12-15';   // tarikh tutup (pilihan)
```

Senarai kelas (`DEF`) dan senarai guru (`DEFG`) juga berada di bahagian yang sama. Ubah di situ jika ada perubahan.

## Langkah 3 – Push ke GitHub (branch `main`) dan aktifkan Pages

PowerShell (Windows):

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
cd D:\pilihan-subjek-2027
git init
git add .
git commit -m "Borang pilihan mata pelajaran 2027"
git branch -M main
git remote add origin https://github.com/g-95272556-collab/pilihan-subjek-2027.git
git push -u origin main
```

> Cipta repo kosong `pilihan-subjek-2027` di GitHub dahulu (tanpa README).

Kemudian di GitHub: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.

URL borang (selepas 1–2 minit):

```
https://g-95272556-collab.github.io/pilihan-subjek-2027/
```

Kemas kini seterusnya:

```powershell
git add .
git commit -m "Kemas kini senarai guru"
git push origin main
```

---

## Cara guna

**Guru**
1. Buka pautan borang, pilih nama, dan ketik subjek bagi setiap kelas (sekali = Utama, dua kali = Boleh ajar, tiga kali = batal).
2. Tekan **Hantar pilihan**. Hantar semula bila-bila masa untuk mengemas kini, kerana baris guru yang sama akan diganti.
3. Jika gagal, semak sambungan internet dan tekan **Hantar pilihan** sekali lagi (pilihan kekal sebagai draf dalam pelayar).

**Pentadbir**
- **Data mentah:** Google Sheet → `Agihan` (satu baris bagi setiap pilihan; boleh tapis / pivot) dan `Pilihan` (satu baris bagi setiap guru).
- **Rumusan visual:** Buka borang → tab **Tetapan pentadbir** → masukkan `ADMIN_KEY` → **Muat rumusan**.
  Tab **Rumusan agihan** menunjukkan status setiap kelas × subjek (hijau / kuning / merah) dan guru yang belum menghantar.
- **Padam borang:** selepas rumusan dimuat, tekan **Padam** pada baris guru, kemudian **Pasti padam?**. Baris guru itu dibuang daripada sheet `Pilihan` dan `Agihan`. Tidak boleh dibatalkan; guru boleh menghantar semula.

## Verifikasi

| Semakan | Cara |
|---|---|
| Web App berfungsi | Buka `SCRIPT_URL?key=ADMIN_KEY` dalam pelayar → mesti papar `{"ok":true,"data":[...]}` |
| Kunci salah ditolak | Buka `SCRIPT_URL?key=salah` → `{"ok":false,...}` |
| Penghantaran | Isi borang ujian → semak baris baharu dalam sheet `Pilihan` dan `Agihan` → padam baris ujian |
| GitHub Pages | `index.html` berada di root repo; Settings → Pages menunjukkan URL aktif |

## Ralat lazim

| Ralat | Punca / pembetulan |
|---|---|
| "Gagal menghantar" setiap kali | `SCRIPT_URL` salah atau Web App bukan **Anyone**. Deploy semula dengan *Who has access: Anyone*. |
| "Kunci pentadbir salah" | `ADMIN_KEY` belum ditetapkan dalam Script Properties, atau berbeza huruf besar/kecil. |
| Perubahan `Code.gs` tidak berkesan | Perlu **New version** dalam *Manage deployments*. |
| Halaman 404 di GitHub Pages | Pages belum diaktifkan, atau `index.html` tiada di root branch `main`. |

## Nota

- Senarai subjek KP2027 adalah berdasarkan senarai yang diumumkan KPM (BPK). Sahkan dengan DSKP / surat pekeliling terkini.
- Web App terbuka kepada sesiapa yang ada URL. Jangan kongsi `SCRIPT_URL` di luar kumpulan guru, dan semak sheet sebelum memuktamadkan agihan.
