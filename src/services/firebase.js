// services/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAJm2Zi4zqGkkQLNYG5goqZ3djBDnKf8dg",
  authDomain: "financly-d24a6.firebaseapp.com",
  projectId: "financly-d24a6",
  storageBucket: "financly-d24a6.firebasestorage.app",
  messagingSenderId: "705168228464",
  appId: "1:705168228464:web:4de2d1555ca3c8df1234b5",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
