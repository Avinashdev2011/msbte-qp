import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAudio } from './AudioProvider';
import Waveform from './Waveform';
import TiltCard from './TiltCard';
import { Play, Pause } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const ScrollExperience = () => {
  const containerRef = useRef(null);
  const { currentTrack, tracks, isPlaying, togglePlay, setCurrentTrackIndex } = useAudio();

  const handlePlay = (e) => {
    e.stopPropagation();
    togglePlay();
  };

  useGSAP(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
      }
    });

    // --- AWWWARDS-LEVEL CINEMATIC TRANSITIONS ---
    
    // 0 -> 1: Intro to Discovery
    // Artwork shrinks, blurs, and slides left. Text clips out.
    tl.to('.se-intro-text', { opacity: 0, y: -100, filter: 'blur(10px)', duration: 1, ease: 'power2.inOut' }, 0)
      .to('.se-artwork-container', { x: '-25vw', scale: 0.85, duration: 1.5, ease: 'power3.inOut' }, 0)
      .to('.se-artwork-img', { scale: 1.1, duration: 1.5, ease: 'power3.inOut' }, 0) // internal parallax
      .fromTo('.se-discovery-content', { opacity: 0, x: 100, filter: 'blur(10px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out' }, 0.5);

    // 1 -> 2: Discovery to Now Playing
    tl.to('.se-discovery-content', { opacity: 0, x: -100, filter: 'blur(10px)', duration: 1, ease: 'power2.inOut' }, 2)
      .to('.se-artwork-container', { x: '0vw', scale: 1, duration: 1.5, ease: 'power3.inOut' }, 2)
      .to('.se-artwork-img', { scale: 1, duration: 1.5, ease: 'power3.inOut' }, 2)
      .fromTo('.se-now-playing', { opacity: 0, scale: 0.8, filter: 'blur(20px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.5, ease: 'power3.out' }, 2.5);

    // 2 -> 3: Now Playing to Album Experience
    tl.to('.se-now-playing', { opacity: 0, y: -100, filter: 'blur(10px)', duration: 1, ease: 'power2.inOut' }, 4)
      .to('.se-artwork-container', { y: '-15vh', scale: 0.9, duration: 1.5, ease: 'power3.inOut' }, 4)
      .fromTo('.se-album-exp', { opacity: 0, y: 100, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.5, ease: 'power3.out' }, 4.5);

    // 3 -> 4: Album Experience to Immersive Mode
    // Artwork massively scales up, becoming the background
    tl.to('.se-album-exp', { opacity: 0, scale: 1.1, filter: 'blur(10px)', duration: 1, ease: 'power2.inOut' }, 6)
      .to('.se-artwork-container', { y: '0vh', scale: 4, opacity: 0.15, duration: 2, ease: 'power3.inOut' }, 6)
      .to('.se-immersive', { opacity: 1, duration: 1, ease: 'power2.out' }, 7);

    // 4 -> 5: Immersive Mode to Final CTA
    tl.to('.se-immersive', { opacity: 0, filter: 'blur(20px)', duration: 1, ease: 'power2.inOut' }, 9)
      .to('.se-artwork-container', { scale: 1, opacity: 1, duration: 1.5, ease: 'power3.inOut' }, 9)
      .fromTo('.se-final-cta', { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' }, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut' }, 9.5);

  }, { scope: containerRef });

  const coverImg = currentTrack?.img || (tracks.length > 0 ? tracks[0].img : 'https://picsum.photos/seed/orbitone/800/800');

  return (
    <div ref={containerRef} className="w-full h-[500vh] relative bg-transparent z-10">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        
        {/* Background / Artwork layer */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none -translate-y-6 md:-translate-y-8">
          <div className="se-artwork-container w-[280px] sm:w-[340px] md:w-[380px] lg:w-[400px] aspect-square rounded-3xl shadow-[0_50px_100px_rgba(0,0,0,1)] border border-white/10 relative z-10 overflow-hidden will-change-transform">
            <img src={coverImg} alt="Cover" className="se-artwork-img w-full h-full object-cover scale-110 will-change-transform" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/800/800'; }} />
            <div className="absolute inset-0 shadow-[inset_0_2px_10px_rgba(255,255,255,0.3)] pointer-events-none rounded-3xl" />
          </div>
        </div>

        {/* 1. Intro Text */}
        <div className="se-intro-text absolute inset-0 flex flex-col items-center justify-end pb-[16vh] md:pb-[18vh] pointer-events-none z-20">
           <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white drop-shadow-2xl">ORBITONE</h1>
           <p className="text-lg md:text-xl text-white/70 font-light mt-2 drop-shadow-md">Music that moves with you.</p>
        </div>

        {/* 2. Discovery */}
        <div className="se-discovery-content absolute right-[5%] md:right-[10%] w-[90%] md:w-[40%] h-full flex flex-col justify-center -translate-y-6 md:-translate-y-8 opacity-0 z-20 pointer-events-none">
           <h2 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-xl">Discover<br/>new sound.</h2>
           <p className="text-white/60 text-lg mb-8 drop-shadow-md">Curated music for every version of you.</p>
           
           <div className="flex flex-col gap-4">
             {tracks.slice(0,3).map((t, i) => (
                <div key={i} className="flex items-center gap-4 bg-[#1a1a24]/90 backdrop-blur-md p-3 rounded-2xl border-t border-l border-white/20 border-b border-r border-black/80 cursor-pointer pointer-events-auto hover:bg-[#1a1a24] hover:-translate-y-1 transition-all shadow-xl group" onClick={() => { setCurrentTrackIndex(i); setIsPlaying(true); }}>
                  <img src={t.img} className="w-14 h-14 rounded-xl object-cover shadow-md group-hover:scale-105 transition-transform" />
                  <div>
                    <div className="text-white font-bold group-hover:text-space-glow transition-colors">{t.title}</div>
                    <div className="text-white/50 text-sm uppercase tracking-wider">{t.artist}</div>
                  </div>
                </div>
             ))}
           </div>
        </div>

        {/* 3. Now Playing */}
        <div className="se-now-playing absolute inset-0 flex flex-col items-center justify-end pb-[18vh] md:pb-[20vh] opacity-0 z-20 pointer-events-none">
           <div className="w-full max-w-[600px] h-32 mb-8 px-4">
              <Waveform active={isPlaying} />
           </div>
           <h2 className="text-4xl md:text-6xl font-bold text-white mb-2 drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">{currentTrack?.title || 'Unknown'}</h2>
           <p className="text-xl md:text-2xl text-space-glow font-medium drop-shadow-md">{currentTrack?.artist || 'Unknown'}</p>
        </div>

        {/* 4. Album Experience */}
        <div className="se-album-exp absolute inset-0 flex items-center justify-center -translate-y-6 md:-translate-y-8 opacity-0 z-20 pointer-events-none hidden md:flex">
           <div className="absolute left-[10%] w-[30%]">
             <h3 className="text-3xl font-bold text-white mb-6 border-b border-white/20 pb-4 shadow-[0_1px_0_rgba(0,0,0,0.8)]">Tracklist</h3>
             <div className="flex flex-col gap-4">
               {tracks.slice(0,5).map((t, i) => (
                 <div key={i} className={`flex gap-6 items-center text-lg p-2 rounded-lg transition-colors ${currentTrack?.url === t.url ? 'bg-white/10 border border-white/20 shadow-md text-space-glow' : 'text-white/70'}`}>
                   <span className="font-mono w-6 opacity-50">0{i+1}</span>
                   <span className="font-bold">{t.title}</span>
                 </div>
               ))}
             </div>
           </div>
           
           <div className="absolute right-[10%] w-[30%] text-right">
              <p className="text-4xl text-white font-light italic leading-tight drop-shadow-xl">"Listen deeper.<br/>Every beat.<br/>Every detail."</p>
           </div>
        </div>

        {/* 5. Immersive Mode */}
        <div className="se-immersive absolute inset-0 flex flex-col items-center justify-center opacity-0 z-20 pointer-events-none bg-black/40 backdrop-blur-sm">
           <h2 className="text-6xl md:text-8xl font-bold text-white drop-shadow-[0_0_50px_rgba(255,255,255,0.4)] mb-12 tracking-tight">Feel the atmosphere.</h2>
           <div className="w-[300px] h-20 opacity-60 mix-blend-screen">
             <Waveform active={isPlaying} />
           </div>
        </div>

        {/* 6. Final CTA */}
        <div className="se-final-cta absolute inset-0 flex flex-col items-center justify-center opacity-0 z-30 pointer-events-none bg-transparent backdrop-blur-none transition-all" style={{ clipPath: 'inset(100% 0% 0% 0%)' }}>
           <h2 className="text-5xl md:text-8xl font-bold text-white mb-6 text-center drop-shadow-2xl tracking-tighter">Your next favorite song<br/>is waiting.</h2>
           <p className="text-xl md:text-2xl text-white/70 mb-12 font-light">Stream millions of songs. Discover something new every day.</p>
           
           <div className="flex gap-6 pointer-events-auto">
             <button onClick={(e) => { e.stopPropagation(); togglePlay(); }} className="px-10 py-4 bg-space-glow text-black font-bold rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(0,240,255,0.4)]">
               {isPlaying ? 'Pause' : 'Start Listening'}
             </button>
             <button onClick={() => window.scrollTo({ top: window.innerHeight * 5 + 100, behavior: 'smooth'})} className="px-10 py-4 bg-[#1a1a24]/90 text-white font-bold rounded-full border border-white/20 hover:bg-[#1a1a24] hover:scale-105 active:scale-95 transition-all shadow-xl">Explore Orbitone</button>
           </div>
        </div>

      </div>
    </div>
  );
};

export default ScrollExperience;
