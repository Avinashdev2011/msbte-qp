import React, { useState } from 'react';
import { Search, Menu, Music, User } from 'lucide-react';
import { useAudio } from './AudioProvider';
import { useNavigate } from 'react-router-dom';

const Topbar = () => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const { tracks, setCurrentTrackIndex, setIsPlaying } = useAudio();
  const navigate = useNavigate();

  const filteredTracks = query.trim() 
    ? tracks.filter(t => t.title.toLowerCase().includes(query.toLowerCase()) || t.artist.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <div className="fixed top-4 md:top-8 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-[600px]">
      
      {/* Search Input Container */}
      <div className={`relative flex items-center gap-4 px-6 py-3.5 bg-[#1a1a24]/90 backdrop-blur-3xl border-t border-l border-white/20 border-b border-r border-black/80 transition-all duration-300 shadow-[0_20px_40px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.2)] ${isFocused && query.length > 0 ? 'rounded-t-[28px] rounded-b-none' : 'rounded-full hover:bg-[#1a1a24] hover:shadow-[0_25px_50px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.3)] hover:-translate-y-0.5'}`}>
        
        {/* Mobile Menu Icon */}
        <button className="md:hidden text-white/50 hover:text-white transition-colors">
          <Menu className="w-5 h-5" />
        </button>

        <Search className={`w-5 h-5 shrink-0 z-10 transition-all ${isFocused ? 'text-[#00f0ff] drop-shadow-[0_0_10px_rgba(0,240,255,0.9)] scale-110' : 'text-[#00f0ff]/80'}`} />
        
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && query.trim()) {
              navigate(`/search?q=${encodeURIComponent(query)}`);
            }
          }}
          placeholder="Search for tracks, artists, or sectors..." 
          className="bg-transparent border-none outline-none w-full text-base font-medium text-white placeholder-white/30"
        />
      </div>

      {/* Floating Dropdown Results */}
      {isFocused && query.length > 0 && (
        <div className="absolute top-full left-0 w-full bg-[#1a1a24]/95 backdrop-blur-3xl border-l border-b border-r border-white/20 border-t-0 rounded-b-[28px] shadow-[0_40px_80px_rgba(0,0,0,1),inset_0_-2px_4px_rgba(255,255,255,0.1)] overflow-hidden pb-4 animate-in fade-in duration-200">
          <div className="px-6 py-4 text-xs font-bold text-white/40 uppercase tracking-widest border-t border-white/10 mt-1">
            Top Database Matches
          </div>
          <div className="flex flex-col">
            {filteredTracks.length > 0 ? (
              filteredTracks.slice(0, 5).map((item, idx) => (
                <button 
                  key={item.id || idx} 
                  onClick={() => {
                    const trackIndex = tracks.findIndex(t => t.id === item.id || t.url === item.url);
                    if (trackIndex !== -1) {
                      setCurrentTrackIndex(trackIndex);
                      setIsPlaying(true);
                    }
                  }} 
                  className="flex items-center gap-5 px-6 py-3 hover:bg-white/10 transition-colors text-left w-full group cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-white/5 flex items-center justify-center shrink-0">
                    <img src={item.img} alt={item.title} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://picsum.photos/seed/orbitone/200/200'; }} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-base font-medium text-white/80 group-hover:text-space-glow transition-colors truncate">{item.title}</div>
                    <div className="text-sm text-white/40 mt-0.5 truncate">{item.artist}</div>
                  </div>
                </button>
              ))
            ) : (
              <div className="px-6 py-4 text-sm text-white/40 font-light">No database tracks matching "{query}"</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Topbar;
