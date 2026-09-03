import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Disc3, Radio, Sparkles, Globe, Cpu, ShieldCheck, Zap, Music2, ArrowRight } from 'lucide-react';
import TiltCard from '../components/TiltCard';
import Footer from '../components/Footer';

const About = () => {
  const containerRef = useRef();
  const navigate = useNavigate();

  useGSAP(() => {
    gsap.from('.about-hero-el', { y: -30, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' });
    gsap.from('.feature-card', {
      scrollTrigger: { trigger: '.feature-section', start: 'top bottom-=100' },
      y: 40,
      opacity: 0,
      stagger: 0.1,
      duration: 0.6,
      ease: 'power2.out'
    });
  }, { scope: containerRef });

  const stats = [
    { label: 'Cloud Tracks', value: '488+', icon: Music2 },
    { label: 'Spatial Sectors', value: '12+', icon: Radio },
    { label: 'Audio Latency', value: '< 5ms', icon: Zap },
    { label: 'Global Listeners', value: '100K+', icon: Globe }
  ];

  const pillars = [
    {
      title: '3D Spatial Audio Engine',
      desc: 'Powered by WebGL and custom audio spectrum visualizers, Orbitone turns sound into interactive 3D spatial environments.',
      icon: Cpu,
      color: 'from-cyan-500 to-blue-600'
    },
    {
      title: 'Cloud CDN Acceleration',
      desc: 'Every track is served across ultra-fast global edge nodes for immediate stream initialization without buffering stutter.',
      icon: Zap,
      color: 'from-purple-500 to-indigo-600'
    },
    {
      title: 'Aesthetic Interface Design',
      desc: 'Crafted with frosted glassmorphism, responsive tilt mechanics, and micro-animations that respond seamlessly to music beats.',
      icon: Sparkles,
      color: 'from-pink-500 to-rose-600'
    },
    {
      title: 'Decentralized Curation',
      desc: 'Empowering independent producers and electronic soundscapes with direct cloud sync and real-time database management.',
      icon: ShieldCheck,
      color: 'from-emerald-400 to-teal-600'
    }
  ];

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center pt-8">
      
      {/* Hero Section */}
      <section className="w-full max-w-[1400px] px-4 lg:px-12 py-12 flex flex-col items-center text-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-space-glow/10 rounded-full blur-[140px] pointer-events-none" />
        
        <div className="about-hero-el mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-space-glow/10 border border-space-glow/30 text-space-glow text-xs font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(0,240,255,0.2)]">
          <Disc3 className="w-4 h-4 animate-[spin_8s_linear_infinite]" />
          About Orbitone Universe
        </div>

        <h1 className="about-hero-el text-4xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight max-w-4xl leading-tight mb-6">
          Architecting the Future of <span className="bg-gradient-to-r from-space-glow via-cyan-300 to-purple-400 bg-clip-text text-transparent">Immersive Audio</span>
        </h1>

        <p className="about-hero-el text-white/70 text-lg md:text-xl max-w-2xl font-light mb-10 leading-relaxed">
          Orbitone is a next-generation music streaming platform designed to break free from static audio players. We combine 3D graphics, spatial audio mechanics, and seamless cloud technology into one unified sonic experience.
        </p>

        <div className="about-hero-el flex flex-wrap justify-center gap-4">
          <button onClick={() => navigate('/explore')} className="px-8 py-4 rounded-full bg-space-glow text-black font-extrabold text-base hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(0,240,255,0.5)] flex items-center gap-2 cursor-pointer">
            Explore Music Sectors
            <ArrowRight className="w-5 h-5" />
          </button>
          <button onClick={() => navigate('/contact')} className="px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-base border border-white/20 hover:border-white/40 active:scale-95 transition-all cursor-pointer">
            Contact Team
          </button>
        </div>
      </section>

      {/* Stats Counter Row */}
      <section className="w-full max-w-[1400px] px-4 lg:px-12 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-[#1a1a24]/80 backdrop-blur-xl border border-white/15 rounded-3xl p-6 text-center shadow-[0_20px_40px_rgba(0,0,0,0.8)]">
                <Icon className="w-6 h-6 text-space-glow mx-auto mb-3" />
                <div className="text-3xl md:text-4xl font-extrabold text-white mb-1 tracking-tight">{stat.value}</div>
                <div className="text-white/50 text-xs font-medium uppercase tracking-wider">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Pillars Section */}
      <section className="feature-section w-full max-w-[1400px] px-4 lg:px-12 py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-4">Core Technology Pillars</h2>
          <p className="text-white/60 max-w-xl mx-auto text-base">Engineered for high fidelity audio processing and visual reactivity.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <TiltCard key={idx} className="feature-card bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 rounded-[32px] p-8 md:p-10 relative overflow-hidden group shadow-[0_30px_60px_rgba(0,0,0,0.9)]">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-6 shadow-xl`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-space-glow transition-colors">{item.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{item.desc}</p>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <Footer />

    </div>
  );
};

export default About;
