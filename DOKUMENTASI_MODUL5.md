# Dokumentasi Demo — Modul 5 (Device Access) pada Sablon_App

Dokumen ini ditulis dari kode yang **benar-benar ada** di project. Nomor baris bisa bergeser sedikit jika kode diubah.
Rubrik penilaian Modul 5 (bagian Tugas Pekan Demo = 60%):

| Kriteria | Bobot | Di mana di aplikasi |
|---|---|---|
| Codelab 1–3 | 40% | Dikerjakan di lab sesuai PDF (materi sama diterapkan di app) |
| Gunakan minimal satu library Device Access yang dibahas modul | 10% | `expo-document-picker` → `components/DesignUploader.tsx` |
| Gunakan minimal satu library Device Access lain (selain location, camera, document-picker) | 10% | `expo-haptics` → `app/order-confirmation.tsx` (tombol *Kirim Pesanan*) |
| Buat PDF 5–10 halaman berisi alur logika kode | 10% | Dokumen ini |
| Menjawab pertanyaan | 15% | Bagian 8 di bawah |
| Menyelesaikan modifikasi kode | 15% | Bagian 9 di bawah |

Pada aplikasi ini **hanya satu** library Device Access dari modul yang dipakai, yaitu **Document Picker**, ditambah **satu** library Device Access di luar modul, yaitu **Haptics**.

---

## 1. Fitur baru

1. **Document Picker (expo-document-picker)** — Tombol **Choose from File** di halaman *Upload Design*. Pengguna memilih file gambar (PNG/JPG/JPEG) dari penyimpanan perangkat. Ini menggantikan tombol galeri sebelumnya (*Choose from Gallery*), dengan lokasi yang sama di alur desain.
2. **Haptics (expo-haptics)** — Saat tombol **Kirim Pesanan** di halaman *Konfirmasi Pesanan* ditekan, perangkat memberi **umpan balik getar**. Getar tambahan juga dipicu saat pesanan berhasil (success) atau gagal (error).

**Integrasi dengan modul sebelumnya:** Document Picker masuk ke alur desain (Modul 1) lewat komponen `DesignUploader` yang sudah ada; hasil file dipakai oleh mockup editor (`draft.designUri` + `designSize`). Haptics memakai tombol `Btn` dan alur `submit()` yang sudah ada di `order-confirmation.tsx` (Modul 1–2), tanpa mengubah logika penyimpanan pesanan.

---

## 2. Struktur file

**Diubah:**
| File | Perubahan |
|---|---|
| `components/DesignUploader.tsx` | Ganti `expo-image-picker` → `expo-document-picker`; tombol *Choose from Gallery* → *Choose from File*; dimensi gambar dibaca via `Image.getSize` |
| `app/order-confirmation.tsx` | + import `expo-haptics`; getar saat tombol ditekan + notifikasi sukses/gagal |
| `package.json` | + `expo-document-picker`, `expo-haptics`; hapus paket device access yang tidak dipakai |
| `app.json` | Hapus config plugin device access yang tidak dipakai (lokasi/kamera/biometrik) |

**Dihapus (tidak dipakai lagi):**
| File | Alasan |
|---|---|
| `app/location.tsx` | Fitur Location/GPS tidak dipakai |
| `app/document.tsx` | Document Picker dipindah ke alur *Upload Design* |
| `app/camera.tsx` | Fitur Camera tidak dipakai |
| `app/biometric.tsx` | Fitur biometrik tidak dipakai |

---

## 3. Penjelasan konsep (bahasa sederhana)

- **Native Device Access** = aplikasi memakai fitur perangkat (file, getaran) lewat API/library native, bukan mengakses hardware langsung. Di Expo, `expo-document-picker` dan `expo-haptics` menjadi jembatan antara kode TypeScript dan kemampuan native Android/iOS.
- **Permission (izin)** = persetujuan pengguna sebelum fitur sensitif dipakai. **Document picker tidak butuh izin runtime** karena memakai UI bawaan sistem (iOS `UIDocumentPickerViewController`, Android Storage Access Framework). **Haptics juga tidak butuh izin.**
- **`async`/`await`** = fungsi yang membuka file picker bersifat asynchronous (mengembalikan `Promise`). `await` menunggu pengguna memilih file, lalu `Promise` selesai (*resolved*).
- **Union type** = tipe yang bisa bernilai salah satu bentuk. `DocumentPickerResult = DocumentPickerSuccessResult | DocumentPickerCanceledResult`.
- **Haptics** = getaran halus pada perangkat. `impactAsync` = getar "sentuhan" umum; `notificationAsync` = pola getar khusus notifikasi (berhasil/gagal).

---

## 4. Lokasi implementasi tiap materi

| Materi Modul 5 | File : baris | Keterangan |
|---|---|---|
| Import `expo-document-picker` | `components/DesignUploader.tsx`:3 | `import * as DocumentPicker from 'expo-document-picker'` |
| `getDocumentAsync()` | `components/DesignUploader.tsx`:18 | Membuka UI pilih file → `Promise<DocumentPickerResult>` |
| Filter tipe file | `components/DesignUploader.tsx`:19 | `type: ['image/png', 'image/jpeg']` |
| Membedakan canceled vs success | `components/DesignUploader.tsx`:23 | `if (res.canceled) return;` |
| Mengambil `assets[0]` | `components/DesignUploader.tsx`:25 | `DocumentPickerAsset` |
| Membaca metadata (`mimeType`, `name`, `uri`) | `components/DesignUploader.tsx`:25–28 | validasi format PNG/JPG |
| Membaca dimensi gambar | `components/DesignUploader.tsx`:30–34 | `Image.getSize(uri, (w,h)=>…)` (picker tidak memberi width/height) |
| Tombol *Choose from File* | `components/DesignUploader.tsx`:41 | Memicu `pick()` |
| Import `expo-haptics` | `app/order-confirmation.tsx`:1 | `import * as Haptics from 'expo-haptics'` |
| Haptics saat tombol ditekan | `app/order-confirmation.tsx`:30 | `Haptics.impactAsync(ImpactFeedbackStyle.Medium)` |
| Haptics notifikasi sukses | `app/order-confirmation.tsx`:42 | `Haptics.notificationAsync(NotificationFeedbackType.Success)` |
| Haptics notifikasi gagal | `app/order-confirmation.tsx`:46 | `Haptics.notificationAsync(NotificationFeedbackType.Error)` |

---

## 5. Cara kerja alur logika

**Document Picker — tombol *Choose from File* (`components/DesignUploader.tsx`):**
```
tekan "Choose from File" → pick()
 → setError('')
 → await DocumentPicker.getDocumentAsync({ type: ['image/png','image/jpeg'], copyToCacheDirectory: true })
 → res.canceled ?  berhenti (tidak error)
                : ambil a = res.assets[0]
                  → validasi uri ada? format PNG/JPG?
                  → Image.getSize(a.uri, (w,h) => onPicked(a.uri, w, h), () => error)
 → onPicked mengisi draft: designUri + designSize {w,h}
 → thumbnail design tampil
```

**Haptics — tombol *Kirim Pesanan* (`app/order-confirmation.tsx`):**
```
tekan "Kirim Pesanan" → submit()
 → Haptics.impactAsync(Medium)              // getar saat tombol ditekan
 → validasi nama & nomor WhatsApp
 → await createOrder(...)
     → sukses: Haptics.notificationAsync(Success) → reset() → ke halaman sukses
     → gagal : Haptics.notificationAsync(Error)   → tampilkan pesan error
```

**Mengapa dimensi dibaca dengan `Image.getSize`?**
Berbeda dari image picker, `DocumentPickerAsset` hanya berisi `name`, `size`, `mimeType`, `uri` — **tanpa** `width`/`height`. Padahal mockup editor butuh `designSize` (rasio gambar) agar desain tampil proporsional. `Image.getSize(uri, (w, h) => …)` membaca dimensi dari file gambar secara asynchronous, lalu hasilnya diteruskan ke `onPicked`.

**Mengapa haptics memakai `.catch(() => {})`?**
`impactAsync`/`notificationAsync` mengembalikan `Promise<void>`. Di lingkungan yang tidak punya hardware getar (mis. web/emulator) panggilan bisa gagal; `.catch(() => {})` mencegah *unhandled rejection* sehingga aplikasi tetap aman. Getar adalah bonus UX, bukan syarat fungsional, jadi kegagalannya diabaikan.

**Mengapa memilih Document Picker (bukan gallery)?**
Sesuai ketentuan tugas: hanya **satu** library Device Access dari modul yang diterapkan. Document Picker dipilih karena paling masuk akal untuk alur unggah desain, dan tidak memerlukan izin runtime.

---

## 6. Langkah demonstrasi di ponsel (Expo Go)

Syarat: jalankan `npx expo start --go --clear`, scan QR dengan Expo Go.

1. **Document Picker:** Beranda → **Mulai Design** → pilih baju & ukuran → **Lanjutkan** → halaman *Upload Design* → tekan **Choose from File** → pilih file PNG/JPG dari penyimpanan. Thumbnail design muncul, lalu tekan **Gunakan Design**.
2. **Haptics:** lanjutkan ke *Customize Design* → **Konfirmasi Design** → isi Nama & Nomor WhatsApp → tekan **Kirim Pesanan**. Perangkat bergetar, lalu muncul halaman *Berhasil*.
3. **Cek fitur lama:** *Inspirasi Kaos*, *Pesanan Saya*, *Bantuan*, *Admin* (Modul 1–3) tetap berjalan.

---

## 7. Hasil pengujian (jujur apa adanya)

| Pengujian | Hasil |
|---|---|
| `npx tsc --noEmit` | Lulus, 0 error |
| `npx expo lint` (file yang diubah) | 0 error |
| `npx expo install expo-haptics` | Berhasil, versi SDK 58 (`~58.0.8`) |
| Hapus paket device access tak terpakai | Berhasil (8 paket dihapus) |

**Batasan pengujian yang perlu kamu tahu:**
- **Belum diuji di ponsel sungguhan.** Document Picker hanya bisa dipastikan di perangkat/Expo Go; di web ia memakai file input browser.
- **Haptics tidak terasa di emulator/web.** Getaran hanya muncul di perangkat fisik yang mendukung, dan tidak menimbulkan error bila tidak didukung.
- Jika file yang dipilih ternyata bukan gambar valid, aplikasi menampilkan pesan error dan tidak melanjutkan ke mockup.

---

## 8. Contoh pertanyaan asisten + jawaban (berdasarkan kode ini)

**1. Apa itu Native Device Access?**
Kemampuan aplikasi memakai fitur perangkat (file, getaran) lewat API/library native. Di app ini: `expo-document-picker` (memilih file) dan `expo-haptics` (getaran).

**2. Library Device Access dari modul apa yang dipakai, dan di mana?**
`expo-document-picker`, dipakai di `components/DesignUploader.tsx` pada tombol **Choose from File** (baris 18 `getDocumentAsync`).

**3. Library Device Access tambahan apa yang dipakai, dan di mana?**
`expo-haptics`, dipakai di `app/order-confirmation.tsx`: getar saat tombol **Kirim Pesanan** ditekan (baris 30), plus getar notifikasi sukses/gagal (baris 42, 46).

**4. Kenapa document picker tidak butuh izin runtime?**
Karena ia memakai UI bawaan sistem (iOS `UIDocumentPickerViewController`, Android Storage Access Framework) yang sudah mengatur akses file; pengguna memilih file secara eksplisit sehingga tidak perlu prompt izin manual.

**5. Apa tipe kembalian `getDocumentAsync()`?**
`Promise<DocumentPickerResult>`, yaitu *union* `DocumentPickerSuccessResult | DocumentPickerCanceledResult`. Kita cek `if (res.canceled) return;` lalu ambil `res.assets[0]`.

**6. Kenapa `assets` berupa array padahal memilih satu file?**
Karena `getDocumentAsync` mendukung `multiple: true`. Di sini `multiple: false` (satu file), tetapi bentuk kembalian tetap array, jadi diambil index 0.

**7. Apa isi `DocumentPickerAsset`?**
`name`, `size?`, `mimeType?`, `uri`, dan `lastModified`. Tidak ada `width`/`height` — karena itu dipakai `Image.getSize`.

**8. Kenapa memakai `Image.getSize`?**
Document picker tidak memberi dimensi gambar, sedangkan mockup butuh `designSize` (rasio) agar desain proporsional. `Image.getSize(uri, (w,h)=>…)` membaca ukuran file secara asynchronous (baris 30–34).

**9. Apa beda `impactAsync` dan `notificationAsync` di haptics?**
`impactAsync` = getar singkat untuk sentuhan (dipakai saat tombol ditekan). `notificationAsync` = pola getar khusus notifikasi (Success/Error) untuk menandai hasil aksi.

**10. Kenapa hasil haptics diberi `.catch(() => {})`?**
Karena haptics mengembalikan Promise dan bisa gagal di perangkat/lingkungan tanpa getar. `.catch` mencegah *unhandled rejection* agar aplikasi tidak error; getar hanya bonus UX.

**11. Apa yang terjadi jika pengguna membatalkan pemilihan file?**
`res.canceled` bernilai `true`, fungsi langsung `return` tanpa mengubah state dan tanpa menampilkan error.

**12. Apakah haptic mengganggu penyimpanan pesanan?**
Tidak. Haptic dipanggil tanpa `await` (fire-and-forget) di awal `submit()`, sehingga tidak menahan proses `createOrder`. Pesanan tetap tersimpan seperti biasa.

---

## 9. Contoh modifikasi kode yang mungkin diminta

| Permintaan | Yang diubah |
|---|---|
| Ubah teks tombol | `title="Choose from File"` di `components/DesignUploader.tsx`:41 |
| Izinkan semua tipe file | ganti `type: [...]` menjadi `'*/*'` di `components/DesignUploader.tsx`:19 |
| Izinkan pilih banyak file | `multiple: true`, lalu iterasi `res.assets` |
| Ganti jenis getar saat tekan | `Haptics.ImpactFeedbackStyle.Light` / `Heavy` di `app/order-confirmation.tsx`:30 |
| Hapus getar sukses | hapus baris `notificationAsync(Success)` di `app/order-confirmation.tsx`:42 |
| Tambah getar saat tambah/kurangi quantity | panggil `Haptics.selectionAsync()` di handler `−`/`+` |
| Ganti library tambahan | ganti `expo-haptics` dengan mis. `expo-battery`, `expo-clipboard`, `expo-sensors` |
| Kembalikan thumbnail lebih kecil | ubah `width/height` `Image` di `components/DesignUploader.tsx`:45 |

---

## 10. Hal yang perlu dipelajari sebelum demo

1. Jelaskan alur *Choose from File* dari tombol ditekan sampai thumbnail muncul, tanpa membuka kode.
2. Jelaskan struktur `DocumentPickerResult` (union) dan kenapa `assets` array.
3. Jelaskan kenapa document picker tidak butuh izin runtime.
4. Jelaskan kenapa dimensi dibaca lewat `Image.getSize` (picker tidak memberi width/height).
5. Bedakan `impactAsync` vs `notificationAsync` dan kapan memakainya.
6. Jelaskan mengapa haptics diberi `.catch(() => {})` dan mengapa tidak di-`await`.
7. Latihan: ubah teks tombol dan jenis getar, lalu jalankan ulang tanpa memakai AI.
