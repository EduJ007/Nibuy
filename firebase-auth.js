import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-analytics.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA9a8HzMqqch1A_B7cwQNwCSIIeSzKaGBE",
  authDomain: "nibuy-banco-de-dados.firebaseapp.com",
  projectId: "nibuy-banco-de-dados",
  storageBucket: "nibuy-banco-de-dados.firebasestorage.app",
  messagingSenderId: "639899119190",
  appId: "1:639899119190:web:d0906974aca3f6faaed5f7",
  measurementId: "G-STNRE4D4VQ"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);