// Salin file ini menjadi firebase-config.js, lalu isi dari Firebase Console > Project settings > Your apps > Config.
// Jangan pernah memasukkan service-account private key ke frontend.
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "gifted-world.firebaseapp.com",
  databaseURL: "PASTE_DATABASE_URL_FROM_REALTIME_DATABASE",
  projectId: "gifted-world",
  storageBucket: "PASTE_STORAGE_BUCKET_IF_PRESENT",
  messagingSenderId: "PASTE_MESSAGING_SENDER_ID",
  appId: "PASTE_APP_ID"
};
