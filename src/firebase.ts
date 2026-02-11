// src/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// ВСТАВЬ СЮДА СВОИ ДАННЫЕ ИЗ КОНСОЛИ FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyBf4LPe0Agl-4rvx4UN4Km-pUVdOEzMUuM",
  authDomain: "friendfinder-73982.firebaseapp.com",
  projectId: "friendfinder-73982",
  storageBucket: "friendfinder-73982.firebasestorage.app",
  messagingSenderId: "378485291071",
  appId: "1:378485291071:web:80169d4871334d30f7608a",
  measurementId: "G-DQD9G7E29C"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
