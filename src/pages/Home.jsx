import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Pause, Heart, SkipBack, SkipForward, MoreHorizontal, Shuffle, Repeat, Disc3, Globe, Mail, Info, Radio } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAudio } from '../components/AudioProvider';
import TiltCard from '../components/TiltCard';
import { getCollectionData } from '../services/musicService';
import ScrollExperience from '../components/ScrollExperience';
import TornadoHeroExperience from '../components/TornadoHeroExperience';
import CoverflowCarousel from '../components/CoverflowCarousel';
import Footer from '../components/Footer';

gsap.registerPlugin(ScrollTrigger);





const Home = () => {
  const { currentTrack, tracks, setCurrentTrackIndex, setIsPlaying, isPlaying } = useAudio();
  const containerRef = useRef();
  const navigate = useNavigate();

  const [albums, setAlbums] = React.useState([]);
  const [artists, setArtists] = React.useState([]);
  const [trending, setTrending] = React.useState([]);
  const [genres, setGenres] = React.useState([]);

  React.useEffect(() => {
    const fetchData = async () => {
      setAlbums(await getCollectionData('albums'));
      setArtists(await getCollectionData('artists'));
      setTrending(await getCollectionData('trending'));
      setGenres(await getCollectionData('genres'));
    };
    fetchData();
  }, []);

  useGSAP(() => {
    // --- PARALLAX SCROLL EFFECTS ---
    
    // Dashboard Parallax: Slight lift
    gsap.to('.dashboard-section', {
      scrollTrigger: { trigger: '.dashboard-section', start: 'top bottom', end: 'bottom top', scrub: true },
      y: -100
    });

    // Explore Sectors Parallax: Scatter and Tilt (Moves outwards and tilts)
    gsap.utils.toArray('.sector-card').forEach((card, i) => {
      gsap.to(card, {
        scrollTrigger: { trigger: '.explore-section', start: 'top bottom', end: 'bottom top', scrub: 1 },
        x: i % 2 === 0 ? -50 : 50,
        y: i > 1 ? 50 : -50,
        rotationZ: i % 2 === 0 ? -4 : 4,
        ease: 'none'
      });
    });

    // Trending Curations Parallax: 3D Twist and Fold
    gsap.utils.toArray('.trending-card').forEach((card, i) => {
      gsap.to(card, {
        scrollTrigger: { trigger: '.trending-section', start: 'top bottom', end: 'bottom top', scrub: 1 },
        rotationX: 15,
        rotationY: i % 2 === 0 ? 10 : -10,
        z: -100,
        scale: 0.95,
        transformPerspective: 1000,
      });
    });
    
    // Footer Parallax
    gsap.to('.footer-content', {
      scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
      y: 50
    });
    
  }, { scope: containerRef });

  const handlePlayDemo = (idx) => {
    setCurrentTrackIndex(idx % tracks.length);
    setIsPlaying(true);
  };

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center">
      <style>{`
        @keyframes eq1 { 0%, 100% { height: 40%; } 50% { height: 100%; } }
        @keyframes eq2 { 0%, 100% { height: 60%; } 33% { height: 30%; } 66% { height: 100%; } }
        @keyframes eq3 { 0%, 100% { height: 100%; } 50% { height: 40%; } }
        .eq-bar-1 { animation: eq1 0.8s infinite ease-in-out; }
        .eq-bar-2 { animation: eq2 0.8s infinite ease-in-out 0.2s; }
        .eq-bar-3 { animation: eq3 0.8s infinite ease-in-out 0.4s; }
      `}</style>

      {/* 3D Volumetric Tornado Hero & Vortex Scroll Experience */}
      <div className="-mt-16 md:-mt-24 w-full">
        <TornadoHeroExperience />
      </div>

      {/* 3D Coverflow ScrollTrigger Carousel */}
      <CoverflowCarousel />

      {/* Main Glass Dashboard Section */}
      <section className="dashboard-section w-full max-w-[1400px] px-2 md:px-4 lg:px-12 py-10 md:py-20 perspective-1000">
        <div className="w-full bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 rounded-[32px] md:rounded-[48px] p-6 md:p-8 lg:p-12 shadow-[0_40px_80px_rgba(0,0,0,1),0_20px_40px_rgba(0,0,0,0.8),inset_0_2px_10px_rgba(255,255,255,0.2)] relative overflow-hidden flex flex-col transform-style-3d">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
          
          {/* Top Recommendation */}
          <div className="mb-12 relative z-10">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-medium text-white tracking-tight">Top Recommendation</h2>
              <button 
                onClick={() => navigate('/explore')} 
                className="text-xs font-mono text-[#00f0ff] uppercase tracking-wider hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>View All →</span>
              </button>
            </div>
            <div className="flex gap-4 md:gap-6 pb-8 snap-x snap-mandatory horizontal-scrollbar">
              {albums.map((album, index) => (
                <div 
                  key={album.id} 
                  onClick={() => { 
                    if (tracks && tracks.length > 0) {
                      setCurrentTrackIndex(index % tracks.length); 
                      setIsPlaying(true);
                    }
                    navigate('/explore');
                  }} 
                  className="snap-start shrink-0 cursor-pointer group w-[160px] md:w-[220px] transition-transform duration-300 hover:-translate-y-2"
                >
                  <div className="relative aspect-square rounded-2xl md:rounded-[32px] overflow-hidden mb-4 shadow-[0_15px_35px_rgba(0,0,0,0.5)] border border-white/[0.05]">
                    <img 
                      src={album.img} 
                      alt={album.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/400/400'; }}
                    />
                    
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (tracks && tracks.length > 0) {
                            setCurrentTrackIndex(index % tracks.length);
                            setIsPlaying(true);
                          }
                        }}
                        className="w-12 h-12 md:w-16 md:h-16 bg-space-glow rounded-full flex items-center justify-center translate-y-8 group-hover:translate-y-0 transition-all duration-300 shadow-[0_0_30px_rgba(0,240,255,0.6)] hover:scale-110 active:scale-95"
                      >
                        <Play className="w-5 h-5 md:w-7 md:h-7 text-black fill-black ml-1 md:ml-1.5" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-white font-bold text-base md:text-lg mb-1 group-hover:text-space-glow transition-colors truncate">{album.title}</h3>
                  <p className="text-white/50 text-xs md:text-sm uppercase tracking-wider truncate">{album.artist}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-16 relative z-10 flex-1 w-full min-w-0">
            {/* Following Artists */}
            <div className="flex-[1.5] min-w-0">
              <h2 className="text-3xl font-medium text-white tracking-tight mb-8">Following Artists</h2>
              <div className="flex gap-8 horizontal-scrollbar pb-4 pr-4 w-full">
                {artists.map((artist) => (
                  <div key={artist.id} onClick={() => navigate(`/search?q=${encodeURIComponent(artist.name)}`)} className="flex flex-col items-center gap-4 cursor-pointer group shrink-0">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-space-accent/50 to-space-glow/50 p-[2px] group-hover:from-space-accent group-hover:to-space-glow transition-all duration-500 shadow-lg">
                      <div className="w-full h-full rounded-full bg-space-dark border-4 border-transparent overflow-hidden">
                        <img src={artist.img} alt={artist.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                    </div>
                    <div className="text-center">
                      <h3 className="font-medium text-white text-sm tracking-wide">{artist.name}</h3>
                      <p className="text-white/40 text-[11px] mt-1 uppercase tracking-widest">{artist.songs}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* The Index (Playlist) */}
            <div className="flex-1 min-w-0 lg:max-w-md">
              <h2 className="text-3xl font-medium text-white tracking-tight mb-8">The Index</h2>
              <div className="flex flex-col gap-3 h-[250px] vertical-scrollbar pr-2">
                {tracks.map((track, idx) => {
                  const isActive = currentTrack?.url === track.url;
                  return (
                    <div 
                      key={idx} 
                      onClick={() => handlePlayDemo(idx)}
                      className={`flex items-center gap-4 rounded-[20px] p-3 transition-all duration-300 cursor-pointer group
                        ${isActive ? 'bg-white/10 border-space-glow/40 shadow-[0_0_20px_rgba(0,240,255,0.1)] border' : 'bg-transparent border border-transparent hover:bg-white/5'}
                      `}
                    >
                      <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 relative bg-space-light/50 flex items-center justify-center">
                        <img src={track.img || track.cover || 'https://picsum.photos/seed/orbitone/300/300'} alt={track.title} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} />
                        {isActive && isPlaying && (
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                            <div className="flex gap-1 items-end h-3">
                              <span className="w-1 bg-space-glow rounded-full eq-bar-1" />
                              <span className="w-1 bg-space-glow rounded-full eq-bar-2" />
                              <span className="w-1 bg-space-glow rounded-full eq-bar-3" />
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className={`text-sm font-medium truncate transition-colors ${isActive ? 'text-space-glow' : 'text-white group-hover:text-white/90'}`}>{track.title}</h3>
                        <p className="text-white/50 text-[11px] truncate">{track.artist}</p>
                      </div>
                      <div className="text-white/30 text-xs font-mono">{track.duration}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Releases Section */}
      <section className="new-releases-section w-full max-w-[1400px] px-4 lg:px-12 py-16">
        <div>
          <div className="flex items-center gap-3 mb-10">
            <Radio className="w-6 h-6 text-space-glow" />
            <h2 className="text-4xl font-medium text-white tracking-tight">New Transmissions</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {tracks.slice(0, 5).map((release, i) => (
              <TiltCard 
                key={release.id}
                onClick={() => {
                  const idx = tracks.findIndex(t => t.id === release.id);
                  setCurrentTrackIndex(idx !== -1 ? idx : i);
                  setIsPlaying(true);
                }}
                className="new-release-card bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 rounded-3xl p-4 cursor-pointer hover:bg-[#1a1a24] hover:-translate-y-2 transition-all shadow-[0_20px_40px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.1)] group"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden mb-4 relative shadow-[0_10px_20px_rgba(0,0,0,0.8)] border border-white/10">
                   <img src={release.img} alt={release.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <h3 className="text-white font-medium truncate drop-shadow-md group-hover:text-space-glow transition-colors">{release.title}</h3>
                <p className="text-white/50 text-xs mt-1 drop-shadow-md">{release.artist}</p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Explore Sectors (Genres) */}
      <section className="explore-section w-full max-w-[1400px] px-4 lg:px-12 py-32 overflow-visible">
        <h2 className="text-4xl font-medium text-white tracking-tight mb-20 text-center">
          Explore Sectors
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
          {genres.map((genre, i) => (
            <TiltCard 
              key={genre.id}
              onClick={() => navigate(`/genre/${encodeURIComponent(genre.name)}`)}
              className={`sector-card rounded-[32px] p-8 relative overflow-hidden cursor-pointer h-48 border-t border-l border-white/20 border-b border-r border-black/80 shadow-[0_25px_50px_rgba(0,0,0,0.9),inset_0_2px_5px_rgba(255,255,255,0.2)] group`}
            >
              <div className={`absolute -top-20 -left-20 w-64 h-64 rounded-full bg-gradient-to-r ${genre.color} opacity-40 blur-[40px] group-hover:opacity-60 transition-opacity`} />
              
              <img src={genre.img} alt={genre.name} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-all duration-500" />
              <div className={`absolute inset-0 bg-gradient-to-r ${genre.color} opacity-20`} />
              {/* Subtle gradient overlay without heavy blur so image is crystal clear */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent group-hover:from-black/90 transition-colors" />
              <div className="relative z-10 h-full flex flex-col justify-end transform group-hover:scale-[1.02] transition-transform duration-300 drop-shadow-xl">
                <h3 className="text-3xl font-bold text-white mb-1 group-hover:text-space-glow transition-colors">{genre.name}</h3>
                <p className="text-white/80 text-sm font-medium">{genre.desc}</p>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Trending / Featured Section */}
      <section className="trending-section w-full max-w-[1400px] px-4 lg:px-12 py-20 mb-32">
        <h2 className="text-4xl font-medium text-white tracking-tight mb-12 text-center">
          Trending Curations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {trending.map((item) => (
            <TiltCard 
              key={item.id} 
              onClick={() => navigate(`/genre/${encodeURIComponent(item.title)}`)}
              className={`${item.size} group cursor-pointer h-full`}
            >
              <div className={`w-full h-full min-h-[200px] rounded-[32px] overflow-hidden relative p-8 flex flex-col justify-end shadow-2xl border border-white/[0.05]`}>
                <img src={item.img} alt={item.title} className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-all duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent group-hover:from-black/95 transition-colors z-10" />
                <div className="relative z-20">
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 drop-shadow-md group-hover:text-space-glow transition-colors">{item.title}</h3>
                  <p className="text-white/80 text-sm md:text-base max-w-[90%] drop-shadow-md">{item.desc}</p>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Home;
