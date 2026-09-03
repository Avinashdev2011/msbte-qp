import { collection, getDocs, doc, setDoc, addDoc, getDoc, updateDoc, deleteDoc, query, orderBy, limit } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../firebase';
import { mockTracks, mockAlbums, mockArtists, mockTrending, mockGenres } from './seedData';
import localTracksData from '../data/tracksData.json';

import localGenresData from '../data/genresData.json';

// Collection references
const tracksCol = collection(db, 'tracks');
const albumsCol = collection(db, 'albums');

const KALYANI_COVER_IMAGE = 'https://i.ytimg.com/vi/xvT1jH8B9AM/hq720.jpg';

const applyTrackOverrides = (trackList) => {
  if (!Array.isArray(trackList)) return trackList;
  return trackList.map(track => {
    if (track && track.title && track.title.toLowerCase().includes('kalyani')) {
      return {
        ...track,
        img: KALYANI_COVER_IMAGE
      };
    }
    return track;
  });
};

/**
 * Fetches all tracks from Firestore or local 488 tracks dataset
 * @returns {Promise<Array>} Array of track objects
 */
export const getAllTracks = async () => {
  try {
    const fetchPromise = (async () => {
      const q = query(tracksCol, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      }
      return null;
    })();

    const timeoutPromise = new Promise((res) => setTimeout(() => res(null), 3000));
    const firestoreTracks = await Promise.race([fetchPromise, timeoutPromise]);
    
    if (firestoreTracks && firestoreTracks.length > 0) {
      // Merge Firestore tracks with local dataset to ensure comprehensive library access
      const mergedMap = new Map();
      firestoreTracks.forEach(t => mergedMap.set(t.id || t.title, t));
      localTracksData.forEach(t => {
        const key = t.id || t.title;
        if (!mergedMap.has(key)) {
          mergedMap.set(key, t);
        }
      });
      return applyTrackOverrides(Array.from(mergedMap.values()));
    }
  } catch (error) {
    console.warn("Firestore fetch notice (using 488 music library):", error.message);
  }
  return applyTrackOverrides(localTracksData);
};

/**
 * Helper to upload mock data to Firestore if it's empty
 * This function is just to kickstart your database.
 */
export const seedDatabaseIfEmpty = async () => {
  try {
    const seedCollection = async (colRef, mockData, prefix) => {
      const snapshot = await getDocs(limit(colRef, 1));
      if (snapshot.empty) {
        console.log(`Seeding ${prefix}...`);
        const promises = mockData.map(async (item, index) => {
          const docRef = doc(colRef, `${prefix}_${index}`);
          await setDoc(docRef, { ...item, createdAt: new Date().toISOString() });
        });
        await Promise.all(promises);
      }
    };

    await seedCollection(tracksCol, localTracksData.slice(0, 50), 'track');
    return true;
  } catch (error) {
    console.error("Error seeding database:", error);
    return false;
  }
};

export const getCollectionData = async (collectionName) => {
  try {
    const q = query(collection(db, collectionName));
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (collectionName === 'tracks') return applyTrackOverrides(data);
      return data;
    }
  } catch (error) {
    // Expected fallback when Firestore API is pending/offline
  }

  if (collectionName === 'tracks') return applyTrackOverrides(localTracksData);

  if (collectionName === 'albums') {
    // Dynamically build albums from 488 tracks data
    const albumMap = new Map();
    localTracksData.forEach(t => {
      if (t.album && t.album !== 'Single' && !albumMap.has(t.album)) {
        albumMap.set(t.album, {
          id: `album_${albumMap.size + 1}`,
          title: t.album,
          artist: t.artist,
          img: t.img
        });
      }
    });
    const dynamicAlbums = Array.from(albumMap.values());
    return dynamicAlbums.length > 0 ? dynamicAlbums : mockAlbums;
  }

  if (collectionName === 'artists') {
    const allTracks = await getAllTracks();
    const artistMap = new Map();
    
    // First, collect any existing Firestore artists if available
    try {
      const snapshot = await getDocs(collection(db, 'artists'));
      if (!snapshot.empty) {
        snapshot.docs.forEach(docSnap => {
          const data = docSnap.data();
          if (data && data.name) {
            artistMap.set(data.name.toLowerCase(), { id: docSnap.id, ...data });
          }
        });
      }
    } catch (e) {}

    // Extract individual artists from all tracks (including custom/admin uploads)
    allTracks.forEach(t => {
      if (!t.artist || t.artist === 'Various Artists') return;
      
      const artistNames = t.artist.split(/,| feat\.? | with /i).map(a => a.trim()).filter(Boolean);
      
      artistNames.forEach(name => {
        const lowerName = name.toLowerCase();
        const songCount = allTracks.filter(s => s.artist && s.artist.toLowerCase().includes(lowerName)).length;
        
        if (!artistMap.has(lowerName)) {
          artistMap.set(lowerName, {
            id: `artist_${lowerName.replace(/[^a-z0-9]/g, '_')}`,
            name: name,
            type: 'Artist',
            songs: `${songCount} song${songCount > 1 ? 's' : ''}`,
            img: t.img || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80',
            isAdminAdded: !!t.isAdminUpload
          });
        } else {
          const existing = artistMap.get(lowerName);
          existing.songs = `${songCount} song${songCount > 1 ? 's' : ''}`;
          if (!existing.img) {
            existing.img = t.img;
          }
          if (t.isAdminUpload) {
            existing.isAdminAdded = true;
          }
        }
      });
    });

    const dynamicArtists = Array.from(artistMap.values());
    // Prioritize admin-added / custom uploaded song artists at the top
    dynamicArtists.sort((a, b) => (b.isAdminAdded ? 1 : 0) - (a.isAdminAdded ? 1 : 0));
    return dynamicArtists.length > 0 ? dynamicArtists : mockArtists;
  }

  if (collectionName === 'trending') return mockTrending;
  if (collectionName === 'genres') return localGenresData;
  return [];
};



/**
 * Uploads a track to Firebase Storage and saves its metadata to Firestore
 */
export const uploadNewTrack = async (file, metadata, onProgress) => {
  return new Promise(async (resolve) => {
    if (!file) {
      resolve(null);
      return;
    }

    const localUrl = URL.createObjectURL(file);
    const trackId = `track_admin_${Date.now()}`;
    
    const newTrackData = {
      id: trackId,
      title: metadata.title,
      artist: metadata.artist,
      url: localUrl,
      img: (metadata.title && metadata.title.toLowerCase().includes('kalyani')) ? KALYANI_COVER_IMAGE : (metadata.img || 'https://images.unsplash.com/photo-1614729939124-03290b56c9ce?w=300&q=80'),
      duration: metadata.duration || '3:30',
      durationSec: 210,
      createdAt: new Date().toISOString(),
      isAdminUpload: true,
      genre: metadata.genre || 'Pop & Modern'
    };

    // Store in local master dataset instantly for zero-latency playback
    if (Array.isArray(localTracksData)) {
      const exists = localTracksData.some(t => t.title === metadata.title && t.artist === metadata.artist);
      if (!exists) {
        localTracksData.unshift(newTrackData);
      }
    }

    // Automatically save artist(s) in Firestore artists collection
    if (metadata.artist && metadata.artist !== 'Various Artists') {
      const artistList = metadata.artist.split(/,| feat\.? | with /i).map(a => a.trim()).filter(Boolean);
      const artistsCol = collection(db, 'artists');
      artistList.forEach(async (artistName) => {
        const artistId = `artist_${artistName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
        await setDoc(doc(artistsCol, artistId), {
          id: artistId,
          name: artistName,
          type: 'Artist',
          songs: '1 song',
          img: metadata.img || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80',
          createdAt: new Date().toISOString()
        }, { merge: true }).catch(() => {});
      });
    }

    if (onProgress) onProgress(50);

    // Try Firebase Cloud Storage upload with automatic timeout fallback
    try {
      const firebaseUpload = new Promise((res, rej) => {
        const storageRef = ref(storage, `tracks/${Date.now()}_${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            if (onProgress) onProgress(Math.max(50, Math.round(progress)));
          },
          (error) => rej(error),
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              const trackToSave = { ...newTrackData, url: downloadURL };
              const docRef = await addDoc(tracksCol, trackToSave);
              res({ id: docRef.id, ...trackToSave });
            } catch (e) {
              rej(e);
            }
          }
        );
      });

      const timeoutPromise = new Promise((res) => setTimeout(() => res(null), 3000));
      const firebaseResult = await Promise.race([firebaseUpload, timeoutPromise]);

      if (firebaseResult) {
        if (onProgress) onProgress(100);
        resolve(firebaseResult);
        return;
      }
    } catch (err) {
      console.warn("Firebase upload fallback notice:", err);
    }

    if (onProgress) onProgress(100);
    resolve(newTrackData);
  });
};

/**
 * Deletes a track from Firestore and optionally its file from Storage
 */
export const deleteTrack = async (trackId, fileUrl) => {
  try {
    // Delete from Firestore
    await deleteDoc(doc(db, 'tracks', trackId));
    
    // Attempt to delete from storage if it's a firebase storage URL
    if (fileUrl && fileUrl.includes('firebasestorage')) {
      // Create a reference from the URL
      const fileRef = ref(storage, fileUrl);
      await deleteObject(fileRef).catch(e => console.log("Storage file not found or already deleted", e));
    }
    return true;
  } catch (error) {
    console.error("Error deleting track:", error);
    throw error;
  }
};

/**
 * Updates track metadata in Firestore
 */
export const updateTrack = async (trackId, updatedData) => {
  try {
    const trackRef = doc(db, 'tracks', trackId);
    await updateDoc(trackRef, updatedData);
    return true;
  } catch (error) {
    console.error("Error updating track:", error);
    throw error;
  }
};

/**
 * Truncates database collections (albums, artists, trending, genres, tracks) except for Admin-uploaded data.
 */
export const truncateDatabaseExceptAdmin = async () => {
  try {
    const collectionsToClear = ['albums', 'artists', 'trending', 'genres'];
    
    // Truncate non-admin collections
    for (const colName of collectionsToClear) {
      const snapshot = await getDocs(collection(db, colName));
      const deletePromises = snapshot.docs.map(docSnap => deleteDoc(doc(db, colName, docSnap.id)));
      await Promise.all(deletePromises);
    }

    // Truncate tracks collection: retain admin uploads (tracks uploaded via Storage or flagged with isAdminUpload)
    const tracksSnapshot = await getDocs(tracksCol);
    const deleteTrackPromises = [];
    
    tracksSnapshot.docs.forEach(docSnap => {
      const data = docSnap.data();
      const isSeededTrack = docSnap.id.startsWith('track_') || (data.url && !data.url.includes('firebasestorage') && !data.isAdminUpload);
      
      if (isSeededTrack) {
        deleteTrackPromises.push(deleteDoc(doc(db, 'tracks', docSnap.id)));
      }
    });

    await Promise.all(deleteTrackPromises);
    console.log("Database truncated. Admin uploads preserved.");
    return true;
  } catch (error) {
    console.error("Error truncating database:", error);
    throw error;
  }
};
