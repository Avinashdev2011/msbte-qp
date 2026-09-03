import React, { useEffect, useRef } from 'react';
import { useAudio } from './AudioProvider';
import { Headphones, Zap, Cpu, Radio, ShieldCheck, Sparkles } from 'lucide-react';

// ─── 3D VOLUMETRIC TORNADO AUDIO VISUALIZER ENGINE (ORBITONE EDITION) ───
class Tornado3DEngine {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    const isSmall = typeof window !== 'undefined' && window.innerWidth < 720;

    this.opts = Object.assign({
      strandCount: isSmall ? 22 : 36,
      segments: 32,
      twists: 3.2,
      speed: 0.00024,
      radiusRatio: isSmall ? 0.30 : 0.38, // Wider tornado vortex width
      heightRatio: 0.92,
      centerYRatio: 0.50,
      starCount: isSmall ? 80 : 160,
      hueViolet: [123, 44, 191],   // Orbitone Space Accent (#7b2cbf)
      hueCyan: [0, 240, 255],     // Orbitone Space Glow (#00f0ff)
      hueMagenta: [157, 78, 221],  // Orbitone Purple Accent (#9d4edd)
      coreGlow: 0,
      alpha: 1,
      drift: 0
    }, opts);

    this.dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.t = Math.random() * 1000;
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    this._onResize = this._onResize.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);

    if (typeof window !== 'undefined') {
      this._onResize();
      window.addEventListener('resize', this._onResize);
      window.addEventListener('mousemove', this._onMouseMove);
    }

    this._buildStars();
    this._buildStrands();
    this._buildDebris();
  }

  _onMouseMove(e) {
    if (typeof window === 'undefined') return;
    this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 0.15;
    this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 0.15;
  }

  _onResize() {
    if (!this.canvas) return;
    const r = this.canvas.getBoundingClientRect();
    this.w = Math.max(r.width, 1);
    this.h = Math.max(r.height, 1);
    this.canvas.width = this.w * this.dpr;
    this.canvas.height = this.h * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _buildStars() {
    const n = this.opts.starCount;
    this.stars = new Array(n).fill(0).map(() => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random() * 2 - 1,
      r: Math.random() * 1.6 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.2
    }));
  }

  _buildStrands() {
    const n = this.opts.strandCount;
    this.strands = new Array(n).fill(0).map((_, i) => ({
      angleOffset: (i / n) * Math.PI * 2 + Math.random() * 0.2,
      dir: i % 2 === 0 ? 1 : -1,
      twist: this.opts.twists * (0.8 + Math.random() * 0.4),
      wobbleAmp: 0.08 + Math.random() * 0.12,
      wobbleFreq: 2.0 + Math.random() * 3.0,
      wobblePhase: Math.random() * Math.PI * 2,
      widthMul: 0.5 + Math.random() * 1.3,
      speedMul: 0.7 + Math.random() * 0.6,
      colorMix: Math.random()
    }));
  }

  _buildDebris() {
    const n = 55;
    this.debris = new Array(n).fill(0).map(() => ({
      tNorm: Math.random(),
      angle: Math.random() * Math.PI * 2,
      speed: 0.0008 + Math.random() * 0.0016,
      size: Math.random() * 2.4 + 0.8,
      distanceFactor: 0.9 + Math.random() * 0.55
    }));
  }

  _radiusAt(tNorm) {
    return 0.25 + 0.95 * Math.pow(Math.abs(tNorm - 0.45), 1.25);
  }

  draw(dtMs) {
    const { ctx, w, h, opts } = this;
    if (!ctx || !w || !h) return;
    this.t += dtMs;

    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

    ctx.clearRect(0, 0, w, h);

    // Stars Background
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.stars) {
      const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(this.t * 0.0015 * s.speed + s.phase));
      ctx.globalAlpha = tw * 0.8 * opts.alpha;
      ctx.fillStyle = '#d0f8ff';
      const px = (s.x * w) + (this.mouse.x * s.z * 100);
      const py = (s.y * h) + (this.mouse.y * s.z * 100);
      ctx.beginPath();
      ctx.arc(px, py, s.r * (1 + s.z * 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const cx = w / 2 + (this.mouse.x * 60);
    const cy = (h * opts.centerYRatio) + (this.mouse.y * 60);
    const baseR = Math.min(w, h) * opts.radiusRatio;
    const halfHeight = h * opts.heightRatio / 2;
    const rot = this.t * opts.speed + opts.drift;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 2-Pass Depth Render without memory allocation or sorting
    for (let pass = 0; pass < 2; pass++) {
      const isBackPass = pass === 0;
      for (const s of this.strands) {
        const segs = opts.segments;
        for (let i = 0; i < segs; i++) {
          const t1 = i / segs;
          const t2 = (i + 1) / segs;
          const tAvg = (t1 + t2) / 2;

          const angle1 = s.angleOffset + s.dir * (rot * s.speedMul) + t1 * s.twist * Math.PI * 2;
          const angle2 = s.angleOffset + s.dir * (rot * s.speedMul) + t2 * s.twist * Math.PI * 2;

          const pz1 = Math.sin(angle1);
          const pz2 = Math.sin(angle2);
          const depthAvg = (pz1 + pz2 + 2) / 4;

          const isBack = depthAvg < 0.5;
          if (isBackPass !== isBack) continue;

          const y1 = cy + halfHeight - t1 * halfHeight * 2;
          const y2 = cy + halfHeight - t2 * halfHeight * 2;

          const rNorm1 = this._radiusAt(t1);
          const rNorm2 = this._radiusAt(t2);

          const r1 = baseR * rNorm1;
          const r2 = baseR * rNorm2;

          const px1 = cx + Math.cos(angle1) * r1;
          const py1 = y1;

          const px2 = cx + Math.cos(angle2) * r2;
          const py2 = y2;

          const edgeFade = Math.sin(tAvg * Math.PI);
          const mix = s.colorMix * 0.4 + depthAvg * 0.6;
          const col = this._lerpColor3(opts.hueViolet, opts.hueCyan, opts.hueMagenta, mix);

          const alpha = (0.05 + depthAvg * 0.60) * edgeFade * opts.alpha;
          const lineWidth = (0.5 + depthAvg * 2.8) * s.widthMul;

          ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
          ctx.lineWidth = lineWidth;
          ctx.beginPath();
          ctx.moveTo(px1, py1);
          ctx.lineTo(px2, py2);
          ctx.stroke();
        }
      }
    }

    // Debris Particles
    for (const d of this.debris) {
      d.angle += d.speed;
      const y = cy + halfHeight - d.tNorm * halfHeight * 2;
      const rNorm = this._radiusAt(d.tNorm);
      const r = baseR * rNorm * d.distanceFactor * 1.4;
      const px = cx + Math.cos(d.angle) * r;
      const pz = Math.sin(d.angle);
      const py = y;
      const depth = (pz + 1) / 2;

      if (depth > 0.4) {
        ctx.fillStyle = `rgba(0, 240, 255, ${(depth * 0.75 * opts.alpha)})`;
        ctx.beginPath();
        ctx.arc(px, py, d.size * depth, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Core Volumetric Glow (Smooth & Constant - Beam Up/Down Pulse Removed)
    if (opts.coreGlow > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 1.0;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 2.2 * pulse);
      g.addColorStop(0, `rgba(0, 240, 255, ${0.48 * opts.coreGlow * opts.alpha})`);
      g.addColorStop(0.45, `rgba(123, 44, 191, ${0.28 * opts.coreGlow * opts.alpha})`);
      g.addColorStop(1, 'rgba(123, 44, 191, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 2.2 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _lerpColor3(c1, c2, c3, t) {
    t = Math.max(0, Math.min(1, t));
    let a, b, factor;
    if (t < 0.5) {
      a = c1; b = c2; factor = t * 2;
    } else {
      a = c2; b = c3; factor = (t - 0.5) * 2;
    }
    return [
      Math.round(a[0] + (b[0] - a[0]) * factor),
      Math.round(a[1] + (b[1] - a[1]) * factor),
      Math.round(a[2] + (b[2] - a[2]) * factor)
    ];
  }

  destroy() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('mousemove', this._onMouseMove);
    }
  }
}

// ─── WEBSITE FEATURE INFO CARDS ───
const INFO_CARDS = [
  {
    badge: '01 / SPATIAL ACOUSTICS',
    title: '360° Spatial Soundstage',
    desc: 'Engineered with binaural acoustic separation and real-time 3D spatial positioning.',
    iconName: 'Headphones',
    borderColor: 'rgba(0, 240, 255, 0.45)'
  },
  {
    badge: '02 / LOSSLESS AUDIO',
    title: '24-Bit Studio Master',
    desc: 'Stream uncompressed 192kHz high-fidelity studio master tracks with zero latency.',
    iconName: 'Zap',
    borderColor: 'rgba(157, 78, 221, 0.45)'
  },
  {
    badge: '03 / AI CURATION',
    title: 'Neural Frequency Engine',
    desc: 'Real-time AI algorithms adapt audio dynamics to match your environment & mood.',
    iconName: 'Cpu',
    borderColor: 'rgba(0, 240, 255, 0.45)'
  },
  {
    badge: '04 / LIVE VORTEX',
    title: 'Global Live Streams',
    desc: 'Tune into direct live broadcasts from top underground electronic venues worldwide.',
    iconName: 'Radio',
    borderColor: 'rgba(123, 44, 191, 0.45)'
  },
  {
    badge: '05 / PRIVATE VAULT',
    title: 'Exclusive Stem Vault',
    desc: 'Unlock unreleased studio stems, raw analog synthesizer recordings, and VIP tracks.',
    iconName: 'ShieldCheck',
    borderColor: 'rgba(0, 240, 255, 0.45)'
  }
];

const TornadoHeroExperience = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const heroOverlayRef = useRef(null);
  const heroContentRef = useRef(null);
  const cardRefs = useRef([]);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const tornadoRef = useRef(null);
  const animFrameIdRef = useRef(null);

  const cardItems = INFO_CARDS;

  const handleExploreClick = () => {
    if (!containerRef.current) return;
    const containerHeight = containerRef.current.offsetHeight;
    window.scrollTo({
      top: containerRef.current.offsetTop + containerHeight * 0.25,
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize Orbitone 3D Tornado Engine
    tornadoRef.current = new Tornado3DEngine(canvasRef.current);

    const updatePositions = (progressVal) => {
      if (tornadoRef.current) {
        tornadoRef.current.opts.drift = progressVal * Math.PI * 4.0;
      }

      const transitionWindow = 0.15;
      if (heroOverlayRef.current && heroContentRef.current) {
        if (progressVal < transitionWindow) {
          const tProgress = progressVal / transitionWindow;
          const easeT = tProgress < 0.5 ? 2 * tProgress * tProgress : 1 - Math.pow(-2 * tProgress + 2, 2) / 2;
          const opacity = 1 - easeT;
          const scale = 1 + (easeT * 0.15);
          const translateY = -easeT * 60;

          heroOverlayRef.current.style.opacity = opacity.toFixed(3);
          heroContentRef.current.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          heroOverlayRef.current.style.pointerEvents = opacity < 0.05 ? 'none' : 'auto';
        } else {
          heroOverlayRef.current.style.opacity = '0';
          heroContentRef.current.style.transform = 'translate3d(0, -60px, 0) scale(1.15)';
          heroOverlayRef.current.style.pointerEvents = 'none';
        }
      }

      const adjustedProgress = Math.max(0, (progressVal - transitionWindow) / (1 - transitionWindow));
      const isMobile = window.innerWidth < 768;
      // Increased tornado width for 3D swirling cards!
      const tornadoRadius = isMobile ? 220 : 380;
      const heightSpan = isMobile ? 180 : 260;
      const numFrames = cardItems.length;
      const continuousFrame = adjustedProgress * (numFrames - 1);

      cardRefs.current.forEach((frame, index) => {
        if (!frame) return;

        if (progressVal < transitionWindow * 0.8) {
          frame.style.opacity = '0';
          frame.style.pointerEvents = 'none';
          frame.classList.remove('active-frame');
          return;
        }

        const distance = continuousFrame - index;

        if (Math.abs(distance) > 1.25) {
          frame.style.opacity = '0';
          frame.style.pointerEvents = 'none';
          frame.classList.remove('active-frame');
          return;
        }

        const focusWeight = Math.max(0, 1 - Math.abs(distance));
        const focusCurve = Math.pow(focusWeight, 2.5);

        // 3D Trajectory: Swirls from Top-Left (-y, -x) down around tornado to Bottom-Right (+y, +x)
        const angle = distance * Math.PI * 1.15;
        const y = distance * heightSpan; // Moves smoothly from top (-heightSpan) to bottom (+heightSpan)
        const spiralRadius = tornadoRadius * (0.35 + 0.65 * Math.abs(distance / 1.25));
        const x = Math.sin(angle) * spiralRadius + (distance * 150); // Sweeps from left to right around vortex
        
        const z = focusCurve * 180;
        const rotY = angle * (180 / Math.PI) * 0.35;
        const rotZ = distance * -10; // Dynamic tilt along spiral path

        const maxScale = isMobile ? 1.0 : 1.12;
        const minScale = isMobile ? 0.6 : 0.72;
        const scale = minScale + focusCurve * (maxScale - minScale);

        const opacity = Math.max(0, 0.15 + (focusCurve * 0.85));
        const zIndex = Math.round(focusCurve * 200) + 50;

        const isFront = focusWeight > 0.82;
        if (isFront) {
          frame.classList.add('active-frame');
          frame.style.pointerEvents = 'auto';
        } else {
          frame.classList.remove('active-frame');
          frame.style.pointerEvents = 'none';
        }

        frame.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        frame.style.opacity = opacity.toFixed(3);
        frame.style.zIndex = zIndex;
      });
    };

    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;
      if (totalScrollable <= 0) return;
      const scrolled = -rect.top;
      const progress = Math.min(Math.max(scrolled / totalScrollable, 0), 1);
      targetProgressRef.current = progress;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    let lastTime = performance.now();
    const animateLoop = (currentTime) => {
      const dt = currentTime - lastTime;
      lastTime = currentTime;

      smoothProgressRef.current += (targetProgressRef.current - smoothProgressRef.current) * 0.08;

      if (tornadoRef.current) {
        tornadoRef.current.draw(dt);
      }
      updatePositions(smoothProgressRef.current);

      animFrameIdRef.current = requestAnimationFrame(animateLoop);
    };

    animFrameIdRef.current = requestAnimationFrame(animateLoop);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      if (tornadoRef.current) {
        tornadoRef.current.destroy();
      }
    };
  }, [cardItems.length]);

  return (
    <div ref={containerRef} className="relative w-full h-[450vh] bg-transparent text-white select-none">
      <style>{`
        .tornado-cards-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100vh;
          z-index: 5;
          pointer-events: none;
          perspective: 1500px;
          perspective-origin: 50% 50%;
        }

        .tornado-card-frame {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 340px;
          max-width: 85vw;
          padding: 28px 24px;
          background: linear-gradient(145deg, rgba(20, 20, 30, 0.85) 0%, rgba(12, 12, 18, 0.90) 100%);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-top: 1px solid rgba(255, 255, 255, 0.22);
          border-radius: 20px;
          color: #fff;
          text-align: center;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85), inset 0 1px 1px rgba(255, 255, 255, 0.15);
          will-change: transform, opacity;
          pointer-events: auto;
          transform-style: preserve-3d;
          backface-visibility: hidden;
          transition: border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease;
        }

        .tornado-card-frame.active-frame {
          border-color: rgba(0, 240, 255, 0.6) !important;
          border-top-color: rgba(0, 240, 255, 0.8) !important;
          box-shadow: 0 30px 70px rgba(0, 0, 0, 0.95), 0 0 35px rgba(0, 240, 255, 0.35), inset 0 1px 2px rgba(255, 255, 255, 0.25) !important;
        }

        @keyframes hintPulse {
          0%, 100% { opacity: 0.4; transform: translateX(-50%) translateY(0); }
          50% { opacity: 0.9; transform: translateX(-50%) translateY(-5px); }
        }

        .hint-scroll-anim {
          animation: hintPulse 2.6s ease-in-out infinite;
        }
      `}</style>

      {/* Sticky Viewport Container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        
        {/* 3D Volumetric Tornado Canvas */}
        <div className="absolute inset-0 z-1 pointer-events-none w-full h-full">
          <canvas ref={canvasRef} className="block w-full h-full" />
        </div>

        {/* Hero Section Overlay */}
        <div 
          ref={heroOverlayRef}
          className="absolute inset-0 z-10 flex items-center justify-center pointer-events-auto transition-opacity duration-300 will-change-transform"
        >
          <div 
            ref={heroContentRef} 
            className="text-center max-w-[820px] px-6 will-change-transform"
          >
            {/* Orbitone Brand Badge */}
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.22em] uppercase text-[#00f0ff] bg-[#00f0ff]/10 border border-[#00f0ff]/30 rounded-full px-5 py-2 mb-6 shadow-[0_0_25px_rgba(0,240,255,0.25)]">
              <Sparkles className="w-4 h-4 text-[#00f0ff]" />
              <span>ORBITONE 3D VORTEX</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[1.05] mb-10 bg-gradient-to-b from-white via-white/95 to-white/60 bg-clip-text text-transparent drop-shadow-[0_10px_30px_rgba(0,0,0,0.9)] font-sans">
              Next-Gen Immersive Sound
            </h1>

            {/* Orbitone CTA Button */}
            <button
              onClick={handleExploreClick}
              className="inline-flex items-center gap-3 px-9 py-4 bg-gradient-to-r from-[#00f0ff] via-[#7b2cbf] to-[#9d4edd] text-black font-mono text-xs font-extrabold uppercase tracking-[0.18em] rounded-full shadow-[0_10px_40px_rgba(0,240,255,0.45)] hover:shadow-[0_15px_50px_rgba(0,240,255,0.7)] hover:scale-105 active:scale-95 transition-all cursor-pointer border-none"
            >
              <span>LISTEN NOW ↓</span>
            </button>
          </div>
        </div>

        {/* 3D Swirling Website Feature Info Cards Container */}
        <section className="tornado-cards-container" aria-label="Orbitone Platform Features">
          {cardItems.map((item, index) => {
            return (
              <article
                key={index}
                ref={(el) => (cardRefs.current[index] = el)}
                className="tornado-card-frame flex flex-col items-center justify-center text-center group"
              >
                {/* Title on top */}
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-2.5 group-hover:text-[#00f0ff] transition-colors drop-shadow-sm">
                  {item.title}
                </h2>

                {/* Text about the title below */}
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-normal">
                  {item.desc}
                </p>
              </article>
            );
          })}
        </section>

        {/* Scroll Hint */}
        <div className="hint-scroll-anim absolute bottom-6 left-1/2 -translate-x-1/2 z-30 font-mono text-[10px] text-[#00f0ff]/70 tracking-[0.2em] font-semibold uppercase pointer-events-none flex items-center gap-2 drop-shadow-md">
          <span>↓ SCROLL TO EXPLORE SOUNDTRACKS ↓</span>
        </div>

      </div>
    </div>
  );
};

export default TornadoHeroExperience;
