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
        menuButtonColor="#0f172a"
        openMenuButtonColor="#000"
        colors={["#6d28d9", "#7c3aed"]}
        accentColor="#7c3aed"
        items={[
          { label: 'Home', ariaLabel: 'Home', link: '#home' },
          { label: 'Features', ariaLabel: 'Features', link: '#features' },
          { label: 'Contact Us', ariaLabel: 'Contact Us', link: '#contact' }
        ]}
        socialItems={[
          { label: 'GitHub', link: 'https://github.com/comendadorchristianjohn-web' },
          { label: 'LinkedIn', link: 'https://www.linkedin.com/in/christian-john-comendador-a12b2534b/' }
        ]}
      />
      {/* Hero / Landing Section */}
      <section id="home" className="min-h-screen flex items-center justify-center px-4 lg:px-12 xl:px-24 relative z-10 pt-28 pb-10 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center w-full">
          {/* Left: Text Content */}
          <div className="lg:col-span-5 xl:col-span-5 flex flex-col items-start text-left">
            <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.1}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 shadow-sm border" style={{ background: "rgba(109,40,217,0.08)", borderColor: "rgba(139,92,246,0.3)" }}>
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#7c3aed" }}></span>
                <span className="text-xs font-bold tracking-wide uppercase" style={{ color: "#6d28d9" }}>Smart Financial Tracking</span>
              </div>
            </AnimatedContent>

            <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.2}>
              <h1 className="text-5xl sm:text-6xl lg:text-[4.5rem] xl:text-[5.5rem] font-black text-slate-900 tracking-tighter leading-[1.05] mb-6">
                Master your money with{" "}
                <span style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 50%, #c084fc 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                  ApexWealth.
                </span>
              </h1>
            </AnimatedContent>

            <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.3}>
              <p className="text-lg text-slate-500 mb-10 max-w-xl leading-relaxed">
                ApexWealth's all-in-one expense tracking platform helps you increase savings, manage budgets, and achieve your financial goals every day.
              </p>
            </AnimatedContent>

            <AnimatedContent direction="vertical" distance={20} duration={0.6} delay={0.4}>
              <div className="flex flex-row items-center gap-4 justify-start w-full">
                <button
                  onClick={() => router.push('/auth?mode=signup')}
                  className="text-white px-8 py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                  style={{ background: "linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)", boxShadow: "0 8px 30px rgba(124,58,237,0.35)" }}
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 12px 40px rgba(124,58,237,0.5)")}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 8px 30px rgba(124,58,237,0.35)")}
                >
                  Get Started <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => router.push('/auth?mode=login')}
                  className="border text-slate-700 px-8 py-4 rounded-2xl font-bold text-sm transition-all shadow-sm cursor-pointer hover:bg-white"
                  style={{ background: "rgba(255,255,255,0.7)", borderColor: "rgba(139,92,246,0.3)" }}
                >
                  Sign In
                </button>
              </div>
            </AnimatedContent>

          </div>

          {/* Right: Masonry Component */}
          <div className="lg:col-span-7 xl:col-span-7 w-full h-[500px] sm:h-[600px] lg:h-[700px] pt-10 lg:pt-0">
            <AnimatedContent direction="vertical" distance={40} duration={0.8} delay={0.3} className="h-full">
              <div className="relative h-full w-full bg-transparent flex items-center justify-center">
                <CardSwap width={700} height={500}>
                  <Card>
                    <img src="/app-screenshot-2.png" alt="App Screenshot 2" className="w-full h-full object-cover rounded-xl" />
                  </Card>
                  <Card>
                    <img src="/app-screenshot-1.png" alt="App Screenshot 1" className="w-full h-full object-cover rounded-xl" />
                  </Card>
                  <Card>
                    <img src="/app-screenshot-3.png" alt="App Screenshot 3" className="w-full h-full object-cover rounded-xl" />
                  </Card>
                </CardSwap>
              </div>
            </AnimatedContent>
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
