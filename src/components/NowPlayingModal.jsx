import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Heart, MoreHorizontal, Maximize2, Radio, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useAudio } from './AudioProvider';
import TiltCard from './TiltCard';
import AudioSpectrumVisualizer from './AudioSpectrumVisualizer';
import { useNavigate } from 'react-router-dom';

const formatTime = (time) => {
  if (!time || isNaN(time)) return "0:00";
  const m = Math.floor(time / 60);
  const s = Math.floor(time % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const NowPlayingModal = ({ isOpen, onClose }) => {
  const { 
    currentTrack, 
    tracks,
    isPlaying, 
    togglePlay, 
    nextTrack, 
    prevTrack, 
    seek,
    progress, 
    duration, 
    isShuffle, 
    isRepeat, 
    toggleShuffle, 
    toggleRepeat,
    toggleLikeTrack,
    isTrackLiked,
    setCurrentTrackIndex,
    setIsPlaying
  } = useAudio();

  const navigate = useNavigate();
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const progressBarRef = useRef(null);

  // Prevent scrolling when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; }
  }, [isOpen]);

  if (!isOpen || !currentTrack) return null;

  const albumImg = currentTrack.img || 'https://picsum.photos/seed/orbitone/800/800';
  const isLiked = isTrackLiked(currentTrack.id || currentTrack.url || currentTrack.title);

  const primaryArtist = currentTrack.artist ? currentTrack.artist.split(/,| feat\.? | with /i)[0].trim() : '';

  const moreFromArtist = (tracks || []).filter(t => 
    (t.id || t.title) !== (currentTrack.id || currentTrack.title) &&
    t.artist && t.artist.toLowerCase().includes(primaryArtist.toLowerCase())
  ).slice(0, 6);

  const moreLikeThis = (tracks || []).filter(t => 
    (t.id || t.title) !== (currentTrack.id || currentTrack.title) &&
    (!moreFromArtist.some(m => (m.id || m.title) === (t.id || t.title)))
  ).slice(0, 6);

  const handleSelectTrack = (track) => {
    const idx = (tracks || []).findIndex(t => (t.id || t.url || t.title) === (track.id || track.url || track.title));
    if (idx !== -1) {
      setCurrentTrackIndex(idx);
    }
    setIsPlaying(true);
  };

  const handleSeekClick = (e) => {
    if (!progressBarRef.current || !duration) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    seek(pct * duration);
  };

  const handleGoToTrackPage = () => {
    onClose();
    if (currentTrack?.id) {
      navigate(`/track/${currentTrack.id}`);
    } else {
      navigate('/track');
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-[#020205] text-white animate-in slide-in-from-bottom-full duration-500 overflow-y-auto scrollbar-hide">
      
      {/* Ambient Background Glow */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img src={albumImg} className="w-full h-full object-cover opacity-20 blur-[100px] scale-110" alt="ambient backdrop" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020205] via-[#020205]/85 to-transparent" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-space-glow/10 rounded-full blur-[140px]" />
      </div>

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between px-6 py-6 md:py-8 max-w-6xl mx-auto w-full">
        <button onClick={onClose} className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/10 group cursor-pointer">
          <ChevronDown className="w-6 h-6 text-white/70 group-hover:text-white transition-colors" />
        </button>
        
        <div className="text-center cursor-pointer flex flex-col items-center" onClick={handleGoToTrackPage}>
          <p className="text-[#f472b6] text-[10px] uppercase tracking-widest font-bold mb-0.5 flex items-center justify-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#f472b6] animate-pulse shadow-[0_0_12px_rgba(244,114,182,0.8)]" /> Now Streaming
          </p>
          <p className="text-sm font-bold text-white hover:text-[#f472b6] transition-colors">{currentTrack.title}</p>
        </div>

        <button onClick={handleGoToTrackPage} title="Open Track Page" className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/10 group cursor-pointer">
          <Maximize2 className="w-5 h-5 text-white/70 group-hover:text-[#f472b6] transition-colors" />
        </button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-20 px-6 py-4 max-w-6xl mx-auto w-full mb-12">
        
        {/* Album Art with Vinyl Spinning Effect */}
        <div className="w-full max-w-[320px] md:max-w-[440px] flex items-center justify-center relative flex-shrink-0">
          
          {/* Vinyl Record */}
          <div className={`absolute w-[90%] h-[90%] rounded-full bg-black border-4 border-gray-900 shadow-[0_20px_50px_rgba(0,0,0,0.9)] flex items-center justify-center transition-all duration-700 ${isPlaying ? 'translate-x-14 md:translate-x-20 animate-[spin_10s_linear_infinite]' : 'translate-x-0'}`}>
            <div className="w-[85%] h-[85%] rounded-full border border-white/10 flex items-center justify-center bg-[radial-gradient(circle,_#111_30%,_#000_70%)]">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white/20">
                <img src={albumImg} alt="vinyl label" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          {/* 3D Cover Art */}
          <TiltCard className="w-full aspect-square rounded-[36px] shadow-[0_30px_70px_rgba(0,0,0,1),inset_0_2px_4px_rgba(255,255,255,0.25)] border border-white/20 relative z-20 overflow-hidden group">
            <img src={albumImg} alt="album cover" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/800/800'; }} />
          </TiltCard>
        </div>

        {/* Right Section: Info & Controls */}
        <div className="w-full max-w-lg flex flex-col gap-6 bg-white/[0.03] backdrop-blur-[24px] border border-white/10 p-6 md:p-8 rounded-[2.5rem] shadow-[0_40px_80px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.06)]">
          
          {/* Track Info */}
          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-1 tracking-tight drop-shadow-md">{currentTrack.title}</h2>
              <p className="text-lg md:text-xl text-white/60 font-light drop-shadow-md">{currentTrack.artist}</p>
            </div>
            <button 
              onClick={() => toggleLikeTrack(currentTrack)} 
              className={`p-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all hover:scale-110 active:scale-95 group shadow-lg cursor-pointer ${isLiked ? 'text-[#f472b6] border-[#f472b6]/50 bg-[#f472b6]/10' : 'text-white/40'}`}
              title={isLiked ? "Remove from Liked Songs" : "Save to Liked Songs"}
            >
              <Heart className={`w-6 h-6 ${isLiked ? 'fill-current text-[#f472b6]' : ''}`} />
            </button>
          </div>

          {/* Audio Spectrum Visualizer */}
          <div className="bg-black/40 border border-white/10 rounded-2xl p-2 shadow-inner overflow-hidden">
            <AudioSpectrumVisualizer isPlaying={isPlaying} />
          </div>

          {/* Progress Seek Bar */}
          <div className="flex flex-col gap-2">
            <div 
              ref={progressBarRef}
              onClick={handleSeekClick}
              className="w-full h-3 bg-black/60 border border-white/10 rounded-full relative overflow-hidden shadow-inner cursor-pointer group"
            >
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#f472b6] via-purple-500 to-[#ec4899] transition-all duration-150 shadow-[0_0_15px_rgba(244,114,182,0.8)]"
                style={{ width: `${duration > 0 ? (progress / duration) * 100 : 0}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-mono text-white/50 px-1">
              <span>{formatTime(progress)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Physical Controls */}
          <div className="flex items-center justify-between">
            <button onClick={toggleShuffle} className={`p-3 transition-all hover:scale-110 active:scale-95 cursor-pointer ${isShuffle ? 'text-[#f472b6] bg-[#f472b6]/10 border border-[#f472b6]/20 rounded-full shadow-[0_0_15px_rgba(244,114,182,0.4)]' : 'text-white/40 hover:text-white'}`}>
              <Shuffle className="w-5 h-5 md:w-6 md:h-6" />
            </button>
            
            <button onClick={prevTrack} className="p-3 text-white hover:text-[#f472b6] transition-all hover:scale-110 active:scale-95 cursor-pointer">
              <SkipBack className="w-8 h-8 md:w-10 md:h-10 fill-current" />
            </button>
            
            {/* Play Button */}
            <button 
              onClick={togglePlay} 
              className={`w-20 h-20 md:w-24 md:h-24 flex items-center justify-center rounded-full text-white hover:scale-105 active:scale-95 transition-all border border-white/30 cursor-pointer ${isPlaying ? 'bg-gradient-to-tr from-[#60a5fa] to-[#3b82f6] shadow-[0_15px_40px_rgba(96,165,250,0.5)]' : 'bg-gradient-to-tr from-[#f472b6] to-[#db2777] shadow-[0_15px_40px_rgba(244,114,182,0.5)]'}`}
            >
              {isPlaying ? (
                <Pause className="w-8 h-8 md:w-10 md:h-10 fill-current drop-shadow-md" />
              ) : (
                <Play className="w-8 h-8 md:w-10 md:h-10 fill-current ml-2 drop-shadow-md" />
              )}
            </button>
            
            <button onClick={nextTrack} className="p-3 text-white hover:text-[#f472b6] transition-all hover:scale-110 active:scale-95 cursor-pointer">
              <SkipForward className="w-8 h-8 md:w-10 md:h-10 fill-current" />
            </button>
            
            <button onClick={toggleRepeat} className={`p-3 transition-all hover:scale-110 active:scale-95 cursor-pointer ${isRepeat ? 'text-[#f472b6] bg-[#f472b6]/10 border border-[#f472b6]/20 rounded-full shadow-[0_0_15px_rgba(244,114,182,0.4)]' : 'text-white/40 hover:text-white'}`}>
              <Repeat className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          </div>

        </div>
      </div>

      {/* MORE FROM ARTIST & MORE LIKE THIS SECTIONS */}
      <div className="relative z-10 max-w-6xl mx-auto w-full px-6 pb-20 flex flex-col gap-12 border-t border-white/10 pt-10">
        
        {/* MORE FROM ARTIST */}
        {moreFromArtist.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-space-glow font-bold">Discography</span>
                <h3 className="text-xl md:text-2xl font-extrabold text-white tracking-tight mt-0.5">
                  More from <span className="text-space-glow">{primaryArtist}</span>
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {moreFromArtist.map((track, i) => (
                <div 
                  key={track.id || i}
                  onClick={() => handleSelectTrack(track)}
                  className="bg-white/[0.03] border border-white/10 rounded-2xl p-3 hover:border-space-glow/50 hover:-translate-y-1 transition-all duration-300 group cursor-pointer shadow-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="w-full aspect-square rounded-xl overflow-hidden mb-2.5 relative group">
                      <img 
                        src={track.img} 
                        alt={track.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} 
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-9 h-9 rounded-full bg-space-glow text-black flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.6)]">
                          <Play className="w-4 h-4 fill-black ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <h4 className="text-xs font-bold text-white group-hover:text-space-glow transition-colors truncate">{track.title}</h4>
                    <p className="text-[11px] text-white/50 truncate mt-0.5">{track.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MORE LIKE THIS */}
        {moreLikeThis.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-purple-400 font-bold">Recommendations</span>
                <h3 className="text-xl md:text-2xl font-extrabold text-white tracking-tight mt-0.5">
                  More Like This
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {moreLikeThis.map((track, i) => (
                <div 
                  key={track.id || i}
                  onClick={() => handleSelectTrack(track)}
                  className="bg-white/[0.03] border border-white/10 rounded-2xl p-3 hover:border-purple-500/50 hover:-translate-y-1 transition-all duration-300 group cursor-pointer shadow-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="w-full aspect-square rounded-xl overflow-hidden mb-2.5 relative group">
                      <img 
                        src={track.img} 
                        alt={track.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} 
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-9 h-9 rounded-full bg-purple-500 text-white flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.6)]">
                          <Play className="w-4 h-4 fill-white ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <h4 className="text-xs font-bold text-white group-hover:text-purple-400 transition-colors truncate">{track.title}</h4>
                    <p className="text-[11px] text-white/50 truncate mt-0.5">{track.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

export default NowPlayingModal;
