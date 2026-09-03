import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, where } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import fs from "fs";
import path from "path";
import { parseBuffer } from "music-metadata";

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
const storage = getStorage(app);

const mp3Path = "D:\\Project\\ORBITONE\\KALYANI (with Shreya Ghoshal) OFFICIAL MUSIC VIDEO ARJN KDS FIFTY4 RONN SHREYA GHOSHAL.mp3";

async function uploadTrack() {
  console.log("Reading MP3 file from:", mp3Path);
  if (!fs.existsSync(mp3Path)) {
    console.error("File does not exist!");
    process.exit(1);
  }

  const fileBuffer = fs.readFileSync(mp3Path);
  console.log(`File read successfully (${(fileBuffer.length / (1024 * 1024)).toFixed(2)} MB)`);

  let durationSec = 210;
  let formattedDuration = "3:30";
  try {
    const metadata = await parseBuffer(fileBuffer, "audio/mpeg");
    if (metadata.format.duration) {
      durationSec = Math.round(metadata.format.duration);
      const m = Math.floor(durationSec / 60);
      const s = durationSec % 60;
      formattedDuration = `${m}:${s.toString().padStart(2, '0')}`;
      console.log(`Parsed audio duration: ${formattedDuration} (${durationSec} seconds)`);
    }
  } catch (err) {
    console.warn("Could not parse music metadata, using default duration:", err.message);
  }

  const fileName = path.basename(mp3Path);
  const storagePath = `tracks/${Date.now()}_${fileName}`;
  const storageRef = ref(storage, storagePath);

  console.log("Uploading file to Firebase Storage ref:", storagePath);
  const snapshot = await uploadBytes(storageRef, fileBuffer, {
    contentType: 'audio/mpeg'
  });
  console.log("Uploaded bytes to Storage successfully!");

  const downloadURL = await getDownloadURL(snapshot.ref);
  console.log("Firebase Storage Download URL:", downloadURL);

  const title = "KALYANI (with Shreya Ghoshal)";
  const artist = "ARJN, KDS, FIFTY4, RONN, Shreya Ghoshal";
  const img = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80";
  const genre = "Pop & Modern";

  const trackId = `track_firebase_${Date.now()}`;
  const trackData = {
    id: trackId,
    title,
    artist,
    url: downloadURL,
    img,
    duration: formattedDuration,
    durationSec,
    createdAt: new Date().toISOString(),
    isAdminUpload: true,
    genre
  };

  const tracksCol = collection(db, 'tracks');
  
  // Check if track with title already exists in Firestore
  const q = query(tracksCol, where("title", "==", title));
  const existingDocs = await getDocs(q);
  if (!existingDocs.empty) {
    console.log("Found existing doc in Firestore for title:", title);
  }

  const docRef = await addDoc(tracksCol, trackData);
  console.log("Added track document to Firestore with doc ID:", docRef.id);

  // Update tracksData.json local backup
  const tracksJsonPath = path.resolve("src/data/tracksData.json");
  if (fs.existsSync(tracksJsonPath)) {
    const rawJson = fs.readFileSync(tracksJsonPath, "utf-8");
    const tracksList = JSON.parse(rawJson);
    
    // Check if already in json
    const idx = tracksList.findIndex(t => t.title === title || t.url === downloadURL);
    if (idx !== -1) {
      tracksList[idx] = trackData;
    } else {
      tracksList.unshift(trackData);
    }
    fs.writeFileSync(tracksJsonPath, JSON.stringify(tracksList, null, 2), "utf-8");
    console.log("Successfully updated local src/data/tracksData.json!");
  }

  console.log("UPLOAD AND VERIFICATION SCRIPT COMPLETED SUCCESSFULLY!");
  process.exit(0);
}

uploadTrack().catch((err) => {
  console.error("Upload error:", err);
  process.exit(1);
});
