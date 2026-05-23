import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Sparkles, Cpu, Code, Activity, Terminal } from 'lucide-react';

interface HeroProps {
  onBookClick: () => void;
  onWorkClick: () => void;
}

export default function Hero({ onBookClick, onWorkClick }: HeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
    }> = [];

    const numParticles = 65;
    const connectionDistance = 120;

    // Create particles
    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        radius: Math.random() * 2 + 1,
      });
    }

    // Mouse coordinates
    let mouse = { x: -1000, y: -1000 };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = canvas.width = entry.contentRect.width;
        height = canvas.height = entry.contentRect.height;
      }
    });
    resizeObserver.observe(canvas.parentElement || canvas);

    // Draw frame loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.1)';

      // Draw active floating ambient nodes
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce borders
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Draw node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = idx % 3 === 0 ? '#A855F7' : '#8B5CF6';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#8B5CF6';
        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Draw connector lines to nearby particles
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * 0.22;
            ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        // Draw mouse interactive connections
        if (mouse.x > -500) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 150) {
            const alpha = (1 - mdist / 150) * 0.45;
            ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <section 
      id="hero" 
      className="relative min-h-[calc(110vh-68px)] flex items-center justify-center overflow-hidden py-12 lg:py-24 px-4 lg:px-8 border-b border-cyber-purple/10"
    >
      {/* Background Interactive Canvas */}
      <div className="absolute inset-0 bg-cyber-dark z-0">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-60 pointer-events-auto" />
      </div>

      {/* Cybernetic Neon Background Gimmicks */}
      <div className="absolute top-1/4 left-1/4 w-[350px] lg:w-[600px] h-[350px] lg:h-[600px] rounded-full bg-cyber-purple/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] lg:w-[500px] h-[300px] lg:h-[500px] rounded-full bg-neon-purple/5 blur-[100px] pointer-events-none" />

      {/* Subtle digital grid alignment marker overlay */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(circle, #8B5CF6 1.2px, transparent 1.2px), 
            linear-gradient(to right, rgba(139, 92, 246, 0.08) 1px, transparent 1px), 
            linear-gradient(to bottom, rgba(139, 92, 246, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px, 48px 48px, 48px 48px',
          backgroundPosition: 'center'
        }}
      />

      {/* Main Container */}
      <div className="relative max-w-7xl mx-auto w-full z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Side Content Column */}
        <motion.div 
          className="lg:col-span-7 flex flex-col focus:outline-none"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 self-start py-1 px-3 mb-6 rounded-full glassmorphism text-[10px] tracking-widest text-[#A855F7] border border-cyber-purple/30 font-mono uppercase bg-cyber-purple/5">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>ELITE SOFTWARE COOPERATIVE // NIGERIA & GLOBAL</span>
          </div>

          {/* Epic Cinematic Title */}
          <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-none mb-6">
            DIVWEB — <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-purple via-[#A855F7] to-white animate-energy-flow">
              Engineering Digital Experiences
            </span> <br />
            Beyond Imagination
          </h1>

          {/* Responsive details-driven subtitle */}
          <p className="text-gray-300 md:text-lg tracking-wide leading-relaxed font-sans max-w-2xl mb-10">
            We engineer high-fidelity websites, custom database architectures, modern booking platforms, and robust AI integrations for forward-looking founders, creators, dynamic restaurants, and universities globally.
          </p>

          {/* Action Call to CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
            <button
              id="hero-book-btn"
              onClick={onBookClick}
              className="px-8 py-4 bg-gradient-to-r from-cyber-purple to-[#A855F7] hover:from-[#7C3AED] hover:to-[#8B5CF6] text-white font-bold tracking-widest flex items-center justify-center gap-2.5 rounded shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_35px_rgba(168,85,247,0.55)] transition-all duration-300 text-sm cursor-pointer border border-[#C084FC]/30"
            >
              <Cpu className="w-4 h-4 text-white animate-pulse" />
              BOOK A PROJECT
              <ArrowRight className="w-4 h-4 translate-x-0 group-hover:translate-x-1.5 transition-transform" />
            </button>

            <button
              id="hero-work-btn"
              onClick={onWorkClick}
              className="px-8 py-4 glassmorphism border border-cyber-purple/40 hover:border-neon-purple text-gray-200 hover:text-white font-bold tracking-widest flex items-center justify-center gap-2 rounded transition-all duration-300 text-sm cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#A855F7]" />
              VIEW OUR WORK
            </button>
          </div>

          {/* Trust Footprint Anchor / Nigerian Context */}
          <div className="mt-12 flex flex-wrap items-center gap-6 text-xs text-gray-500 font-mono border-t border-white/5 pt-8">
            <span className="flex items-center gap-1.5 grayscale opacity-70">
              <Code className="w-4 h-4 text-primary" /> Active React TS Engine
            </span>
            <span className="flex items-center gap-1.5 grayscale opacity-70">
              <Activity className="w-4 h-4 text-emerald-500" /> Web3, REST, & SQL Systems
            </span>
            <span className="flex items-center gap-1.5 grayscale opacity-70 font-sans">
              📍 Lagos, Nigeria // COOU Certified
            </span>
          </div>
        </motion.div>

        {/* Right Side Holo Mockup Graphic Column */}
        <motion.div 
          className="lg:col-span-5 hidden lg:block relative"
          initial={{ opacity: 0, scale: 0.9, rotateY: 10 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1, delay: 0.1, ease: 'easeOut' }}
        >
          {/* Glassmorphic Cyber Device Mockup Container */}
          <div className="relative z-10 glassmorphism rounded-lg border border-cyber-purple/30 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)] animate-hologram">
            {/* Hologram header controls */}
            <div className="flex items-center justify-between border-b border-cyber-purple/20 pb-3 mb-4 text-[10px] font-mono tracking-wider text-gray-400">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
              </div>
              <div className="text-[#A855F7] flex items-center gap-1">
                <Terminal className="w-3 h-3 text-[#A855F7]" /> SYS_MONITOR_v2.0
              </div>
            </div>

            {/* Dashboard Mockup Grid Content */}
            <div className="space-y-4">
              {/* Telemetry Panel */}
              <div className="p-3.5 bg-black/60 border border-cyber-purple/15 rounded flex items-center justify-between">
                <div>
                  <div className="text-[9px] text-gray-400 font-mono uppercase">Operational Latency</div>
                  <div className="text-xl font-mono font-bold text-white tracking-widest mt-1">11.4 ms</div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] text-gray-400 font-mono uppercase">Cloud Uplink</div>
                  <div className="text-xs font-mono font-bold text-emerald-400 mt-1 flex items-center justify-end gap-1">
                    <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-ping"></span> SECURED_STABLE
                  </div>
                </div>
              </div>

              {/* Graphical Network Pulse Sim */}
              <div className="p-3.5 bg-black/40 border border-cyber-purple/10 rounded">
                <div className="text-[9px] text-gray-400 font-mono uppercase mb-2 flex items-center justify-between">
                  <span>DIVWEB Cluster Infrastructure Deployment Flow</span>
                  <span className="text-[#A855F7]">99.8% STABILITY</span>
                </div>
                {/* SVG Visual Simulator */}
                <div className="h-24 bg-black/30 w-full relative border border-cyber-purple/5 rounded overflow-hidden flex items-end">
                  <svg className="absolute inset-0 w-full h-full stroke-cyber-purple/40" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M 0,50 L 10,60 L 20,40 L 30,70 L 40,30 L 50,80 L 60,20 L 70,55 L 80,45 L 90,85 L 100,50" fill="none" strokeWidth="2" />
                    <path d="M 0,50 L 10,60 L 20,40 L 30,70 L 40,30 L 50,80 L 60,20 L 70,55 L 80,45 L 90,85 L 100,50 L 100,100 L 0,100 Z" fill="url(#purpleGlow)" opacity="0.15" />
                    <defs>
                      <linearGradient id="purpleGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="transparent" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute top-2 right-2 text-[10px] font-mono px-1 bg-cyber-purple/10 border border-cyber-purple/30 text-[#A855F7] rounded animate-pulse">
                    Live Telemetry
                  </div>
                </div>
              </div>

              {/* Modular metrics row */}
              <div className="grid grid-cols-2 gap-3 font-mono text-center">
                <div className="p-2.5 bg-black/50 border border-cyber-purple/10 rounded">
                  <div className="text-[8px] text-gray-400 uppercase">Engine Kernels</div>
                  <div className="text-sm font-bold text-white mt-1">Docker v4.1</div>
                </div>
                <div className="p-2.5 bg-black/50 border border-cyber-purple/10 rounded">
                  <div className="text-[8px] text-gray-400 uppercase">Server Regions</div>
                  <div className="text-sm font-bold text-[#A855F7] mt-1">Lagos / EU-W</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Floating absolute rings */}
          <div className="absolute -bottom-6 -left-6 z-0 w-32 h-32 rounded-full border border-cyber-purple/20 animate-spin opacity-40" />
          <div className="absolute -top-6 -right-6 z-0 w-24 h-24 rounded-full border border-[#A855F7]/20 border-dashed animate-pulse opacity-40" />
        </motion.div>

      </div>
    </section>
  );
}
