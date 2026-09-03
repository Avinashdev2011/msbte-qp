import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDNDo3czNmvLp2EMOkR9NN1i_5tYFC9aes",
  authDomain: "orbitone-music.firebaseapp.com",
  projectId: "orbitone-music",
  storageBucket: "orbitone-music.firebasestorage.app",
  messagingSenderId: "597149644790",
  appId: "1:597149644790:web:ad13e71bbcd6be7ae579d7",
  measurementId: "G-E39N43XP78"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
