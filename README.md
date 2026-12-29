# Worlds Talent — Firebase-connected lobby prototype

## Apa yang sudah ada
- Login pemain anonim melalui Firebase Authentication.
- Create Room dengan kode 6 karakter.
- Join Room memakai kode.
- Lobby realtime dan daftar pemain.
- Batas 10 pemain per room.
- Pemain otomatis dilepas saat koneksi terputus (onDisconnect).

## Setup satu kali
1. Ekstrak ZIP.
2. Duplikat `firebase-config.example.js`, lalu ubah nama salinannya menjadi `firebase-config.js`.
3. Isi nilai konfigurasi dari Firebase Console > Project settings > Your apps > SDK setup > Config.
4. Pastikan `databaseURL` disalin dari halaman Realtime Database (gunakan URL persis dari console).
5. Upload isi folder ke hosting HTTPS (misalnya GitHub Pages). Jangan hanya membuka `index.html` sebagai file lokal karena ES modules dan Firebase memerlukan server HTTPS/localhost.
6. Firebase Console > Realtime Database > Rules: tempel isi `database.rules.json`, lalu Publish.
7. Firebase Console > Authentication > Sign-in method: pastikan Anonymous aktif.

## Batasan versi ini
Ini baru mengaktifkan autentikasi, pembuatan room, bergabung, dan lobby realtime. Belum ada mulai pertandingan, bank soal, sinkronisasi timer, validasi jawaban/score di server, anti-cheat, atau APK. Jangan gunakan untuk turnamen berhadiah atau data sensitif.
