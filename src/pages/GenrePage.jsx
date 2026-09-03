import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Play, ArrowLeft, Disc3, Music2, Sparkles, Clock } from 'lucide-react';
import { useAudio } from '../components/AudioProvider';
import { getCollectionData, getAllTracks } from '../services/musicService';
import TiltCard from '../components/TiltCard';

const GenrePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const containerRef = useRef();
  const { setCurrentTrackIndex, setIsPlaying, tracks: allGlobalTracks } = useAudio();

  const [genre, setGenre] = useState(null);
  const [genreTracks, setGenreTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGenreData = async () => {
      setLoading(true);
      const allGenres = await getCollectionData('genres');
      const decodedId = decodeURIComponent(id || '').trim();

      // Find genre by name, slugified name, id (e.g. genre_9), or index
      const normalizedQuery = decodedId.toLowerCase().replace(/[^a-z0-9]/g, '');
      let matchedGenre = allGenres.find(g => {
        const normName = g.name.toLowerCase().replace(/[^a-z0-9]/g, '');
        const normId = g.id.toLowerCase().replace(/[^a-z0-9]/g, '');
        return normName === normalizedQuery || 
               normId === normalizedQuery ||
               g.id.toLowerCase() === decodedId.toLowerCase() ||
               g.name.toLowerCase() === decodedId.toLowerCase() ||
               g.id === `genre_${decodedId}` ||
               `genre_${g.id}` === decodedId;
      });

      // If id is a number (e.g. 9)
      if (!matchedGenre && !isNaN(decodedId)) {
        const idx = parseInt(decodedId, 10) - 1;
        if (allGenres[idx]) matchedGenre = allGenres[idx];
      }

      // Dynamic fallback for any arbitrary sector title
      if (!matchedGenre) {
        matchedGenre = {
          id: decodedId,
          name: decodedId.replace(/_/g, ' '),
          desc: 'Curated audio sector',
          img: 'https://cdn.jsdelivr.net/gh/orbitonemusic/orbitone-media-2@main/covers/track_1.png',
          color: 'from-cyan-500 via-blue-600 to-purple-700'
        };
      }

      setGenre(matchedGenre);

      // Get tracks and filter accurately
      const tracksData = await getAllTracks();
      const targetName = matchedGenre.name.toLowerCase();

      let filtered = tracksData.filter(t => {
        if (!t.genre) return false;
        return t.genre.toLowerCase() === targetName || t.genre.toLowerCase().includes(targetName);
      });

      // If strict genre match is empty, check keywords in title/artist/album
      if (filtered.length === 0) {
        const keywords = targetName.split(/[\s&,-]+/);
        filtered = tracksData.filter(t => {
          const trackText = `${t.title} ${t.artist} ${t.album || ''} ${t.genre || ''}`.toLowerCase();
          return keywords.some(kw => kw.length > 2 && trackText.includes(kw));
        });
      }

      // Fallback slice if no keywords match
      if (filtered.length === 0) {
        const hash = Array.from(decodedId).reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const startIndex = Math.max(0, hash % Math.max(1, tracksData.length - 20));
        filtered = tracksData.slice(startIndex, startIndex + 20);
      }

      setGenreTracks(filtered);
      setLoading(false);
    };

    loadGenreData();
  }, [id]);

  useGSAP(() => {
    if (!loading && genre) {
      gsap.from('.genre-header-el', { y: -30, opacity: 0, duration: 0.8, ease: 'power3.out' });
      gsap.from('.genre-track-row', {
        x: -30,
        opacity: 0,
        duration: 0.4,
        stagger: 0.03,
        ease: 'power2.out'
      });
    }
  }, { scope: containerRef, dependencies: [loading, genre] });

  const handlePlayGenre = () => {
    if (genreTracks.length === 0) return;
    const firstTrackId = genreTracks[0].id;
    const globalIdx = allGlobalTracks.findIndex(t => t.id === firstTrackId);
    if (globalIdx !== -1) {
      setCurrentTrackIndex(globalIdx);
    } else {
      setCurrentTrackIndex(0);
    }
    setIsPlaying(true);
  };

  const handlePlayTrack = (track) => {
    const globalIdx = allGlobalTracks.findIndex(t => t.id === track.id);
    if (globalIdx !== -1) {
      setCurrentTrackIndex(globalIdx);
    } else {
      const idx = genreTracks.findIndex(t => t.id === track.id);
      setCurrentTrackIndex(idx !== -1 ? idx : 0);
    }
    setIsPlaying(true);
  };

  if (loading) {
    return (
      <div className="w-full max-w-[1400px] mx-auto px-4 lg:px-12 pt-32 pb-40 flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-space-glow"></div>
      </div>
    );
  }

  if (!genre) {
    return (
      <div className="w-full max-w-[1400px] mx-auto px-4 lg:px-12 pt-32 pb-40 text-center text-white">
        <h2 className="text-3xl font-bold">Genre not found</h2>
        <button onClick={() => navigate('/explore')} className="mt-4 px-6 py-2 bg-space-glow text-black font-bold rounded-full">
          Back to Explore
        </button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full max-w-[1400px] mx-auto px-4 lg:px-12 pt-8 pb-40">
      
      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)} 
        className="genre-header-el mb-6 flex items-center gap-2 text-white/60 hover:text-white transition-colors group cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-medium">Back</span>
      </button>

      {/* Header Banner */}
      <div className="genre-header-el relative w-full rounded-[36px] overflow-hidden p-8 md:p-12 mb-12 border-t border-l border-white/30 border-b border-r border-black/80 shadow-[0_30px_60px_rgba(0,0,0,0.9),inset_0_2px_10px_rgba(255,255,255,0.3)]">
        <div className={`absolute inset-0 bg-gradient-to-br ${genre.color || 'from-purple-600 to-indigo-900'} opacity-80 z-10`} />
        <img src={genre.img} alt={genre.name} className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020205] via-transparent to-transparent z-10" />

        <div className="relative z-20 flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-28 h-28 md:w-36 md:h-36 rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 shrink-0">
              <img src={genre.img} alt={genre.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="px-3.5 py-1 bg-black/60 text-space-glow border border-space-glow/40 rounded-full text-xs font-extrabold uppercase tracking-widest inline-block mb-3">
                Genre & Sector
              </span>
              <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight drop-shadow-xl mb-2">
                {genre.name}
              </h1>
              <p className="text-white/80 text-sm md:text-base font-medium drop-shadow-md">
                {genreTracks.length} tracks available in {genre.name}
              </p>
            </div>
          </div>

          <button 
            onClick={handlePlayGenre}
            className="px-8 py-4 bg-space-glow hover:bg-cyan-300 text-black font-extrabold text-lg rounded-full flex items-center gap-3 shadow-[0_10px_30px_rgba(0,240,255,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <Play className="w-6 h-6 fill-black ml-0.5" />
            Play Sector
          </button>
        </div>
      </div>

      {/* Track List */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Music2 className="w-6 h-6 text-space-glow" />
            Tracks in {genre.name} ({genreTracks.length})
          </h2>
        </div>

        <div className="bg-[#1a1a24]/90 border border-white/10 rounded-[32px] p-2 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <div className="hidden md:grid grid-cols-12 text-white/40 text-xs font-semibold uppercase tracking-wider px-4 pb-4 border-b border-white/10 mb-2">
            <div className="col-span-1">#</div>
            <div className="col-span-5">Title & Artist</div>
            <div className="col-span-4">Album</div>
            <div className="col-span-2 text-right pr-4"><Clock className="w-4 h-4 inline" /></div>
          </div>

          <div className="flex flex-col gap-1 max-h-[600px] overflow-y-auto pr-1 scrollbar-hide">
            {genreTracks.map((track, i) => (
              <div 
                key={track.id || i}
                onClick={() => handlePlayTrack(track)}
                className="genre-track-row grid grid-cols-1 md:grid-cols-12 items-center p-3 rounded-2xl hover:bg-white/10 cursor-pointer transition-colors group"
              >
                <div className="hidden md:block col-span-1 text-white/40 font-mono text-sm font-bold group-hover:text-space-glow">
                  {(i + 1).toString().padStart(2, '0')}
                </div>
                
                <div className="col-span-1 md:col-span-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl overflow-hidden relative shrink-0 border border-white/10">
                    <img src={track.img} alt={track.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                  <div className="overflow-hidden pr-2">
                    <h4 className="text-white font-semibold group-hover:text-space-glow transition-colors truncate">{track.title}</h4>
                    <p className="text-white/50 text-xs mt-0.5 truncate">{track.artist}</p>
                  </div>
                </div>

                <div className="hidden md:block col-span-4 text-white/60 text-sm truncate">
                  {track.album || 'Single'}
                </div>

                <div className="hidden md:block col-span-2 text-right text-white/40 text-sm font-mono pr-4">
                  {track.duration || '3:30'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default GenrePage;
