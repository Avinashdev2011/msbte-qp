import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Mail, MessageSquare, Send, CheckCircle2, Globe, Headphones, Radio, Sparkles } from 'lucide-react';
import Footer from '../components/Footer';

const Contact = () => {
  const containerRef = useRef();
  const [formData, setFormData] = useState({ name: '', email: '', category: 'General Inquiry', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useGSAP(() => {
    gsap.from('.contact-hero-el', { y: -30, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' });
  }, { scope: containerRef });

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setFormData({ name: '', email: '', category: 'General Inquiry', message: '' });
    }, 1500);
  };

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center pt-8">
      
      {/* Hero */}
      <section className="w-full max-w-[1400px] px-4 lg:px-12 py-12 flex flex-col items-center text-center relative">
        <div className="contact-hero-el mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-space-glow/10 border border-space-glow/30 text-space-glow text-xs font-bold uppercase tracking-widest">
          <MessageSquare className="w-4 h-4" />
          Orbitone Support & Inquiries
        </div>

        <h1 className="contact-hero-el text-4xl md:text-6xl font-extrabold text-white tracking-tight max-w-4xl leading-tight mb-6">
          Connect with <span className="text-space-glow">Orbitone Control</span>
        </h1>

        <p className="contact-hero-el text-white/70 text-lg max-w-2xl font-light mb-8">
          Have a question about spatial audio, artist submissions, technical support, or platform partnership? Reach out to our team directly.
        </p>
      </section>

      {/* Main Grid */}
      <section className="w-full max-w-[1200px] px-4 lg:px-12 py-6 mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Direct Channels Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-[#1a1a24]/90 border border-white/15 rounded-[32px] p-8 shadow-2xl backdrop-blur-xl">
              <h3 className="text-2xl font-bold text-white mb-6">Direct Channels</h3>
              
              <div className="flex flex-col gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-space-glow/10 border border-space-glow/30 flex items-center justify-center text-space-glow shrink-0">
                    <Headphones className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-base">Technical Support</h4>
                    <p className="text-white/50 text-xs mt-1">Issues with audio playback, 3D visualizers, or auth sync.</p>
                    <a href="mailto:support@orbitonemusic.com" className="text-space-glow text-xs font-semibold hover:underline mt-2 inline-block">support@orbitonemusic.com</a>
                  </div>
                </div>

                <div className="w-full h-[1px] bg-white/10" />

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                    <Radio className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-base">Artist Submissions</h4>
                    <p className="text-white/50 text-xs mt-1">Submit unreleased music tracks for sector curation.</p>
                    <a href="mailto:curation@orbitonemusic.com" className="text-purple-400 text-xs font-semibold hover:underline mt-2 inline-block">curation@orbitonemusic.com</a>
                  </div>
                </div>

                <div className="w-full h-[1px] bg-white/10" />

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 shrink-0">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-base">Global HQ</h4>
                    <p className="text-white/50 text-xs mt-1">Orbitone Inc. Sound Laboratories, San Francisco, CA.</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#1a1a24]/90 border-t border-l border-white/20 border-b border-r border-black/80 rounded-[36px] p-8 md:p-12 shadow-[0_30px_60px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
              
              {submitted ? (
                <div className="py-16 flex flex-col items-center text-center">
                  <CheckCircle2 className="w-20 h-20 text-space-glow mb-6 animate-bounce" />
                  <h3 className="text-3xl font-extrabold text-white mb-3">Transmission Received!</h3>
                  <p className="text-white/70 max-w-md text-base leading-relaxed mb-8">
                    Thank you for reaching out. An Orbitone audio specialist will respond to your inquiry within 24 hours.
                  </p>
                  <button onClick={() => setSubmitted(false)} className="px-8 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all">
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                  <h3 className="text-2xl font-bold text-white mb-2">Send a Direct Message</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2 block">Your Name *</label>
                      <input 
                        type="text" 
                        required 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Elena Rostova" 
                        className="w-full bg-white/5 border border-white/15 rounded-2xl px-5 py-3.5 text-white placeholder-white/30 outline-none focus:border-space-glow transition-all" 
                      />
                    </div>
                    <div>
                      <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2 block">Email Address *</label>
                      <input 
                        type="email" 
                        required 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="elena@domain.com" 
                        className="w-full bg-white/5 border border-white/15 rounded-2xl px-5 py-3.5 text-white placeholder-white/30 outline-none focus:border-space-glow transition-all" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2 block">Topic Category</label>
                    <select 
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full bg-[#1a1a24] border border-white/15 rounded-2xl px-5 py-3.5 text-white outline-none focus:border-space-glow transition-all cursor-pointer"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Technical Support">Technical Support</option>
                      <option value="Artist Submission">Artist Submission / Track Upload</option>
                      <option value="Licensing">Licensing & Commercial Partnerships</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2 block">Message *</label>
                    <textarea 
                      rows={5} 
                      required 
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      placeholder="How can we assist you with Orbitone?" 
                      className="w-full bg-white/5 border border-white/15 rounded-2xl px-5 py-3.5 text-white placeholder-white/30 outline-none focus:border-space-glow transition-all resize-none" 
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full py-4 bg-space-glow hover:bg-cyan-300 text-black font-extrabold text-base rounded-2xl flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(0,240,255,0.5)] transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">Transmitting...</span>
                    ) : (
                      <>
                        <Send className="w-5 h-5" /> Send Message
                      </>
                    )}
                  </button>
                </form>
              )}

            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <Footer />

    </div>
  );
};

export default Contact;
