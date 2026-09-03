import React from 'react';
import { Link } from 'react-router-dom';
import { Disc3, Globe, Mail, Info, ShieldCheck, HeartHandshake, Sparkles, MessageSquare } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="w-full bg-white/[0.02] backdrop-blur-xl border-t border-white/[0.05] mt-auto relative z-10 pb-36 overflow-hidden">
      <div className="footer-content max-w-[1400px] mx-auto px-4 lg:px-12 py-16 flex flex-col lg:flex-row justify-between gap-12">
        
        {/* Brand & Mission */}
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-6">
            <Disc3 className="w-8 h-8 text-space-glow animate-[spin_10s_linear_infinite]" />
            <h1 className="text-2xl font-bold tracking-widest text-white">ORBIT<span className="text-space-accent">ONE</span></h1>
          </div>
          <p className="text-white/60 text-sm leading-relaxed mb-6">
            A next-generation immersive digital audio experience. Explore the universe of sound through spatial environments, zero-latency cloud playback, and endless sonic curation.
          </p>
          <div className="flex items-center gap-3">
            <Link to="/contact" title="Contact Us" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-space-glow hover:bg-space-glow/10 hover:border-space-glow/40 transition-all">
              <Mail className="w-4 h-4" />
            </Link>
            <Link to="/about" title="About Orbitone" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-space-glow hover:bg-space-glow/10 hover:border-space-glow/40 transition-all">
              <Globe className="w-4 h-4" />
            </Link>
            <Link to="/privacy" title="Privacy Policy" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-space-glow hover:bg-space-glow/10 hover:border-space-glow/40 transition-all">
              <Info className="w-4 h-4" />
            </Link>
          </div>
        </div>
        
        {/* Footer Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-10 md:gap-16">
          <div>
            <h4 className="text-white font-semibold mb-5 uppercase tracking-wider text-xs text-space-glow/80">Platform</h4>
            <ul className="flex flex-col gap-3 text-white/60 text-sm">
              <li><Link to="/" className="hover:text-space-glow transition-colors">Home Base</Link></li>
              <li><Link to="/explore" className="hover:text-space-glow transition-colors">Explore Sectors</Link></li>
              <li><Link to="/search" className="hover:text-space-glow transition-colors">Search Index</Link></li>
              <li><Link to="/library" className="hover:text-space-glow transition-colors">Music Library</Link></li>
              <li><Link to="/liked" className="hover:text-space-glow transition-colors">Liked Transmissions</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-5 uppercase tracking-wider text-xs text-space-glow/80">Company</h4>
            <ul className="flex flex-col gap-3 text-white/60 text-sm">
              <li><Link to="/about" className="hover:text-space-glow transition-colors">About Us</Link></li>
              <li><Link to="/careers" className="hover:text-space-glow transition-colors">Careers</Link></li>
              <li><Link to="/privacy" className="hover:text-space-glow transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-space-glow transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-5 uppercase tracking-wider text-xs text-space-glow/80">Support & Portal</h4>
            <ul className="flex flex-col gap-3 text-white/60 text-sm">
              <li><Link to="/contact" className="hover:text-space-glow transition-colors">Help & Contact</Link></li>
              <li><Link to="/settings" className="hover:text-space-glow transition-colors">Preferences</Link></li>
            </ul>
          </div>
        </div>

      </div>

      <div className="max-w-[1400px] mx-auto px-4 lg:px-12 border-t border-white/[0.05] pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-white/40 gap-4">
        <p>© 2026 Orbitone Inc. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <Link to="/privacy" className="hover:text-white/70 transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-white/70 transition-colors">Terms</Link>
          <Link to="/contact" className="hover:text-white/70 transition-colors">Support</Link>
          <span className="text-space-glow">Every Beat Has A Universe</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
