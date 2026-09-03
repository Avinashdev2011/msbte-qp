import React, { useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Play, Heart, Clock, Lock, LogIn, UserPlus, Music2, Sparkles, ShieldCheck, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAudio } from '../components/AudioProvider';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

const LikedSongs = ({ user: propUser, onOpenAuth }) => {
  const containerRef = useRef();
  const navigate = useNavigate();
  const { tracks, likedTracks, setCurrentTrackIndex, setIsPlaying, toggleLikeTrack } = useAudio();
  const [currentUser, setCurrentUser] = useState(propUser || null);

  useEffect(() => {
    if (propUser !== undefined) {
      setCurrentUser(propUser);
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, [propUser]);

  const handleTriggerAuth = (mode) => {
    if (onOpenAuth) {
      onOpenAuth(mode);
    } else {
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: mode }));
    }
  };

  useGSAP(() => {
    if (currentUser) {
      gsap.from('.header-content', { y: -50, opacity: 0, duration: 1, ease: 'power3.out' });
      gsap.from('.track-row', {
        y: 30,
        opacity: 0,
        duration: 0.5,
        stagger: 0.05,
        delay: 0.3,
        ease: 'power2.out'
      });
    } else {
      gsap.from('.auth-prompt', { scale: 0.9, y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' });
    }
  }, { scope: containerRef, dependencies: [currentUser] });

  const handlePlayLikedTrack = (track) => {
    const idx = tracks.findIndex(t => (t.id || t.url || t.title) === (track.id || track.url || track.title));
    if (idx !== -1) {
      setCurrentTrackIndex(idx);
    }
    setIsPlaying(true);
  };

  // UNAUTHENTICATED STATE
  if (!currentUser) {
    return (
      <div ref={containerRef} className="w-full max-w-[1400px] mx-auto px-4 lg:px-12 pt-8 pb-32 flex flex-col items-center justify-center min-h-[75vh]">
        <div className="auth-prompt text-center max-w-xl w-full bg-[#1a1a24]/90 backdrop-blur-2xl border-t border-l border-white/20 border-b border-r border-black/80 rounded-3xl p-8 md:p-12 shadow-[0_30px_60px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.15)] relative overflow-hidden">
          {/* Ambient decorative light */}
          <div className="absolute -top-20 -left-20 w-48 h-48 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Icon Badge */}
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-500/20 to-purple-500/20 border border-pink-500/40 flex items-center justify-center relative shadow-[0_0_40px_rgba(236,72,153,0.3)]">
            <Heart className="w-10 h-10 text-pink-400 fill-pink-400/30 drop-shadow-[0_0_10px_rgba(236,72,153,0.8)]" />
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-3">
            Sign In to View Liked Songs
          </h1>

          <p className="text-white/60 text-base mb-8 leading-relaxed">
            Keep all your favorite tracks synced across all devices. Log in or create an account to start curating your liked songs collection.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <button 
              onClick={() => handleTriggerAuth('login')} 
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-extrabold text-base hover:scale-105 active:scale-95 transition-all shadow-[0_10px_25px_rgba(236,72,153,0.4)] flex items-center justify-center gap-2 group cursor-pointer"
            >
              <LogIn className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
              Log In
            </button>
            
            <button 
              onClick={() => handleTriggerAuth('signup')} 
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-base border border-white/20 hover:border-white/40 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-5 h-5" />
              Create Account
            </button>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-white/10 text-left">
            <div className="flex items-center gap-2 text-white/70 text-xs font-medium">
              <Music2 className="w-4 h-4 text-pink-400 shrink-0" />
              <span>Unlimited Favorites</span>
            </div>
            <div className="flex items-center gap-2 text-white/70 text-xs font-medium">
              <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Smart Recommendations</span>
            </div>
            <div className="flex items-center gap-2 text-white/70 text-xs font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Cross-Device Sync</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED STATE
  return (
    <div ref={containerRef} className="w-full max-w-[1400px] mx-auto pt-8 pb-32">
      
      {/* Header Banner */}
      <div className="header-content px-4 lg:px-12 mb-12 flex flex-col md:flex-row items-end gap-6 md:gap-8">
        <div className="w-48 h-48 md:w-60 md:h-60 rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-[0_20px_50px_rgba(236,72,153,0.3)] shrink-0">
          <Heart className="w-20 h-20 text-white fill-white" />
        </div>
        <div className="flex-1 w-full">
          <p className="text-white/80 font-medium uppercase tracking-widest text-xs mb-2">Playlist</p>
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-4 md:mb-6">Liked Songs</h1>
          <div className="flex items-center gap-2 text-white/50 text-sm">
            <div className="w-6 h-6 rounded-full bg-space-glow/20 flex items-center justify-center">
               <span className="text-space-glow text-xs font-bold">O</span>
            </div>
            <span className="text-white font-medium">{currentUser.displayName || currentUser.email?.split('@')[0] || 'Orbitone User'}</span>
            <span>•</span>
            <span>{likedTracks.length} song{likedTracks.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      {likedTracks.length > 0 && (
        <div className="header-content px-4 lg:px-12 mb-8 flex items-center gap-6">
          <button 
            onClick={() => handlePlayLikedTrack(likedTracks[0])} 
            className="w-14 h-14 rounded-full bg-space-glow text-black flex items-center justify-center hover:scale-110 hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all cursor-pointer"
          >
            <Play className="w-6 h-6 fill-black ml-1" />
          </button>
        </div>
      )}

      {/* Track List or Empty State */}
      <div className="px-4 lg:px-12">
        {likedTracks.length > 0 ? (
          <>
            {/* Table Header */}
            <div className="grid grid-cols-[auto_1fr_hidden_hidden_auto] md:grid-cols-[auto_2fr_1.5fr_1fr_auto] gap-4 px-4 py-2 border-b border-white/10 text-white/40 text-sm uppercase tracking-wider mb-4">
              <div className="w-8 text-center">#</div>
              <div>Title</div>
              <div className="hidden md:block">Album</div>
              <div className="hidden md:block">Date Added</div>
              <div className="w-12 text-center"><Clock className="w-4 h-4 mx-auto" /></div>
            </div>

            {/* Tracks */}
            <div className="flex flex-col gap-2">
              {likedTracks.map((track, i) => (
                <div key={track.id || track.url || i} onClick={() => handlePlayLikedTrack(track)} className="track-row grid grid-cols-[auto_1fr_hidden_hidden_auto] md:grid-cols-[auto_2fr_1.5fr_1fr_auto] gap-4 px-4 py-3 items-center rounded-xl hover:bg-white/5 cursor-pointer transition-colors group">
                  <div className="w-8 text-center text-white/40 group-hover:hidden">{i + 1}</div>
                  <div className="w-8 text-center hidden group-hover:flex items-center justify-center">
                    <Play className="w-4 h-4 text-white fill-white" />
                  </div>
                  
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-md overflow-hidden shrink-0">
                      <img src={track.img} alt={track.title} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-white font-medium truncate group-hover:text-space-glow transition-colors">{track.title}</h4>
                      <p className="text-white/50 text-xs truncate">{track.artist}</p>
                    </div>
                  </div>

                  <div className="hidden md:block text-white/50 text-sm truncate group-hover:text-white/80 transition-colors">{track.album || 'Orbitone Single'}</div>
                  <div className="hidden md:block text-white/40 text-sm truncate">{track.added || 'Saved'}</div>
                  
                  <div className="w-12 flex items-center justify-end gap-3 text-white/40 text-sm font-mono">
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleLikeTrack(track); }}
                      className="p-1 text-pink-400 hover:scale-110 transition-transform"
                      title="Remove from Liked Songs"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                    <span>{track.duration || '3:30'}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* EMPTY STATE */
          <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-12 text-center flex flex-col items-center max-w-2xl mx-auto shadow-2xl">
            <div className="w-20 h-20 rounded-full bg-pink-500/10 border border-pink-500/30 flex items-center justify-center mb-6 text-pink-400 shadow-[0_0_30px_rgba(236,72,153,0.2)]">
              <Heart className="w-10 h-10 fill-pink-400/20" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No Liked Songs Yet</h3>
            <p className="text-white/60 text-sm max-w-md mb-8 leading-relaxed">
              When you like a song by clicking the heart icon on any track or player bar, it will show up here for easy access.
            </p>
            <button 
              onClick={() => navigate('/explore')}
              className="px-8 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-[0_10px_25px_rgba(236,72,153,0.4)] flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              Discover Songs
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default LikedSongs;
