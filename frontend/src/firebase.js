// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ─── YOUR FIREBASE CONFIG ─────────────────────────────────────────────────────
// These are your project's public keys (safe to commit for client-side auth)
const firebaseConfig = {
  apiKey: "AIzaSyCpqZ_8vW9jfji3BCrS6Go2caZx7O8HD04",
  authDomain: "online-voting-system-4f1cf.firebaseapp.com",
  projectId: "online-voting-system-4f1cf",
  storageBucket: "online-voting-system-4f1cf.firebasestorage.app",
  messagingSenderId: "702328803140",
  appId: "1:702328803140:web:bdf6aa03da90823e9f5111",
  measurementId: "G-JT06G6KNXV",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
