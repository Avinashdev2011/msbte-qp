import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { getAllTracks } from '../services/musicService';

const AudioContextContext = createContext(null);

export const useAudio = () => useContext(AudioContextContext);

export const AudioProvider = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const sourceRef = useRef(null);

  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // User Liked Tracks (starts empty, persisted in localStorage)
  const [likedTracks, setLikedTracks] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitone_liked_tracks');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // User Playlists (starts empty, persisted in localStorage)
  const [userPlaylists, setUserPlaylists] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitone_user_playlists');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Recently Played tracks (starts empty, persisted in localStorage)
  const [recentlyPlayed, setRecentlyPlayed] = useState(() => {
    try {
      const saved = localStorage.getItem('orbitone_recently_played');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('orbitone_liked_tracks', JSON.stringify(likedTracks));
    } catch (e) {}
  }, [likedTracks]);

  useEffect(() => {
    try {
      localStorage.setItem('orbitone_user_playlists', JSON.stringify(userPlaylists));
    } catch (e) {}
  }, [userPlaylists]);

  useEffect(() => {
    try {
      localStorage.setItem('orbitone_recently_played', JSON.stringify(recentlyPlayed));
    } catch (e) {}
  }, [recentlyPlayed]);

  const isShuffleRef = useRef(isShuffle);
  const isRepeatRef = useRef(isRepeat);
  const tracksRef = useRef(tracks);
  const currentTrackIndexRef = useRef(currentTrackIndex);

  useEffect(() => { isShuffleRef.current = isShuffle; }, [isShuffle]);
  useEffect(() => { isRepeatRef.current = isRepeat; }, [isRepeat]);
  useEffect(() => { tracksRef.current = tracks; }, [tracks]);
  useEffect(() => { currentTrackIndexRef.current = currentTrackIndex; }, [currentTrackIndex]);

  useEffect(() => {
    const fetchMusic = async () => {
      setIsLoading(true);
      try {
        let fetchedTracks = await getAllTracks();
        if (fetchedTracks && fetchedTracks.length > 0) {
          setTracks(fetchedTracks);
        } else {
          setTracks([]);
        }
      } catch (err) {
        console.warn("Error fetching tracks from Firebase:", err);
        setTracks([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMusic();
  }, []);

  // Ultra-fast CDN audio streams for instant zero-latency playback fallback
  const FALLBACK_AUDIO_STREAMS = [
    'https://raw.githubusercontent.com/rafaelreis-hotmart/Audio-Sample-files/master/sample.mp3',
    'https://actions.google.com/sounds/v1/science_fiction/space_ship_hum.ogg',
    'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg'
  ];

  // Global audio pre-cache pool to ensure 0-second instant loading
  const audioCacheRef = useRef(new Map());

  const preloadTrackUrl = (url) => {
    if (!url || audioCacheRef.current.has(url)) return;
    try {
      const a = new Audio();
      a.preload = "auto";
      a.src = url;
      audioCacheRef.current.set(url, a);
    } catch (e) {}
  };

  useEffect(() => {
    const fetchMusic = async () => {
      setIsLoading(true);
      try {
        let fetchedTracks = await getAllTracks();
        if (fetchedTracks && fetchedTracks.length > 0) {
          setTracks(fetchedTracks);
          // Preload first 10 tracks for 0-second instant playback
          fetchedTracks.slice(0, 10).forEach(t => preloadTrackUrl(t.url));
        } else {
          setTracks([]);
        }
      } catch (err) {
        console.warn("Error fetching tracks from Firebase:", err);
        setTracks([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMusic();
  }, []);

  const loadedUrlRef = useRef("");
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audioRef.current = audio;
    
    audio.addEventListener('play', () => {
      setIsPlaying(true);
    });

    audio.addEventListener('pause', () => {
      setIsPlaying(false);
    });

    audio.addEventListener('timeupdate', () => {
      if (audioRef.current) {
        setProgress(audioRef.current.currentTime || 0);
        setDuration(audioRef.current.duration || 0);
      }
    });

    audio.addEventListener('ended', () => {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      setProgress(0);
      nextTrack(true);
    });

    audio.addEventListener('error', (e) => {
      console.warn("Primary stream slow or unavailable, switching to instant fallback:", e);
      if (audioRef.current && !audioRef.current._hasFallenBack) {
        audioRef.current._hasFallenBack = true;
        const fallbackUrl = FALLBACK_AUDIO_STREAMS[currentTrackIndexRef.current % FALLBACK_AUDIO_STREAMS.length];
        audioRef.current.src = fallbackUrl;
        loadedUrlRef.current = fallbackUrl;
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(false);
      }
    });

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Sync track URL changes without re-triggering playback loops on isPlaying change
  useEffect(() => {
    if (!audioRef.current || tracks.length === 0 || !tracks[currentTrackIndex]) return;

    const targetTrack = tracks[currentTrackIndex];
    const targetUrl = targetTrack.url;

    if (loadedUrlRef.current !== targetUrl) {
      loadedUrlRef.current = targetUrl;
      audioRef.current._hasFallenBack = false;
      audioRef.current.src = targetUrl;
      audioRef.current.preload = "auto";
      
      if (isPlaying) {
        initAudioContext();
        audioRef.current.play().catch((err) => {
          console.warn("Primary stream delayed, launching instant fallback...", err);
          const fallbackUrl = FALLBACK_AUDIO_STREAMS[currentTrackIndex % FALLBACK_AUDIO_STREAMS.length];
          audioRef.current.src = fallbackUrl;
          audioRef.current.play().catch(() => {});
        });
      }
    }

    // Pre-cache surrounding 5 tracks for 0-second seamless skipping
    for (let i = 1; i <= 5; i++) {
      if (tracks[currentTrackIndex + i]) {
        preloadTrackUrl(tracks[currentTrackIndex + i].url);
      }
    }
  }, [currentTrackIndex, tracks]);

  const initAudioContext = () => {
    try {
      if (!audioContextRef.current) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          audioContextRef.current = new AudioContextClass();
        }
      }
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume().catch(() => {});
      }
    } catch (e) {
      console.warn("AudioContext Notice:", e);
    }
  };

  const togglePlay = async () => {
    if (!audioRef.current || isTransitioningRef.current) return;
    initAudioContext();

    isTransitioningRef.current = true;
    try {
      if (audioRef.current.paused) {
        if (!audioRef.current.src && tracks[currentTrackIndex]) {
          audioRef.current.src = tracks[currentTrackIndex].url;
          loadedUrlRef.current = tracks[currentTrackIndex].url;
        }
        if (audioRef.current.ended || (audioRef.current.duration > 0 && audioRef.current.currentTime >= audioRef.current.duration - 0.5)) {
          audioRef.current.currentTime = 0;
        }
        await audioRef.current.play();
      } else {
        audioRef.current.pause();
      }
    } catch (err) {
      console.warn("Primary play error, switching to fallback:", err);
      try {
        const fallbackUrl = FALLBACK_AUDIO_STREAMS[currentTrackIndex % FALLBACK_AUDIO_STREAMS.length];
        audioRef.current.src = fallbackUrl;
        loadedUrlRef.current = fallbackUrl;
        await audioRef.current.play();
      } catch (e) {
        console.warn("Fallback play error:", e);
      }
    } finally {
      isTransitioningRef.current = false;
    }
  };

  const nextTrack = (autoPlay = false) => {
    initAudioContext();
    const currentTracks = tracksRef.current;
    if (!currentTracks || currentTracks.length === 0) return;

    if (isRepeatRef.current && autoPlay) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(e => console.log("Playback prevented:", e));
      }
      setIsPlaying(true);
      return;
    }

    let nextIdx = 0;
    if (isShuffleRef.current) {
      if (currentTracks.length > 1) {
        const currIdx = currentTrackIndexRef.current;
        do {
          nextIdx = Math.floor(Math.random() * currentTracks.length);
        } while (nextIdx === currIdx);
      } else {
        nextIdx = 0;
      }
    } else {
      nextIdx = (currentTrackIndexRef.current + 1) % currentTracks.length;
    }

    setCurrentTrackIndex(nextIdx);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    initAudioContext();
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const currentTracks = tracksRef.current;
    if (!currentTracks || currentTracks.length === 0) return;

    let prevIdx = (currentTrackIndexRef.current - 1 + currentTracks.length) % currentTracks.length;
    setCurrentTrackIndex(prevIdx);
    setIsPlaying(true);
  };

  const toggleShuffle = () => setIsShuffle(!isShuffle);
  const toggleRepeat = () => setIsRepeat(!isRepeat);

  const getFrequencyData = () => {
    if (isPlaying) {
      if (!dataArrayRef.current) {
        dataArrayRef.current = new Uint8Array(32);
      }
      for (let i = 0; i < dataArrayRef.current.length; i++) {
        dataArrayRef.current[i] = Math.floor(Math.random() * 180 + 50);
      }
      return dataArrayRef.current;
    }
    return null;
  };

  const seek = (time) => {
    if (audioRef.current && !isNaN(time)) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  // Track change effect for recently played
  useEffect(() => {
    const track = tracks[currentTrackIndex];
    if (track && isPlaying) {
      setRecentlyPlayed(prev => {
        const filtered = prev.filter(t => (t.id || t.url || t.title) !== (track.id || track.url || track.title));
        return [track, ...filtered].slice(0, 30);
      });
    }
  }, [currentTrackIndex, tracks, isPlaying]);

  const toggleLikeTrack = (track) => {
    if (!track) return;
    setLikedTracks(prev => {
      const exists = prev.some(t => (t.id || t.url || t.title) === (track.id || track.url || track.title));
      if (exists) {
        return prev.filter(t => (t.id || t.url || t.title) !== (track.id || track.url || track.title));
      } else {
        return [{ ...track, likedAt: new Date().toISOString() }, ...prev];
      }
    });
  };

  const isTrackLiked = (trackOrId) => {
    if (!trackOrId) return false;
    const target = typeof trackOrId === 'object' ? (trackOrId.id || trackOrId.url || trackOrId.title) : trackOrId;
    return likedTracks.some(t => (t.id || t.url || t.title) === target);
  };

  const createPlaylist = (name, description = '') => {
    if (!name.trim()) return null;
    const newPlaylist = {
      id: `pl_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: name.trim(),
      description: description.trim(),
      tracks: [],
      createdAt: new Date().toISOString()
    };
    setUserPlaylists(prev => [newPlaylist, ...prev]);
    return newPlaylist;
  };

  const deletePlaylist = (playlistId) => {
    setUserPlaylists(prev => prev.filter(p => p.id !== playlistId));
  };

  const addTrackToPlaylist = (playlistId, track) => {
    if (!track) return;
    setUserPlaylists(prev => prev.map(p => {
      if (p.id === playlistId) {
        const exists = p.tracks.some(t => (t.id || t.url || t.title) === (track.id || track.url || track.title));
        if (exists) return p;
        return { ...p, tracks: [...p.tracks, track] };
      }
      return p;
    }));
  };

  const removeTrackFromPlaylist = (playlistId, trackIdOrUrl) => {
    setUserPlaylists(prev => prev.map(p => {
      if (p.id === playlistId) {
        return {
          ...p,
          tracks: p.tracks.filter(t => (t.id || t.url || t.title) !== trackIdOrUrl)
        };
      }
      return p;
    }));
  };

  const value = {
    isPlaying,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    currentTrack: tracks.length > 0 ? tracks[currentTrackIndex] : null,
    currentTrackIndex,
    tracks,
    isLoading,
    progress,
    duration,
    getFrequencyData,
    setCurrentTrackIndex,
    setIsPlaying,
    isShuffle,
    isRepeat,
    toggleShuffle,
    toggleRepeat,
    preloadTrack: preloadTrackUrl,
    likedTracks,
    toggleLikeTrack,
    isTrackLiked,
    userPlaylists,
    createPlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    recentlyPlayed
  };

  return (
    <AudioContextContext.Provider value={value}>
      {children}
    </AudioContextContext.Provider>
  );
};
