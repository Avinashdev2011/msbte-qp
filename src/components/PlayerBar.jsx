import React, { useState } from 'react';
import { Play, Pause, Heart, SkipBack, SkipForward, MoreHorizontal, Shuffle, Repeat, Maximize2, Volume2, VolumeX, ListPlus } from 'lucide-react';
import { useAudio } from './AudioProvider';
import NowPlayingModal from './NowPlayingModal';
import AddToPlaylistModal from './AddToPlaylistModal';

const formatTime = (time) => {
  if (!time || isNaN(time)) return "0:00";
  const m = Math.floor(time / 60);
  const s = Math.floor(time % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const OrbitalPlayerButton = () => {
  const { isPlaying, togglePlay, progress, duration } = useAudio();
  
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = duration > 0 ? circumference - (progress / duration) * circumference : circumference;
  
  const frac = duration > 0 ? Math.min(progress / duration, 1) : 0;
  const angle = frac * 360 - 90;
  const rad = angle * (Math.PI / 180);
  const x = 26 + radius * Math.cos(rad);
  const y = 26 + radius * Math.sin(rad);

  return (
    <div className="relative w-12 h-12 md:w-14 md:h-14 flex items-center justify-center cursor-pointer group" onClick={(e) => { e.stopPropagation(); togglePlay(); }}>
      <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-md" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r={radius} className="fill-none stroke-white/[0.05]" strokeWidth="4" />
        <circle 
          cx="26" cy="26" r={radius} 
          className="fill-none stroke-[#f472b6] transition-all duration-200 ease-linear" 
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      {isPlaying && (
        <div 
          className="absolute w-2 h-2 bg-[#f472b6] rounded-full shadow-[0_0_10px_3px_rgba(244,114,182,0.8)] pointer-events-none transition-all duration-200 ease-linear"
          style={{
            transform: `translate(${x - 4}px, ${y - 4}px)`,
            top: 0,
            left: 0
          }}
        />
      )}
      <div className={`w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full text-white group-hover:scale-110 active:scale-95 transition-all z-10 border border-white/30 ${isPlaying ? 'bg-gradient-to-tr from-[#60a5fa] to-[#3b82f6] shadow-[0_8px_25px_rgba(96,165,250,0.5)]' : 'bg-gradient-to-tr from-[#f472b6] to-[#db2777] shadow-[0_8px_25px_rgba(244,114,182,0.5)]'}`}>
        {isPlaying ? <Pause className="w-4 h-4 md:w-5 md:h-5 fill-current drop-shadow-md" /> : <Play className="w-4 h-4 md:w-5 md:h-5 fill-current ml-0.5 md:ml-1 drop-shadow-md" />}
      </div>
    </div>
  );
};

const PlayerBar = () => {
  const { currentTrack, tracks, isPlaying, nextTrack, prevTrack, progress, duration, isShuffle, isRepeat, toggleShuffle, toggleRepeat, seek, volume, setVolume, toggleMute, isMuted, toggleLikeTrack, isTrackLiked } = useAudio();
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);

  const handleSeekClick = (e) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newRatio = Math.max(0, Math.min(1, clickX / rect.width));
    seek(newRatio * duration);
  };

  if (!currentTrack || tracks.length === 0) return null;

  const albumImg = currentTrack.img || 'https://picsum.photos/seed/orbit/300/300';
  const liked = isTrackLiked(currentTrack.id || currentTrack.url || currentTrack.title);

  return (
    <>
      {/* Floating Bottom Player Bar with PC-First Glass Card Aesthetics */}
      <div className="player-bar fixed bottom-4 md:bottom-8 left-1/2 -translate-x-1/2 w-[94%] sm:w-[90%] max-w-4xl bg-white/[0.06] backdrop-blur-[28px] border border-white/10 rounded-[2.5rem] px-4 sm:px-6 py-2.5 sm:py-3.5 shadow-[0_40px_80px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-between z-[100] transition-all hover:translate-y-[-2px] hover:shadow-[0_48px_96px_rgba(0,0,0,0.9)]">
        
        {/* Track Info */}
        <div onClick={() => setIsNowPlayingOpen(true)} className="flex items-center gap-3.5 max-w-[55%] sm:max-w-none sm:w-1/3 cursor-pointer group">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl overflow-hidden shadow-[0_10px_25px_rgba(0,0,0,0.7)] border border-white/20 shrink-0 transform group-hover:scale-105 transition-transform relative">
             <img src={albumImg} alt="album cover" className={`w-full h-full object-cover ${isPlaying ? 'scale-105' : ''}`} onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/400/400'; }} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-[#f472b6] animate-pulse shadow-[0_0_10px_rgba(244,114,182,0.8)] shrink-0" />
              <span className="text-[9px] uppercase font-bold tracking-widest text-white/50">Now Streaming</span>
            </div>
            <h4 className="text-white text-xs sm:text-base font-bold truncate group-hover:text-[#f472b6] transition-colors tracking-tight">{currentTrack.title}</h4>
            <p className="text-white/50 text-[10px] sm:text-xs truncate font-medium flex items-center gap-1">
              {currentTrack.artist}
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-1 ml-2">
            <button 
              onClick={(e) => { e.stopPropagation(); toggleLikeTrack(currentTrack); }} 
              className={`p-1.5 rounded-full transition-all hover:scale-110 ${liked ? 'text-[#f472b6]' : 'text-white/40 hover:text-white'}`}
              title={liked ? "Remove from Liked Songs" : "Save to Liked Songs"}
            >
              <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${liked ? 'fill-current text-[#f472b6]' : ''}`} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsPlaylistModalOpen(true); }} 
              className="p-1.5 rounded-full text-white/40 hover:text-[#f472b6] transition-all hover:scale-110"
              title="Add to Playlist"
            >
              <ListPlus className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 sm:gap-6 relative z-10">
          <button onClick={(e) => { e.stopPropagation(); toggleShuffle(); }} className={`hidden md:block transition-all hover:scale-110 ${isShuffle ? 'text-[#f472b6]' : 'text-white/40 hover:text-white'}`}><Shuffle className="w-4 h-4" /></button>
          <button onClick={(e) => { e.stopPropagation(); prevTrack(); }} className="hidden sm:block text-white/70 hover:text-white transition-all hover:scale-110"><SkipBack className="w-5 h-5 fill-current" /></button>
          
          <div className="mx-1">
            <OrbitalPlayerButton />
          </div>

          <button onClick={(e) => { e.stopPropagation(); nextTrack(); }} className="text-white/70 hover:text-white transition-all hover:scale-110 p-1"><SkipForward className="w-5 h-5 sm:w-6 sm:h-6 fill-current" /></button>
          <button onClick={(e) => { e.stopPropagation(); toggleRepeat(); }} className={`hidden md:block transition-all hover:scale-110 ${isRepeat ? 'text-[#f472b6]' : 'text-white/40 hover:text-white'}`}><Repeat className="w-4 h-4" /></button>
        </div>
        
        {/* Progress & Volume Controls (Desktop) */}
        <div className="hidden lg:flex items-center justify-end gap-3 w-1/3 text-white/50 text-xs font-mono">
          <span className="w-9 text-right font-semibold text-white/80">{formatTime(progress)}</span>
          <div 
            onClick={handleSeekClick} 
            className="w-28 h-1.5 bg-white/10 border border-white/10 rounded-full relative overflow-hidden cursor-pointer hover:h-2.5 transition-all group/progress"
          >
             <div 
               className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#f472b6] to-[#ec4899] transition-all duration-100 shadow-[0_0_12px_rgba(244,114,182,0.8)]"
               style={{ width: `${duration > 0 ? (progress / duration) * 100 : 0}%` }}
             />
          </div>
          <span className="w-9 font-semibold text-white/50">{formatTime(duration)}</span>
          
          {/* Volume Control */}
          <div className="flex items-center gap-1.5 ml-2">
            <button onClick={toggleMute} className="text-white/60 hover:text-[#f472b6] transition-colors">
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={isMuted ? 0 : volume} 
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 accent-[#f472b6] h-1 bg-white/20 rounded-lg cursor-pointer"
            />
          </div>

          <button onClick={() => setIsNowPlayingOpen(true)} className="ml-2 hover:text-[#f472b6] transition-all hover:scale-110"><Maximize2 className="w-4 h-4" /></button>
        </div>

      </div>

      {/* Now Playing Full-Screen Modal */}
      <NowPlayingModal isOpen={isNowPlayingOpen} onClose={() => setIsNowPlayingOpen(false)} />
      
      {/* Add To Playlist Modal */}
      <AddToPlaylistModal isOpen={isPlaylistModalOpen} onClose={() => setIsPlaylistModalOpen(false)} track={currentTrack} />
    </>
  );
};

export default PlayerBar;
