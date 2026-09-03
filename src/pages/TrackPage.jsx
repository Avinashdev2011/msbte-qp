import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Heart, Volume2, VolumeX, ListMusic, Sparkles, Share2, Radio } from 'lucide-react';
import { useAudio } from '../components/AudioProvider';
import AudioSpectrumVisualizer from '../components/AudioSpectrumVisualizer';
import TiltCard from '../components/TiltCard';

const formatTime = (time) => {
  if (!time || isNaN(time)) return "0:00";
  const m = Math.floor(time / 60);
  const s = Math.floor(time % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const TrackPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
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
    setCurrentTrackIndex,
    setIsPlaying,
    toggleLikeTrack,
    isTrackLiked
  } = useAudio();

  const [activeTab, setActiveTab] = useState('visualizer'); // 'visualizer' | 'lyrics' | 'queue'
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const progressBarRef = useRef(null);

  // If URL has id, find matching track if needed
  const selectedTrack = (id && tracks.length > 0) 
    ? (tracks.find(t => t.id === id || String(t.id) === String(id)) || currentTrack) 
    : currentTrack;

  const trackToDisplay = selectedTrack || (tracks.length > 0 ? tracks[0] : null);
  const isLiked = isTrackLiked(trackToDisplay);

  const handleSeekClick = (e) => {
    if (!progressBarRef.current || !duration) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    seek(pct * duration);
  };

  if (!trackToDisplay) {
    return (
      <div className="w-full min-h-[80vh] flex flex-col items-center justify-center text-white">
        <p className="text-xl font-light text-white/60 mb-4">No music selected.</p>
        <button onClick={() => navigate('/')} className="px-6 py-2.5 rounded-full bg-space-glow text-black font-bold">Return Home</button>
      </div>
    );
  }

  const albumImg = trackToDisplay.img || 'https://picsum.photos/seed/orbitone/800/800';

  // Sample lyrics/atmosphere text
  const atmosphereLines = [
    { time: "0:15", text: "Echoes drifting through space and time..." },
    { time: "0:45", text: "Lost in the pulse of the cosmic night..." },
    { time: "1:20", text: "Feel the atmosphere pulling us under..." },
    { time: "2:00", text: "Stars align as the rhythm takes control..." },
    { time: "2:40", text: "Orbiting around a universe of sound..." }
  ];

  const primaryArtist = trackToDisplay.artist ? trackToDisplay.artist.split(/,| feat\.? | with /i)[0].trim() : '';

  const moreFromArtist = tracks.filter(t => 
    (t.id || t.title) !== (trackToDisplay.id || trackToDisplay.title) &&
    t.artist && t.artist.toLowerCase().includes(primaryArtist.toLowerCase())
  ).slice(0, 6);

  const moreLikeThis = tracks.filter(t => 
    (t.id || t.title) !== (trackToDisplay.id || trackToDisplay.title) &&
    (!moreFromArtist.some(m => (m.id || m.title) === (t.id || t.title)))
  ).slice(0, 6);

  const handleSelectTrack = (track) => {
    const idx = tracks.findIndex(t => (t.id || t.url || t.title) === (track.id || track.url || track.title));
    if (idx !== -1) {
      setCurrentTrackIndex(idx);
    }
    setIsPlaying(true);
    if (track.id) {
      navigate(`/track/${track.id}`);
    }
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 lg:px-12 pt-4 pb-32 relative text-white">
      
      {/* Ambient Pulsing Background Glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-space-glow/10 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="absolute top-40 right-10 w-[400px] h-[400px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* TOP COMPACT PLAYER SECTION CONTAINER */}
      <div className="w-full max-w-[1080px] mx-auto">
        {/* Top Bar Navigation */}
        <div className="relative z-10 flex items-center justify-between mb-6">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 transition-all text-white/80 hover:text-white group cursor-pointer text-xs md:text-sm font-medium"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </button>

          {/* Tab Switcher */}
          <div className="flex items-center bg-[#1a1a24]/90 backdrop-blur-xl border border-white/15 rounded-full p-1 shadow-lg">
            <button 
              onClick={() => setActiveTab('visualizer')} 
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === 'visualizer' ? 'bg-space-glow text-black shadow-[0_0_15px_rgba(0,240,255,0.6)]' : 'text-white/60 hover:text-white'}`}
            >
              <Radio className="w-3.5 h-3.5" />
              Visualizer
            </button>
            <button 
              onClick={() => setActiveTab('lyrics')} 
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === 'lyrics' ? 'bg-space-glow text-black shadow-[0_0_15px_rgba(0,240,255,0.6)]' : 'text-white/60 hover:text-white'}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Atmosphere
            </button>
            <button 
              onClick={() => setActiveTab('queue')} 
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === 'queue' ? 'bg-space-glow text-black shadow-[0_0_15px_rgba(0,240,255,0.6)]' : 'text-white/60 hover:text-white'}`}
            >
              <ListMusic className="w-3.5 h-3.5" />
              Queue
            </button>
          </div>

          <button 
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: trackToDisplay.title, text: `Listening to ${trackToDisplay.title} on Orbitone`, url: window.location.href });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert("Track URL copied to clipboard!");
              }
            }}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 text-white/70 hover:text-white transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

      {/* Main Track Layout - Compact & Balanced */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center mb-12">
        
        {/* Left Column: 3D Artwork & Vinyl Disc */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-[240px] sm:max-w-[280px] md:max-w-[310px] aspect-square flex items-center justify-center my-2">
            
            {/* Spinning Vinyl Disc behind Cover Art */}
            <div className={`absolute w-[90%] h-[90%] rounded-full bg-black border-4 border-gray-900 shadow-[0_15px_40px_rgba(0,0,0,0.85)] flex items-center justify-center transition-all duration-700 ${isPlaying ? 'translate-x-10 md:translate-x-14 animate-[spin_10s_linear_infinite]' : 'translate-x-0'}`}>
              <div className="w-[85%] h-[85%] rounded-full border border-white/10 flex items-center justify-center bg-[radial-gradient(circle,_#111_30%,_#000_70%)]">
                <div className="w-16 h-16 md:w-18 md:h-18 rounded-full overflow-hidden border-2 border-white/20 shadow-inner">
                  <img src={albumImg} alt="vinyl label" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>

            {/* Main 3D Cover Art Card */}
            <TiltCard className="w-full h-full rounded-2xl md:rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.2)] border border-white/20 relative z-20 overflow-hidden group">
              <img src={albumImg} alt={trackToDisplay.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/800/800'; }} />
              <div className="absolute inset-0 shadow-[inset_0_2px_12px_rgba(255,255,255,0.25)] pointer-events-none rounded-2xl md:rounded-3xl" />
            </TiltCard>
          </div>
        </div>

        {/* Right Column: Dynamic View Modes & Audio Controls */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* TAB CONTENT 1: VISUALIZER */}
          {activeTab === 'visualizer' && (
            <div className="bg-white/[0.04] backdrop-blur-[28px] border border-white/10 rounded-2xl md:rounded-3xl p-4 md:p-5 shadow-[0_25px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="px-2.5 py-0.5 bg-[#f472b6]/10 border border-[#f472b6]/30 text-[#f472b6] text-[9px] uppercase font-bold tracking-widest rounded-full mb-1 inline-flex items-center gap-1.5 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f472b6] animate-pulse shadow-[0_0_8px_rgba(244,114,182,0.8)]" />
                    Now Streaming
                  </span>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-md text-white">{trackToDisplay.title}</h1>
                  <p className="text-sm md:text-base text-white/60 font-light mt-0.5 flex items-center gap-1.5">
                    {trackToDisplay.artist}
                  </p>
                </div>
                <button 
                  onClick={() => toggleLikeTrack(trackToDisplay)} 
                  className={`p-2.5 rounded-full border transition-all hover:scale-110 active:scale-95 cursor-pointer shadow-lg ${isLiked ? 'bg-[#f472b6]/20 border-[#f472b6]/50 text-[#f472b6]' : 'bg-white/5 border-white/15 text-white/50 hover:text-white'}`}
                  title={isLiked ? "Remove from Liked Songs" : "Save to Liked Songs"}
                >
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-current text-[#f472b6]' : ''}`} />
                </button>
              </div>

              {/* Reactive Audio Spectrum Animation */}
              <div className="my-1 bg-black/40 border border-white/10 rounded-xl p-1.5 relative overflow-hidden shadow-inner">
                <AudioSpectrumVisualizer isPlaying={isPlaying} className="h-16 md:h-20" />
              </div>
            </div>
          )}

          {/* TAB CONTENT 2: ATMOSPHERE / LYRICS */}
          {activeTab === 'lyrics' && (
            <div className="bg-white/[0.04] backdrop-blur-[28px] border border-white/10 rounded-2xl md:rounded-3xl p-4 md:p-5 shadow-[0_25px_60px_rgba(0,0,0,0.6)] h-[190px] md:h-[210px] overflow-y-auto scrollbar-hide flex flex-col gap-4">
              <h3 className="text-xs font-bold text-[#f472b6] tracking-widest uppercase flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" /> Sound Atmosphere
              </h3>
              <div className="flex flex-col gap-3">
                {atmosphereLines.map((line, idx) => (
                  <div key={idx} className="flex items-start gap-3 group cursor-pointer hover:translate-x-1 transition-transform">
                    <span className="font-mono text-[11px] text-[#f472b6]/70 pt-0.5">{line.time}</span>
                    <p className="text-sm md:text-base font-light text-white/90 group-hover:text-white group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-all">
                      "{line.text}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB CONTENT 3: QUEUE */}
          {activeTab === 'queue' && (
            <div className="bg-white/[0.04] backdrop-blur-[28px] border border-white/10 rounded-2xl md:rounded-3xl p-4 md:p-5 shadow-[0_25px_60px_rgba(0,0,0,0.6)] h-[190px] md:h-[210px] overflow-y-auto scrollbar-hide flex flex-col gap-2">
              <h3 className="text-xs font-bold text-white tracking-tight mb-1 flex items-center gap-2">
                <ListMusic className="w-4 h-4 text-[#f472b6]" /> Next Up in Queue
              </h3>
              {tracks.map((t, idx) => (
                <div 
                  key={t.id || idx} 
                  onClick={() => { setCurrentTrackIndex(idx); setIsPlaying(true); }}
                  className={`flex items-center justify-between p-2.5 rounded-lg border transition-all cursor-pointer ${currentTrack?.url === t.url ? 'bg-[#f472b6]/15 border-[#f472b6]/40 text-[#f472b6]' : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img src={t.img} alt={t.title} className="w-8 h-8 rounded-md object-cover" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{t.title}</div>
                      <div className="text-[10px] opacity-60 truncate">{t.artist}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono opacity-50">{t.duration || '3:30'}</span>
                </div>
              ))}
            </div>
          )}

          {/* CONTROLS CARD */}
          <div className="bg-white/[0.04] backdrop-blur-[28px] border border-white/10 rounded-2xl md:rounded-3xl p-4 md:p-5 shadow-[0_25px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col gap-4">
            
            {/* Interactive Progress Seek Bar */}
            <div className="flex flex-col gap-1.5">
              <div 
                ref={progressBarRef}
                onClick={handleSeekClick}
                className="w-full h-2 bg-black/60 border border-white/15 rounded-full relative cursor-pointer overflow-hidden group shadow-inner"
              >
                <div 
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#f472b6] via-purple-500 to-[#ec4899] transition-all duration-150 shadow-[0_0_12px_rgba(244,114,182,0.8)]"
                  style={{ width: `${duration > 0 ? (progress / duration) * 100 : 0}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-white/50 px-1">
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center justify-between px-2">
              <button onClick={toggleShuffle} className={`p-2 transition-all hover:scale-110 active:scale-95 cursor-pointer ${isShuffle ? 'text-[#f472b6] bg-[#f472b6]/10 border border-[#f472b6]/30 rounded-full shadow-[0_0_12px_rgba(244,114,182,0.4)]' : 'text-white/40 hover:text-white'}`}>
                <Shuffle className="w-4 h-4 md:w-5 md:h-5" />
              </button>

              <button onClick={prevTrack} className="p-2 text-white hover:text-[#f472b6] transition-all hover:scale-110 active:scale-95 cursor-pointer">
                <SkipBack className="w-6 h-6 md:w-7 md:h-7 fill-current drop-shadow-md" />
              </button>

              {/* Central Play Button */}
              <button 
                onClick={togglePlay} 
                className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-full text-white hover:scale-105 active:scale-95 transition-all border border-white/30 cursor-pointer ${isPlaying ? 'bg-gradient-to-tr from-[#60a5fa] to-[#3b82f6] shadow-[0_10px_30px_rgba(96,165,250,0.5)]' : 'bg-gradient-to-tr from-[#f472b6] to-[#db2777] shadow-[0_10px_30px_rgba(244,114,182,0.5)]'}`}
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 md:w-7 md:h-7 fill-current drop-shadow-md" />
                ) : (
                  <Play className="w-6 h-6 md:w-7 md:h-7 fill-current ml-1 drop-shadow-md" />
                )}
              </button>

              <button onClick={nextTrack} className="p-2 text-white hover:text-[#f472b6] transition-all hover:scale-110 active:scale-95 cursor-pointer">
                <SkipForward className="w-6 h-6 md:w-7 md:h-7 fill-current drop-shadow-md" />
              </button>

              <button onClick={toggleRepeat} className={`p-2 transition-all hover:scale-110 active:scale-95 cursor-pointer ${isRepeat ? 'text-[#f472b6] bg-[#f472b6]/10 border border-[#f472b6]/30 rounded-full shadow-[0_0_12px_rgba(244,114,182,0.4)]' : 'text-white/40 hover:text-white'}`}>
                <Repeat className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </div>

            {/* Volume Bar */}
            <div className="flex items-center gap-3 pt-1 border-t border-white/10 px-2">
              <button onClick={() => setIsMuted(!isMuted)} className="text-white/50 hover:text-white transition-colors cursor-pointer">
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={isMuted ? 0 : volume}
                onChange={(e) => { setVolume(parseFloat(e.target.value)); setIsMuted(false); }}
                className="w-28 md:w-40 h-1 bg-black/60 border border-white/10 rounded-full appearance-none accent-space-glow cursor-pointer"
              />
            </div>

          </div>

        </div>
      </div>
      </div>

      {/* SECTION 1: MORE FROM ARTIST */}
      {moreFromArtist.length > 0 && (
        <div className="relative z-10 mb-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs uppercase tracking-widest text-space-glow font-bold">Discography Highlights</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-0.5">
                More from <span className="text-space-glow">{primaryArtist}</span>
              </h2>
            </div>
            <button 
              onClick={() => navigate('/explore')}
              className="text-xs text-white/60 hover:text-white transition-colors font-medium border border-white/10 rounded-full px-4 py-1.5 bg-white/5 hover:bg-white/10"
            >
              See All Tracks
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {moreFromArtist.map((track, i) => (
              <div 
                key={track.id || i}
                onClick={() => handleSelectTrack(track)}
                className="bg-[#161622]/80 border border-white/10 rounded-2xl p-3.5 hover:border-space-glow/50 hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="w-full aspect-square rounded-xl overflow-hidden mb-3 relative group">
                    <img 
                      src={track.img} 
                      alt={track.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} 
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-space-glow text-black flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.6)]">
                        <Play className="w-5 h-5 fill-black ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-space-glow transition-colors truncate">{track.title}</h4>
                  <p className="text-xs text-white/50 truncate mt-0.5">{track.artist}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40">
                  <span>{track.duration || '3:30'}</span>
                  <span className="text-space-glow/70 font-sans font-semibold">Play Now</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: MORE LIKE THIS (RECOMMENDED TRACKS) */}
      {moreLikeThis.length > 0 && (
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs uppercase tracking-widest text-purple-400 font-bold">Recommended For You</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-0.5">
                More Like This
              </h2>
            </div>
            <button 
              onClick={() => navigate('/explore')}
              className="text-xs text-white/60 hover:text-white transition-colors font-medium border border-white/10 rounded-full px-4 py-1.5 bg-white/5 hover:bg-white/10"
            >
              Explore Recommendations
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {moreLikeThis.map((track, i) => (
              <div 
                key={track.id || i}
                onClick={() => handleSelectTrack(track)}
                className="bg-[#161622]/80 border border-white/10 rounded-2xl p-3.5 hover:border-purple-500/50 hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="w-full aspect-square rounded-xl overflow-hidden mb-3 relative group">
                    <img 
                      src={track.img} 
                      alt={track.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} 
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-purple-500 text-white flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.6)]">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-purple-400 transition-colors truncate">{track.title}</h4>
                  <p className="text-xs text-white/50 truncate mt-0.5">{track.artist}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40">
                  <span>{track.duration || '3:30'}</span>
                  <span className="text-purple-400/80 font-sans font-semibold">Play Track</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default TrackPage;
