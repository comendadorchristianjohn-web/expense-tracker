import React, { useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import AnimatedContent from './AnimatedContent';
import SplitText from './SplitText';

export default function ContactUs() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "031dfab5-7abf-465f-a6cd-eec05d9c7b93",
          name,
          email,
          message,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setSuccess(true);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setError(result.message || 'Failed to send message. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="contact" className="w-full max-w-2xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <AnimatedContent direction="vertical" distance={30} duration={0.6}>
          <h2 className="text-4xl font-extrabold mb-4 tracking-tight text-white">Get in Touch</h2>
        </AnimatedContent>
        <AnimatedContent direction="vertical" distance={30} duration={0.6} delay={0.1}>
          <p className="text-sm max-w-md mx-auto" style={{ color: "rgba(221, 214, 254, 0.85)" }}>
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </AnimatedContent>
      </div>

      <AnimatedContent direction="vertical" distance={40} duration={0.8} delay={0.2} className="w-full">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 relative">
        {success ? (
          <div className="flex flex-col items-center justify-center py-12 text-center animate-in fade-in slide-in-from-bottom-4">
            <CheckCircle2 className="h-16 w-16 text-violet-500 mb-4" />
            <h3 className="text-xl font-bold text-slate-800 mb-2">Message Sent!</h3>
            <p className="text-slate-500 text-sm mb-6">
              Thank you for reaching out. We'll get back to you shortly.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2 px-6 rounded-xl transition-colors text-sm"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex gap-2 items-start">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 block">
                <SplitText text="Name" delay={30} duration={0.8} />
              </label>
              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.1}>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all"
                  style={{ borderColor: "rgba(139,92,246,0.3)", background: "#faf5ff" }}
                  onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.15)"; }}
                  onBlur={e => { e.currentTarget.style.borderColor = "rgba(139,92,246,0.3)"; e.currentTarget.style.boxShadow = "none"; }}
                />
              </AnimatedContent>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 block">
                <SplitText text="Email Address" delay={30} duration={0.8} />
              </label>
              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.2}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all"
                  style={{ borderColor: "rgba(139,92,246,0.3)", background: "#faf5ff" }}
                  onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.15)"; }}
                  onBlur={e => { e.currentTarget.style.borderColor = "rgba(139,92,246,0.3)"; e.currentTarget.style.boxShadow = "none"; }}
                />
              </AnimatedContent>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 block">
                <SplitText text="Message" delay={30} duration={0.8} />
              </label>
              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.3}>
                <textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  rows={4}
                  className="w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all resize-none"
                  style={{ borderColor: "rgba(139,92,246,0.3)", background: "#faf5ff" }}
                  onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.15)"; }}
                  onBlur={e => { e.currentTarget.style.borderColor = "rgba(139,92,246,0.3)"; e.currentTarget.style.boxShadow = "none"; }}
                />
              </AnimatedContent>
            </div>

            <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.4}>
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)", boxShadow: "0 8px 25px rgba(124,58,237,0.35)", opacity: loading ? 0.7 : 1 }}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <span>Send Message</span>
                )}
              </button>
            </AnimatedContent>
          </form>
        )}
        </div>
      </AnimatedContent>
    </div>
  );
}
