import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Scale, FileCheck, ShieldAlert, Disc3, Award } from 'lucide-react';
import Footer from '../components/Footer';

const Terms = () => {
  const containerRef = useRef();
  const navigate = useNavigate();

  useGSAP(() => {
    gsap.from('.terms-hero-el', { y: -30, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center pt-8">
      
      {/* Hero */}
      <section className="w-full max-w-[1400px] px-4 lg:px-12 py-12 flex flex-col items-center text-center relative">
        <div className="terms-hero-el mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-space-glow/10 border border-space-glow/30 text-space-glow text-xs font-bold uppercase tracking-widest">
          <Scale className="w-4 h-4" />
          Terms of Service & Licensing
        </div>

        <h1 className="terms-hero-el text-4xl md:text-6xl font-extrabold text-white tracking-tight max-w-4xl leading-tight mb-6">
          Orbitone Platform <span className="text-space-glow">Terms of Service</span>
        </h1>

        <p className="terms-hero-el text-white/70 text-lg max-w-2xl font-light mb-8">
          Please review the terms and conditions governing your access to Orbitone's cloud music player, API endpoints, and digital content.
        </p>

        <p className="terms-hero-el text-xs font-mono text-white/40">Effective Date: August 29, 2026</p>
      </section>

      {/* Main Document Body */}
      <section className="w-full max-w-[1000px] px-4 lg:px-12 py-8 mb-20">
        <div className="flex flex-col gap-8 text-white/80 leading-relaxed font-light">
          
          <div className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <FileCheck className="w-6 h-6 text-space-glow" /> 1. Acceptance of Terms
            </h2>
            <p>
              By accessing, browsing, or listening to music audio streams on Orbitone ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you should discontinue playback immediately.
            </p>
          </div>

          <div className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Disc3 className="w-6 h-6 text-cyan-400" /> 2. Audio Streaming & Content License
            </h2>
            <p className="mb-4">
              All music tracks, audio master files, high-resolution artwork, and ambient visualizer algorithms hosted on Orbitone are protected by international copyright laws and distributed under authorized licenses.
            </p>
            <ul className="list-disc list-inside space-y-2 text-white/70">
              <li>Playback is provided for personal, non-commercial listening purposes.</li>
              <li>You may not capture, rip, re-upload, or reverse-engineer stream links for external distribution.</li>
              <li>Commercial broadcasting or public performance requires explicit licensing from Orbitone Inc.</li>
            </ul>
          </div>

          <div className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-yellow-400" /> 3. Acceptable Platform Use
            </h2>
            <p className="mb-4">
              When utilizing our search engines, community playlists, or admin consoles, you agree not to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-white/70">
              <li>Attempt to bypass authentication protocols or flood API routes with automated bots.</li>
              <li>Upload malicious code, corrupted audio formats, or infringing copyright material.</li>
              <li>Interfere with WebGL renderer processes or compromise cloud database security.</li>
            </ul>
          </div>

          <div className="bg-[#1a1a24]/60 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Award className="w-6 h-6 text-purple-400" /> 4. Limitation of Liability
            </h2>
            <p>
              Orbitone is provided on an "AS IS" and "AS AVAILABLE" basis. While we maintain a 99.9% uptime SLA via global CDN endpoints, we are not liable for temporary service interruptions, network congestion, or browser WebAudio rendering variances.
            </p>
          </div>

        </div>
      </section>

      {/* Footer */}
      <Footer />

    </div>
  );
};

export default Terms;
