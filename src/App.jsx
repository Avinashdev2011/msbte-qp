import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Search from './pages/Search';
import Library from './pages/Library';
import LikedSongs from './pages/LikedSongs';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import TrackPage from './pages/TrackPage';
import GenrePage from './pages/GenrePage';
import About from './pages/About';
import Careers from './pages/Careers';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Contact from './pages/Contact';
import { ReactLenis } from 'lenis/react';
import { User } from 'lucide-react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import AuthModal from './components/AuthModal';
import ScrollToTop from './components/ScrollToTop';
import PlayerBar from './components/PlayerBar';
import Preloader from './components/Preloader';
import VideoBackground from './components/VideoBackground';

function App() {
  const [user, setUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [isLoading, setIsLoading] = useState(true);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    const handleOpenAuthEvent = (e) => {
      openAuth(e.detail || 'login');
    };
    window.addEventListener('open-auth-modal', handleOpenAuthEvent);
    return () => {
      unsubscribe();
      window.removeEventListener('open-auth-modal', handleOpenAuthEvent);
    };
  }, []);

  if (isLoading) {
    return <Preloader onLoaded={() => setIsLoading(false)} />;
  }

  return (
    <ReactLenis root options={{ lerp: 0.05, duration: 1.5, smoothWheel: true }}>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen bg-[#020205] relative font-sans">
        <VideoBackground />
        
        <Sidebar />
        <Topbar />
        
        {/* Global Top Right Auth Nav */}
        <div className="fixed top-4 md:top-8 right-6 md:right-10 z-50 flex items-center gap-4">
          {user ? (
            <Link to="/settings" className="w-10 h-10 rounded-full bg-[#1a1a24]/90 backdrop-blur-xl border-t border-l border-white/20 border-b border-r border-black/80 flex items-center justify-center hover:bg-space-glow/20 hover:border-space-glow transition-all group shadow-[0_15px_30px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.2)] active:scale-90 active:translate-y-1">
              <User className="w-5 h-5 text-white/60 group-hover:text-space-glow transition-colors drop-shadow-md" />
            </Link>
          ) : (
            <div className="flex items-center gap-4 bg-[#1a1a24]/90 backdrop-blur-xl border-t border-l border-white/20 border-b border-r border-black/80 rounded-full px-2 py-1.5 shadow-[0_20px_40px_rgba(0,0,0,0.9),inset_0_2px_4px_rgba(255,255,255,0.2)]">
              <button onClick={() => openAuth('login')} className="text-white/60 hover:text-white px-3 text-sm font-medium transition-colors hidden sm:block drop-shadow-sm active:scale-95 active:translate-y-0.5">Log In</button>
              <button onClick={() => openAuth('signup')} className="bg-gradient-to-b from-white to-gray-300 text-black px-5 py-2 rounded-full text-sm font-bold hover:scale-105 active:scale-95 active:translate-y-1 transition-all shadow-[0_10px_20px_rgba(0,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.8)] border border-white/40 drop-shadow-md">Sign Up</button>
            </div>
          )}
        </div>
        
        <div className="relative z-10 w-full min-h-screen pt-24 pb-32">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/search" element={<Search />} />
            <Route path="/library" element={<Library user={user} onOpenAuth={openAuth} />} />
            <Route path="/liked" element={<LikedSongs user={user} onOpenAuth={openAuth} />} />
            <Route path="/track" element={<TrackPage />} />
            <Route path="/track/:id" element={<TrackPage />} />
            <Route path="/genre" element={<Explore />} />
            <Route path="/genres" element={<Explore />} />
            <Route path="/genera" element={<Explore />} />
            <Route path="/genre/:id" element={<GenrePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </div>
        
        <PlayerBar />
        
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} defaultMode={authMode} />
      </div>
      </Router>
    </ReactLenis>
  );
}

export default App;
