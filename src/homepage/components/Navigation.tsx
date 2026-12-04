import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X } from './icons';
// Import the logo image
import intelSocLogo from '../../assets/intelsoc_logo.png';

const navItems = [
  { label: 'Features', href: '#features' },
  { label: 'Technology', href: '#tech' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Contact', href: '#contact' },
];

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNav = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLogin = () => {
    setMenuOpen(false);
    navigate('/login');
  };

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass' : 'bg-transparent'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2 group">
          {/* Logo image instead of Shield icon */}
          <div className="w-8 h-8 flex items-center justify-center">
            <img 
              src={intelSocLogo} 
              alt="IntelSOC Logo" 
              className="w-7 h-7 object-contain"
              style={{ filter: 'drop-shadow(0 0 5px rgba(62, 232, 255, 0.5))' }}
            />
          </div>
          <span className="font-heading font-bold text-lg tracking-tight">
            Intel<span style={{ color: "#3ee8ff" }}>SOC</span>
          </span>
        </a>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNav(item.href)}
              className="relative px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors font-mono uppercase tracking-wider group"
            >
              {item.label}
              <motion.span
                className="absolute bottom-0 left-1/2 h-px bg-cyan-400"
                initial={{ width: 0, x: '-50%' }}
                whileHover={{ width: '60%', x: '-50%' }}
                transition={{ duration: 0.2 }}
              />
            </button>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <span className="flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-mono text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            SYSTEM ONLINE
          </span>
          <button
            onClick={handleLogin}
            className="px-3 py-1.5 rounded-md border border-cyan-400/40 text-cyan-300 text-xs font-mono uppercase tracking-wide hover:bg-cyan-400/10"
          >
            Login
          </button>
        </div>

        <button
          className="md:hidden text-white"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {menuOpen && (
        <motion.div
          className="md:hidden glass border-t border-white/10"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <div className="px-6 py-4 flex flex-col gap-2">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNav(item.href)}
                className="text-left py-2 text-sm text-zinc-400 hover:text-white font-mono uppercase"
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={handleLogin}
              className="text-left py-2 text-sm text-cyan-300 hover:text-cyan-200 font-mono uppercase"
            >
              Login
            </button>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
}