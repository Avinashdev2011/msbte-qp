import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, Flame, BarChart2, Compass } from 'lucide-react';
import { useAudio } from '../components/AudioProvider';
import TiltCard from '../components/TiltCard';
import { getCollectionData } from '../services/musicService';
import { handleImageError } from '../utils/imageFallback';

gsap.registerPlugin(ScrollTrigger);

const Explore = () => {
  const containerRef = useRef();
  const navigate = useNavigate();
  const { setCurrentTrackIndex, setIsPlaying, tracks } = useAudio();

  const [genres, setGenres] = React.useState([]);
  const [topCharts, setTopCharts] = React.useState([]);
  const [newReleases, setNewReleases] = React.useState([]);

  React.useEffect(() => {
    const fetchData = async () => {
      setGenres(await getCollectionData('genres'));
      setTopCharts(await getCollectionData('trending'));
      setNewReleases(await getCollectionData('albums'));
    };
    fetchData();
  }, []);

  useGSAP(() => {
    // Header Animation
    gsap.from('.explore-header', {
      y: -30,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    });

    // Charts Parallax
    gsap.utils.toArray('.chart-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: { trigger: card, start: 'top bottom-=50', toggleActions: 'play none none reverse' },
        y: 30,
        opacity: 0,
        duration: 0.6,
        delay: i * 0.1,
        ease: 'power2.out',
      });
    });
    
    // Genres Grid Stagger
    gsap.from('.genre-card', {
      scrollTrigger: { trigger: '.genres-section', start: 'top bottom-=100' },
      scale: 0.9,
      opacity: 0,
      duration: 0.5,
      stagger: 0.05,
      ease: 'back.out(1.2)',
    });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="w-full max-w-[1400px] mx-auto px-4 lg:px-12 pt-8 pb-32">
      
      {/* Header */}
      <div className="explore-header flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <h1 className="text-4xl font-bold text-white tracking-tight flex items-center gap-3">
          <Compass className="w-8 h-8 text-space-glow" />
          Explore
        </h1>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 md:pb-0">
          <button className="px-5 py-2 rounded-full bg-white text-black text-sm font-bold hover:scale-105 transition-transform shrink-0">For You</button>
          <button className="px-5 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 text-sm font-medium transition-colors shrink-0">Trending</button>
          <button className="px-5 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 text-sm font-medium transition-colors shrink-0">New</button>
          <button className="px-5 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 text-sm font-medium transition-colors shrink-0">Genres</button>
        </div>
      </div>

      {/* Featured Banner */}
      <TiltCard className="w-full h-[300px] md:h-[400px] rounded-[32px] overflow-hidden relative mb-16 group cursor-pointer shadow-[0_30px_60px_rgba(0,0,0,0.8),inset_0_2px_10px_rgba(255,255,255,0.3)] border-t border-l border-white/30 border-b border-r border-black/80 z-10">
        <img 
          src="/cosmic_vibes_bg.png" 
          alt="Cosmic Vibes" 
          onError={(e) => handleImageError(e, "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=1200")}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020205]/90 via-black/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full flex items-end justify-between z-20">
          <div>
            <span className="px-3 py-1 bg-[#1a1a24]/90 text-space-glow border-t border-l border-white/30 border-b border-r border-black/80 rounded-full text-xs font-bold tracking-widest uppercase mb-4 inline-block shadow-[0_10px_20px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.2)]">Curated Playlist</span>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight drop-shadow-xl">Cosmic Vibes</h2>
            <p className="text-white/80 max-w-md text-sm md:text-base leading-relaxed drop-shadow-md">Drift through the galaxy with the best ambient, electronic, and synthwave tracks curated by Orbitone.</p>
          </div>
          <button onClick={(e) => { e.stopPropagation(); setCurrentTrackIndex(0); setIsPlaying(true); }} className="w-16 h-16 rounded-full bg-space-glow text-black flex items-center justify-center hover:scale-110 shadow-[0_10px_30px_rgba(0,240,255,0.6),inset_0_2px_4px_rgba(255,255,255,0.9)] hover:-translate-y-2 active:scale-95 active:translate-y-1 transition-all shrink-0">
            <Play className="w-8 h-8 fill-black ml-1 drop-shadow-md" />
          </button>
        </div>
      </TiltCard>

      {/* Top Charts */}
      <section className="mb-16">
        <div className="flex items-center gap-3 mb-8">
          <BarChart2 className="w-6 h-6 text-space-glow" />
          <h2 className="text-2xl font-bold text-white tracking-tight">Top Charts</h2>
        </div>
          <div className="flex flex-col gap-6">
            {topCharts.map((chart, i) => (
              <TiltCard 
                key={chart.id} 
                onClick={() => navigate(`/genre/${encodeURIComponent(chart.title)}`)}
                className="chart-card group cursor-pointer bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 rounded-3xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-6">
                  <div className="w-8 text-center text-white/30 font-mono font-bold">{i + 1}</div>
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shadow-lg">
                    <img src={chart.img} alt={chart.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-6 h-6 text-white fill-white ml-1" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-white font-bold group-hover:text-space-glow transition-colors">{chart.title}</h4>
                    <p className="text-white/50 text-sm">{chart.desc || 'Various Artists'}</p>
                  </div>
                </div>
                <div className="text-space-glow text-sm font-mono tracking-widest">{Math.floor(Math.random() * 10) + 1}.{Math.floor(Math.random() * 9)}M streams</div>
              </TiltCard>
            ))}
          </div>
      </section>

      {/* New Releases */}
      <section className="mb-16">
        <div className="flex items-center gap-3 mb-8">
          <Flame className="w-6 h-6 text-space-glow" />
          <h2 className="text-2xl font-bold text-white tracking-tight">New Releases</h2>
        </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {tracks.slice(0, 4).map((release, i) => (
              <TiltCard 
                key={release.id} 
                onClick={() => {
                  const idx = tracks.findIndex(t => t.id === release.id);
                  setCurrentTrackIndex(idx !== -1 ? idx : i);
                  setIsPlaying(true);
                }}
                className="release-card group cursor-pointer bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 p-3"
              >
                <div className="relative aspect-square rounded-2xl md:rounded-2xl overflow-hidden mb-4 shadow-[0_20px_40px_rgba(0,0,0,0.8)] border border-white/10">
                  <img src={release.img} alt={release.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
                  
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-white text-black text-[10px] font-bold uppercase tracking-widest rounded-full">New</span>
                  </div>
                  
                  <div className="absolute bottom-0 left-0 w-full p-4 md:p-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <h4 className="text-white font-bold text-lg md:text-xl truncate group-hover:text-space-glow transition-colors">{release.title}</h4>
                    <p className="text-white/60 text-sm truncate">{release.artist}</p>
                  </div>
                  
                  <div className="absolute top-4 right-4 w-12 h-12 bg-space-glow rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 -translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-[0_0_20px_rgba(0,240,255,0.5)] hover:scale-110 active:scale-95">
                    <Play className="w-5 h-5 text-black fill-black ml-1" />
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
      </section>

      {/* Browse All (Genres) */}
      <section className="genres-section">
        <h2 className="text-2xl font-bold text-white tracking-tight mb-8">Browse All Sectors</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {genres.map((genre) => (
            <TiltCard 
              key={genre.id}
              onClick={() => navigate(`/genre/${encodeURIComponent(genre.name)}`)}
              className={`genre-card relative aspect-[4/3] rounded-[24px] overflow-hidden cursor-pointer group border-t border-l border-white/30 border-b border-r border-black/80`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${genre.color} opacity-40 z-10 group-hover:opacity-60 transition-opacity mix-blend-multiply`} />
              <img src={genre.img} alt={genre.name} className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
              <h3 className="absolute bottom-4 left-5 z-20 text-2xl font-bold text-white tracking-wide group-hover:scale-105 transition-transform drop-shadow-xl group-hover:text-space-glow">{genre.name}</h3>
            </TiltCard>
          ))}
        </div>
      </section>
      
    </div>
  );
};

export default Explore;
