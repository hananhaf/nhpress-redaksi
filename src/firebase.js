// FILE: src/firebase.js (FILE BARU)
// DESKRIPSI: Pusat konfigurasi dan inisialisasi Firebase.

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Konfigurasi Firebase Anda
const firebaseConfig = {
  apiKey: "AIzaSyAtg7TbXLYe4mJcxuboFlUzuZdk_2dJBIQ",
  authDomain: "sistem-nhpress.firebaseapp.com",
  projectId: "sistem-nhpress",
  storageBucket: "sistem-nhpress.appspot.com",
  messagingSenderId: "366840520107",
  appId: "1:366840520107:web:fdd74002c323ed053706ee"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);

// Ekspor semua layanan yang dibutuhkan dari satu tempat
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
