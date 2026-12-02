# Dokumentasi Demo — Modul 5 (Device Access) pada Sablon_App

Dokumen ini ditulis dari kode yang **benar-benar ada** di project. Nomor baris bisa bergeser sedikit jika kode diubah.
Rubrik penilaian Modul 5 (PDF hlm. 46, bagian Tugas Pekan Demo = 60%):

| Kriteria | Bobot | Di mana di aplikasi |
|---|---|---|
| Codelab 1–3 (Location, Document Picker, Camera) | 40% | `app/location.tsx`, `app/document.tsx`, `app/camera.tsx` |
| Minimal satu library Device Access yang dibahas modul | 10% | `expo-location`, `expo-document-picker`, `expo-camera` (ketiganya) |
| Minimal satu library Device Access lain (selain location/camera/document-picker) | 10% | `expo-local-authentication` → `app/biometric.tsx` |
| Dokumentasi alur logika kode (5–10 halaman) | 10% | Dokumen ini |
| Menjawab pertanyaan | 15% | Bagian 8 di bawah |
| Menyelesaikan modifikasi kode | 15% | Bagian 9 di bawah |

---

## 1. Fitur baru: akses perangkat native

Empat halaman baru ditambahkan ke aplikasi sablon, semuanya diakses dari beranda di bawah judul **DEVICE ACCESS**:

1. **Deteksi Lokasi (GPS)** — `expo-location`: minta izin, ambil koordinat (latitude, longitude, accuracy), tampilkan.
2. **Upload File Desain** — `expo-document-picker`: pilih file dari penyimpanan, tampilkan nama/ukuran/MIME/URI.
3. **Kamera Desain** — `expo-camera`: izin kamera, tampilkan preview `CameraView`, ganti kamera depan/belakang.
4. **Keamanan Biometrik** — `expo-local-authentication`: cek dukungan biometrik perangkat lalu verifikasi (library Device Access **lain**, memenuhi kriteria tambahan).

**Integrasi dengan modul sebelumnya:** halaman memakai pola routing Modul 2 (`Stack.Screen` di `_layout.tsx`, `router.back()`), komponen `Btn` dan tema gelap (`C`, `s`) dari `utils/theme.ts`, serta konsep state + conditional rendering dari Modul 2.

---

## 2. Struktur file

**Baru:**
| File | Isi |
|---|---|
| `app/location.tsx` | Akses Location/GPS (`expo-location`) |
| `app/document.tsx` | Akses Document Picker (`expo-document-picker`) |
| `app/camera.tsx` | Akses Camera (`expo-camera`) |
| `app/biometric.tsx` | Akses biometrik (`expo-local-authentication`) — library tambahan |

**Diubah (kecil):**
| File | Perubahan |
|---|---|
| `app/_layout.tsx` | +4 baris `Stack.Screen` (location, document, camera, biometric) |
| `app/index.tsx` | +1 section **DEVICE ACCESS** berisi 4 tautan `<Link>` |
| `app.json` | +3 config plugin (`expo-location`, `expo-camera`, `expo-local-authentication`) untuk teks izin iOS/Android |
| `package.json` | +4 dependency hasil `npx expo install` |

---

## 3. Penjelasan konsep (bahasa sederhana)

- **Native Device Access** = aplikasi memakai fitur perangkat (GPS, kamera, file, sensor) lewat **API/library native**, bukan mengontrol hardware secara langsung. Di Expo, library seperti `expo-location` menjadi "jembatan" antara kode TypeScript dan kemampuan native Android/iOS.
- **Permission (izin)** = persetujuan pengguna sebelum aplikasi memakai fitur sensitif. GPS dan kamera butuh izin; document picker **tidak** butuh izin runtime (memakai UI bawaan sistem).
- **`PermissionResponse` / status** = hasil dari meminta izin. Properti `status` berisi `'granted'` (diberikan) atau `'denied'` (ditolak). Kita memeriksa status ini **sebelum** memakai fitur.
- **`async`/`await`** = fungsi yang mengakses perangkat umumnya **asynchronous** (mengembalikan Promise) karena butuh waktu. `await` dipakai untuk menunggu hasilnya.
- **Conditional rendering** = menampilkan komponen hanya jika syarat terpenuhi. Dipakai untuk menangani state yang masih `null` (lokasi belum ada) dan untuk menampilkan tombol izin vs kamera.
- **Union type** (di document picker) = tipe yang bisa bernilai salah satu dari beberapa bentuk. `DocumentPickerResult` = `DocumentPickerSuccessResult | DocumentPickerCanceledResult`.

---

## 4. Lokasi implementasi tiap materi

| Materi Modul 5 | File : baris | Keterangan |
|---|---|---|
| `requestForegroundPermissionsAsync()` | `app/location.tsx`:20 | Minta izin lokasi → `Promise<LocationPermissionResponse>` |
| Object destructuring untuk `status` | `app/location.tsx`:20 | `const { status } = await ...` |
| Cek `PermissionStatus` | `app/location.tsx`:21 | `if (status !== 'granted')` |
| `getCurrentPositionAsync()` | `app/location.tsx`:26 | Ambil posisi → `Promise<LocationObject>` |
| State bertipe `LocationObject` | `app/location.tsx`:13 | `useState<Location.LocationObject \| null>(null)` |
| Conditional rendering saat null | `app/location.tsx`:45 | `{location && (...)}` |
| `getDocumentAsync()` | `app/document.tsx`:17 | Membuka UI pilih file → `Promise<DocumentPickerResult>` |
| Membedakan canceled vs success | `app/document.tsx`:19 | `if (!result.canceled)` |
| `assets[0]` (array `DocumentPickerAsset`) | `app/document.tsx`:21 | `setDocument(result.assets[0])` |
| `name`, `size`, `mimeType`, `uri` | `app/document.tsx`:44-47 | Metadata file ditampilkan |
| `useCameraPermissions()` | `app/camera.tsx`:12 | Hook izin kamera `[permission, requestPermission]` |
| Conditional rendering (loading/denied/granted) | `app/camera.tsx`:17, 26, 40 | Tiga `return` berbeda |
| `<CameraView>` + `flex: 1` | `app/camera.tsx`:42 | Preview butuh ukuran agar terlihat |
| Toggle kamera depan/belakang | `app/camera.tsx`:14, 46 | State `facing` (`'front' \| 'back'`) |
| Library Device Access tambahan | `app/biometric.tsx`:27-37 | `hasHardwareAsync`, `isEnrolledAsync`, `supportedAuthenticationTypesAsync` |
| `authenticateAsync()` | `app/biometric.tsx`:43 | Verifikasi biometrik + `{ success }` |

---

## 5. Cara kerja alur logika tiap fitur

**Location/GPS (`app/location.tsx`):**
```
tekan "Ambil Lokasi" → getLocation()
 → setLoading(true)
 → await requestForegroundPermissionsAsync()
 → status !== 'granted' ?  tampil Alert "Izin ditolak" dan berhenti
                        :  await getCurrentPositionAsync() → setLocation(loc)
 → finally setLoading(false)
 → render: {location && <Hasil Lokasi: lat, long, accuracy>}
```

**Document Picker (`app/document.tsx`):**
```
tekan "Pilih Dokumen" → pickDocument()
 → await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true })
 → result.canceled (user batal) ?  tidak lakukan apa-apa (state tetap null)
                                 :  setDocument(result.assets[0])
 → render: {document && <Info File: name, size, mimeType, uri>}
```

**Camera (`app/camera.tsx`):**
```
useCameraPermissions() → permission (nilai awal null saat loading)
 → null            → tampil spinner (loading)
 → !granted        → tampil tombol "Berikan Izin" → requestPermission()
 → granted         → <CameraView style={{flex:1}} facing={facing}/>
                     tombol toggle → setFacing('front' | 'back')
```

**Biometrik (`app/biometric.tsx`):**
```
useEffect → Promise.all(hasHardwareAsync, isEnrolledAsync, supportedAuthenticationTypesAsync)
          → simpan ke state (hardware, enrolled, jenis)
tombol "Verifikasi" → authenticateAsync({ promptMessage, cancelLabel })
                    → res.success ? "berhasil" : "gagal"
```

**Mengapa conditional rendering penting?**
- Lokasi: state awal `null` → kalau langsung `location.coords.latitude` akan error *"possibly null"*. `{location && ...}` mencegahnya.
- Kamera: saat izin masih dimuat, `permission` bernilai `null` → kita render spinner dulu. Saat belum granted, render tombol izin. Baru saat granted render kamera.

**Mengapa `CameraView` butuh `flex: 1`?**
Tanpa ukuran, komponen kamera tidak punya ruang untuk menampilkan preview sehingga layar tampak kosong (persis bug yang dibahas di PDF hlm. 40).

---

## 6. Langkah demonstrasi di ponsel (Expo Go)

Syarat: jalankan `npx expo start --go --clear`, scan QR dengan Expo Go. (Fitur ini memakai modul native yang sudah ada di Expo Go, jadi tidak perlu build development.)

1. **Location/GPS:** Beranda → **Deteksi Lokasi (GPS)** → **Ambil Lokasi**. Saat diminta izin, pilih *Allow*. Muncul **Hasil Lokasi** berisi *Latitude*, *Longitude*, *Accuracy*. (Jika tidak muncul prompt izin, berarti pengaturan ponsel sudah *Always Allow*.)
2. **Document Picker:** Beranda → **Upload File Desain** → **Pilih Dokumen**. Pilih file apa pun. Muncul **Info File**: Nama, Ukuran, Tipe (MIME), URI. Tekan *Cancel* → tidak terjadi apa-apa (state tidak berubah).
3. **Camera:** Beranda → **Kamera Desain** → **Berikan Izin** → kamera muncul. Tekan **Ganti ke Kamera Depan/Belakang** berkali-kali untuk berpindah kamera.
4. **Biometrik:** Beranda → **Keamanan Biometrik**. Terlihat status *Hardware biometrik*, *Biometrik terdaftar*, dan *Jenis didukung*. Tekan **Verifikasi** → prompt Face ID/Sidik Jari muncul.
5. **Cek fitur lama:** *Mulai Design*, *Inspirasi Kaos*, *Pesanan Saya*, *Bantuan*, *Admin* (Modul 1–3) tetap berjalan.

---

## 7. Hasil pengujian (jujur apa adanya)

| Pengujian | Hasil |
|---|---|
| `npx tsc --noEmit` | Lulus, 0 error |
| `npx expo lint` (file baru + yang diubah) | 0 error. (1 warning pre-existing di `_layout.tsx`: dependency `router` di `useEffect`) |
| `npx expo install expo-location expo-document-picker expo-camera expo-local-authentication` | Berhasil, versi SDK 58 cocok |

**Batasan pengujian yang perlu kamu tahu:**
- **Belum diuji di ponsel sungguhan.** Location, camera, dan biometrik hanya bisa diverifikasi di perangkat nyata (simulator/emulator sebagian mendukung). Jalankan lewat Expo Go di iPhone/Android untuk memastikan izin muncul dan kamera tampil.
- Biometrik bergantung perangkat: jika ponsel tidak punya Face ID/sidik jari, tombol **Verifikasi** akan nonaktif (disabled) — ini perilaku yang diharapkan.
- Lokasi butuh GPS aktif dan izin diberikan; di emulator, koordinat biasanya berupa lokasi simulasi.

---

## 8. Contoh pertanyaan asisten + jawaban (berdasarkan kode ini)

**1. Apa itu Native Device Access?**
Kemampuan aplikasi memakai fitur perangkat (GPS, kamera, file) lewat API/library native, bukan mengontrol hardware langsung. Di Expo, `expo-location`/`expo-camera`/`expo-document-picker` menjadi jembatannya.

**2. Kenapa kita harus minta izin dulu sebelum mengambil lokasi?**
Karena lokasi adalah data sensitif. `requestForegroundPermissionsAsync()` memunculkan prompt izin; hasilnya `LocationPermissionResponse` dengan properti `status` yang kita periksa (`if (status !== 'granted')`) di `location.tsx`:21.

**3. Apa tipe kembalian `getCurrentPositionAsync()`? Apa isinya?**
`Promise<LocationObject>`. Objeknya punya `coords` berisi `latitude`, `longitude`, `accuracy` (dan lainnya). Karena `coords` itulah kita memakai `LocationObject` sebagai tipe state (`location.tsx`:13).

**4. Kenapa state `location` dimulai `null`? Apa akibatnya kalau tidak dicek?**
Karena lokasi belum ada sampai user menekan tombol dan izin diberikan. Kalau langsung dipakai, TypeScript error *"possibly null"*. Solusinya conditional rendering `{location && ...}` di `location.tsx`:45.

**5. Apa beda `DocumentPickerSuccessResult` dan `DocumentPickerCanceledResult`?**
`DocumentPickerResult` adalah *union* dari keduanya. Jika user batal, hasilnya `CanceledResult` dengan `canceled: true`. Jika berhasil, `SuccessResult` dengan `assets` (array). Kita cek `if (!result.canceled)` lalu ambil `result.assets[0]` (`document.tsx`:19-21).

**6. Kenapa `assets` berupa array padahal kita pilih satu file?**
Karena `getDocumentAsync` mendukung `multiple: true`. Default `multiple: false` (satu file), tapi bentuk kembalian tetap array, jadi kita ambil index 0.

**7. Apakah document picker butuh izin runtime seperti lokasi?**
Tidak. Document picker memakai UI bawaan sistem (`UIDocumentPickerViewController` di iOS / SAF di Android), sehingga tidak ada prompt izin manual.

**8. Apa yang dikembalikan `useCameraPermissions()`? Bagaimana tiga kondisi render bekerja?**
Mengembalikan `[permission, requestPermission]`. `permission` bernilai `null` saat loading (render spinner), `permission.granted === false` saat belum diizinkan (render tombol izin), dan `true` saat diizinkan (render `CameraView`). Ini tiga `return` berurutan di `camera.tsx`:17, 26, 40.

**9. Kenapa kamera tampak kosong meski izin sudah diberikan?**
Karena `CameraView` tidak diberi ukuran. Memberi `style={{ flex: 1 }}` membuatnya mengisi ruang yang tersedia sehingga preview terlihat (`camera.tsx`:42).

**10. Bagaimana cara mengganti kamera depan/belakang?**
Dengan state `facing` bertipe `'front' | 'back'` yang dioper ke prop `facing` pada `CameraView`, lalu tombol mengubahnya (`camera.tsx`:14, 46).

**11. Library Device Access "lain" apa yang kamu pakai, dan untuk apa?**
`expo-local-authentication` (biometrik). `app/biometric.tsx` mengecek `hasHardwareAsync()`, `isEnrolledAsync()`, `supportedAuthenticationTypesAsync()` lalu memanggil `authenticateAsync()` untuk verifikasi Face ID/sidik jari.

**12. Apa fungsi `async`/`await` di fitur-fitur ini?**
Semua fungsi akses perangkat bersifat async (mengembalikan Promise). `await` menunggu izin/posisi/file/kamera selesai sebelum melanjutkan, mis. `await Location.getCurrentPositionAsync({})` di `location.tsx`:26.

**13. Apa itu object destructuring dan di mana dipakai?**
Cara mengambil properti objek langsung ke variabel. Contoh: `const { status } = await Location.requestForegroundPermissionsAsync()` (`location.tsx`:20) — sama dengan membuat objek lalu mengakses `.status`.

---

## 9. Contoh modifikasi kode yang mungkin diminta

| Permintaan | Yang diubah |
|---|---|
| Tampilkan altitude/heading | tambah `location.coords.altitude` dst. di `app/location.tsx`:48-50 |
| Izinkan pilih banyak file | `multiple: true` di `app/document.tsx`:17, lalu iterasi `result.assets` |
| Batasi tipe file dokumen | `type: 'application/pdf'` atau `'image/*'` di `app/document.tsx`:17 |
| Ambil foto (take picture) | tambah `useRef<CameraView>` + `ref.takePictureAsync()` di `app/camera.tsx` |
| Default kamera depan | ubah nilai awal `useState<'front' \| 'back'>('front')` di `app/camera.tsx`:14 |
| Ubah teks prompt biometrik | `promptMessage` di `app/biometric.tsx`:44 |
| Ubah teks izin kamera/lokasi | `app.json` (plugin `expo-camera` / `expo-location`) |
| Ganti library tambahan | ganti `expo-local-authentication` dengan mis. `expo-haptics`, `expo-battery`, `expo-sensors` |
| Sembunyikan fitur dari beranda | hapus `<Link>` yang bersangkutan di `app/index.tsx` |

---

## 10. Hal yang perlu dipelajari sebelum demo

1. Jelaskan alur tiap halaman dari tombol ditekan sampai data tampil, tanpa membuka kode.
2. Bedakan kapan sebuah library butuh izin runtime (lokasi, kamera) dan kapan tidak (document picker).
3. Jelaskan kenapa state `location`/`document` dimulai `null` dan bagaimana conditional rendering menanganinya.
4. Jelaskan tiga kondisi render di halaman kamera (loading → izin → kamera).
5. Jelaskan struktur `DocumentPickerResult` sebagai union type dan kenapa `assets` berupa array.
6. Latihan: ubah satu hal kecil (mis. batasi tipe file) lalu jalankan ulang, tanpa memakai AI.
