# Multi-Model AI Client (BYOK)

Aplikasi klien AI multi-model berbasis **React Native (Expo + TypeScript)** yang mendukung **OpenAI (ChatGPT)**, **Anthropic (Claude)**, dan **Google (Gemini)** dalam satu antarmuka seragam menggunakan konsep **BYOK (Bring Your Own Key)** dan penyimpanan riwayat percakapan lokal **SQLite**.

## Fitur Utama

- **Multi-Model AI Router**: Beralih antar model AI terbaru (`Gemini 3.5 Flash`, `GPT-5.4 Mini`, `Claude Sonnet 4.6`) secara instan melalui pemilih model (*horizontal pill selector*), serta mendukung **Model ID Kustom** per provider langsung dari menu pengaturan.
- **BYOK (Bring Your Own Key) Terenkripsi**: API Key setiap provider disimpan secara terenkripsi di tingkat OS (**Android Keystore / iOS Keychain**) melalui `expo-secure-store`, bukan di database SQLite biasa.
- **Penyimpanan Lokal SQLite**: Daftar sesi obrolan (*threads*) dan seluruh riwayat pesan (*messages*) tersimpan secara lokal dan cepat menggunakan API sinkron modern `expo-sqlite` dengan relasi `ON DELETE CASCADE`.
- **Rich Markdown & Code Block Copy**: Balasan AI dirender dengan `react-native-markdown-display` (heading, bold, italic, list, blockquote, tabel, inline code) lengkap dengan *custom code block* bertema gelap dan tombol **Salin / Tersalin!** menggunakan `expo-clipboard`.
- **Keamanan & Sanitasi Error**:
  - **Isolasi State**: API Key tidak pernah disimpan dalam React state di layar chat; kunci diambil sesaat sebelum request di `src/services/aiClient.ts`.
  - **Sanitasi Log & Alert**: Fungsi `sanitizeErrorMessage` otomatis menyensor pola kunci sensitif (`sk-...`, `sk-ant-...`, `AIza...`, `Bearer ...`, `?key=...`) agar tidak pernah bocor ke `console.warn` atau `Alert.alert`.
- **Manajemen Riwayat Percakapan**: Buat sesi baru, pindah antar sesi, judul sesi otomatis dari pesan pertama, dan hapus sesi beserta seluruh pesannya.

## Tangkapan Layar (Screenshots)

| Halaman Utama (Chat Baru) | Pengaturan API Keys (BYOK) |
| :---: | :---: |
| <img src="./screenshots/newchat.jpeg" alt="Halaman Utama Chat Baru" width="260" /> | <img src="./screenshots/apikey.jpeg" alt="Pengaturan API Keys BYOK" width="260" /> |

| Hasil Percakapan & Markdown AI | Riwayat Percakapan (SQLite) |
| :---: | :---: |
| <img src="./screenshots/results.jpeg" alt="Hasil Percakapan Gemini 3.5 Flash" width="260" /> | <img src="./screenshots/riwayat.jpeg" alt="Riwayat Percakapan SQLite" width="260" /> |

## Stack Teknologi

| Komponen | Library | Fungsi |
| --- | --- | --- |
| Framework | React Native + Expo (TypeScript) | Aplikasi mobile lintas platform |
| AI SDK | `ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google` | Antarmuka seragam lintas provider AI (Vercel AI SDK) |
| HTTP / Fetch | `expo/fetch` | Dukungan `fetch` / `ReadableStream` optimal di React Native |
| Secure Storage | `expo-secure-store` | Penyimpanan API Key terenkripsi tingkat OS |
| Local Database | `expo-sqlite` | Penyimpanan lokal tabel `threads` & `messages` |
| Markdown UI | `react-native-markdown-display` | Rendering teks kaya & blok kode |
| Clipboard | `expo-clipboard` | Menyalin isi blok kode dengan satu ketukan |
| Safe Area | `react-native-safe-area-context` | Penyesuaian tampilan notch & edge-to-edge |

## Struktur Folder Proyek

```text
multi-model-ai-client/
├── App.tsx                                    # Entry point, inisialisasi SQLite & navigasi layar
├── app.json                                   # Konfigurasi Expo & Android package
├── package.json                               # Dependensi proyek
├── tsconfig.json                              # Konfigurasi TypeScript strict
└── src/
    ├── types/
    │   ├── chat.ts                            # Tipe AIProvider, Thread, dan Message
    │   └── react-native-markdown-display.d.ts # Deklarasi tipe TypeScript untuk Markdown
    ├── constants/
    │   └── models.ts                          # Daftar AVAILABLE_MODELS & metadata provider
    ├── db/
    │   └── database.ts                        # Inisialisasi SQLite & CRUD threads/messages
    ├── services/
    │   ├── keyStorage.ts                      # Simpan, baca, hapus & cek status API Key (SecureStore)
    │   └── aiClient.ts                        # Router multi-model AI + sanitasi error
    ├── components/
    │   ├── MarkdownMessage.tsx                # Renderer Markdown + CodeBlock dengan tombol Salin
    │   └── ThreadsModal.tsx                   # Modal manajemen riwayat percakapan
    └── screens/
        ├── ChatScreen.tsx                     # Antarmuka obrolan utama & pemilih model
        └── SettingsScreen.tsx                 # Halaman pengaturan API Key (BYOK)
```

## Cara Menjalankan Proyek (Development)

### Prasyarat
- Node.js (disarankan v20 atau lebih baru)
- npm
- Android SDK & JDK 17 (untuk build lokal `.apk`)

### 1. Clone Repositori & Install Dependensi

```bash
git clone https://github.com/RoisAbdulFatah/MultiModelAIClientApp.git
cd MultiModelAIClientApp
npm install
```

### 2. Jalankan Metro Dev Server

```bash
npm start
```

Atau langsung ke Android:

```bash
npm run android
```

## Cara Penggunaan (BYOK)

1. Buka aplikasi **Multi-Model AI**.
2. Ketuk tombol **API Keys** di pojok kanan atas.
3. Masukkan API Key resmi dari provider yang ingin digunakan:
   - **OpenAI**: `sk-...`
   - **Anthropic**: `sk-ant-...`
   - **Google AI (Gemini)**: `AIza...`
4. Ketuk **Simpan Key** (kunci otomatis dienkripsi oleh OS dan langsung dibersihkan dari form input).
5. Kembali ke halaman utama, pilih model pada baris pemilih model (`Gemini 3.5 Flash`, `GPT-5.4 Mini`, atau `Claude Sonnet 4.6`), lalu mulai percakapan. Anda juga dapat mengatur **Model ID Kustom** di menu **API Keys** bila ingin menggunakan ID model lain.

## Unduh APK (Android)

File `.apk` siap pasang (**v1.0.1** — sudah mendukung Gemini 3.5 Flash, GPT-5.4 Mini, Claude Sonnet 4.6, dan Model ID Kustom) tersedia langsung di repositori ini:

- **Unduh Langsung dari GitHub (Permanen)**: [multi-model-ai-client-v1.0.1.apk](https://github.com/RoisAbdulFatah/MultiModelAIClientApp/raw/main/multi-model-ai-client-v1.0.1.apk)
- **Halaman EAS Build**: https://expo.dev/accounts/roisabdulfatah/projects/multi-model-ai-client/builds/c4ea7192-5f69-4ac1-82f0-9241398e3a0d
- **Direct Download EAS**: https://expo.dev/artifacts/eas/PO50KqJjMpLulNSIAemEqBTlE_74OVZ3HEGo-2YksTw.apk

## Cara Build File `.apk` (Android)

### Opsi 1: Menggunakan EAS Build (Direkomendasikan)

Proyek ini sudah dilengkapi `eas.json` dengan profil `preview` yang dikonfigurasi menghasilkan file `.apk`:

```bash
# Login akun Expo/EAS (jika belum)
eas login

# Jalankan build APK di EAS Cloud
eas build --platform android --profile preview
```

### Opsi 2: Build Lokal dengan Expo Prebuild + Gradle

```bash
# 1. Generate folder native Android
npx expo prebuild --platform android

# 2. Build Release APK dengan Gradle
cd android
./gradlew assembleRelease
```

Hasil `.apk` lokal dapat ditemukan di:
```text
android/app/build/outputs/apk/release/app-release.apk
```

## Catatan Keamanan

- Aplikasi ini bekerja secara **client-side penuh (tanpa backend perantara)**: setiap permintaan dikirim langsung dari perangkat pengguna ke endpoint resmi OpenAI, Anthropic, atau Google.
- Jangan pernah membagikan API Key Anda atau menyimpannya ke dalam kode sumber / repositori Git.

---

## Identitas Pembuat

- **Nama** : Rois Abdul Fatah
- **Prodi** : Teknik Informatika
- **Perguruan Tinggi** : Universitas Langlangbuana
