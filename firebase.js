// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth"; // Added this
import { getFirestore } from "firebase/firestore"; // Added this

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCFGCDQHrau_WA2FE0aqc84qp788nM4dTA",
  authDomain: "talkmate-c108a.firebaseapp.com",
  projectId: "talkmate-c108a",
  storageBucket: "talkmate-c108a.firebasestorage.app",
  messagingSenderId: "406308953052",
  appId: "1:406308953052:web:8758a8301f75d743324d19",
  measurementId: "G-RQWWHH4HRQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// ✅ Add these exports so login.jsx can use them
export const auth = getAuth(app);
export const db = getFirestore(app);