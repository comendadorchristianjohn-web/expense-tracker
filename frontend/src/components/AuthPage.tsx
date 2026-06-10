"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles, BarChart3, Target, ShieldCheck } from "lucide-react";
import AnimatedContent from "./AnimatedContent";
import StaggeredMenu from "./StaggeredMenu";
import ContactUs from "./ContactUs";
import CardSwap, { Card } from './CardSwap';


interface AuthPageProps {
  onSuccess: (user: any) => void;
}

export default function AuthPage({ onSuccess }: AuthPageProps) {
  const router = useRouter();

  return (
    <div className="relative min-h-screen font-sans overflow-x-hidden bg-white">
      <StaggeredMenu
        isFixed={true}
        menuButtonColor="#ffffff"
        openMenuButtonColor="#ffffff"
        colors={["#6d28d9", "#7c3aed"]}
        accentColor="#7c3aed"
        items={[
          { label: 'Home', ariaLabel: 'Home', link: '#home' },
          { label: 'Features', ariaLabel: 'Features', link: '#features' },
          { label: 'Contact', ariaLabel: 'Contact', link: '#contact' }
        ]}
        socialItems={[
          { label: 'GitHub', link: 'https://github.com/comendadorchristianjohn-web' },
          { label: 'LinkedIn', link: 'https://www.linkedin.com/in/christian-john-comendador-a12b2534b/' }
        ]}
      />
      {/* Hero / Landing Section */}
      <section id="home" className="min-h-screen flex items-center justify-center relative z-10 pt-28 pb-10 bg-[#0A0A0A] overflow-hidden">
        {/* Subtle radial glow background */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#2a1b54] rounded-full mix-blend-screen filter blur-[120px] opacity-40 pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#1a1130] rounded-full mix-blend-screen filter blur-[120px] opacity-30 pointer-events-none"></div>

        <div className="max-w-[1600px] mx-auto px-4 lg:px-12 xl:px-24 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center w-full">
            
            {/* Left: Text Content (Architech Style) */}
            <div className="lg:col-span-5 xl:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left z-10">
              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.1}>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-12 shadow-sm border border-white/10 bg-white/5 backdrop-blur-md">
                  <span className="text-[11px] font-medium tracking-wide text-gray-300">Trusted by developers worldwide</span>
                  <div className="w-4 h-4 text-gray-400">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path><path d="M2 12h20"></path></svg>
                  </div>
                </div>
              </AnimatedContent>

              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.2}>
                <h1 className="text-6xl sm:text-7xl lg:text-[6rem] xl:text-[7rem] font-medium text-white tracking-tight leading-none mb-6">
                  1,470<span className="text-gray-400 ml-2">+</span>
                </h1>
              </AnimatedContent>

              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.3}>
                <p className="text-lg sm:text-xl text-gray-400 mb-16 max-w-md font-light tracking-wide">
                  Financial architectures built with precision
                </p>
              </AnimatedContent>

              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.4}>
                <div className="flex items-center gap-3">
                  {/* ApexWealth Logo imitation */}
                  <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center">
                    <svg viewBox="0 0 24 24" fill="#0A0A0A" className="w-8 h-8"><path d="M12 2L2 22h20L12 2zm0 4.5l6.5 13h-13L12 6.5z"/></svg>
                  </div>
                  <span className="text-4xl font-bold text-white tracking-tight">ApexWealth</span>
                </div>
              </AnimatedContent>
            </div>

            {/* Right: Cascading Cards */}
            <div className="lg:col-span-7 xl:col-span-7 w-full h-[500px] sm:h-[600px] lg:h-[700px] relative pt-10 lg:pt-0 perspective-1000">
              <AnimatedContent direction="vertical" distance={40} duration={0.8} delay={0.3} className="h-full w-full relative">
                
                {/* Back Card */}
                <div className="absolute top-[10%] right-[5%] w-[80%] max-w-xl aspect-[16/10] bg-[#111] rounded-xl border border-white/10 shadow-2xl overflow-hidden opacity-60 transform scale-[0.85] translate-x-[15%] -translate-y-[15%]">
                  <div className="p-4 border-b border-white/10 bg-[#161616]">
                    <div className="flex items-center gap-3 mb-1">
                      <BarChart3 className="w-5 h-5 text-gray-400" />
                      <h3 className="text-gray-200 font-medium text-sm tracking-wide">Automated Tracking</h3>
                    </div>
                    <p className="text-gray-500 text-xs">Seamlessly categorize expenses and sync transactions.</p>
                  </div>
                  <img src="/app-screenshot-3.png" alt="App Screenshot 3" className="w-full h-full object-cover opacity-50 grayscale-[50%]" />
                </div>

                {/* Middle Card */}
                <div className="absolute top-[20%] right-[15%] w-[80%] max-w-xl aspect-[16/10] bg-[#111] rounded-xl border border-white/10 shadow-2xl overflow-hidden opacity-80 transform scale-[0.925] translate-x-[7.5%] -translate-y-[7.5%] z-10">
                  <div className="p-4 border-b border-white/10 bg-[#161616]">
                    <div className="flex items-center gap-3 mb-1">
                      <Target className="w-5 h-5 text-gray-400" />
                      <h3 className="text-gray-200 font-medium text-sm tracking-wide">Smart Budgets</h3>
                    </div>
                    <p className="text-gray-500 text-xs">Set goals and never exceed your monthly limits.</p>
                  </div>
                  <img src="/app-screenshot-2.png" alt="App Screenshot 2" className="w-full h-full object-cover opacity-70 grayscale-[30%]" />
                </div>

                {/* Front Card */}
                <div className="absolute top-[30%] right-[25%] w-[80%] max-w-xl aspect-[16/10] bg-[#111] rounded-xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden z-20 transform">
                  <div className="p-4 border-b border-white/10 bg-[#161616]">
                    <div className="flex items-center gap-3 mb-1">
                      <Sparkles className="w-5 h-5 text-gray-400" />
                      <h3 className="text-gray-200 font-medium text-sm tracking-wide">Financial Analytics</h3>
                    </div>
                    <p className="text-gray-500 text-xs">Generate insights and visualize your wealth growth.</p>
                  </div>
                  <img src="/app-screenshot-1.png" alt="App Screenshot 1" className="w-full h-full object-cover" />
                </div>

              </AnimatedContent>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="min-h-screen flex items-center justify-center px-4 relative z-10 py-24">
        <div className="text-center max-w-6xl mx-auto w-full">
          <AnimatedContent direction="vertical" distance={20} duration={0.6}>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl mb-6 shadow-lg" style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)", boxShadow: "0 4px 20px rgba(124,58,237,0.3)" }}>
              <Sparkles className="h-6 w-6 text-white" />
            </div>
          </AnimatedContent>
          <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.1}>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-4 tracking-tight">Powerful Features</h2>
          </AnimatedContent>
          <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.2}>
            <p className="text-slate-500 text-lg leading-relaxed max-w-2xl mx-auto mb-16">
              ApexWealth provides you with everything you need to track your income, manage your expenses, and achieve your financial goals with ease.
            </p>
          </AnimatedContent>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <AnimatedContent direction="vertical" distance={30} duration={0.6} delay={0.3} className="h-full">
              <div className="bg-white rounded-[2rem] p-8 border flex flex-col items-center text-center hover:-translate-y-2 transition-transform duration-300 h-full" style={{ borderColor: "rgba(139,92,246,0.15)", boxShadow: "0 4px 30px rgba(124,58,237,0.08)" }}>
                <div className="h-16 w-16 rounded-2xl flex items-center justify-center mb-6" style={{ background: "linear-gradient(135deg, #ede9fe, #ddd6fe)" }}>
                  <BarChart3 className="h-8 w-8" style={{ color: "#7c3aed" }} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3 tracking-tight">Real-time Tracking</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Monitor your income and expenses as they happen with dynamic, easy-to-read dashboards.
                </p>
              </div>
            </AnimatedContent>

            {/* Feature 2 - Center card with violet gradient */}
            <AnimatedContent direction="vertical" distance={30} duration={0.6} delay={0.4} className="h-full">
              <div className="rounded-[2rem] p-8 flex flex-col items-center text-center hover:-translate-y-2 transition-transform duration-300 h-full relative overflow-hidden" style={{ background: "linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)", boxShadow: "0 8px 40px rgba(124,58,237,0.35)" }}>
                <div className="absolute inset-0 opacity-10" style={{ background: "radial-gradient(circle at 30% 20%, white, transparent 60%)" }} />
                <div className="h-16 w-16 rounded-2xl flex items-center justify-center mb-6 relative z-10" style={{ background: "rgba(255,255,255,0.2)" }}>
                  <Target className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 tracking-tight relative z-10">Smart Budgets</h3>
                <p className="text-violet-100 text-sm leading-relaxed relative z-10">
                  Set monthly goals for different categories and get notified before you overspend your limit.
                </p>
              </div>
            </AnimatedContent>

            {/* Feature 3 */}
            <AnimatedContent direction="vertical" distance={30} duration={0.6} delay={0.5} className="h-full">
              <div className="bg-white rounded-[2rem] p-8 border flex flex-col items-center text-center hover:-translate-y-2 transition-transform duration-300 h-full" style={{ borderColor: "rgba(139,92,246,0.15)", boxShadow: "0 4px 30px rgba(124,58,237,0.08)" }}>
                <div className="h-16 w-16 rounded-2xl flex items-center justify-center mb-6" style={{ background: "linear-gradient(135deg, #ede9fe, #ddd6fe)" }}>
                  <ShieldCheck className="h-8 w-8" style={{ color: "#7c3aed" }} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3 tracking-tight">Data Security</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Your financial data is securely encrypted and completely private, accessible only by you.
                </p>
              </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="relative z-10 overflow-hidden animate-gradient-xy" style={{ background: "linear-gradient(135deg, #4c1d95, #7c3aed, #4c1d95, #2e1065)", backgroundSize: "400% 400%" }}>
        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[60%] bg-violet-400 rounded-full mix-blend-overlay filter blur-[120px] opacity-40 animate-blob"></div>
          <div className="absolute top-[10%] -right-[10%] w-[40%] h-[50%] bg-purple-300 rounded-full mix-blend-overlay filter blur-[120px] opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-[20%] left-[20%] w-[60%] h-[50%] bg-fuchsia-400 rounded-full mix-blend-overlay filter blur-[120px] opacity-30 animate-blob animation-delay-4000"></div>
        </div>
        
        {/* ContactUs sits on top of the animation */}
        <div className="relative z-10">
          <ContactUs />
        </div>
      </section>

      <style>{`
        @keyframes gradient-xy {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-gradient-xy { animation: gradient-xy 15s ease infinite; }
        .animate-blob { animation: blob 10s infinite alternate; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  );
}
