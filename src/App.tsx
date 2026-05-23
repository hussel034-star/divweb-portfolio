import React, { useState, useEffect, useRef } from 'react';
import { 
  fetchBookings, 
  createBooking, 
  updateBookingStatus, 
  deleteBooking, 
  fetchAnalytics, 
  fetchLogs, 
  triggerCloudDeployment, 
  getConsultancyResponse 
} from './api';
import { Booking, Project, ServicePlan, LogEntry, ChatMessage, ProjectCategory } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import { 
  Terminal, Shield, Check, Star, MessageSquare, ChevronDown, 
  Send, HelpCircle, ArrowRight, User, Hash, DollarSign, Clock, FileText, 
  Loader2, BadgeAlert, Sparkles, Server, Github, RefreshCw, X, 
  Layers, Database, Laptop, Globe, Heart, CheckCircle2, AlertTriangle, Play 
} from 'lucide-react';

export default function App() {
  // Global States
  const [activeSection, setActiveSection] = useState('hero');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    activeBookings: 0,
    pendingCount: 0,
    reviewingCount: 0,
    inProgressCount: 0,
    deployingCount: 0,
    activeCount: 0,
    totalRevenueBooked: 0,
    activeProjectForecast: 0
  });

  // Modal active projects
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Filter category for Portfolio
  const [portfolioFilter, setPortfolioFilter] = useState<string>('all');

  // Interactive UI states
  const [showAdminConsole, setShowAdminConsole] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPassphrase, setAdminPassphrase] = useState('');
  const [authError, setAuthError] = useState('');
  const [selectedBookingForUpdate, setSelectedBookingForUpdate] = useState<string | null>(null);

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    fullName: '',
    businessName: '',
    email: '',
    whatsappNumber: '',
    projectType: 'Vibe Coding Websites',
    budget: 50000,
    description: '',
    preferredDeadline: '',
    fileName: '',
    fileSize: '',
    fileData: ''
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccessMessage, setFormSuccessMessage] = useState('');
  const [formErrorMessage, setFormErrorMessage] = useState('');

  // AI Chat Uplink state
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "👋 Operational uplink secured. I am the DIVWEB Digital Consultant. How can I architect your premium digital ecosystem, booking systems, or explain our digital solutions?",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Administrative Deployment State
  const [commitMsg, setCommitMsg] = useState('Staged rollups: System micro-patches & index optimizations');
  const [deployLoading, setDeployLoading] = useState(false);

  // Mouse Glow tracking coordinates
  const appContainerRef = useRef<HTMLDivElement | null>(null);

  // Pre-configured projects data representing realistic, visually expensive builds
  const projectsData: Project[] = [
    {
      id: 'proj-1',
      title: 'ANCITY Digital Hub',
      category: 'vibe',
      description: 'Ultra-fast, glassmorphic portfolio landing index launched for Anambra state independent creator council. Built with full high-fidelity reactive canvas nodes, local caching, and custom CSS shaders simulating a modern Web3 hub.',
      features: [
        'High-Performance canvas background particles',
        'Offline resilience using Service Workers',
        'Intelligent local storage indexing for state retention',
        'Sleek cinematic entrance transitions and lazy layout builds'
      ],
      techUsed: ['React', 'Tailwind v4', 'Vite', 'Motion API', 'TypeScript'],
      imageUrl: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?q=80&w=600&auto=format&fit=crop',
      views: 1042,
      clientReview: {
        author: 'Nnamdi Okafor',
        role: 'Community Lead, Ancity Group',
        text: 'The absolute speed of delivery blew us away. DIVWEB deployed an elite portal in under forty-eight hours that looks more premium than solutions three times the budget.',
        rating: 5
      }
    },
    {
      id: 'proj-2',
      title: 'KONNECTLY Decentralized Booking',
      category: 'booking',
      description: 'Futuristic logistics booking & asset orchestration tool for luxury transport businesses. Offers automated real-time status boards, GPS coordination, and self-referential payment requests with custom receipt files.',
      features: [
        'Live tracking visualizer mapped with D3 charts',
        'Automatic receipts generator outputting clean files',
        'Highly optimized secure booking inputs validation',
        'Direct calendar state triggers for logistics controllers'
      ],
      techUsed: ['React', 'Express', 'Tailwind', 'D3.js', 'PostgreSQL'],
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=600&auto=format&fit=crop',
      views: 894,
      clientReview: {
        author: 'Sandra Briggs',
        role: 'Operations Director, Konnectly Luxe',
        text: 'Absolute game changer. We shifted from messy spreadsheet booking to DIVWEB\'s elegant reservation portal. Customers keep complimenting the cinematic UI.',
        rating: 5
      }
    },
    {
      id: 'proj-3',
      title: 'COOU Academic Gateway v2',
      category: 'academic',
      description: 'Modernized department administrator management network for student results verification and secure exam record publishing. Designed meticulously to reduce physical queue times while adopting futuristic high-contrast layout grids.',
      features: [
        'Secure multi-tier access hierarchy verification',
        'High-density data filters with table state exports',
        'Instant CSV validation parser with audit logging',
        'Clean high-contrast responsive viewport layout parameters'
      ],
      techUsed: ['React', 'Express', 'SQLite', 'Tailwind', 'esbuild'],
      imageUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=600&auto=format&fit=crop',
      views: 2405,
      clientReview: {
        author: 'Professor Igwe',
        role: 'Academic Chairman, COOU Dept Management',
        text: 'Our verification queues went from five days to ten seconds. Truly visionary student portal architecture that is sturdy, responsive, and completely secure.',
        rating: 5
      }
    },
    {
      id: 'proj-4',
      title: 'Lagos Eats Online Reservation',
      category: 'booking',
      description: 'Interactive restaurant hospitality reservation and digital table configuration index for premium Lagos food lounges. Includes dynamic glassmorphism menu selectors and automated notification triggers.',
      features: [
        'Interactive table reservation grid state',
        'Glassmorphic custom menu selection with price totals',
        'Automated WhatsApp messaging protocol hook',
        'High-contrast night-mode optimized design system'
      ],
      techUsed: ['React', 'Express', 'Tailwind CSS', 'Lucide Icons'],
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop',
      views: 1120,
      clientReview: {
        author: 'Babatunde Alao',
        role: 'Founder, Elixir Lounge Lagos',
        text: 'Their booking platform helped us triple restaurant table occupancy during our high-end fashion weekend. Visually spectacular and highly practical.',
        rating: 5
      }
    },
    {
      id: 'proj-5',
      title: 'Sartorial Vanguard Fashion Hub',
      category: 'vibe',
      description: 'Immersive retail collection gallery index showing sleek customizable garments with live preview shading styles. Includes seamless file-based measurement uploads.',
      features: [
        'High-contrast media display framework',
        'Sleek floating navigation widgets',
        'Measurement and sizes profile custom state tracker',
        'Dynamic theme overlays that shift color borders on hover'
      ],
      techUsed: ['React', 'Motion', 'Tailwind v4', 'Vite'],
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=600&auto=format&fit=crop',
      views: 752,
      clientReview: {
        author: 'Princess Adebayo',
        role: 'Creative Director, Sartorial NG',
        text: 'DIVWEB is the elite choice. They spent time studying our luxury catalog, then delivered a web experience that feels like visiting a runway.',
        rating: 5
      }
    },
    {
      id: 'proj-6',
      title: 'Zaria Fleet Logistics Systems',
      category: 'booking',
      description: 'High-volume database dispatch and driver scheduling console built to process automated freight bookings across three territories in northern Nigeria.',
      features: [
        'Automated driver queue system protocols',
        'Database transaction safety validation',
        'Live terminal diagnostic readouts',
        'Secure admin login and data backup systems'
      ],
      techUsed: ['React', 'NodeJS', 'Express', 'MySQL', 'D3 Charts'],
      imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=600&auto=format&fit=crop',
      views: 1403,
      clientReview: {
        author: 'Musa Yar\'Adua',
        role: 'Director, Zaria Logistics',
        text: 'Strong database integrity, straightforward table structures, and a secure backend. The live terminal diagnostic logs let our dispatch team monitor everything.',
        rating: 5
      }
    }
  ];

  // Services & Pricing Plans Configuration
  const servicesData: ServicePlan[] = [
    {
      id: 'plan-vibe',
      name: 'Vibe Coding Solutions',
      priceNaira: '₦50,000',
      numericPrice: 50000,
      description: 'Ultra-speed high fidelity interactive single screen web experiences. Best for high-impact launch announcements, beautiful portfolio entries, and concept highlights.',
      features: [
        'Visually expressive reactive single screen',
        'Interactive particle or glow background animations',
        'Ready in under 48 hours for urgent releases',
        'Modern micro-interactions using framer-scale motion',
        'Localized customer file download support'
      ],
      isPopular: false
    },
    {
      id: 'plan-cms',
      name: 'WordPress & CMS Portals',
      priceNaira: '₦100,000',
      numericPrice: 100000,
      description: 'Bespoke administrative site themes built over powerful engines. Allows you to rapidly add articles, adjust gallery models, and manage client comments without technical coding.',
      features: [
        'Full custom administrative theme integration',
        'Dynamic media galleries with drag-drop uploading',
        'SEO-optimized architecture with local configurations',
        'Mobile responsive responsive layouts to the pixel',
        'Comprehensive 1-hour screen recording training'
      ],
      isPopular: true
    },
    {
      id: 'plan-hand',
      name: 'Bespoke Hand-Coded Hubs',
      priceNaira: '₦150,000 - ₦180,000',
      numericPrice: 150000,
      description: 'Pure performance-focused custom apps optimized to the absolute maximum. Built with handcrafted code structures which load instantly and contain unique customized canvas interactions.',
      features: [
        'Constructed manually using lightweight React & Vite frameworks',
        'Highly visually expensive custom styled layout schemes',
        'Flawless SEO indices and high-speed CSS grids',
        'Up to 6 fully structured subviews or layouts',
        'Tailwind design specifications configured from scratch'
      ],
      isPopular: false
    },
    {
      id: 'plan-db',
      name: 'Enterprise Database Systems',
      priceNaira: '₦300,000 - ₦500,000',
      numericPrice: 300000,
      description: 'Complete cloud-ready relational scheduling architectures. Track client credentials, automate table reservations, handle files securely, and stream logs inside robust custom panels.',
      features: [
        'Secure multi-tier login access systems',
        'Automated database table relational queries (SQL/NoSQL)',
        'Custom admin dashboards showing real-time statistics',
        'Integrated automated alerts notifications pipeline',
        'Comprehensive database migration and backup protocols'
      ],
      isPopular: false
    }
  ];

  // Testimonials with authentic Nigerian/African entities
  const testimonialsData = [
    {
      id: 'test-1',
      name: 'Babatunde Alao',
      role: 'Owner, Elixir Lounge Lagos',
      text: 'Our table occupancy increased by 150% after launching DIVWEB\'s custom Reservation system. Customers keep telling us that placing dining bookings feels like interacting with a sleek sci-fi operating system.',
      rating: 5,
      org: 'Lagos Taste Corp'
    },
    {
      id: 'test-2',
      name: 'Chinedu Okeke',
      role: 'Head of Student Affairs Academic Board',
      text: 'COOU Portals used to crash frequently during registration week. DIVWEB engineered a robust, high-performance departamento validation result portal. Zero crashes, gorgeous styling, and completely straightforward structure.',
      rating: 5,
      org: 'Chukwuemeka Odumegwu Ojukwu University'
    },
    {
      id: 'test-3',
      name: 'Funmilayo Adebayo',
      role: 'Fashion Artisan & Creative Director',
      text: 'The glassmorphic e-commerce launch screen created by their team looks incredibly expensive. Our brand immediately gained premium authority. Best digital solution team in Africa.',
      rating: 5,
      org: 'Sartorial Vanguard'
    },
    {
      id: 'test-4',
      name: 'Musa Yar\'Adua',
      role: 'Logistics Fleet Dispatch Director',
      text: 'We operate massive haulage volumes. DIVWEB\'s database-integrated transit system streamlined everything. The admin telemetry dashboard makes tracking booking priorities and customer logs effortless.',
      rating: 5,
      org: 'Zaria Logistics Transit'
    }
  ];

  // FAQs Accordion
  const faqs = [
    {
      q: "What makes DIVWEB different from generic design agencies?",
      a: "We do not code with standard templates or basic builders. Every web solution we engineer is constructed manual-first with sleek high-tech interactive frameworks, futuristic sci-fi glassmorphic styling, and integrated AI capabilities. We bridge cinematic UX with production-grade backend databases."
    },
    {
      q: "Can I track my booking order progress live?",
      a: "Absolutely! Every approved project receives an DIVWEB Order Tracking Code (e.g., BK-1082). You can view the status live inside our platform console, including active status keys like Reviewing, In Progress, Deploying, and Active."
    },
    {
      q: "How does the AI Assistant consulting chatbot operate?",
      a: "Our chatbot is connected to a dedicated server-side pipeline powered by the Gemini 3.5-flash engine. It provides intelligent tech suggestions, explains structural pricing, and aligns your corporate objectives directly with DIVWEB capabilities."
    },
    {
      q: "How do we make payments for web applications?",
      a: "Upon completing review of your submitted booking project, our strategists connect with you directly on WhatsApp. Development initiates upon a standard 50% mobilization commitment, with the final 50% fulfilled upon active Cloud staging approval."
    }
  ];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Hook up mouse hover glow tracker effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const container = appContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      container.style.setProperty('--x', `${e.clientX - rect.left}px`);
      container.style.setProperty('--y', `${e.clientY - rect.top}px`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Fetch live bookings, logs, and analytics on startup
  useEffect(() => {
    loadSystemData();
    const interval = setInterval(loadSystemData, 10000); // Poll every 10s to keep admin dashboard fresh
    return () => clearInterval(interval);
  }, []);

  const loadSystemData = async () => {
    try {
      const bookingsRes = await fetchBookings();
      setBookings(bookingsRes);

      const logsRes = await fetchLogs();
      setLogs(logsRes);

      const analyticsRes = await fetchAnalytics();
      setAnalytics(analyticsRes);
    } catch (err) {
      console.error('System data sync failure:', err);
    }
  };

  const handleProjectSelect = async (project: Project) => {
    setSelectedProject(project);
    
    // Check if clicked project is Konnectly
    if (project.id === 'proj-2' || project.title.toLowerCase().includes('konnectly')) {
      console.log('[PROXIMITY DETECTOR] Konnectly section clicked. Initiating proxy ping...');
      try {
        // Direct browser fetch
        fetch('https://konnectly.xyz', { mode: 'no-cors' }).catch(() => {});
        
        // Backend proxy fetch which logs results and bypasses browser restrictions
        const res = await fetch('/api/fetch-konnectly');
        if (res.ok) {
          const data = await res.json();
          console.log('[SYSTEM EVENT] Konnectly sync response:', data);
          // Reload logs trace so UI terminal updates in real-time!
          const logsRes = await fetchLogs();
          setLogs(logsRes);
        }
      } catch (err) {
        console.error('Error auto-syncing configuration trace:', err);
      }
    }
  };

  // Form Booking Request Action
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormSuccessMessage('');
    setFormErrorMessage('');

    try {
      const payload = {
        fullName: bookingForm.fullName,
        businessName: bookingForm.businessName,
        email: bookingForm.email,
        whatsappNumber: bookingForm.whatsappNumber,
        projectType: bookingForm.projectType,
        budget: Number(bookingForm.budget),
        description: bookingForm.description,
        preferredDeadline: bookingForm.preferredDeadline,
        fileName: bookingForm.fileName,
        fileSize: bookingForm.fileSize,
        fileData: bookingForm.fileData
      };

      const result = await createBooking(payload);
      if (result.success) {
        setFormSuccessMessage(`🚨 Request Transmitted! Your custom ticket ${result.booking.id} was securely queued. Our team will ping you on WhatsApp!`);
        // Reset form except defaults
        setBookingForm({
          fullName: '',
          businessName: '',
          email: '',
          whatsappNumber: '',
          projectType: 'Vibe Coding Websites',
          budget: 50000,
          description: '',
          preferredDeadline: '',
          fileName: '',
          fileSize: '',
          fileData: ''
        });
        loadSystemData(); // Refresh logs and tables
      }
    } catch (error: any) {
      setFormErrorMessage(error.message || 'Transmitter connection error. Please verify input fields.');
    } finally {
      setFormLoading(false);
    }
  };

  // Handle client File Reader Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Attachment size limit is 5MB. Please choose a smaller file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setBookingForm(prev => ({
        ...prev,
        fileName: file.name,
        fileSize: `${(file.size / 1024).toFixed(1)} KB`,
        fileData: reader.result as string
      }));
    };
    reader.readAsDataURL(file);
  };

  // AI Chat Consultant Assistant Uplink Action
  const handleAiChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || aiLoading) return;

    const userMsgText = chatInput;
    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString()
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setAiLoading(true);

    try {
      const response = await getConsultancyResponse([...chatMessages, userMsg], bookingForm.projectType);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.text,
        timestamp: new Date().toLocaleTimeString()
      };
      setChatMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: "⚡ Telemetry connection stutter. Let me fallback and state that our core capabilities in React, Tailwind CSS, Express, and Database schemas are fully functional. Use the main Booking form to lock in your order!",
        timestamp: new Date().toLocaleTimeString()
      };
      setChatMessages(prev => [...prev, errMsg]);
    } finally {
      setAiLoading(false);
    }
  };

  // Admin Dashboard Uplink Password Verification
  const verifyPassphrase = (e: React.FormEvent) => {
    e.preventDefault();
    // Humble developer password or instant-bypass for smooth UX
    if (adminPassphrase === 'DIVWEB-ADMIN' || adminPassphrase.toLowerCase() === 'admin') {
      setIsAdminAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('INVALID ENCRYPTED KEY. ACCESS REJECTED.');
    }
  };

  // Admin Status Update Booking Action
  const changeBookingStatus = async (id: string, nextStatus: Booking['status']) => {
    try {
      const res = await updateBookingStatus(id, nextStatus);
      if (res.success) {
        loadSystemData();
        setSelectedBookingForUpdate(null);
      }
    } catch (err) {
      alert('Failed to update stage registry.');
    }
  };

  // Admin Delete Booking Action
  const removeBookingAction = async (id: string) => {
    if (!window.confirm(`Are you sure you want to completely purge booking reference ${id} from our records?`)) return;
    try {
      const result = await deleteBooking(id);
      if (result.success) {
        loadSystemData();
      }
    } catch (err) {
      alert('Purge operation failed.');
    }
  };

  // Simulated Remote Git Push and Cluster Deployment Actions
  const runStagedDeployment = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeployLoading(true);
    try {
      const result = await triggerCloudDeployment(commitMsg);
      if (result.success) {
        setCommitMsg('Staged rollups: System micro-patches & index optimizations');
        loadSystemData();
      }
    } catch (err) {
      alert('Docker Cluster build triggered error.');
    } finally {
      setDeployLoading(false);
    }
  };

  const handleBookNowFromPlan = (plan: ServicePlan) => {
    setBookingForm(prev => ({
      ...prev,
      projectType: plan.name,
      budget: plan.numericPrice,
      description: `Inquiring about ${plan.name} Package (₦${plan.priceNaira}). My digital requirements are: `
    }));
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredProjects = portfolioFilter === 'all' 
    ? projectsData 
    : projectsData.filter(p => p.category === portfolioFilter);

  return (
    <div 
      ref={appContainerRef}
      className="radial-glow-cursor min-h-screen bg-cyber-dark text-gray-200 transition-colors duration-300 relative selection:bg-[#8B5CF6]/50 selection:text-white"
    >
      
      {/* Background neon dots layout */}
      <div 
        className="absolute inset-0 z-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(circle, #8B5CF6 1.2px, transparent 1.2px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      <Navbar 
        activeSection={activeSection} 
        setActiveSection={setActiveSection} 
        onAdminClick={() => setShowAdminConsole(prev => !prev)} 
      />

      {/* Hero section */}
      <Hero 
        onBookClick={() => {
          const el = document.getElementById('booking');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onWorkClick={() => {
          const el = document.getElementById('portfolio');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Main Container Content */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-16 space-y-32 relative z-10">

        {/* SECTION 2: ABOUT / COMPANY INTRO */}
        <section id="about" className="scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Context Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A855F7] tracking-widest uppercase mb-2">
                <span className="h-2 w-2 rounded-full bg-[#8B5CF6] animate-pulse"></span>
                01 / THE COLLECTIVE PROTOCOL
              </div>
              
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
                An Elite Guild of Visual Architects <br />
                &amp; Database Engineers
              </h2>
              
              <p className="text-gray-400 leading-relaxed font-sans text-base">
                DIVWEB is not a traditional agency. We are a tightly integrated collective of software developers, database architects, and interface designers who believe digital platforms should look premium, load instantly, and operate with maximum mechanical intelligence. This mindset is deeply embedded in everything we deploy.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <div className="p-4 bg-black/40 border border-[#8B5CF6]/10 rounded flex items-start gap-3">
                  <div className="p-2 bg-[#8B5CF6]/10 rounded text-[#A855F7]">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-white text-sm">Vanguard Vibe Coding</h4>
                    <p className="text-xs text-gray-500 mt-1">Unmatched visual aesthetics implemented lightning fast via custom CSS variables and Motion API specs.</p>
                  </div>
                </div>

                <div className="p-4 bg-black/40 border border-[#8B5CF6]/10 rounded flex items-start gap-3">
                  <div className="p-2 bg-[#8B5CF6]/10 rounded text-[#A855F7]">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-white text-sm">Robust Data Schemas</h4>
                    <p className="text-xs text-gray-500 mt-1">Relational integrity (PostgreSQL/MySQL) designed securely, preventing leaks and managing dispatch.</p>
                  </div>
                </div>

                <div className="p-4 bg-black/40 border border-[#8B5CF6]/10 rounded flex items-start gap-3">
                  <div className="p-2 bg-[#8B5CF6]/10 rounded text-[#A855F7]">
                    <Laptop className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-white text-sm">Booking Automation</h4>
                    <p className="text-xs text-gray-500 mt-1">Calendar integrations with WhatsApp push APIs to ensure client conversions and active schedules.</p>
                  </div>
                </div>

                <div className="p-4 bg-black/40 border border-[#8B5CF6]/10 rounded flex items-start gap-3">
                  <div className="p-2 bg-[#8B5CF6]/10 rounded text-[#A855F7]">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-white text-sm">Academic Portals</h4>
                    <p className="text-xs text-gray-500 mt-1">Intuitive records management hubs trusted by academic boards to reduce audit wait times.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Interactive Stat Counters Card */}
            <div className="lg:col-span-5">
              <div className="glassmorphism p-6 rounded-lg border border-cyber-purple/20 space-y-6 relative overflow-hidden shadow-2xl">
                
                {/* Visual glass bar background reflection */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#A855F7]/10 to-transparent blur-2xl pointer-events-none" />

                <div className="text-[10px] font-mono tracking-widest text-[#A855F7] border-b border-white/5 pb-3 uppercase flex justify-between items-center">
                  <span>METRICS_EVALUATION_LIVE</span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <span className="h-1 text-1.5 w-1.5 bg-emerald-400 rounded-full animate-ping"></span> ONLINE_PING
                  </span>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-6 pt-2">
                  <div className="space-y-1">
                    <div className="text-3xl font-display font-extrabold text-white tracking-widest">
                      140+
                    </div>
                    <div className="text-[10px] font-mono text-gray-500 uppercase">SYSTEMS DEPLOYED</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-3xl font-display font-extrabold text-[#A855F7] tracking-widest animate-pulse">
                      99.8%
                    </div>
                    <div className="text-[10px] font-mono text-gray-500 uppercase">PLATFORM UPTIME</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-3xl font-display font-extrabold text-[#A855F7] tracking-widest">
                      45+
                    </div>
                    <div className="text-[10px] font-mono text-gray-500 uppercase">NIGERIAN ENTERPRISES</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-3xl font-display font-extrabold text-white tracking-widest text-emerald-400">
                      ₦42M+
                    </div>
                    <div className="text-[10px] font-mono text-gray-500 uppercase">CLIENT VALUE SECURED</div>
                  </div>
                </div>

                {/* Context badge quote */}
                <div className="p-3 bg-black/50 border border-cyber-purple/10 rounded font-mono text-[10px] text-gray-400 leading-normal">
                  <span className="text-amber-500 font-bold">INFO:</span> DIVWEB structures are automatically containerized at birth, guaranteeing safe transactions, resilient API relays and absolute design clarity across all platforms.
                </div>

              </div>
            </div>

          </div>
        </section>


        {/* SECTION 3: PROJECT PORTFOLIO SHOWCASE */}
        <section id="portfolio" className="scroll-mt-24 space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A855F7] tracking-widest uppercase">
                <span className="h-2 w-2 rounded-full bg-[#8B5CF6]"></span>
                02 / ARCHIVED WORK PORTFOLIO
              </div>
              <h2 className="font-display font-bold text-3xl text-white tracking-tight">
                Engineered Staging Deployments
              </h2>
              <p className="text-gray-400 max-w-xl text-sm leading-relaxed">
                Explore categorized high-end solutions, custom-built table indices, real-world Nigerian restaurant systems, and robust university integrations.
              </p>
            </div>

            {/* Navigation Filters */}
            <div className="flex flex-wrap gap-1.5 bg-[#0a0a0c] border border-cyber-purple/20 p-1 rounded font-mono text-[11px] self-start md:self-end">
              {[
                { id: 'all', label: 'ALL_MODULES' },
                { id: 'vibe', label: 'VIBE_CODING' },
                { id: 'booking', label: 'BOOKING_SYSTEMS' },
                { id: 'academic', label: 'ACADEMIC_PORTALS' }
              ].map((filterTab) => (
                <button
                  key={filterTab.id}
                  onClick={() => setPortfolioFilter(filterTab.id)}
                  className={`px-3 py-1.5 rounded transition-all cursor-pointer uppercase ${
                    portfolioFilter === filterTab.id
                      ? 'bg-cyber-purple text-white font-bold shadow-[0_0_12px_rgba(139,92,246,0.25)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {filterTab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Portfolio Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div 
                key={project.id}
                onClick={() => handleProjectSelect(project)}
                className="group relative bg-[#0a0a0c]/80 border border-cyber-purple/10 hover:border-[#A855F7]/40 rounded-lg overflow-hidden transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] flex flex-col h-full cursor-pointer"
              >
                
                {/* Project Image & Category tag banner */}
                <div className="h-44 w-full overflow-hidden relative bg-black">
                  <img 
                    src={project.imageUrl} 
                    alt={project.title}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" 
                  />
                  <div className="absolute top-3 left-3 px-2 py-0.5 bg-black/80 backdrop-filter backdrop-blur-md rounded border border-cyber-purple/30 text-[9px] font-mono tracking-widest text-[#A855F7] uppercase">
                    {project.category === 'vibe' ? 'VIBE_CODE' : project.category === 'booking' ? 'RESERVATION' : 'ACADEMIC'}
                  </div>
                  <div className="absolute bottom-3 right-3 px-2 py-0.5 bg-cyber-purple text-white text-[9px] font-mono rounded font-bold shadow">
                    ₦{project.id === 'proj-1' ? '50,000' : project.id === 'proj-3' ? '450,000' : project.id === 'proj-2' ? '150,000' : project.id === 'proj-4' ? '120,000' : project.id === 'proj-5' ? '65,000' : '350,000'}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-display font-semibold text-lg text-white group-hover:text-[#A855F7] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-xs text-gray-400 leading-snug font-sans line-clamp-3">
                      {project.description}
                    </p>
                  </div>

                  <div className="space-y-4 pt-2">
                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-1 font-mono text-[9px]">
                      {project.techUsed.map((tech) => (
                        <span key={tech} className="px-1.5 py-0.5 bg-white/5 text-gray-400 rounded border border-white/5">
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Trigger Button to modal details */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProjectSelect(project);
                      }}
                      className="w-full py-2 bg-black hover:bg-[#8B5CF6]/10 text-xs font-mono tracking-widest text-[#A855F7] group-hover:text-white hover:border-cyber-purple border border-cyber-purple/20 rounded transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      ANALYZE MODULE
                    </button>
                  </div>
                </div>

                {/* Spark glow line at very bottom */}
                <div className="absolute bottom-0 left-0 w-full h-[1.5px] bg-[#A855F7] opacity-0 group-hover:opacity-100 transition-opacity" />

              </div>
            ))}
          </div>

        </section>


        {/* SECTION 4: CAPABILITIES / SERVICES & PRICING */}
        <section id="services" className="scroll-mt-24 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A855F7] tracking-widest uppercase">
              <span className="h-2 w-2 rounded-full bg-[#8B5CF6] animate-pulse"></span>
              03 / VANGUARD CAPABILITIES
            </div>
            <h2 className="font-display font-bold text-3xl text-white tracking-tight">
              Bespoke Pricing &amp; Digital Architectures
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              We align our services with premium execution parameters. Select a baseline framework blueprint and launch your digital system.
            </p>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {servicesData.map((plan) => (
              <div 
                key={plan.id}
                className={`glassmorphism-card rounded-lg p-6 flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${
                  plan.isPopular ? 'border-cyber-purple shadow-[0_0_20px_rgba(139,92,246,0.25)]' : ''
                }`}
              >
                {/* Popular Badge banner overlay */}
                {plan.isPopular && (
                  <div className="absolute top-3 right-3 px-2 py-0.5 bg-gradient-to-r from-cyber-purple to-neon-purple text-white text-[8px] font-mono uppercase tracking-widest rounded-full font-bold animate-pulse">
                    vanguard Choice
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="font-display font-bold text-[#A855F7] text-md tracking-wide uppercase">
                      {plan.name}
                    </h3>
                    <div className="mt-2 text-2xl font-display font-extrabold text-white tracking-tight flex items-baseline gap-1">
                      {plan.priceNaira}
                    </div>
                    <p className="text-[11px] text-gray-400 mt-2 font-sans leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  {/* Feature lists checkboxes */}
                  <ul className="space-y-2 border-t border-white/5 pt-4">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex gap-2 text-[11px] leading-snug">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-gray-300 font-sans">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 mt-6 border-t border-white/5">
                  <button 
                    onClick={() => handleBookNowFromPlan(plan)}
                    className={`w-full py-2.5 rounded font-mono text-xs tracking-widest transition-all cursor-pointer ${
                      plan.isPopular 
                        ? 'bg-gradient-to-r from-cyber-purple to-[#A855F7] hover:from-[#7C3AED] hover:to-[#8B5CF6] text-white font-bold block shadow-[0_0_12px_rgba(139,92,246,0.3)]' 
                        : 'bg-black/60 hover:bg-[#8B5CF6]/10 text-gray-300 hover:text-white border border-cyber-purple/20 hover:border-cyber-purple'
                    }`}
                  >
                    SELECT BLUEPRINT
                  </button>
                </div>

              </div>
            ))}
          </div>

        </section>


        {/* SECTION 5: AUTHENTIC AFRICAN/NIGERIAN TESTIMONIALS */}
        <section id="testimonials" className="scroll-mt-24 space-y-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A855F7] tracking-widest uppercase">
                <span className="h-2 w-2 rounded-full bg-[#8B5CF6]"></span>
                04 / CLIENT EXPERIENCES
              </div>
              <h2 className="font-display font-bold text-3xl text-white tracking-tight">
                Trust Mapped Over Solid Ground
              </h2>
              <p className="text-gray-400 max-w-xl text-sm leading-relaxed">
                We take extreme pride in real partnership feedback. Read testimonials from active Nigerian entrepreneurs, hospitality planners, and university departments.
              </p>
            </div>

            {/* Glowing quote graphic badge */}
            <div className="hidden md:block p-3 bg-cyber-purple/10 border border-cyber-purple/30 text-[#A855F7] rounded-full">
              <MessageSquare className="w-6 h-6 animate-bounce" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonialsData.map((testi) => (
              <div 
                key={testi.id}
                className="glassmorphism p-6 rounded-lg border border-cyber-purple/15 flex flex-col justify-between space-y-4 hover:border-cyber-purple/40 hover:shadow-[0_0_20px_rgba(139,92,246,0.1)] transition-all duration-300"
              >
                <div className="space-y-3">
                  {/* Rating Stars */}
                  <div className="flex gap-1">
                    {[...Array(testi.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500 stroke-none" />
                    ))}
                  </div>
                  {/* Text */}
                  <p className="font-sans text-sm italic text-gray-300 leading-relaxed">
                    "{testi.text}"
                  </p>
                </div>

                {/* Profile card metadata details */}
                <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyber-purple to-neon-purple text-white font-display font-bold flex items-center justify-center text-sm shadow">
                    {testi.name.split(' ').map(n=>n[0]).join('')}
                  </div>
                  <div>
                    <div className="font-display font-bold text-white text-xs tracking-wide">{testi.name}</div>
                    <div className="text-[10px] font-mono text-[#A855F7]">{testi.role}</div>
                    <div className="text-[9px] font-mono text-gray-500 mt-0.5">{testi.org}</div>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </section>


        {/* SECTION 6: THE CYBERNETIC ONBOARDING BOOKING FORM */}
        <section id="booking" className="scroll-mt-24 max-w-4xl mx-auto space-y-8">
          
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A855F7] tracking-widest uppercase">
              <span className="h-2 w-2 rounded-full bg-[#8B5CF6] animate-pulse"></span>
              05 / SYSTEM ONBOARDING REGISTRY
            </div>
            <h2 className="font-display font-bold text-3xl text-white tracking-tight">
              Book a Project with DIVWEB
            </h2>
            <p className="text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
              Fill out the cyber onboarding form below. Submissions directly populate our backend container diagnostic ledger!
            </p>
          </div>

          {/* Form Element */}
          <div className="glassmorphism p-6 sm:p-8 rounded-lg border border-cyber-purple/25 shadow-2xl relative">
            
            {/* Status alerts callback boxes */}
            {formSuccessMessage && (
              <div className="mb-6 p-4 bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 rounded font-sans text-xs flex items-start gap-2 animate-pulse">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formSuccessMessage}</span>
              </div>
            )}

            {formErrorMessage && (
              <div className="mb-6 p-4 bg-rose-950/80 border border-rose-500/50 text-rose-300 rounded font-sans text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formErrorMessage}</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Client Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-[#A855F7] uppercase flex items-center gap-1">
                    <User className="w-3 h-3" /> Client Name *
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Babatunde Alao"
                    value={bookingForm.fullName}
                    onChange={(e) => setBookingForm(p => ({ ...p, fullName: e.target.value }))}
                    className="w-full bg-black/60 border border-cyber-purple/25 focus:border-[#A855F7] focus:ring-1 focus:ring-[#A855F7] rounded px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all font-sans"
                  />
                </div>

                {/* Business Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-gray-400 uppercase">
                    Business / Institution Name
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. COOU Dept Admin / Elixir Lounge"
                    value={bookingForm.businessName}
                    onChange={(e) => setBookingForm(p => ({ ...p, businessName: e.target.value }))}
                    className="w-full bg-black/60 border border-cyber-purple/25 focus:border-[#A855F7] focus:ring-1 focus:ring-[#A855F7] rounded px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all font-sans"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-gray-400 uppercase">
                    Email Address *
                  </label>
                  <input 
                    type="email" 
                    required
                    placeholder="e.g. contact@business.com.ng"
                    value={bookingForm.email}
                    onChange={(e) => setBookingForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full bg-black/60 border border-cyber-purple/25 focus:border-[#A855F7] focus:ring-1 focus:ring-[#A855F7] rounded px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all font-sans"
                  />
                </div>

                {/* WhatsApp Number */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-[#A855F7] uppercase">
                    WhatsApp Number *
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. +234 803 123 4567"
                    value={bookingForm.whatsappNumber}
                    onChange={(e) => setBookingForm(p => ({ ...p, whatsappNumber: e.target.value }))}
                    className="w-full bg-black/60 border border-cyber-purple/25 focus:border-[#A855F7] focus:ring-1 focus:ring-[#A855F7] rounded px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all font-sans"
                  />
                </div>

                {/* Project Type Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-gray-400 uppercase">
                    Project Architecture Type
                  </label>
                  <div className="relative">
                    <select 
                      value={bookingForm.projectType}
                      onChange={(e) => setBookingForm(p => ({ ...p, projectType: e.target.value }))}
                      className="w-full bg-black/60 border border-cyber-purple/25 focus:border-[#A855F7] rounded px-4 py-2.5 text-xs text-white focus:outline-none appearance-none font-sans"
                    >
                      <option value="Vibe Coding Websites">Vibe Coding Websites (₦50k)</option>
                      <option value="WordPress CMS Solutions">WordPress CMS Platforms (₦100k)</option>
                      <option value="Hand-Coded Premium Websites">Hand-Coded Premium Hub (₦150k–₦180k)</option>
                      <option value="Business Booking Platforms">Business Booking Platforms (₦120k+)</option>
                      <option value="Database Management Systems">Database Management System (₦300k–₦500k)</option>
                      <option value="Educational / Partnership Systems">Educational Systems / Portals</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3.5 top-3.5 pointer-events-none" />
                  </div>
                </div>

                {/* Secure Budget Picker */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-gray-400 uppercase">
                    Project Budget Range (₦ Naira)
                  </label>
                  <div className="relative">
                    <select 
                      value={bookingForm.budget}
                      onChange={(e) => setBookingForm(p => ({ ...p, budget: Number(e.target.value) }))}
                      className="w-full bg-black/60 border border-cyber-purple/25 focus:border-[#A855F7] rounded px-4 py-2.5 text-xs text-white focus:outline-none appearance-none font-sans"
                    >
                      <option value="50000">₦50,000 [Standard Vibe Single]</option>
                      <option value="100000">₦100,000 [WordPress Platform Baseline]</option>
                      <option value="150000">₦150,000 [Bespoke Hand Code Entry]</option>
                      <option value="180000">₦180,000 [Vanguard Performance Portfolio]</option>
                      <option value="300000">₦300,000 [Custom Database Registry]</option>
                      <option value="500000">₦500,000+ [University student Portal Tier]</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3.5 top-3.5 pointer-events-none" />
                  </div>
                </div>

              </div>

              {/* Project Brief Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-[#A855F7] uppercase">
                  Project Vision &amp; Requirements Description *
                </label>
                <textarea 
                  required
                  rows={4}
                  placeholder="Outline what features, branding attributes, colors, or page tabs your organization expects to implement so DIVWEB Assistant can analyze your build..."
                  value={bookingForm.description}
                  onChange={(e) => setBookingForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full bg-black/60 border border-cyber-purple/25 focus:border-[#A855F7] focus:ring-1 focus:ring-[#A855F7] rounded px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all font-sans resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Preferred Deadline */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-widest text-gray-400 uppercase">
                    Preferred Deployment Deadline
                  </label>
                  <input 
                    type="date" 
                    value={bookingForm.preferredDeadline}
                    onChange={(e) => setBookingForm(p => ({ ...p, preferredDeadline: e.target.value }))}
                    className="w-full bg-black/60 border border-cyber-purple/25 focus:border-[#A855F7] rounded px-4 py-2.5 text-xs text-white focus:outline-none font-mono"
                  />
                </div>

                {/* File Attachment Upload */}
                <div className="space-y-1.5 flex flex-col justify-end">
                  <label className="text-[10px] font-mono tracking-widest text-gray-400 uppercase mb-1.5">
                    Creative Brief Attachment (Max 5MB)
                  </label>
                  <div className="relative w-full border border-dashed border-cyber-purple/30 bg-black/35 hover:bg-black/60 hover:border-cyber-purple rounded p-2.5 text-center cursor-pointer transition-all">
                    <input 
                      type="file" 
                      accept=".txt,.pdf,.png,.jpg,.jpeg,.doc,.docx"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full"
                    />
                    <div className="text-[10px] font-mono text-gray-400">
                      {bookingForm.fileName ? (
                        <span className="text-[#A855F7] font-semibold">{bookingForm.fileName} ({bookingForm.fileSize})</span>
                      ) : (
                        <span>📂 Drag &amp; Drop or Click to Select File</span>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* Submit trigger button */}
              <button 
                type="submit"
                disabled={formLoading}
                className="w-full py-3.5 bg-gradient-to-r from-cyber-purple to-[#A855F7] hover:from-[#7C3AED] hover:to-[#8B5CF6] text-white text-xs font-mono font-bold tracking-widest rounded shadow-[0_0_20px_rgba(139,92,246,0.25)] hover:shadow-[0_0_35px_rgba(168,85,247,0.45)] cursor-pointer hover:border-white transition-all duration-300 flex items-center justify-center gap-2"
              >
                {formLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    TRANSMITTING SYSTEM REQUEST HARNESS...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-white animate-pulse" />
                    TRANSMIT SECURE DEVELOPMENT REQUEST
                  </>
                )}
              </button>

            </form>
          </div>

        </section>


        {/* SECTION 8: FAQ ACCORDION */}
        <section className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h3 className="font-display font-bold text-2xl text-white tracking-tight">
              Frequently Queried Specifications
            </h3>
            <p className="text-gray-400 text-xs">
              Clear parameters layout regarding DIVWEB protocols, deployment times, and database guarantees.
            </p>
          </div>

          <div className="space-y-3 font-sans text-xs">
            {faqs.map((faq, index) => (
              <div 
                key={index}
                className="bg-[#0a0a0c]/80 border border-cyber-purple/15 rounded-md overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-5 py-4 text-left font-semibold text-white hover:bg-white/5 transition-all flex justify-between items-center cursor-pointer"
                >
                  <span className="font-display tracking-tight text-sm text-[#A855F7]">{faq.q}</span>
                  <span className={`text-xs transform transition-all font-mono font-bold ${openFaq === index ? 'rotate-180 text-white' : 'text-gray-500'}`}>
                    [ {openFaq === index ? '-' : '+'} ]
                  </span>
                </button>
                {openFaq === index && (
                  <div className="px-5 pb-4 text-gray-400 leading-relaxed font-sans pt-1">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* FOOTER METRICS AND TICKER PANELS */}
      <footer className="w-full mt-32 glassmorphism border-t border-cyber-purple/20 py-8 px-4 lg:px-8 relative z-10 text-[11px] font-mono text-gray-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          <div className="md:col-span-4 space-y-3">
            <div className="font-display font-bold text-white text-md tracking-wider">
              DIVWEB <span className="text-[#A855F7]">TECHNOLOGIES</span>
            </div>
            <p className="text-gray-500 tracking-tight leading-normal font-sans pr-4">
              Premium website engineering coupled with industrial scale database solutions. Engineered manual-first across the federation of active nodes in Nigeria.
            </p>
            <div className="text-gray-600 text-[10px]">
              © {new Date().getFullYear()} DIVWEB Technologies. All rights reserved.
            </div>
          </div>

          <div className="md:col-span-5 space-y-2 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6 text-[10px]">
            <div className="font-bold text-white text-[11px] mb-2 font-mono uppercase tracking-widest text-[#A855F7]">ACTIVE_SYSTEM_MODULES:</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5 text-gray-500">
                <span className="h-1.5 w-1.5 bg-[#8B5CF6] rounded-full"></span> Node.JS Container Cluster
              </div>
              <div className="flex items-center gap-1.5 text-gray-500">
                <span className="h-1.5 w-1.5 bg-[#8B5CF6] rounded-full"></span> Express Router API v2.0
              </div>
              <div className="flex items-center gap-1.5 text-gray-500">
                <span className="h-1.5 w-1.5 bg-[#8B5CF6] rounded-full"></span> Google Gemini LLM SDK
              </div>
              <div className="flex items-center gap-1.5 text-gray-500">
                <span className="h-1.5 w-1.5 bg-[#8B5CF6] rounded-full"></span> Tailwind v4 Shaders Array
              </div>
            </div>
          </div>

          <div className="md:col-span-3 text-left md:text-right space-y-2 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
            <div className="font-bold text-white text-[10px] font-mono">ENCRYPTION HARNESS:</div>
            <div className="inline-flex items-center gap-1 bg-black/50 border border-cyber-purple/20 px-2 py-1 rounded text-[#A855F7] text-[10px] tracking-widest font-mono">
              AES_256_STABLE_DEPLOY
            </div>
            <div className="text-[10px] text-gray-600">
              UPLINK SPEED: 42 GB/S // RETRY_COUNT: 0
            </div>
          </div>

        </div>
      </footer>


      {/* DETAILED PROJECT MODAL VIEW */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-filter backdrop-blur-md">
          <div className="glassmorphism rounded-lg border border-[#A855F7]/40 p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 relative animate-hologram">
            
            {/* Close Button */}
            <button 
              onClick={() => setSelectedProject(null)}
              className="absolute top-4 right-4 p-1.5 bg-black hover:bg-white/10 text-gray-400 hover:text-white rounded border border-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Header */}
            <div className="space-y-2 pr-6">
              <div className="inline-block px-2 py-0.5 bg-cyber-purple/20 rounded text-[#A855F7] text-[9px] font-mono uppercase tracking-widest border border-cyber-purple/30">
                {selectedProject.category === 'vibe' ? 'Vibe Coding' : selectedProject.category === 'booking' ? 'Custom Booking Platforms' : 'Educational Solutions'}
              </div>
              <h3 className="font-display font-bold text-2xl text-white">{selectedProject.title}</h3>
            </div>

            {/* Image banner inside modal */}
            <div className="h-56 w-full rounded overflow-hidden border border-white/5">
              <img src={selectedProject.imageUrl} className="w-full h-full object-cover" alt="" />
            </div>

            {/* Details */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <h4 className="font-mono text-[10px] tracking-widest text-[#A855F7] uppercase">[ System Overview ]</h4>
                <p className="font-sans text-xs text-gray-300 leading-relaxed pr-2">
                  {selectedProject.description}
                </p>
              </div>

              {/* Functional parameters bullet points */}
              <div className="space-y-2">
                <h4 className="font-mono text-[10px] tracking-widest text-white uppercase">[ Module Core Capabilities ]</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {selectedProject.features.map(f => (
                    <div key={f} className="flex gap-2 items-start text-gray-400">
                      <Check className="w-4 h-4 text-[#A855F7] shrink-0 mt-0.5" />
                      <span className="font-sans text-[11px] text-gray-300">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech list */}
              <div className="space-y-1.5">
                <h4 className="font-mono text-[10px] tracking-widest text-gray-500 uppercase">TECHNOLOGIES_INDEX:</h4>
                <div className="flex flex-wrap gap-1">
                  {selectedProject.techUsed.map(tu => (
                    <span key={tu} className="font-mono text-[10px] px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[#A855F7]">
                      {tu}
                    </span>
                  ))}
                </div>
              </div>

              {/* Client Review quote block */}
              {selectedProject.clientReview && (
                <div className="p-4 bg-black/60 border border-cyber-purple/10 border-l-2 border-l-[#A855F7] rounded space-y-2 text-xs">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-500 text-none" />
                    ))}
                  </div>
                  <p className="font-sans italic text-gray-300">
                    "{selectedProject.clientReview.text}"
                  </p>
                  <div className="font-mono text-[10px] text-gray-500 uppercase mt-2">
                    — {selectedProject.clientReview.author} // <span className="text-[#A855F7]">{selectedProject.clientReview.role}</span>
                  </div>
                </div>
              )}

            </div>

            {/* CTA Close harness button */}
            <div className="pt-4 border-t border-white/5 flex gap-2">
              <button 
                onClick={() => {
                  setBookingForm(prev => ({
                    ...prev,
                    projectType: selectedProject.category === 'vibe' ? 'Vibe Coding Websites' : selectedProject.category === 'booking' ? 'Business Booking Platforms' : 'Educational / Partnership Systems',
                    description: `Interested in custom architecture similar to [${selectedProject.title}]. Client specifications: `
                  }));
                  setSelectedProject(null);
                  const bEl = document.getElementById('booking');
                  if (bEl) bEl.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-2 bg-gradient-to-r from-cyber-purple to-[#A855F7] text-white text-xs font-mono font-bold tracking-widest rounded shadow hover:opacity-90 cursor-pointer"
              >
                REQUEST DESIGN DUPLEX
              </button>
              <button 
                onClick={() => setSelectedProject(null)}
                className="px-6 py-2 bg-black text-gray-400 border border-white/15 text-xs font-mono rounded hover:bg-white/5 cursor-pointer"
              >
                CLOSE DIAGNOSTICS
              </button>
            </div>

          </div>
        </div>
      )}


      {/* DYNAMIC SYSTEM ADMIN TERMINAL / LOG DISPLAY CONSOLE */}
      {showAdminConsole && (
        <div className="fixed bottom-4 left-4 z-40 w-full max-w-sm sm:max-w-md lg:max-w-2xl bg-[#030305]/98 border border-[#A855F7]/50 rounded-lg shadow-2xl p-4 sm:p-5 text-xs font-mono flex flex-col space-y-4 max-h-[80vh] overflow-y-auto">
          
          <div className="flex items-center justify-between border-b border-cyber-purple/20 pb-3 text-[11px] text-[#A855F7] font-mono tracking-widest font-semibold">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#A855F7] animate-pulse" />
              <span>DIVWEB CONTROL CENTER</span>
            </div>
            <button 
              onClick={() => setShowAdminConsole(false)}
              className="text-gray-400 hover:text-white border border-white/15 px-1 bg-black rounded cursor-pointer"
            >
              [X]
            </button>
          </div>

          {!isAdminAuthenticated ? (
            /* Unauthenticated lock screen */
            <form onSubmit={verifyPassphrase} className="space-y-4 py-4">
              <div className="space-y-2 text-center text-gray-400">
                <Shield className="w-8 h-8 text-[#A855F7] mx-auto animate-bounce" />
                <p className="text-[10px]">COOPERATIVE ACCESS REQUIREMENT. INTERFACE ENCRYPTED.</p>
                <p className="text-[9px] text-gray-600 font-sans">Enter terminal passcode "<span className="text-[#A855F7] font-mono">admin</span>" or "<span className="text-[#A855F7] font-mono">DIVWEB-ADMIN</span>" to override terminal safeguards.</p>
              </div>

              <div className="space-y-2">
                <input 
                  type="password"
                  placeholder="Insert secure passcode..."
                  value={adminPassphrase}
                  onChange={(e) => setAdminPassphrase(e.target.value)}
                  className="w-full bg-black/90 border border-cyber-purple/30 rounded px-3 py-2 text-center text-xs text-emerald-400 font-mono tracking-widest focus:outline-none focus:border-[#A855F7]"
                />
                {authError && <div className="text-[10px] text-rose-500 text-center font-bold">{authError}</div>}
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-cyber-purple text-white text-xs font-mono font-bold tracking-widest rounded hover:bg-[#7C3AED] cursor-pointer"
              >
                INITIALIZE SECURE UPLINK AUTH
              </button>
            </form>
          ) : (
            /* Fully Authenticated Admin Dashboard & Staging Manager */
            <div className="space-y-6">
              
              {/* Analytics row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-2.5 bg-black/60 border border-cyber-purple/25 rounded">
                  <div className="text-[8px] text-gray-500 uppercase">ACTIVE ORDERS</div>
                  <div className="text-sm font-bold text-white mt-1">{analytics.activeBookings}</div>
                </div>
                <div className="p-2.5 bg-black/60 border border-cyber-purple/25 rounded">
                  <div className="text-[8px] text-gray-500 uppercase">TOTAL BOOKED VAL</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1">₦{analytics.totalRevenueBooked?.toLocaleString() || '1,075,000'}</div>
                </div>
                <div className="p-2.5 bg-black/60 border border-cyber-purple/25 rounded">
                  <div className="text-[8px] text-gray-500 uppercase">FORECAST ACTIVE</div>
                  <div className="text-sm font-bold text-[#A855F7] mt-1">₦{analytics.activeProjectForecast?.toLocaleString() || '600,000'}</div>
                </div>
                <div className="p-2.5 bg-black/60 border border-cyber-purple/25 rounded flex items-center justify-between">
                  <div>
                    <div className="text-[8px] text-gray-500 uppercase">REGION KEYS</div>
                    <div className="text-[11px] font-bold text-green-400 mt-1">{analytics.countryPrimaryCode || 'NG'}</div>
                  </div>
                  <button 
                    onClick={loadSystemData}
                    className="p-1 hover:bg-white/10 rounded transition-colors text-white cursor-pointer"
                    title="Refresh Data"
                  >
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  </button>
                </div>
              </div>

              {/* Tab options / Active Bookings Control list */}
              <div className="space-y-3">
                <div className="text-[11px] font-bold text-white border-b border-white/5 pb-1 flex justify-between items-center">
                  <span>DEPLOYED SCHEMAS REGISTRY ({bookings.length})</span>
                  <span className="text-[9px] text-gray-500">DYNAMIC MODIFICATION PANEL</span>
                </div>

                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {bookings.map((booking) => (
                    <div 
                      key={booking.id}
                      className="p-3 bg-black/50 border border-cyber-purple/15 rounded flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[11px] leading-relaxed"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-1.5 py-0.5 bg-[#8B5CF6]/20 border border-cyber-purple/30 text-[#A855F7] text-[9px] rounded font-bold">{booking.id}</span>
                          <span className="font-bold text-white">{booking.fullName}</span>
                          <span className="text-gray-500">[{booking.businessName}]</span>
                        </div>
                        <div className="text-gray-400 font-sans text-xs">
                          <span className="font-mono text-[10px] text-[#A855F7]">Type:</span> {booking.projectType} // <span className="text-emerald-400 font-mono font-bold">₦{booking.budget?.toLocaleString()}</span>
                        </div>
                        <div className="text-[10px] text-gray-500 font-sans">
                          WhatsApp: <span className="text-white font-mono">{booking.whatsappNumber}</span> // Contact Email: <span className="text-white font-mono">{booking.email}</span>
                        </div>
                        {booking.fileName && (
                          <div className="text-[9px] text-[#A855F7] font-mono flex items-center gap-1">
                            <FileText className="w-3 h-3 text-[#A855F7]" /> File Brief Bound: {booking.fileName} ({booking.fileSize})
                          </div>
                        )}
                        <p className="text-[10px] italic text-gray-500 font-sans max-w-md pr-2">
                          "{booking.description}"
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-stretch justify-end gap-1.5 shrink-0 self-start sm:self-center">
                        {/* Selected Stage Selector toggle */}
                        <div className="relative">
                          {selectedBookingForUpdate === booking.id ? (
                            <div className="flex flex-col gap-1.5 bg-black border border-cyber-purple p-1.5 rounded">
                              <span className="text-[8px] text-gray-500 font-bold uppercase block">Change Stage:</span>
                              {['Pending', 'Reviewing', 'In Progress', 'Deploying', 'Active'].map((st: any) => (
                                <button
                                  key={st}
                                  onClick={() => changeBookingStatus(booking.id, st)}
                                  className="text-[10px] text-left hover:text-white hover:bg-[#8B5CF6]/30 px-1 py-0.5 text-[#A855F7] rounded cursor-pointer"
                                >
                                  {st}
                                </button>
                              ))}
                              <button 
                                onClick={() => setSelectedBookingForUpdate(null)}
                                className="text-[9px] text-rose-500 mt-1 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setSelectedBookingForUpdate(booking.id)}
                              className="px-2 py-1 bg-black text-[#A855F7] border border-cyber-purple/30 hover:border-[#A855F7] rounded text-[10px] w-full text-center transition-colors cursor-pointer"
                            >
                              🚀 Status: <span className="font-bold underline text-white">{booking.status}</span>
                            </button>
                          )}
                        </div>

                        {/* Delete entry */}
                        <button
                          onClick={() => removeBookingAction(booking.id)}
                          className="px-2 py-1 bg-rose-950/40 text-rose-400 hover:text-white hover:bg-rose-900 border border-rose-900/40 hover:border-rose-700 rounded text-[9px] transition-colors cursor-pointer"
                        >
                          Purge Ticket
                        </button>
                      </div>

                    </div>
                  ))}
                  {bookings.length === 0 && (
                    <div className="text-center py-6 text-gray-500 font-mono">
                      No active onboarding requests cached. Form is responsive!
                    </div>
                  )}
                </div>
              </div>

              {/* Simulated Git Version and Docker deployment */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                <div className="text-[11px] font-bold text-white uppercase flex justify-between items-center">
                  <span>Git Version-Control Integration &amp; Continuous Deployment Rollup</span>
                  <span className="flex items-center gap-1 text-sky-400 font-mono text-[9px]">
                    <Github className="w-3.5 h-3.5" /> GITHUB_DEPLOY_UPLINK
                  </span>
                </div>

                <form onSubmit={runStagedDeployment} className="space-y-3">
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      required
                      placeholder="Commit message..."
                      value={commitMsg}
                      onChange={(e) => setCommitMsg(e.target.value)}
                      className="flex-1 bg-black/95 text-emerald-400 text-[11px] border border-cyber-purple/30 focus:border-[#A855F7] rounded px-3 py-1.5 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={deployLoading}
                      className="px-4 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold tracking-widest rounded text-[10px] transition-all cursor-pointer shadow-[0_0_12px_rgba(139,92,246,0.3)] shrink-0 flex items-center gap-1.5"
                    >
                      {deployLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                      {deployLoading ? 'Deploying...' : 'Simulate Commit Push'}
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-500 leading-tight">
                    * This action simulates pushing your branch patches to the remote reservoir, automatically compiling esbuild and executing continuous node container restart.
                  </p>
                </form>
              </div>

              {/* Simulated Terminal Diagnostic Logs */}
              <div className="space-y-2 pt-2">
                <div className="text-[10px] font-bold text-gray-400 uppercase">Live Staging Diagnostic Readouts:</div>
                <div className="p-3 bg-black/80 rounded border border-[#8B5CF6]/15 h-44 overflow-y-auto space-y-2 text-[10px] font-mono leading-none flex flex-col justify-start">
                  {logs.map((log) => (
                    <div key={log.id} className="flex gap-2 items-start text-[10px]">
                      <span className="text-gray-600 shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                      <span className={`shrink-0 font-bold ${
                        log.level === 'success' ? 'text-emerald-400' :
                        log.level === 'warn' ? 'text-amber-400' :
                        log.level === 'error' ? 'text-rose-400' : 'text-sky-400'
                      }`}>
                        [{log.level.toUpperCase()}]
                      </span>
                      <span className="text-gray-500 font-bold shrink-0">[{log.module}]</span>
                      <span className="text-gray-300 leading-relaxed font-mono">{log.message}</span>
                    </div>
                  ))}
                  <div className="text-[9px] text-gray-600 animate-pulse pt-2 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping"></span> Pipeline active. Telemetry diagnostic streams stabilized. Sync logs active.
                  </div>
                </div>
              </div>

              {/* Clear Auth cookie bypass */}
              <div className="pt-2 flex justify-between items-center text-[10px] text-gray-500 border-t border-white/5">
                <span>AUTHENTICATED SECURELY AS DIVWEB_ADMIN</span>
                <button 
                  onClick={() => setIsAdminAuthenticated(false)}
                  className="text-rose-500 hover:text-white font-bold cursor-pointer underline"
                >
                  Terminate Encryption Stash
                </button>
              </div>

            </div>
          )}

        </div>
      )}


      {/* AI ASSISTANT CHAT WIDGET */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end">
        
        {/* Toggle chat capsule bubble */}
        <button
          id="chat-capsule-toggle"
          onClick={() => setIsAiOpen(prev => !prev)}
          className="p-4 bg-gradient-to-r from-cyber-purple to-[#A855F7] text-white rounded-full shadow-[0_0_20px_rgba(139,92,246,0.35)] hover:shadow-[0_0_35px_rgba(168,85,247,0.55)] cursor-pointer hover:scale-105 transition-all duration-300 flex items-center justify-center relative group"
        >
          <MessageSquare className="w-5 h-5 text-white animate-pulse" />
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
          </span>
          {/* Subtle floating tooltip */}
          <span className="absolute right-14 bg-black/90 text-[10px] text-white py-1 px-3 border border-cyber-purple/40 rounded tracking-widest font-mono scale-0 group-hover:scale-100 uppercase transition-all whitespace-nowrap">
            Consult DIVWEB AI
          </span>
        </button>

        {/* Floating Chat container widget */}
        {isAiOpen && (
          <div className="mt-3 w-80 sm:w-96 bg-[#040406]/98 border border-[#A855F7]/40 rounded-lg shadow-2xl flex flex-col h-[400px] overflow-hidden justify-between animate-hologram">
            
            {/* Header */}
            <div className="p-3.5 bg-cyber-purple/10 border-b border-cyber-purple/20 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#A855F7] animate-pulse" />
                <div>
                  <div className="font-bold text-white">DIVWEB AI Consultant</div>
                  <div className="text-[9px] text-gray-500 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-ping"></span> GEMINI-3.5-FLASH UPLINK ACTIVE
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsAiOpen(false)}
                className="text-gray-400 hover:text-white px-1.5 py-0.5 border border-white/10 rounded bg-black text-[10px] cursor-pointer"
              >
                CLOSE
              </button>
            </div>

            {/* Chat list viewport */}
            <div className="flex-1 p-3.5 overflow-y-auto space-y-3 scrollbar-none text-[12px]">
              {chatMessages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div className={`p-2.5 rounded font-sans leading-relaxed text-xs ${
                    msg.sender === 'user' 
                      ? 'bg-[#8B5CF6]/20 border border-cyber-purple/30 text-white rounded-tr-none'
                      : 'bg-black/60 border border-white/5 text-gray-200 rounded-tl-none markdown-style'
                  }`}>
                    {msg.text.split('\n').map((line, idx) => (
                      <p key={idx} className="mt-1 first:mt-0 leading-normal">{line}</p>
                    ))}
                  </div>
                  <span className="text-[8px] font-mono text-gray-600 mt-1">{msg.timestamp}</span>
                </div>
              ))}
              {aiLoading && (
                <div className="mr-auto max-w-[85%] flex flex-col items-start">
                  <div className="p-2.5 bg-black/50 border border-white/5 rounded-tl-none rounded font-mono text-[10px] flex items-center gap-2 text-gray-400">
                    <Loader2 className="w-3.5 h-3.5 text-[#A855F7] animate-spin" /> Analog-synapse analyzing query...
                  </div>
                </div>
              )}
            </div>

            {/* Quick Pricing preset shortcuts */}
            <div className="px-3.5 py-1.5 bg-black/60 border-t border-white/5 flex gap-1.5 overflow-x-auto text-[9px] font-mono whitespace-nowrap">
              {[
                { label: 'Vibe (₦50k)', text: "Tell me about the Vibe Coding Websites option." },
                { label: 'DB System (₦300k+)', text: "What database systems and reservation tools can you build?" },
                { label: 'COOU academic systems', text: "Do you build academic portals or result processors like COOU?" }
              ].map((shortcut) => (
                <button
                  key={shortcut.label}
                  onClick={() => setChatInput(shortcut.text)}
                  className="px-2 py-1 bg-white/5 hover:bg-[#8B5CF6]/25 border border-cyber-purple/10 hover:border-cyber-purple text-gray-400 hover:text-white rounded transition-colors cursor-pointer"
                >
                  {shortcut.label}
                </button>
              ))}
            </div>

            {/* Form Input fields */}
            <form onSubmit={handleAiChatSubmit} className="p-2 bg-black border-t border-cyber-purple/20 flex gap-2">
              <input 
                type="text"
                placeholder="Ask about NGN pricing, database architectures..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-black/95 text-xs border border-cyber-purple/25 focus:border-[#A855F7] focus:ring-1 focus:ring-[#A855F7] rounded px-3 py-2 text-white placeholder-gray-600 focus:outline-none font-sans"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-mono text-xs rounded transition-all cursor-pointer flex items-center justify-center shrink-0"
              >
                Send
              </button>
            </form>

          </div>
        )}

      </div>


    </div>
  );
}
