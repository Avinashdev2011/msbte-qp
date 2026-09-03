import React, { useRef, useEffect } from 'react';
import { useAudio } from './AudioProvider';

const Waveform = ({ className = '', active = false }) => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let animationId;
    let time = 0;
    
    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      
      // Clear canvas
      ctx.clearRect(0, 0, width, height);
      
      const bars = 40;
      const barWidth = width / bars;
      
      ctx.fillStyle = 'rgba(0, 240, 255, 0.8)'; // space-glow color
      
      for (let i = 0; i < bars; i++) {
        // Create an organic wave look
        // If active, it bounces dynamically. If not, it stays relatively flat.
        const noise = active ? (Math.sin(time + i * 0.5) * Math.cos(time * 0.8 + i * 0.2)) : 0.1;
        const baseHeight = active ? height * 0.2 : height * 0.05;
        const variableHeight = active ? (noise * height * 0.4) : 0;
        
        const h = Math.abs(baseHeight + variableHeight) + 2;
        
        const x = i * barWidth;
        const y = height / 2 - h / 2;
        
        ctx.beginPath();
        ctx.roundRect(x + 1, y, barWidth - 2, h, 2);
        ctx.fill();
      }
      
      if (active) {
        time += 0.1;
      }
      
      animationId = requestAnimationFrame(render);
    };
    
    render();
    
    return () => cancelAnimationFrame(animationId);
  }, [active]);

  return (
    <canvas 
      ref={canvasRef} 
      width={400} 
      height={100} 
      className={`w-full h-full ${className}`}
    />
  );
};

export default Waveform;
