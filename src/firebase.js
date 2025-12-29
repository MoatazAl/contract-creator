// Firebase Core
import { initializeApp } from "firebase/app";

// Firebase Auth
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

// Firestore DB
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  serverTimestamp,
  arrayUnion,
} from "firebase/firestore";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCqT7NXcWzevyk24UOcYb_DECto73rVx20",
  authDomain: "contract-creator-50593.firebaseapp.com",
  projectId: "contract-creator-50593",
  storageBucket: "contract-creator-50593.appspot.com",   // FIX HERE
  messagingSenderId: "171961978572",
  appId: "1:171961978572:web:74064315d75ba890627c69",
};

// Initialize app
const app = initializeApp(firebaseConfig);

// Init services
const auth = getAuth(app);
const db = getFirestore(app);

// Export everything you will need in the app
export {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  serverTimestamp,
  arrayUnion,
};
