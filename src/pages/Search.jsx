import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Search as SearchIcon, X, Play, Music, User, Disc3, ListMusic } from 'lucide-react';
import { useAudio } from '../components/AudioProvider';
import TiltCard from '../components/TiltCard';
import { getCollectionData } from '../services/musicService';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || searchParams.get('search') || '';
  const [query, setQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(initialQuery.trim().length > 0);
  const containerRef = useRef();
  const navigate = useNavigate();
  const { setCurrentTrackIndex, setIsPlaying, tracks } = useAudio();

  useEffect(() => {
    const urlQuery = searchParams.get('q') || searchParams.get('search') || '';
    setQuery(urlQuery);
    setIsSearching(urlQuery.trim().length > 0);
  }, [searchParams]);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val.trim().length > 0) {
      setSearchParams({ q: val }, { replace: true });
      setIsSearching(true);
    } else {
      setSearchParams({}, { replace: true });
      setIsSearching(false);
    }
  };

  const popularSearches = tracks.length > 0 
    ? Array.from(new Set([...tracks.map(t => t.artist), ...tracks.map(t => t.title)])).slice(0, 5)
    : [];

  const [genres, setGenres] = useState([]);
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setGenres(await getCollectionData('genres'));
      setArtists(await getCollectionData('artists'));
      setAlbums(await getCollectionData('albums'));
    };
    fetchData();
  }, []);

  useGSAP(() => {
    gsap.from('.search-header', { y: -30, opacity: 0, duration: 0.8, ease: 'power3.out' });
    gsap.from('.stagger-fade', { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, delay: 0.2, ease: 'power2.out' });
  }, { scope: containerRef });

  const normalize = (str) => (str || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();

  const filteredTracks = query.trim()
    ? tracks.filter(t => {
        const qNorm = normalize(query);
        if (!qNorm) return true;
        const titleNorm = normalize(t.title);
        const artistNorm = normalize(t.artist);
        const albumNorm = normalize(t.album);
        const genreNorm = normalize(t.genre);
        return titleNorm.includes(qNorm) || artistNorm.includes(qNorm) || albumNorm.includes(qNorm) || genreNorm.includes(qNorm);
      })
    : tracks;

  const filteredArtists = query.trim()
    ? artists.filter(a => {
        const qNorm = normalize(query);
        const nameNorm = normalize(a.name);
        return nameNorm.includes(qNorm) || qNorm.includes(nameNorm);
      })
    : artists;

  const topResult = filteredTracks.length > 0 ? filteredTracks[0] : null;

  return (
    <div ref={containerRef} className="w-full max-w-[1400px] mx-auto px-4 lg:px-12 pt-32 pb-40">
      
      {/* Search Input */}
      <div className="search-header relative max-w-3xl mb-12">
        <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-space-glow z-10 pointer-events-none drop-shadow-[0_0_12px_rgba(0,240,255,0.8)]" />
        <input 
          type="text" 
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search songs, artists, albums, playlists..."
          className="w-full bg-[#1a1a24]/90 backdrop-blur-xl border-t border-l border-white/20 border-b border-r border-black/80 rounded-full py-5 pl-16 pr-12 text-lg text-white placeholder-white/50 outline-none focus:bg-white/10 focus:border-space-glow/60 transition-all shadow-[0_20px_40px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.1)] focus:shadow-[0_20px_50px_rgba(0,240,255,0.3),inset_0_2px_4px_rgba(255,255,255,0.2)]"
        />
        {query && (
          <button onClick={() => handleQueryChange('')} className="absolute right-6 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors z-10">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {!isSearching ? (
        <div className="stagger-fade">
          {/* Recent / Popular Searches */}
          <div className="mb-12">
            <h2 className="text-xl font-bold text-white mb-4">Popular Searches</h2>
            <div className="flex flex-wrap gap-3">
              {popularSearches.map((term, i) => (
                <button 
                  key={i} 
                  onClick={() => setQuery(term)}
                  className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white transition-colors text-sm"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          {/* Browse Genres */}
          <div>
            <h2 className="text-xl font-bold text-white mb-6">Browse Genres</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {genres.map((genre) => (
                <TiltCard 
                  key={genre.id} 
                  onClick={() => navigate(`/genre/${encodeURIComponent(genre.name)}`)}
                  className="relative aspect-[4/3] rounded-[24px] overflow-hidden cursor-pointer group shadow-[0_20px_40px_rgba(0,0,0,0.8)] border-t border-l border-white/30 border-b border-r border-black/80"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                  <img src={genre.img} alt={genre.name} className="absolute inset-0 w-full h-full object-cover opacity-100 group-hover:scale-105 transition-all duration-700" />
                  <h3 className="absolute bottom-5 left-5 z-20 text-2xl font-bold text-white tracking-wide group-hover:scale-105 transition-transform drop-shadow-xl">{genre.name}</h3>
                </TiltCard>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="stagger-fade">
          <div className="flex flex-col lg:flex-row gap-8 mb-12">
            {/* Top Result */}
            {topResult && (
              <div className="flex-1 lg:max-w-md">
                <h2 className="text-2xl font-bold text-white tracking-tight mb-6">Top Result</h2>
                <TiltCard>
                  <div 
                    onClick={() => {
                      const idx = tracks.findIndex(t => t.id === topResult.id);
                      if (idx !== -1) {
                        setCurrentTrackIndex(idx);
                        setIsPlaying(true);
                      }
                    }}
                    className="bg-[#1a1a24]/90 border-t border-l border-white/30 border-b border-r border-black/80 rounded-[32px] p-6 hover:bg-[#1a1a24] transition-colors cursor-pointer group relative overflow-hidden h-[240px] flex flex-col justify-end shadow-[0_30px_60px_rgba(0,0,0,0.8),inset_0_2px_5px_rgba(255,255,255,0.2)]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
                    <img src={topResult.img} alt={topResult.title} className="absolute inset-0 w-full h-full object-cover opacity-100 group-hover:scale-110 transition-transform duration-700" />
                    
                    <div className="relative z-20">
                      <h3 className="text-3xl font-bold text-white mb-1 group-hover:text-space-glow transition-colors drop-shadow-xl truncate">{topResult.title}</h3>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-black/60 backdrop-blur-md text-space-glow border-t border-l border-white/30 border-b border-r border-black/80 rounded-full text-[10px] uppercase font-bold tracking-widest shadow-[0_5px_10px_rgba(0,0,0,0.5)]">Song</span>
                        <span className="text-white/70 text-sm font-medium drop-shadow-md truncate">{topResult.artist}</span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        const idx = tracks.findIndex(t => t.id === topResult.id);
                        if (idx !== -1) {
                          setCurrentTrackIndex(idx);
                          setIsPlaying(true);
                        }
                      }} 
                      className="absolute bottom-6 right-6 w-16 h-16 bg-space-glow rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all z-20 shadow-[0_10px_30px_rgba(0,240,255,0.6),inset_0_2px_4px_rgba(255,255,255,0.9)] hover:scale-110 active:scale-95"
                    >
                      <Play className="w-8 h-8 text-black fill-black ml-1 drop-shadow-md" />
                    </button>
                  </div>
                </TiltCard>
              </div>
            )}

            {/* Songs */}
            <div className="flex-[1.5]">
              <h2 className="text-2xl font-bold text-white tracking-tight mb-6">Songs ({filteredTracks.length})</h2>
              <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                {filteredTracks.slice(0, 30).map((song) => {
                  const globalIdx = tracks.findIndex(t => t.id === song.id);
                  return (
                    <div key={song.id} onClick={() => { if (globalIdx !== -1) { setCurrentTrackIndex(globalIdx); setIsPlaying(true); } }} className="flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 cursor-pointer transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden relative shrink-0 border border-white/5">
                          <img src={song.img || song.cover || 'https://picsum.photos/seed/orbitone/300/300'} alt={song.title} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                          </div>
                        </div>
                        <div>
                          <h4 className="text-white font-medium group-hover:text-space-glow transition-colors truncate max-w-[280px] md:max-w-[400px]">{song.title}</h4>
                          <p className="text-white/50 text-xs mt-0.5 truncate max-w-[280px] md:max-w-[400px]">{song.artist}</p>
                        </div>
                      </div>
                      <div className="text-white/30 text-sm font-mono pr-2">{song.duration || '3:30'}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Artists & Albums Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-xl font-bold text-white mb-6">Artists ({filteredArtists.length})</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {filteredArtists.map(artist => (
                  <TiltCard 
                    key={artist.id} 
                    onClick={() => handleQueryChange(artist.name)}
                    className="bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 p-4 rounded-3xl cursor-pointer text-center group shadow-[0_20px_40px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.1)]"
                  >
                    <div className="w-full aspect-square rounded-full overflow-hidden mb-4 border-2 border-white/20 shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
                      <img src={artist.img} className="w-full h-full object-cover opacity-100 group-hover:scale-110 transition-transform duration-500" onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80'; }} />
                    </div>
                    <h4 className="text-white font-medium group-hover:text-space-glow transition-colors truncate">{artist.name}</h4>
                    <p className="text-white/40 text-xs mt-1 uppercase tracking-widest">{artist.songs || artist.type || 'Artist'}</p>
                  </TiltCard>
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-xl font-bold text-white mb-6">Albums</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {albums.slice(0, 3).map(album => (
                  <TiltCard key={album.id} className="bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 p-3 rounded-3xl cursor-pointer text-center group shadow-[0_20px_40px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.1)]">
                    <div className="w-full aspect-square rounded-2xl overflow-hidden mb-3 relative border border-white/20 shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
                      <img src={album.img} className="w-full h-full object-cover opacity-100 group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <h4 className="text-white font-medium group-hover:text-space-glow transition-colors truncate">{album.title}</h4>
                    <p className="text-white/50 text-xs truncate mt-0.5">{album.artist}</p>
                  </TiltCard>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Search;
