import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, Search, Library, Heart, Settings, Database } from 'lucide-react';

const Sidebar = () => {
  return (
    <aside className="hidden md:flex fixed left-6 top-1/2 -translate-y-1/2 z-50 flex-col gap-4 py-8 px-3 rounded-[40px] bg-[#1a1a24]/90 backdrop-blur-xl border-t border-l border-white/20 border-b border-r border-black/80 shadow-[0_30px_60px_rgba(0,0,0,1),0_15px_20px_rgba(0,0,0,0.8),inset_0_2px_5px_rgba(255,255,255,0.2)]">
      <NavItem to="/" icon={<Home className="w-5 h-5" />} label="Home" />
      <NavItem to="/explore" icon={<Compass className="w-5 h-5" />} label="Explore" />
      <NavItem to="/search" icon={<Search className="w-5 h-5" />} label="Search" />
      <NavItem to="/library" icon={<Library className="w-5 h-5" />} label="Library" />
      <NavItem to="/liked" icon={<Heart className="w-5 h-5" />} label="Liked Songs" />
      
      <div className="w-8 h-[1px] bg-white/20 my-2 mx-auto" />
      
      <NavItem to="/settings" icon={<Settings className="w-5 h-5" />} label="Settings" />
    </aside>
  );
};

const NavItem = ({ icon, label, to }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to} 
      className={`group relative flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 active:scale-90 active:translate-y-1
        ${isActive 
          ? 'bg-gradient-to-br from-space-glow/40 to-space-glow/10 text-white shadow-[0_10px_20px_rgba(0,240,255,0.4),0_5px_10px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.5),inset_0_-2px_4px_rgba(0,0,0,0.4)] border border-space-glow/50 -translate-y-1' 
          : 'text-white/50 hover:text-white hover:bg-white/10 hover:shadow-[0_5px_15px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.2)] hover:-translate-y-1 border border-transparent hover:border-white/20'
        }`}
    >
      <div className={`transition-all duration-300 ${isActive ? 'text-space-glow drop-shadow-[0_0_8px_rgba(0,240,255,0.8)] scale-110' : 'group-hover:scale-110'}`}>
        {icon}
      </div>
      
      {/* 3D Floating Tooltip */}
      <div className="absolute left-16 px-3 py-1.5 bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs font-bold tracking-wider rounded-lg opacity-0 group-hover:opacity-100 invisible group-hover:visible scale-95 group-hover:scale-100 transition-all duration-300 pointer-events-none whitespace-nowrap shadow-[0_10px_20px_rgba(0,0,0,0.5)] translate-x-2 group-hover:translate-x-0">
        {label}
      </div>
    </Link>
  );
};

export default Sidebar;
