import React, { useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Play, Library as LibraryIcon, ListMusic, History, Heart, Plus, Trash2, Lock, LogIn, UserPlus, Music2, Sparkles, ShieldCheck, X, Compass, Disc3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAudio } from '../components/AudioProvider';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

const Library = ({ user: propUser, onOpenAuth }) => {
  const containerRef = useRef();
  const navigate = useNavigate();
  const { tracks, setCurrentTrackIndex, setIsPlaying, likedTracks, userPlaylists, createPlaylist, deletePlaylist, removeTrackFromPlaylist, recentlyPlayed } = useAudio();
  const [currentUser, setCurrentUser] = useState(propUser || null);

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'playlists' | 'liked' | 'recent'
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newPlTitle, setNewPlTitle] = useState('');
  const [newPlDesc, setNewPlDesc] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);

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
      gsap.from('.lib-header', { y: -30, opacity: 0, duration: 1, ease: 'power3.out' });
      gsap.from('.folder-card', {
        y: 40,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'back.out(1.2)'
      });
      gsap.from('.track-row', {
        x: -40,
        opacity: 0,
        duration: 0.5,
        stagger: 0.05,
        delay: 0.2,
        ease: 'power2.out'
      });
    } else {
      gsap.from('.auth-prompt', { scale: 0.9, y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' });
    }
  }, { scope: containerRef, dependencies: [currentUser, activeTab, selectedPlaylist] });

  const handleCreatePlaylistSubmit = (e) => {
    e.preventDefault();
    if (!newPlTitle.trim()) return;
    createPlaylist(newPlTitle.trim(), newPlDesc.trim());
    setNewPlTitle('');
    setNewPlDesc('');
    setIsCreateModalOpen(false);
  };

  const handlePlayTrackFromList = (track) => {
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
          <div className="absolute -top-20 -left-20 w-48 h-48 bg-space-glow/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Icon Badge */}
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-space-glow/20 to-purple-500/20 border border-space-glow/40 flex items-center justify-center relative shadow-[0_0_40px_rgba(0,240,255,0.25)]">
            <Lock className="w-10 h-10 text-space-glow drop-shadow-[0_0_10px_rgba(0,240,255,0.8)]" />
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-3">
            Sign In to Access Your Library
          </h1>

          <p className="text-white/60 text-base mb-8 leading-relaxed">
            Your personal music hub is locked. Sign in to view your customized playlists, saved albums, favorite tracks, and listening history.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <button 
              onClick={() => handleTriggerAuth('login')} 
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-space-glow to-cyan-400 text-black font-extrabold text-base hover:scale-105 active:scale-95 transition-all shadow-[0_10px_25px_rgba(0,240,255,0.4)] flex items-center justify-center gap-2 group cursor-pointer"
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
              <Music2 className="w-4 h-4 text-space-glow shrink-0" />
              <span>Personal Playlists</span>
            </div>
            <div className="flex items-center gap-2 text-white/70 text-xs font-medium">
              <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Cloud Saved Songs</span>
            </div>
            <div className="flex items-center gap-2 text-white/70 text-xs font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Synced Preferences</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED STATE
  const userName = currentUser.displayName || currentUser.email?.split('@')[0] || 'User';

  return (
    <div ref={containerRef} className="w-full max-w-[1400px] mx-auto px-4 lg:px-12 pt-8 pb-32">
      
      {/* Header */}
      <div className="lib-header flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight flex items-center gap-3">
            <LibraryIcon className="w-8 h-8 text-space-glow" />
            Your Library
          </h1>
          <p className="text-white/50 text-sm mt-1">Welcome back, <span className="text-space-glow font-medium">{userName}</span></p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex gap-2 bg-white/5 p-1 rounded-full border border-white/10">
            <button 
              onClick={() => { setActiveTab('all'); setSelectedPlaylist(null); }}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'all' ? 'bg-white text-black shadow-md' : 'text-white/70 hover:text-white'}`}
            >
              All
            </button>
            <button 
              onClick={() => { setActiveTab('playlists'); setSelectedPlaylist(null); }}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'playlists' ? 'bg-white text-black shadow-md' : 'text-white/70 hover:text-white'}`}
            >
              Playlists ({userPlaylists.length})
            </button>
            <button 
              onClick={() => { setActiveTab('liked'); setSelectedPlaylist(null); }}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'liked' ? 'bg-white text-black shadow-md' : 'text-white/70 hover:text-white'}`}
            >
              Liked ({likedTracks.length})
            </button>
          </div>

          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-space-glow to-cyan-400 text-black font-extrabold text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)]"
          >
            <Plus className="w-4 h-4" />
            <span>Create Playlist</span>
          </button>
        </div>
      </div>

      {/* Main Folders Grid (If no specific playlist detail selected) */}
      {!selectedPlaylist && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Liked Songs Folder Card */}
          <div 
            onClick={() => navigate('/liked-songs')}
            className="folder-card bg-gradient-to-br from-pink-500/20 via-purple-500/10 to-transparent border border-pink-500/30 rounded-3xl p-6 cursor-pointer hover:border-pink-500/60 hover:-translate-y-2 transition-all duration-300 group shadow-xl relative overflow-hidden"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center mb-6 shadow-[0_10px_25px_rgba(236,72,153,0.4)]">
              <Heart className="w-7 h-7 text-white fill-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-pink-400 transition-colors">Liked Songs</h3>
            <p className="text-white/50 text-sm">{likedTracks.length} track{likedTracks.length !== 1 ? 's' : ''}</p>
          </div>

          {/* User Playlists Folder Card */}
          <div 
            onClick={() => setActiveTab('playlists')}
            className="folder-card bg-gradient-to-br from-blue-500/20 via-indigo-500/10 to-transparent border border-blue-500/30 rounded-3xl p-6 cursor-pointer hover:border-blue-500/60 hover:-translate-y-2 transition-all duration-300 group shadow-xl relative overflow-hidden"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-6 shadow-[0_10px_25px_rgba(59,130,246,0.4)]">
              <ListMusic className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">Your Playlists</h3>
            <p className="text-white/50 text-sm">{userPlaylists.length} playlist{userPlaylists.length !== 1 ? 's' : ''}</p>
          </div>

          {/* Recently Played Folder Card */}
          <div 
            onClick={() => setActiveTab('recent')}
            className="folder-card bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-transparent border border-emerald-500/30 rounded-3xl p-6 cursor-pointer hover:border-emerald-500/60 hover:-translate-y-2 transition-all duration-300 group shadow-xl relative overflow-hidden"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-6 shadow-[0_10px_25px_rgba(52,211,153,0.4)]">
              <History className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-emerald-400 transition-colors">Recently Played</h3>
            <p className="text-white/50 text-sm">{recentlyPlayed.length} track{recentlyPlayed.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
      )}

      {/* Playlist Details View (When a playlist is selected) */}
      {selectedPlaylist && (
        <div className="bg-[#161622]/90 border border-white/10 rounded-3xl p-6 md:p-8 mb-12 shadow-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8 pb-6 border-b border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-space-glow to-blue-600 flex items-center justify-center text-black font-extrabold shadow-lg">
                <ListMusic className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white tracking-tight">{selectedPlaylist.name}</h2>
                <p className="text-white/50 text-sm mt-1">{selectedPlaylist.description || 'Custom User Playlist'} • {selectedPlaylist.tracks.length} tracks</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {selectedPlaylist.tracks.length > 0 && (
                <button 
                  onClick={() => handlePlayTrackFromList(selectedPlaylist.tracks[0])}
                  className="px-6 py-2.5 rounded-full bg-space-glow text-black font-extrabold text-xs flex items-center gap-2 hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,240,255,0.5)]"
                >
                  <Play className="w-4 h-4 fill-black" />
                  <span>Play Playlist</span>
                </button>
              )}
              <button 
                onClick={() => { deletePlaylist(selectedPlaylist.id); setSelectedPlaylist(null); }}
                className="p-2.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500 transition-colors"
                title="Delete Playlist"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setSelectedPlaylist(null)}
                className="px-4 py-2.5 rounded-full bg-white/10 text-white/70 hover:text-white text-xs font-semibold"
              >
                Back
              </button>
            </div>
          </div>

          {/* Tracks in Playlist */}
          {selectedPlaylist.tracks.length > 0 ? (
            <div className="flex flex-col gap-2">
              {selectedPlaylist.tracks.map((track, i) => (
                <div 
                  key={track.id || track.url || i} 
                  onClick={() => handlePlayTrackFromList(track)}
                  className="track-row flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/5 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-6 text-center text-white/30 font-mono text-xs">{i + 1}</span>
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 relative">
                      <img src={track.img} alt={track.title} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-white font-medium text-sm truncate group-hover:text-space-glow transition-colors">{track.title}</h4>
                      <p className="text-white/50 text-xs truncate">{track.artist}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-white/30 text-xs font-mono">{track.duration || '3:30'}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeTrackFromPlaylist(selectedPlaylist.id, track.id || track.url || track.title); }}
                      className="p-1.5 rounded-full text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Remove from playlist"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-white/40 text-sm">
              This playlist is empty. Add songs to it using the "+ Add to Playlist" icon on any track!
            </div>
          )}
        </div>
      )}

      {/* PLAYLISTS TAB CONTENT */}
      {(activeTab === 'playlists' || activeTab === 'all') && !selectedPlaylist && (
        <div className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <ListMusic className="w-6 h-6 text-space-glow" />
              <span>Created Playlists</span>
            </h2>
          </div>

          {userPlaylists.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {userPlaylists.map(pl => (
                <div 
                  key={pl.id}
                  onClick={() => setSelectedPlaylist(pl)}
                  className="bg-[#161622]/80 border border-white/10 rounded-3xl p-5 cursor-pointer hover:border-space-glow/50 hover:-translate-y-1 transition-all duration-300 group shadow-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="w-full aspect-video rounded-2xl bg-gradient-to-br from-space-glow/20 to-purple-500/20 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                      <ListMusic className="w-10 h-10 text-space-glow" />
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-space-glow transition-colors truncate">{pl.name}</h3>
                    <p className="text-white/40 text-xs mt-1 truncate">{pl.description || 'Personal playlist'}</p>
                  </div>

                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10 text-xs text-white/50">
                    <span>{pl.tracks.length} track{pl.tracks.length !== 1 ? 's' : ''}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deletePlaylist(pl.id); }}
                      className="p-1 text-white/30 hover:text-red-400 transition-colors"
                      title="Delete playlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-10 text-center flex flex-col items-center">
              <ListMusic className="w-10 h-10 text-white/20 mb-3" />
              <p className="text-white/60 text-sm mb-4">You haven't created any playlists yet.</p>
              <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="px-6 py-2 rounded-full bg-white/10 border border-white/20 text-white font-semibold text-xs hover:bg-white/20 transition-all"
              >
                + Create First Playlist
              </button>
            </div>
          )}
        </div>
      )}

      {/* RECENTLY PLAYED TAB / SECTION */}
      {(activeTab === 'recent' || activeTab === 'all') && !selectedPlaylist && (
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight mb-6 flex items-center gap-2">
            <History className="w-6 h-6 text-emerald-400" />
            <span>Recently Played</span>
          </h2>
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-2 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
            {recentlyPlayed.length > 0 ? (
              recentlyPlayed.map((track, i) => (
                <div 
                  key={track.id || track.url || i} 
                  onClick={() => handlePlayTrackFromList(track)} 
                  className="track-row flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl overflow-hidden relative shrink-0">
                      <img src={track.img} alt={track.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/300/300'; }} />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-white font-medium group-hover:text-space-glow transition-colors">{track.title}</h4>
                      <p className="text-white/50 text-xs mt-0.5">{track.artist}</p>
                    </div>
                  </div>
                  <div className="text-white/30 text-sm font-mono pr-4">{track.duration || '3:30'}</div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-white/40 text-sm flex flex-col items-center">
                <Compass className="w-8 h-8 text-white/20 mb-2" />
                <p>No recently played tracks yet.</p>
                <p className="text-xs text-white/30 mt-1">Play any song from Explore or Search to see your listening history here!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE PLAYLIST MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#161622]/95 border border-white/20 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
              <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <ListMusic className="w-5 h-5 text-space-glow" />
                <span>Create New Playlist</span>
              </h3>
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-white/60 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePlaylistSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-2 uppercase tracking-wider">Playlist Title</label>
                <input 
                  type="text" 
                  autoFocus
                  required
                  placeholder="e.g. Midnight Cosmic Chill"
                  value={newPlTitle}
                  onChange={(e) => setNewPlTitle(e.target.value)}
                  className="w-full bg-black/50 border border-white/20 rounded-2xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-space-glow"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-2 uppercase tracking-wider">Description (Optional)</label>
                <textarea 
                  rows="3"
                  placeholder="Give your playlist a vibe or theme..."
                  value={newPlDesc}
                  onChange={(e) => setNewPlDesc(e.target.value)}
                  className="w-full bg-black/50 border border-white/20 rounded-2xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-space-glow resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-4">
                <button 
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-white/60 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!newPlTitle.trim()}
                  className="px-6 py-2.5 rounded-full bg-space-glow text-black font-extrabold text-xs hover:scale-105 disabled:opacity-50 transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)]"
                >
                  Create Playlist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Library;
