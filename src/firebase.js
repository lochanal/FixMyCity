import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  // Replace with your Firebase config from Firebase Console
  apiKey: "AIzaSyCVV1F_uhrK1pE-HonDGJCX__ow8U2WzbA",
  authDomain: "fixmycity-78ae9.firebaseapp.com",
  projectId: "fixmycity-78ae9",
  storageBucket: "fixmycity-78ae9.firebasestorage.app",
  messagingSenderId: "464085590356",
  appId: "1:464085590356:web:5c87ffdb473222c0cca8c1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);