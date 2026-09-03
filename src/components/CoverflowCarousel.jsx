import React, { useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useAudio } from './AudioProvider';

gsap.registerPlugin(ScrollTrigger);

const CoverflowCarousel = () => {
  const { tracks, setCurrentTrackIndex, setIsPlaying } = useAudio();
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef(null);
  const containerRef = useRef(null);

  const coverTracks = tracks ? tracks.slice(0, 7) : [];

  const activeIndexRef = useRef(0);
  useEffect(() => { activeIndexRef.current = activeIndex; }, [activeIndex]);

  useGSAP(() => {
    if (!containerRef.current || coverTracks.length === 0) return;

    ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top bottom-=100',
      end: 'bottom top+=100',
      scrub: 0.5,
      onUpdate: (self) => {
        const progress = self.progress;
        const index = Math.min(Math.floor(progress * coverTracks.length), coverTracks.length - 1);
        if (index !== activeIndexRef.current) {
          setActiveIndex(index);
        }
      },
    });
  }, { scope: containerRef, dependencies: [coverTracks.length] });

  const handleSelectCard = (index) => {
    setActiveIndex(index);
    setCurrentTrackIndex(index % tracks.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : coverTracks.length - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev < coverTracks.length - 1 ? prev + 1 : 0));
  };

  if (coverTracks.length === 0) return null;

  return (
    <section ref={containerRef} className="w-full max-w-[1400px] px-4 md:px-12 py-20 overflow-hidden relative">
      <div className="text-center mb-12 relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-space-glow/10 border border-space-glow/30 text-space-glow text-xs font-mono tracking-widest uppercase mb-4 shadow-[0_0_20px_rgba(0,240,255,0.2)]">
          <Sparkles className="w-3.5 h-3.5 animate-spin" />
          Interactive 3D Coverflow
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-xl">
          Cosmic Sound Stage
        </h2>
        <p className="text-white/50 text-sm md:text-base mt-2 max-w-lg mx-auto">
          Scroll through Orbitone's featured releases in 3D perspective
        </p>
      </div>

      {/* 3D Coverflow Container */}
      <div 
        ref={carouselRef}
        className="relative w-full h-[380px] md:h-[460px] flex items-center justify-center perspective-[1200px] overflow-visible my-6"
      >
        {coverTracks.map((track, i) => {
          const offset = i - activeIndex;
          const absOffset = Math.abs(offset);

          let rotateY = 0;
          let translateX = offset * 210;
          let translateZ = -absOffset * 160;
          let scale = 1 - absOffset * 0.15;
          let opacity = 1 - absOffset * 0.25;
          let zIndex = 50 - absOffset * 10;

          if (offset > 0) {
            rotateY = -45;
          } else if (offset < 0) {
            rotateY = 45;
          }

          if (absOffset > 3) {
            opacity = 0;
          }

          return (
            <div
              key={track.id || i}
              onClick={() => handleSelectCard(i)}
              className={`absolute w-[230px] md:w-[310px] aspect-square rounded-3xl cursor-pointer transition-all duration-500 ease-out p-1 border shadow-2xl group ${
                i === activeIndex 
                  ? 'border-space-glow shadow-[0_0_50px_rgba(0,240,255,0.4)] bg-gradient-to-b from-space-glow/20 via-white/5 to-black/80'
                  : 'border-white/10 bg-gradient-to-b from-white/10 via-white/5 to-black/80'
              }`}
              style={{
                transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity: Math.max(opacity, 0),
                zIndex: Math.max(zIndex, 0),
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="w-full h-full rounded-[22px] overflow-hidden relative bg-[#0d0d15]">
                <img
                  src={track.img || track.cover || 'https://picsum.photos/seed/orbit/600/600'}
                  alt={track.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbit/600/600'; }}
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/30">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectCard(i);
                    }}
                    className="w-16 h-16 rounded-full bg-space-glow text-black flex items-center justify-center shadow-[0_0_30px_rgba(0,240,255,0.8)] hover:scale-110 active:scale-95 transition-transform"
                  >
                    <Play className="w-7 h-7 fill-black ml-1" />
                  </button>
                </div>

                {/* Card Info */}
                <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
                  <span className="text-space-glow text-[10px] font-mono tracking-widest uppercase mb-1 block font-bold">
                    TRACK #{i + 1}
                  </span>
                  <h3 className="text-white font-bold text-base md:text-lg truncate group-hover:text-space-glow transition-colors">
                    {track.title}
                  </h3>
                  <p className="text-white/60 text-xs truncate mt-0.5">{track.artist}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-center gap-6 mt-4 relative z-20">
        <button
          onClick={handlePrev}
          className="w-11 h-11 rounded-full bg-[#1a1a24]/90 border border-white/20 text-white/70 hover:text-space-glow hover:border-space-glow flex items-center justify-center transition-all hover:scale-110 active:scale-90 shadow-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {coverTracks.map((_, i) => (
            <button
              key={i}
              onClick={() => handleSelectCard(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === activeIndex
                  ? 'w-8 bg-space-glow shadow-[0_0_10px_rgba(0,240,255,0.8)]'
                  : 'w-2 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="w-11 h-11 rounded-full bg-[#1a1a24]/90 border border-white/20 text-white/70 hover:text-space-glow hover:border-space-glow flex items-center justify-center transition-all hover:scale-110 active:scale-90 shadow-lg"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
};

export default CoverflowCarousel;
