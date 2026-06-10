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
    <div className="relative min-h-screen font-sans overflow-x-hidden" style={{ background: "#0c0a14" }}>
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
      <section id="home" className="min-h-screen flex items-center justify-center relative z-10 overflow-hidden" style={{ background: "#0c0a14" }}>
        {/* Purple glow orbs */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none" aria-hidden="true">
          <div style={{ position: "absolute", top: "10%", left: "-5%", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(109,40,217,0.25) 0%, transparent 70%)", borderRadius: "50%", filter: "blur(40px)" }} />
          <div style={{ position: "absolute", bottom: "10%", right: "-5%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)", borderRadius: "50%", filter: "blur(40px)" }} />
        </div>

        <div className="max-w-[1600px] mx-auto px-4 lg:px-12 xl:px-24 w-full pt-28 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center w-full">

            {/* Left: Text Content — same info, dark-theme styling */}
            <div className="lg:col-span-5 xl:col-span-5 flex flex-col items-start text-left z-10">
              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.1}>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 border" style={{ background: "rgba(124,58,237,0.12)", borderColor: "rgba(139,92,246,0.35)" }}>
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#a855f7" }}></span>
                  <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "#c084fc" }}>Smart Financial Tracking</span>
                </div>
              </AnimatedContent>

              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.2}>
                <h1 className="text-5xl sm:text-6xl lg:text-[4.5rem] xl:text-[5.5rem] font-black tracking-tighter leading-[1.05] mb-6" style={{ color: "#f8fafc" }}>
                  Master your money with{" "}
                  <span style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                    ApexWealth.
                  </span>
                </h1>
              </AnimatedContent>

              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.3}>
                <p className="text-lg mb-10 max-w-xl leading-relaxed" style={{ color: "rgba(203,213,225,0.7)" }}>
                  ApexWealth's all-in-one expense tracking platform helps you increase savings, manage budgets, and achieve your financial goals every day.
                </p>
              </AnimatedContent>

              <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.4}>
                <div className="flex flex-row items-center gap-4 justify-start w-full">
                  <button
                    onClick={() => router.push('/auth?mode=signup')}
                    className="text-white px-8 py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                    style={{ background: "linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)", boxShadow: "0 8px 30px rgba(124,58,237,0.45)" }}
                    onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 12px 40px rgba(124,58,237,0.65)")}
                    onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 8px 30px rgba(124,58,237,0.45)")}
                  >
                    Get Started <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => router.push('/auth?mode=login')}
                    className="px-8 py-4 rounded-2xl font-bold text-sm transition-all shadow-sm cursor-pointer"
                    style={{ background: "rgba(255,255,255,0.06)", borderColor: "rgba(139,92,246,0.4)", border: "1px solid rgba(139,92,246,0.4)", color: "#e2e8f0" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                  >
                    Sign In
                  </button>
                </div>
              </AnimatedContent>
            </div>

            {/* Right: Staggered Cascading Cards (Architech style) */}
            <div className="lg:col-span-7 xl:col-span-7 w-full h-[500px] sm:h-[600px] lg:h-[720px] relative pt-10 lg:pt-0">
              <AnimatedContent direction="vertical" distance={40} duration={0.8} delay={0.3} className="h-full w-full">
                <div className="relative h-full w-full">

                  {/* Card 3 — back (most receded) */}
                  <div className="absolute rounded-2xl overflow-hidden border shadow-2xl"
                    style={{
                      width: "82%", aspectRatio: "16/10",
                      top: "2%", right: "-2%",
                      transform: "perspective(1200px) rotateY(-8deg) rotateX(4deg) translateZ(-80px)",
                      background: "#13101f",
                      borderColor: "rgba(139,92,246,0.15)",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
                      opacity: 0.5,
                    }}>
                    <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: "rgba(139,92,246,0.15)", background: "rgba(124,58,237,0.08)" }}>
                      <ShieldCheck className="w-4 h-4" style={{ color: "#a855f7" }} />
                      <span className="text-xs font-semibold" style={{ color: "#c084fc" }}>Data Security</span>
                      <span className="ml-auto text-[10px]" style={{ color: "rgba(203,213,225,0.4)" }}>Encrypted & Private</span>
                    </div>
                    <img src="/app-screenshot-3.png" alt="App Screenshot 3" className="w-full h-full object-cover" style={{ filter: "brightness(0.4) saturate(0.6)" }} />
                  </div>

                  {/* Card 2 — middle */}
                  <div className="absolute rounded-2xl overflow-hidden border shadow-2xl"
                    style={{
                      width: "82%", aspectRatio: "16/10",
                      top: "18%", right: "5%",
                      transform: "perspective(1200px) rotateY(-6deg) rotateX(3deg) translateZ(-30px)",
                      background: "#13101f",
                      borderColor: "rgba(139,92,246,0.25)",
                      boxShadow: "0 25px 70px rgba(0,0,0,0.65)",
                      opacity: 0.75,
                      zIndex: 10,
                    }}>
                    <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: "rgba(139,92,246,0.2)", background: "rgba(124,58,237,0.1)" }}>
                      <Target className="w-4 h-4" style={{ color: "#a855f7" }} />
                      <span className="text-xs font-semibold" style={{ color: "#c084fc" }}>Smart Budgets</span>
                      <span className="ml-auto text-[10px]" style={{ color: "rgba(203,213,225,0.4)" }}>Set & Track Goals</span>
                    </div>
                    <img src="/app-screenshot-2.png" alt="App Screenshot 2" className="w-full h-full object-cover" style={{ filter: "brightness(0.6) saturate(0.8)" }} />
                  </div>

                  {/* Card 1 — front (most prominent) */}
                  <div className="absolute rounded-2xl overflow-hidden border"
                    style={{
                      width: "82%", aspectRatio: "16/10",
                      top: "34%", right: "12%",
                      transform: "perspective(1200px) rotateY(-4deg) rotateX(2deg)",
                      background: "#13101f",
                      borderColor: "rgba(139,92,246,0.4)",
                      boxShadow: "0 30px 80px rgba(109,40,217,0.35), 0 0 0 1px rgba(139,92,246,0.2)",
                      zIndex: 20,
                    }}>
                    <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: "rgba(139,92,246,0.3)", background: "rgba(124,58,237,0.15)" }}>
                      <BarChart3 className="w-4 h-4" style={{ color: "#a855f7" }} />
                      <span className="text-xs font-semibold" style={{ color: "#c084fc" }}>Real-time Tracking</span>
                      <span className="ml-auto text-[10px]" style={{ color: "rgba(203,213,225,0.5)" }}>Live Dashboard</span>
                    </div>
                    <img src="/app-screenshot-1.png" alt="App Screenshot 1" className="w-full h-full object-cover" />
                  </div>

                </div>
              </AnimatedContent>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="min-h-screen flex items-center justify-center px-4 relative z-10 py-24" style={{ background: "#ffffff" }}>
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
