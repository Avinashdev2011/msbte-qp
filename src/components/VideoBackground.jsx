import React, { useRef, useState } from 'react';

const VideoBackground = () => {
  const videoRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        onLoadedData={() => setIsLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-1000 ${
          isLoaded ? 'opacity-40' : 'opacity-0'
        }`}
      >
        <source src="/bg-video.mp4" type="video/mp4" />
      </video>

      {/* Dark overlay & vignette to keep UI text & glass cards highly readable */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020205]/70 via-[#020205]/30 to-[#020205]/80 mix-blend-multiply pointer-events-none" />
      <div className="absolute inset-0 bg-radial-vignette opacity-60 pointer-events-none" />
    </div>
  );
};

export default VideoBackground;
