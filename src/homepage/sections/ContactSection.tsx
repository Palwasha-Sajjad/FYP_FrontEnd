import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Building2, UserCheck, Send } from '../components/icons';

export default function ContactSection() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', message: '' });
    }, 3000);
  };

  return (
    <section id="contact" className="relative w-full bg-black py-24">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
        >
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Get In Touch</span>
          <h2 className="mt-3 font-heading text-4xl md:text-5xl font-bold text-white uppercase">
            Ready to Secure Your Infrastructure?
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-zinc-400 mb-8 leading-relaxed">
              IntelSOC is designed for academic research and SME deployment. Contact us for collaboration, deployment support, or to learn more about our open-source initiative.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <span className="block text-sm font-semibold text-white mb-1">Email</span>
                  <a href="mailto:support@intelsoc.com" className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors">
                    support@intelsoc.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <span className="block text-sm font-semibold text-white mb-1">Research</span>
                  <span className="text-sm text-zinc-400">Department of IT, NUML Multan</span>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center flex-shrink-0">
                  <UserCheck className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <span className="block text-sm font-semibold text-white mb-1">Supervisor</span>
                  <span className="text-sm text-zinc-400">Aurangzaib Bhatti</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 border border-white/10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-mono text-zinc-500 uppercase tracking-wider mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Your name"
                    required
                    className="w-full px-4 py-3 bg-zinc-900/80 border border-white/10 rounded-lg text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-cyan-400/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-zinc-500 uppercase tracking-wider mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="your@email.com"
                    required
                    className="w-full px-4 py-3 bg-zinc-900/80 border border-white/10 rounded-lg text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-cyan-400/50 transition-colors"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-mono text-zinc-500 uppercase tracking-wider mb-2">Message</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can we help?"
                  required
                  rows={4}
                  className="w-full px-4 py-3 bg-zinc-900/80 border border-white/10 rounded-lg text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-cyan-400/50 transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitted}
                className="w-full py-3 bg-cyan-400 text-black font-semibold text-sm rounded-lg hover:bg-cyan-300 transition-colors flex items-center justify-center gap-2 uppercase tracking-wider disabled:opacity-50"
              >
                {submitted ? (
                  <>Message Sent</>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
