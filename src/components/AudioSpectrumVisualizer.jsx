import React, { useEffect, useRef } from 'react';
import { useAudio } from './AudioProvider';

const AudioSpectrumVisualizer = ({ isPlaying, className = "h-24" }) => {
  const canvasRef = useRef(null);
  const { getFrequencyData } = useAudio();
  const animationFrameId = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions
    const updateSize = () => {
      canvas.width = canvas.parentElement.clientWidth || 600;
      canvas.height = canvas.parentElement.clientHeight || 120;
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    const barCount = 48;
    
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const data = getFrequencyData();
      
      const width = canvas.width;
      const height = canvas.height;
      const barWidth = (width / barCount) * 0.65;
      const gap = (width / barCount) * 0.35;

      for (let i = 0; i < barCount; i++) {
        let barHeight = 6;
        
        if (isPlaying && data && data.length > 0) {
          const dataIndex = Math.floor((i / barCount) * (data.length / 2));
          const val = data[dataIndex] || 0;
          barHeight = Math.max(6, (val / 255) * (height * 0.85));
        } else if (isPlaying) {
          // Simulated smooth bounce if Web Audio API spectrum is idle
          const phase = Date.now() * 0.005 + i * 0.2;
          barHeight = Math.sin(phase) * (height * 0.35) + (height * 0.4);
        } else {
          barHeight = Math.sin(Date.now() * 0.001 + i * 0.15) * 4 + 6;
        }

        const x = i * (barWidth + gap);
        const y = height - barHeight;

        // Gradient for bars (Cyan space-glow to purple gradient)
        const gradient = ctx.createLinearGradient(0, height, 0, y);
        gradient.addColorStop(0, 'rgba(0, 240, 255, 0.9)');
        gradient.addColorStop(0.5, 'rgba(147, 51, 234, 0.7)');
        gradient.addColorStop(1, 'rgba(236, 72, 153, 0.9)');

        ctx.fillStyle = gradient;

        // Draw rounded rectangle bar
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
        } else {
          ctx.rect(x, y, barWidth, barHeight);
        }
        ctx.fill();
      }

      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      window.removeEventListener('resize', updateSize);
    };
  }, [isPlaying, getFrequencyData]);

  return (
    <div className={`w-full relative flex items-end justify-center overflow-hidden py-1 ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

export default AudioSpectrumVisualizer;
