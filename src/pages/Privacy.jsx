import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ShieldCheck, Lock, Eye, FileText, Database, Server, ChevronRight } from 'lucide-react';
import Footer from '../components/Footer';

const Privacy = () => {
  const containerRef = useRef();
  const navigate = useNavigate();

  useGSAP(() => {
    gsap.from('.privacy-hero-el', { y: -30, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center pt-8">
      
      {/* Hero */}
      <section className="w-full max-w-[1400px] px-4 lg:px-12 py-12 flex flex-col items-center text-center relative">
        <div className="privacy-hero-el mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-widest">
          <ShieldCheck className="w-4 h-4" />
          Data Sovereignty & Security
        </div>

        <h1 className="privacy-hero-el text-4xl md:text-6xl font-extrabold text-white tracking-tight max-w-4xl leading-tight mb-6">
          Privacy Policy & <span className="text-emerald-400">User Protection</span>
        </h1>

        <p className="privacy-hero-el text-white/70 text-lg max-w-2xl font-light mb-8">
          At Orbitone, we treat audio streams and user data with absolute transparency. Learn how we safeguard your identity and listening telemetry.
        </p>

        <p className="privacy-hero-el text-xs font-mono text-white/40">Last Updated: August 29, 2026</p>
      </section>

      {/* Main Document Body */}
      <section className="w-full max-w-[1200px] px-4 lg:px-12 py-8 mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Quick Nav Card */}
          <div className="lg:col-span-4">
            <div className="bg-[#1a1a24]/90 border border-white/15 rounded-3xl p-6 sticky top-28 shadow-2xl backdrop-blur-xl">
              <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-space-glow" /> Document Index
              </h3>
              <ul className="flex flex-col gap-2 text-sm text-white/60">
                <a href="#overview" className="hover:text-space-glow hover:translate-x-1 transition-all py-1.5 flex items-center justify-between">1. Data Overview <ChevronRight className="w-4 h-4" /></a>
                <a href="#collection" className="hover:text-space-glow hover:translate-x-1 transition-all py-1.5 flex items-center justify-between">2. Information Collected <ChevronRight className="w-4 h-4" /></a>
                <a href="#audio-telemetry" className="hover:text-space-glow hover:translate-x-1 transition-all py-1.5 flex items-center justify-between">3. Audio Telemetry <ChevronRight className="w-4 h-4" /></a>
                <a href="#security" className="hover:text-space-glow hover:translate-x-1 transition-all py-1.5 flex items-center justify-between">4. Cloud Encryption <ChevronRight className="w-4 h-4" /></a>
                <a href="#rights" className="hover:text-space-glow hover:translate-x-1 transition-all py-1.5 flex items-center justify-between">5. Your GDPR / CCPA Rights <ChevronRight className="w-4 h-4" /></a>
              </ul>

              <div className="mt-8 pt-6 border-t border-white/10 text-center">
                <p className="text-xs text-white/40 mb-3">Want to adjust your privacy controls?</p>
                <button onClick={() => navigate('/settings')} className="w-full py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all">
                  Open Privacy Settings
                </button>
              </div>
            </div>
          </div>

          {/* Legal Text Content */}
          <div className="lg:col-span-8 flex flex-col gap-12 text-white/80 leading-relaxed font-light">
            
            <div id="overview" className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <Eye className="w-6 h-6 text-space-glow" /> 1. Data Overview
              </h2>
              <p className="mb-4">
                Orbitone ("we", "our", or "us") respects your privacy. This policy explains what information we gather when you access our immersive web streaming application, how we store audio preferences, and your control over personal metrics.
              </p>
              <p>
                We do not sell, rent, or trade user listening profiles to third-party ad networks. Our application uses encrypted authentication tokens solely for maintaining playback sync and user libraries.
              </p>
            </div>

            <div id="collection" className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <Database className="w-6 h-6 text-cyan-400" /> 2. Information We Collect
              </h2>
              <ul className="list-disc list-inside space-y-2 text-white/70">
                <li><strong className="text-white">Account Information:</strong> Google OAuth email address, display name, and profile picture (when signed in).</li>
                <li><strong className="text-white">Library Data:</strong> Liked tracks, created playlists, volume levels, and playback preferences stored in Google Firestore.</li>
                <li><strong className="text-white">Local Cache:</strong> Browser local storage tokens used for offline audio caching and volume state persistence.</li>
              </ul>
            </div>

            <div id="audio-telemetry" className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <Server className="w-6 h-6 text-purple-400" /> 3. Audio Telemetry & Spectrum Data
              </h2>
              <p className="mb-4">
                Our 3D Spatial Audio visualizers compute real-time Fast Fourier Transform (FFT) data entirely inside your browser's WebAudio WebGL GPU context.
              </p>
              <p>
                No raw microphone audio or background sound is recorded or transmitted to any server. FFT processing operates strictly client-side for visual aesthetics.
              </p>
            </div>

            <div id="security" className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <Lock className="w-6 h-6 text-emerald-400" /> 4. Cloud Encryption Standards
              </h2>
              <p>
                All network communication between Orbitone and Firebase Cloud Infrastructure is secured via TLS 1.3 encryption. Auth state verification occurs over OAuth 2.0 protocol standards.
              </p>
            </div>

            <div id="rights" className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-rose-400" /> 5. Your Rights (GDPR & CCPA)
              </h2>
              <p className="mb-4">
                You have full control over your data stored on Orbitone. At any time, you can request an instant export or deletion of your account metrics by contacting our privacy officer or accessing the Settings console.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Footer */}
      <Footer />

    </div>
  );
};

export default Privacy;
