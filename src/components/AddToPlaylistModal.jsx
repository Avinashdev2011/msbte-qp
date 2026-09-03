import React, { useState } from 'react';
import { Plus, Check, ListMusic, X, Sparkles } from 'lucide-react';
import { useAudio } from './AudioProvider';

const AddToPlaylistModal = ({ isOpen, onClose, track }) => {
  const { userPlaylists, createPlaylist, addTrackToPlaylist } = useAudio();
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [addedPlaylists, setAddedPlaylists] = useState([]);

  if (!isOpen || !track) return null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const pl = createPlaylist(newPlaylistName.trim());
    if (pl) {
      addTrackToPlaylist(pl.id, track);
      setAddedPlaylists(prev => [...prev, pl.id]);
      setNewPlaylistName('');
      setIsCreating(false);
    }
  };

  const handleTogglePlaylist = (playlistId, isAlreadyAdded) => {
    if (!isAlreadyAdded) {
      addTrackToPlaylist(playlistId, track);
      setAddedPlaylists(prev => [...prev, playlistId]);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-[#161622]/95 border border-white/20 rounded-3xl p-6 shadow-[0_25px_60px_rgba(0,0,0,0.9),inset_0_1px_2px_rgba(255,255,255,0.2)] overflow-hidden">
        {/* Ambient decorative lighting */}
        <div className="absolute -top-16 -left-16 w-36 h-36 bg-space-glow/20 rounded-full blur-3xl pointer-events-none" />
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-space-glow/10 border border-space-glow/30 flex items-center justify-center text-space-glow">
              <ListMusic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Add to Playlist</h3>
              <p className="text-white/50 text-xs truncate max-w-[200px]">{track.title}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-white/60 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10">
          {/* Create New Playlist Form */}
          {isCreating ? (
            <form onSubmit={handleCreate} className="mb-6 bg-white/5 border border-white/10 rounded-2xl p-4">
              <label className="block text-xs font-medium text-white/70 mb-2">Playlist Title</label>
              <input 
                type="text" 
                autoFocus
                placeholder="e.g. Synthwave Night Drive"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                className="w-full bg-black/50 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-space-glow mb-4"
              />
              <div className="flex items-center justify-end gap-2">
                <button 
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 text-xs font-semibold text-white/60 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!newPlaylistName.trim()}
                  className="px-5 py-2 rounded-full bg-space-glow text-black font-bold text-xs hover:scale-105 disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                >
                  Create & Add
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsCreating(true)}
              className="w-full mb-4 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-space-glow/20 to-purple-500/20 border border-space-glow/40 hover:border-space-glow text-space-glow font-semibold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Playlist</span>
            </button>
          )}

          {/* User Playlists List */}
          <div className="max-h-60 overflow-y-auto pr-1 flex flex-col gap-2 vertical-scrollbar">
            {userPlaylists.length > 0 ? (
              userPlaylists.map(pl => {
                const isAdded = addedPlaylists.includes(pl.id) || pl.tracks.some(t => (t.id || t.url || t.title) === (track.id || track.url || track.title));
                return (
                  <div 
                    key={pl.id}
                    onClick={() => handleTogglePlaylist(pl.id, isAdded)}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer group ${
                      isAdded 
                        ? 'bg-space-glow/10 border-space-glow/50 text-space-glow' 
                        : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isAdded ? 'bg-space-glow text-black' : 'bg-white/10 text-white/60'
                      }`}>
                        <ListMusic className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-sm truncate">{pl.name}</h4>
                        <p className="text-white/40 text-xs">{pl.tracks.length} track{pl.tracks.length !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div>
                      {isAdded ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-space-glow px-3 py-1 rounded-full bg-space-glow/20">
                          <Check className="w-3.5 h-3.5" /> Added
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-white/50 group-hover:text-white px-3 py-1 rounded-full bg-white/5 group-hover:bg-white/10 transition-all">
                          + Add
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              !isCreating && (
                <div className="text-center py-8 text-white/40 text-sm flex flex-col items-center">
                  <Sparkles className="w-8 h-8 text-white/20 mb-2" />
                  <p>No playlists created yet.</p>
                  <p className="text-xs text-white/30 mt-1">Create one above to save your favorite tracks!</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddToPlaylistModal;
