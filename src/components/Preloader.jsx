import React, { useState, useEffect } from 'react';

const Preloader = ({ onLoaded }) => {
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(() => {
        if (onLoaded) onLoaded();
      }, 600);
    }, 1500); // 1.5s video display duration

    return () => clearTimeout(timer);
  }, [onLoaded]);

  return (
    <div 
      className={`fixed inset-0 z-[9999] bg-[#020205] flex items-center justify-center p-4 transition-all duration-700 ease-out ${
        isFadingOut ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="w-full max-w-xl aspect-video rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.9)]">
        <video
          src="/loading_video.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default Preloader;
