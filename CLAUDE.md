# CLAUDE.md – Borang Pilihan Mata Pelajaran 2027 (SK Kiandongo)

## Konteks projek
- Borang web statik untuk guru SK Kiandongo (PPD Telupid-Tongod, Sabah) memilih mata pelajaran + kelas bagi sesi 2027.
- Hos: **GitHub Pages**, repo `g-95272556-collab/pilihan-subjek-2027`, branch `main`, root.
- Backend: **Google Apps Script Web App** (`apps-script/Code.gs`) yang ditampal dalam Google Sheet sekolah.
- Guru tidak perlu akaun. Jika POST gagal → borang jana teks + kod `P27:<base64 JSON>` untuk dihantar melalui WhatsApp, kemudian pentadbir tampal di tab Tetapan.

## Peraturan wajib
- Bahasa Melayu Malaysia untuk semua UI, komen dan dokumentasi.
- Git: **hanya branch `main` (`origin/main`)**. Jangan cipta branch baharu dalam apa jua keadaan.
- Deploy hanya melalui `git push origin main` (GitHub Pages). Tiada deploy terus.
- Terminal default: PowerShell (Windows). Laluan tempatan dicadangkan: `D:\pilihan-subjek-2027`.
- Kekalkan satu fail `index.html` tanpa dependency/build step.

## Struktur
```
index.html            Borang, rumusan, tetapan (HTML+CSS+JS dalam satu fail)
apps-script/Code.gs   doPost (simpan/upsert ikut nama) + doGet (?key=ADMIN_KEY → semua borang)
README.md             Arahan setup Apps Script + GitHub Pages
```

## Konfigurasi dalam index.html (bahagian `KONFIGURASI`)
- `SCRIPT_URL` – URL Web App `/exec` (kosong = mod WhatsApp sahaja). **Belum diisi.**
- `TUTUP` – tarikh tutup `YYYY-MM-DD` (pilihan).
- `DEF` – kelas 2027 (satu kelas setiap tahun; nama kelas ikut kohort naik):
  1 BAIDURI, 2 NILAM, 3 INTAN, 4 KRISTAL, 5 MUTIARA, 6 DELIMA.
- `DEFG` – guru 2027 (9 orang):
  Jimmy Patrick Gantor (Guru Besar), Andrew Bin Justine (PK Pentadbiran), Fazilah Binti Ali (PK HEM),
  Oktovyanti Koh (PK Kokurikulum), Betty Bin Jim, Jida Minses, Mohd Khairul Aiman Mohd Yusof,
  Stenley Dominic, Taimah Binti Ilok.
  (Jemsan, Aloha, Amri telah bertukar – jangan masukkan.)

## Kurikulum
- Tahun 1 → **KP2027** (`KP27`): BM, BI, Matematik, P. Islam, P. Moral, Alam dan Manusia: Pembelajaran Bersepadu (Teras);
  P. Jasmani (Wajib); B. Kadazandusun, B. Arab, B. Cina SK, Bahasa Isyarat Malaysia (Tambahan); Pembentukan Karakter (Program, 60 minit/minggu).
- Tahun 2–3 → KSSR Semakan 2017 (`K23`); Tahun 4–6 → `K46` (+ Sejarah, RBT, TMK).
- Senarai KSSR T2–6 belum disahkan dengan DSKP – sahkan sebelum muktamad.

## Model data
- Pilihan guru: `picks = [{k:"<Kelas>|<KOD>", v:1|2}]` (1 = Utama, 2 = Boleh ajar).
- POST body: `{nama, jawatan, opsyen, catatan, picks, at, src, rows:[{kelas,tahun,subjek,tahap}]}`.
- Sheet `Pilihan` (1 baris/guru, upsert ikut nama) dan `Agihan` (1 baris/pilihan, diganti setiap hantar).
- Script Property: `ADMIN_KEY`.

## Status
- [x] Borang, rumusan, tetapan, mod WhatsApp – diuji headless (Playwright) dengan endpoint tiruan; tiada ralat JS.
- [ ] Cipta repo GitHub + push `main` + aktifkan Pages.
- [ ] Deploy Apps Script, isi `SCRIPT_URL`, uji hujung-ke-hujung dengan Sheet sebenar.
- [ ] (Pilihan) Jana Excel agihan akhir daripada sheet `Agihan` selepas tarikh tutup.

## Verifikasi pantas
```powershell
# Web App
Invoke-RestMethod "$SCRIPT_URL?key=ADMIN_KEY_ANDA"
# Status git
git status; git branch --show-current   # mesti 'main'
```
