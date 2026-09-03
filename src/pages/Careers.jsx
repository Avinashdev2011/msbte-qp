import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Briefcase, MapPin, Clock, Sparkles, Code, Headphones, Layers, ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import TiltCard from '../components/TiltCard';
import Footer from '../components/Footer';

const Careers = () => {
  const containerRef = useRef();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeJobModal, setActiveJobModal] = useState(null);
  const [appliedStatus, setAppliedStatus] = useState(false);

  useGSAP(() => {
    gsap.from('.careers-hero-el', { y: -30, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' });
    gsap.from('.job-card', {
      y: 30,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'power2.out'
    });
  }, { scope: containerRef });

  const categories = [
    { id: 'all', label: 'All Openings' },
    { id: 'engineering', label: 'Engineering' },
    { id: 'audio', label: 'Audio & DSP' },
    { id: 'design', label: 'Design & UI/UX' },
  ];

  const jobs = [
    {
      id: 1,
      category: 'engineering',
      title: 'Senior Spatial Audio Engineer',
      department: 'Audio Engine Core',
      location: 'Remote / SF',
      type: 'Full-time',
      desc: 'Lead the architectural design of Orbitone\'s WebGL and WebAudio spatial DSP pipeline. Build real-time FFT spectrum analyzers and spatial sound algorithms.',
      requirements: ['5+ years in WebAudio API / C++ / WebAssembly DSP', 'Deep understanding of 3D acoustics & binaural spatialization', 'Experience with Three.js / WebGL performance tuning']
    },
    {
      id: 2,
      category: 'engineering',
      title: 'Full-Stack React & Cloud Architect',
      department: 'Platform Systems',
      location: 'Remote Global',
      type: 'Full-time',
      desc: 'Scale our cloud infrastructure, Firebase Firestore indexing, and global CDN asset deployment for high-fidelity music streaming.',
      requirements: ['Strong React 19, Vite, Tailwind, Node.js proficiency', 'Experience managing distributed CDN endpoints & Firestore', 'Passion for smooth 60fps micro-animations']
    },
    {
      id: 3,
      category: 'audio',
      title: 'Music Curation & Genre Specialist',
      department: 'Content & Editorial',
      location: 'Remote / London',
      type: 'Full-time',
      desc: 'Curate daily cosmic sectors, lo-fi electronic tracks, and algorithmic playlist flows for listeners worldwide.',
      requirements: ['Background in electronic music production or DJing', 'Strong analytical skills for listener engagement metrics', 'Experience tagging and cataloging multi-genre metadata']
    },
    {
      id: 4,
      category: 'design',
      title: '3D UI/UX Product Designer',
      department: 'Product & Design',
      location: 'Remote Global',
      type: 'Full-time',
      desc: 'Design award-winning, glassmorphic interactive interfaces and GSAP parallax experiences that captivate music lovers.',
      requirements: ['Mastery of Figma, Blender/Spline 3D, and web layout design', 'Strong portfolio showcasing dark mode, glassmorphism, and micro-interactions', 'Deep empathy for music streaming UX']
    }
  ];

  const filteredJobs = selectedCategory === 'all' 
    ? jobs 
    : jobs.filter(j => j.category === selectedCategory);

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedStatus(true);
    setTimeout(() => {
      setAppliedStatus(false);
      setActiveJobModal(null);
    }, 2500);
  };

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center pt-8">
      
      {/* Hero */}
      <section className="w-full max-w-[1400px] px-4 lg:px-12 py-12 flex flex-col items-center text-center relative">
        <div className="careers-hero-el mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-space-glow/10 border border-space-glow/30 text-space-glow text-xs font-bold uppercase tracking-widest">
          <Briefcase className="w-4 h-4" />
          Careers at Orbitone
        </div>

        <h1 className="careers-hero-el text-4xl md:text-6xl font-extrabold text-white tracking-tight max-w-4xl leading-tight mb-6">
          Build the Next Dimension of <span className="text-space-glow">Digital Sound</span>
        </h1>

        <p className="careers-hero-el text-white/70 text-lg max-w-2xl font-light mb-10">
          We are a distributed team of engineers, audio designers, and visual creators building high-performance spatial audio applications.
        </p>

        {/* Category Filters */}
        <div className="careers-hero-el flex flex-wrap justify-center gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${selectedCategory === cat.id ? 'bg-space-glow text-black shadow-[0_0_20px_rgba(0,240,255,0.5)]' : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/10'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Jobs Grid */}
      <section className="w-full max-w-[1400px] px-4 lg:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => (
            <TiltCard 
              key={job.id} 
              className="job-card bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 rounded-[32px] p-8 hover:bg-[#1a1a24] transition-all flex flex-col justify-between shadow-[0_20px_40px_rgba(0,0,0,0.8)] group cursor-pointer"
              onClick={() => setActiveJobModal(job)}
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="px-3 py-1 bg-space-glow/10 border border-space-glow/30 text-space-glow text-xs font-bold rounded-full uppercase tracking-wider">
                    {job.department}
                  </span>
                  <div className="flex items-center gap-3 text-xs text-white/40">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.type}</span>
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-space-glow transition-colors">{job.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed mb-6">{job.desc}</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <span className="text-xs text-white/40 font-mono">ID: ORB-JOB-0{job.id}</span>
                <button className="flex items-center gap-1 text-sm font-bold text-space-glow group-hover:translate-x-1 transition-transform">
                  Apply Now <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Application Modal */}
      {activeJobModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setActiveJobModal(null)} />
          <div className="relative bg-[#1a1a24] border border-white/20 rounded-[36px] p-8 max-w-xl w-full shadow-2xl z-10 animate-in zoom-in-95 duration-200">
            <button onClick={() => setActiveJobModal(null)} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-2xl font-bold text-white mb-1">{activeJobModal.title}</h3>
            <p className="text-space-glow text-sm font-medium mb-6">{activeJobModal.department} • {activeJobModal.location}</p>

            {appliedStatus ? (
              <div className="py-12 flex flex-col items-center text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-400 mb-4 animate-bounce" />
                <h4 className="text-2xl font-bold text-white mb-2">Application Transmitted!</h4>
                <p className="text-white/60 text-sm">Our talent acquisition team will review your dossier shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="flex flex-col gap-4">
                <div>
                  <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1 block">Full Name *</label>
                  <input type="text" required placeholder="Alexander Vance" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-space-glow" />
                </div>
                <div>
                  <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1 block">Email Address *</label>
                  <input type="email" required placeholder="alex@domain.com" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-space-glow" />
                </div>
                <div>
                  <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1 block">Portfolio / GitHub / LinkedIn URL *</label>
                  <input type="url" required placeholder="https://github.com/username" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-space-glow" />
                </div>
                <div>
                  <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1 block">Why Orbitone?</label>
                  <textarea rows={3} placeholder="Briefly describe your passion for audio technology..." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-space-glow resize-none" />
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-space-glow text-black font-extrabold rounded-xl hover:bg-cyan-300 transition-all cursor-pointer">
                  Submit Application
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer />

    </div>
  );
};

export default Careers;
