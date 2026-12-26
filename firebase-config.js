// ANHRKA Firebase web configuration.
// Firebase web config is intended to be included in client-side apps.
// Keep Firestore Security Rules enabled; never put passwords or service-account keys here.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCx0KKTJZblfx5z-awiy3uAUH8pqV7vcYw",
  authDomain: "anhrka-1.firebaseapp.com",
  projectId: "anhrka-1",
  storageBucket: "anhrka-1.firebasestorage.app",
  messagingSenderId: "988460900165",
  appId: "1:988460900165:web:7bb977298fa8864b53682c",
  measurementId: "G-VQ7JFXGXWE"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const PUBLISHER_EMAIL = "meerrazasoomro170@gmail.com";
