import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, getDocs, query, where } from "firebase/firestore";
import fs from "fs";
import path from "path";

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
const db = getFirestore(app);

async function syncTrack() {
  console.log("Connecting to Firebase Firestore...");
  const trackId = "track_kalyani_official";
  
  const trackData = {
    id: trackId,
    title: "KALYANI",
    artist: "Shreya Ghoshal, ARJN, KDS, FIFTY4, RONN",
    album: "Kalyani (Official Single)",
    duration: "4:47",
    durationSec: 287,
    img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
    url: "/music/kalyani.mp3",
    fileName: "kalyani.mp3",
    createdAt: new Date().toISOString(),
    isAdminUpload: true,
    genre: "Bollywood & Indian Classical"
  };

  const docRef = doc(db, "tracks", trackId);
  await setDoc(docRef, trackData, { merge: true });
  console.log("SUCCESS: Written track 'KALYANI' to Firebase Firestore collection 'tracks' under doc ID:", trackId);

  // Read back to verify
  const snapshot = await getDocs(query(collection(db, "tracks"), where("id", "==", trackId)));
  if (!snapshot.empty) {
    console.log("VERIFIED IN FIREBASE FIRESTORE:");
    snapshot.docs.forEach(d => console.log(d.id, "=>", d.data()));
  } else {
    console.error("Verification failed: Track not found in Firestore query!");
    process.exit(1);
  }

  // Also update src/data/tracksData.json
  const tracksJsonPath = path.resolve("src/data/tracksData.json");
  if (fs.existsSync(tracksJsonPath)) {
    const rawJson = fs.readFileSync(tracksJsonPath, "utf-8");
    let tracksList = JSON.parse(rawJson);
    
    // Remove duplicates of Kalyani
    tracksList = tracksList.filter(t => t.id !== trackId && t.title !== "KALYANI");
    tracksList.unshift(trackData);
    
    fs.writeFileSync(tracksJsonPath, JSON.stringify(tracksList, null, 2), "utf-8");
    console.log("VERIFIED: Updated src/data/tracksData.json with Kalyani as top track!");
  }

  console.log("FIREBASE SYNC COMPLETE!");
  process.exit(0);
}

syncTrack().catch(err => {
  console.error("Firestore sync error:", err);
  process.exit(1);
});
