import { useState, useEffect } from 'react';
import { Terminal, Shield, Menu, X, Cpu } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  setActiveSection: (sec: string) => void;
  onAdminClick: () => void;
}

export default function Navbar({ activeSection, setActiveSection, onAdminClick }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toISOString().substring(11, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'hero', name: 'OVERVIEW' },
    { id: 'about', name: 'ORGANIZATION' },
    { id: 'portfolio', name: 'PORTFOLIO' },
    { id: 'services', name: 'capabilities' },
    { id: 'booking', name: 'ONBOARDING' },
  ];

  const handleScrollTo = (sectionId: string) => {
    setActiveSection(sectionId);
    setIsOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full glassmorphism border-b border-cyber-purple/20 shadow-lg px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo and Brand */}
        <div 
          onClick={() => handleScrollTo('hero')} 
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="relative p-1.5 bg-cyber-purple/10 rounded border border-cyber-purple/30 group-hover:border-neon-purple/80 transition-all duration-300">
            <Cpu className="w-5 h-5 text-cyber-purple group-hover:text-neon-purple group-hover:rotate-45 transition-all duration-500" />
            <span className="absolute -top-1 -right-1 flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-purple opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-neon-purple"></span>
            </span>
          </div>
          <div>
            <div className="font-display font-bold tracking-wider text-white flex items-center gap-1.5 text-base lg:text-lg">
              DIVWEB <span className="text-cyber-purple tracking-widest text-[#A855F7] font-semibold text-xs py-0.5 px-1.5 bg-cyber-purple/10 rounded border border-cyber-purple/30">ENGINEERING</span>
            </div>
            <div className="text-[9px] font-mono text-gray-400 tracking-wider">NIGERIA // DIGITAL SOLUTIONS // DEPLOY_ACTIVE</div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1.5 font-mono text-xs">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleScrollTo(item.id)}
              className={`px-3.5 py-1.5 rounded tracking-widest transition-all uppercase duration-200 cursor-pointer ${
                activeSection === item.id
                  ? 'bg-cyber-purple/20 text-[#A855F7] border border-cyber-purple/30 shadow-[0_0_15px_rgba(139,92,246,0.15)] font-semibold'
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              /{item.name}
            </button>
          ))}
          <button
            onClick={onAdminClick}
            className="ml-3 px-4 py-1.5 border border-[#A855F7] hover:bg-[#8B5CF6]/10 text-white rounded font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all duration-300 shadow-[0_0_12px_rgba(168,85,247,0.2)] hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]"
          >
            <Terminal className="w-3.5 h-3.5 text-[#A855F7] animate-pulse" />
            Live Console
          </button>
        </div>

        {/* System telemetry & Ticker info */}
        <div className="hidden lg:flex items-center gap-4 border-l border-white/10 pl-4 font-mono text-[10px]">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-green-400" />
            <span className="text-gray-400">STATUS:</span>
            <span className="text-green-400 font-semibold tracking-widest">SYS_SECURE</span>
          </div>
          <div className="text-gray-400 border-l border-white/10 pl-4">
            CLOCK: <span className="text-white tracking-widest font-semibold">{currentTime}</span>
          </div>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={onAdminClick}
            className="p-1.5 mr-1 border border-cyber-purple/40 bg-cyber-purple/10 text-white rounded transition-all cursor-pointer"
            title="Open Console"
          >
            <Terminal className="w-4 h-4 text-[#A855F7]" />
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden mt-3 px-2 pt-2 pb-4 bg-[#0a0a0c]/98 border-t border-cyber-purple/20 flex flex-col gap-2 font-mono text-xs">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleScrollTo(item.id)}
              className={`w-full text-left py-2.5 px-4 rounded tracking-widest uppercase transition-colors ${
                activeSection === item.id
                  ? 'bg-cyber-purple/20 text-[#A855F7] border border-cyber-purple/30 font-semibold'
                  : 'text-gray-300 hover:bg-white/5'
              }`}
            >
              /{item.name}
            </button>
          ))}
          <div className="flex items-center justify-between border-t border-white/10 mt-2 pt-3 px-3 text-[10px] text-gray-400">
            <span className="flex items-center gap-1 text-green-400 font-semibold">
              <Shield className="w-3.5 h-3.5" /> SYS_ACTIVE
            </span>
            <span>{currentTime}</span>
          </div>
        </div>
      )}
    </nav>
  );
}
