import { Shield, Github, Linkedin } from '../components/icons';

const productLinks = ['Features', 'Technology', 'Dashboard'];
const companyLinks = ['About', 'Contact', 'GitHub'];

export default function FooterSection() {
  const handleNav = (label: string) => {
    const idMap: Record<string, string> = {
      Features: '#features',
      Technology: '#tech',
      About: '#about',
      Contact: '#contact',
    };
    const id = idMap[label];
    if (id) {
      const el = document.querySelector(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full bg-black border-t border-white/10 py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-cyan-400 rounded flex items-center justify-center">
                <Shield className="w-5 h-5 text-black" />
              </div>
              <span className="font-heading font-bold text-lg text-white">IntelSOC</span>
            </div>
            <p className="text-sm text-zinc-500 mb-1">Smart Threat Intelligence & Response System</p>
            <p className="text-sm text-zinc-600 font-mono">AI-Powered | Open Source | SME Focused</p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-xs font-mono text-white uppercase tracking-widest mb-4">Product</h4>
            <ul className="space-y-2">
              {productLinks.map((link) => (
                <li key={link}>
                  <button
                    onClick={() => handleNav(link)}
                    className="text-sm text-zinc-500 hover:text-white transition-colors"
                  >
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-xs font-mono text-white uppercase tracking-widest mb-4">Company</h4>
            <ul className="space-y-2">
              {companyLinks.map((link) => (
                <li key={link}>
                  {link === 'GitHub' ? (
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-zinc-500 hover:text-white transition-colors"
                    >
                      {link}
                    </a>
                  ) : (
                    <button
                      onClick={() => handleNav(link)}
                      className="text-sm text-zinc-500 hover:text-white transition-colors"
                    >
                      {link}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Team */}
          <div>
            <h4 className="text-xs font-mono text-white uppercase tracking-widest mb-4">Team</h4>
            <p className="text-sm text-zinc-500 mb-1">Palwasha Awais</p>
            <p className="text-sm text-zinc-500 mb-4">Muhammad Awais</p>
            <div className="flex gap-3">
              <a href="#" className="text-zinc-500 hover:text-white transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="text-zinc-500 hover:text-white transition-colors">
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-zinc-600 font-mono">&copy; 2025 IntelSOC. All rights reserved.</p>
          <p className="text-xs text-zinc-700 font-mono">Open Source Project</p>
        </div>
      </div>
    </footer>
  );
}
