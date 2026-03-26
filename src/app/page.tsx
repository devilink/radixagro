"use client";

import React, { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
const WhatsAppChat = dynamic(() => import('@/components/WhatsAppChat'), { ssr: false });
import { FileText, ArrowRight, ArrowDown, Leaf, Droplet, Languages, ShieldCheck } from 'lucide-react';

export default function Home() {
  const scrollTo = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-[var(--color-text)] font-sans antialiased selection:bg-[var(--color-leaf-light)] selection:text-white pb-20">
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 py-4 md:px-12 bg-white/90 backdrop-blur-md border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2 font-[var(--font-syne)] text-[22px] font-extrabold text-[var(--color-leaf)]">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent)] animate-ping relative">
            <span className="absolute inset-0 rounded-full bg-[var(--color-accent)] animate-pulse"></span>
          </span>
          KrishiAI
        </div>
        
        <div className="hidden md:flex flex-1 justify-center space-x-8">
          <button onClick={() => scrollTo('.how-section')} className="text-sm font-medium hover:text-[var(--color-leaf)] transition-colors">How it Works</button>
          <button onClick={() => scrollTo('.tech-section')} className="text-sm font-medium hover:text-[var(--color-leaf)] transition-colors">Tech Stack</button>
          <button onClick={() => scrollTo('.rev-section')} className="text-sm font-medium hover:text-[var(--color-leaf)] transition-colors">Business Model</button>
        </div>

        <div className="flex items-center gap-4">
          <a href="/pitch.pdf" target="_blank" className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium transition-all rounded-full hover:bg-[var(--color-mist)] text-[var(--color-leaf)] border border-[var(--color-border)] shadow-sm">
            <FileText className="w-4 h-4 mr-2" />
            Pitch Deck PDF
          </a>
          <button onClick={() => scrollTo('.ask-section')} className="px-5 py-2.5 text-sm font-medium text-white transition-all bg-[var(--color-leaf)] rounded-full hover:bg-[var(--color-soil)] hover:shadow-md hover:-translate-y-0.5">
            Our Ask &rarr;
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center min-h-[90vh] pt-32 pb-20 px-6 md:px-12 overflow-hidden bg-hero-pattern">
        <div className="absolute inset-0 z-0 bg-grid-pattern opacity-60"></div>

        <div className="z-10 flex flex-col items-center text-center max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-50 border border-green-200 text-green-700 text-sm font-medium shadow-sm">
             <div className="w-4 h-4 bg-[var(--color-whatsapp)] text-white text-[9px] font-bold rounded-full flex items-center justify-center">W</div>
             Works entirely on WhatsApp &middot; Zero app needed
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold font-[var(--font-syne)] leading-tight tracking-tight text-[var(--color-soil)] text-balance">
            AI for every <br className="hidden md:block"/>
            <span className="text-[var(--color-leaf)] relative inline-block">
              Indian farmer
              <svg className="absolute w-full h-3 -bottom-1 left-0 text-[var(--color-accent)]/60" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent"/>
              </svg>
            </span>
          </h1>

          <p className="text-lg md:text-xl text-[var(--color-text-muted)] font-light max-w-2xl leading-relaxed text-balance">
            Crop disease detection. Soil analysis. Smart irrigation.<br/>
            All through a simple WhatsApp message — in their native language.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 w-full sm:w-auto">
            <button onClick={() => scrollTo('.how-section')} className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-white transition-all bg-[var(--color-leaf)] border border-transparent rounded-full shadow-lg hover:bg-[var(--color-soil)] hover:shadow-xl hover:-translate-y-1">
              See how it works <ArrowDown className="w-4 h-4 ml-2" />
            </button>
            <button onClick={() => scrollTo('.tech-section')} className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-medium transition-all bg-white border-2 border-[var(--color-border)] rounded-full hover:border-[var(--color-leaf)] hover:text-[var(--color-leaf)] hover:-translate-y-1">
              Explore Tech Stack
            </button>
          </div>
        </div>

        {/* WhatsApp Sandbox Embedded within Hero */}
        <div className="z-20 w-full mt-16 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
           <WhatsAppChat />
        </div>
      </section>

      {/* Stats Band */}
      <section className="py-12 bg-[var(--color-leaf)] text-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 divide-y md:divide-y-0 md:divide-x divide-white/20">
            <div className="flex flex-col items-center text-center space-y-2 pt-6 md:pt-0">
              <span className="text-4xl md:text-5xl font-[var(--font-syne)] font-black text-[var(--color-accent)]">140M+</span>
              <span className="text-sm font-light text-white/80 uppercase tracking-wider">farmers in India</span>
            </div>
            <div className="flex flex-col items-center text-center space-y-2 pt-6 md:pt-0">
              <span className="text-4xl md:text-5xl font-[var(--font-syne)] font-black text-[var(--color-accent)]">30%</span>
              <span className="text-sm font-light text-white/80 uppercase tracking-wider">crops lost to undetected disease</span>
            </div>
            <div className="flex flex-col items-center text-center space-y-2 pt-6 md:pt-0">
              <span className="text-4xl md:text-5xl font-[var(--font-syne)] font-black text-[var(--color-accent)]">0</span>
              <span className="text-sm font-light text-white/80 uppercase tracking-wider">apps to download</span>
            </div>
            <div className="flex flex-col items-center text-center space-y-2 pt-6 md:pt-0">
              <span className="text-4xl md:text-5xl font-[var(--font-syne)] font-black text-[var(--color-accent)]">&lt;2s</span>
              <span className="text-sm font-light text-white/80 uppercase tracking-wider">avg response time</span>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="max-w-3xl mb-16">
          <span className="text-xs font-bold tracking-[0.15em] uppercase text-[var(--color-earth)] mb-4 block">The Problem</span>
          <h2 className="text-4xl md:text-5xl font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-6 leading-tight">
            Farmers have smartphones.<br/>They don't have access.
          </h2>
          <p className="text-lg text-[var(--color-text-muted)] font-light leading-relaxed">
            India's farmers lose &#8377;90,000 crore every year to preventable crop disease, soil mismanagement, and water waste. The solutions exist — but they're trapped behind apps, expensive consultants, and language barriers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-8 rounded-3xl border border-[var(--color-border)] bg-white shadow-sm hover:shadow-xl hover:border-[var(--color-leaf)] hover:-translate-y-2 transition-all duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
               <Leaf className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-3">Late disease detection</h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">By the time a farmer sees a specialist, 40% of the crop is already damaged. Speed is everything.</p>
          </div>
          
          <div className="p-8 rounded-3xl border border-[var(--color-border)] bg-white shadow-sm hover:shadow-xl hover:border-[var(--color-leaf)] hover:-translate-y-2 transition-all duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
               <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-3">Soil blindness</h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">Less than 5% of Indian farmers get soil tested annually. Wrong fertiliser = poisoned land + money wasted.</p>
          </div>

          <div className="p-8 rounded-3xl border border-[var(--color-border)] bg-white shadow-sm hover:shadow-xl hover:border-[var(--color-leaf)] hover:-translate-y-2 transition-all duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
               <Droplet className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-3">Water waste</h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">Manual irrigation wastes 60% of water. Groundwater is dropping. This is a slow-motion crisis.</p>
          </div>

          <div className="p-8 rounded-3xl border border-[var(--color-border)] bg-white shadow-sm hover:shadow-xl hover:border-[var(--color-leaf)] hover:-translate-y-2 transition-all duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
               <Languages className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-3">Language barrier</h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">Every agri-app is in English. Our farmers speak Assamese, Bhojpuri, Kannada, Punjabi. We build for them.</p>
          </div>
        </div>
      </section>

      {/* How it Works / The Solution section */}
      <section className="how-section py-24 px-6 md:px-12 bg-zinc-50 border-y border-[var(--color-border)] relative overflow-hidden">
         <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold tracking-[0.15em] uppercase text-[var(--color-earth)] mb-4 block">The Solution</span>
              <h2 className="text-4xl md:text-5xl font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-6 leading-tight">One WhatsApp number.<br/>Everything they need.</h2>
              <p className="text-lg text-[var(--color-text-muted)] font-light">No app install. No login. No English required. Just send a message or photo — the AI does the rest.</p>
            </div>

            <div className="grid md:grid-cols-4 gap-8 relative">
               <div className="hidden md:block absolute top-12 left-[12%] right-[12%] h-0.5 bg-green-200 z-0"></div>

               {[
                 { num: 1, title: 'Send a photo', desc: 'Farmer takes a photo of their crop or types a question in any language' },
                 { num: 2, title: 'AI analyzes', desc: 'Vision model detects disease. IoT reads soil nutrients + moisture in real time' },
                 { num: 3, title: 'Cross-referenced', desc: 'Weather API, crop calendar, and local market prices combined for full context' },
                 { num: 4, title: 'Instant reply', desc: 'Actionable advice in farmer\'s local language + automatic irrigation scheduling' }
               ].map((step) => (
                 <div key={step.num} className="relative z-10 flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-2xl bg-[var(--color-leaf)] text-white flex items-center justify-center text-3xl font-[var(--font-syne)] font-black shadow-xl mb-6 ring-8 ring-green-50">
                      {step.num}
                    </div>
                    <h3 className="text-xl font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-3">{step.title}</h3>
                    <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">{step.desc}</p>
                 </div>
               ))}
            </div>
         </div>
      </section>

      {/* Tech Stack section */}
      <section className="tech-section py-24 px-6 md:px-12 max-w-7xl mx-auto">
         <div className="mb-16">
            <span className="text-xs font-bold tracking-[0.15em] uppercase text-[var(--color-earth)] mb-4 block">Technology</span>
            <h2 className="text-4xl md:text-5xl font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-6">Full-stack intelligent farming</h2>
            <p className="text-lg text-[var(--color-text-muted)] max-w-2xl font-light">Built on proven, scalable open tools — designed to run on incredibly low infrastructure costs.</p>
         </div>

         <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[
             { layer: 'Farmer Interface', name: 'WhatsApp Business API', desc: 'Zero friction entry point. 2B+ users already have it.', tags: ['Twilio / Meta API', 'Voice notes', 'Image input'] },
             { layer: 'AI / Vision', name: 'Crop Disease Model', desc: 'CNN trained on 50,000+ crop disease images across 26 disease classes.', tags: ['PlantVillage dataset', 'TensorFlow Lite', 'Custom fine-tune'] },
             { layer: 'IoT Layer', name: 'Field Sensor Hub', desc: 'Low-cost sensors relay soil and crop data to the cloud via 2G/LoRa.', tags: ['ESP32', 'NPK sensor', 'Moisture probe', 'MQTT'] },
             { layer: 'Intelligence', name: 'Multilingual LLM', desc: 'GPT / Gemini API understands and responds in 12 Indian languages including Assamese.', tags: ['OpenAI / Gemini', 'IndicBERT', 'Voice TTS'] },
             { layer: 'External Data', name: 'Context APIs', desc: 'Real-time weather, pest alerts, and mandi market prices fed into every decision.', tags: ['OpenWeather', 'IMD API', 'eNAM Market'] },
             { layer: 'Automation', name: 'Smart Irrigation', desc: 'Moisture + weather data triggers pump relay automatically. Farmer confirms or overrides via WhatsApp.', tags: ['Relay module', 'Rule engine', 'WhatsApp confirm'] }
           ].map((tech, i) => (
              <div key={i} className="p-8 rounded-3xl border border-[var(--color-border)] bg-zinc-50 hover:bg-white hover:shadow-xl hover:border-green-300 transition-all group">
                <div className="text-[10px] font-bold tracking-widest uppercase text-[var(--color-earth)] mb-2">{tech.layer}</div>
                <h3 className="text-xl font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-3">{tech.name}</h3>
                <p className="text-sm text-[var(--color-text-muted)] mb-6 line-clamp-2">{tech.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {tech.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-white border border-gray-200 text-xs text-gray-600 rounded-full shadow-sm">{tag}</span>
                  ))}
                </div>
              </div>
           ))}
         </div>
      </section>

      {/* Revenue Section */}
      <section className="rev-section py-24 px-6 md:px-12 bg-[#1A2E1A] text-white">
         <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
               <span className="text-xs font-bold tracking-[0.15em] uppercase text-[var(--color-accent)] mb-4 block">Business Model</span>
               <h2 className="text-4xl md:text-5xl font-[var(--font-syne)] font-bold mb-6">Built to grow with the farmer</h2>
               <p className="text-lg text-white/70 font-light">Free to start. Pay as yields improve.</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {[
                { icon: '📦', title: 'IoT Kit Sales', desc: '₹1,200 sensor kit sold via agri-input stores and FPOs. Hardware margin ~35%.' },
                { icon: '💬', title: 'Premium Advisory', desc: '₹99/month for unlimited AI advice + market price alerts. Free tier: 5 msgs/week.' },
                { icon: '🏦', title: 'Agri-Input Tie-ups', desc: 'Fertiliser, seed, and pesticide brands pay per verified recommendation click.' },
                { icon: '🏛️', title: 'Govt & NGO Contracts', desc: 'District-level deployment contracts with state agriculture departments and KVKs.' }
              ].map((rev, i) => (
                <div key={i} className="flex p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors gap-6">
                   <div className="text-4xl flex-shrink-0">{rev.icon}</div>
                   <div>
                     <h3 className="text-xl font-[var(--font-syne)] font-bold text-[var(--color-accent)] mb-2">{rev.title}</h3>
                     <p className="text-sm text-white/70 leading-relaxed">{rev.desc}</p>
                   </div>
                </div>
              ))}
            </div>
         </div>
      </section>

      {/* The Ask */}
      <section className="ask-section py-32 px-6 text-center max-w-4xl mx-auto">
         <span className="text-xs font-bold tracking-[0.15em] uppercase text-[var(--color-earth)] mb-4 block">Our Ask</span>
         <h2 className="text-4xl md:text-5xl font-[var(--font-syne)] font-bold text-[var(--color-soil)] mb-8">Seed funding to prove the model</h2>
         
         <div className="text-7xl md:text-9xl font-black font-[var(--font-syne)] text-[var(--color-leaf)] tracking-tighter mb-8 drop-shadow-sm">
           ₹8 Lakh
         </div>

         <p className="text-xl text-[var(--color-text-muted)] font-light max-w-2xl mx-auto mb-16">
           To build a working pilot with 50 farmers in Jorhat district over 3 months — and show real, quantifiable yield improvement data.
         </p>

         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
           {[
             { pct: '40%', use: 'IoT hardware (50 sensor kits)' },
             { pct: '30%', use: 'AI API costs + server architecture' },
             { pct: '20%', use: 'Field operations + farmer onboarding' },
             { pct: '10%', use: 'Legal + misc buffer' }
           ].map((ask, i) => (
             <div key={i} className="p-6 rounded-2xl border border-[var(--color-border)] bg-white shadow-sm flex flex-col items-center justify-center">
               <div className="text-3xl md:text-4xl font-black font-[var(--font-syne)] text-[var(--color-soil)] mb-3">{ask.pct}</div>
               <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">{ask.use}</p>
             </div>
           ))}
         </div>

         <div className="mt-20 inline-flex flex-col items-center p-8 bg-[var(--color-mist)] rounded-3xl border border-green-200">
           <span className="text-5xl mb-4">🇮🇳</span>
           <p className="text-sm text-[var(--color-text-muted)]">
             Target market: <strong className="text-[var(--color-soil)] text-base">2.3 crore farmers in Northeast India</strong><br/>
             underserved, multilingual, and smartphone-ready today.
           </p>
         </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-6 text-center bg-[var(--color-leaf)] text-white m-4 rounded-[3rem]">
         <h2 className="text-4xl md:text-6xl font-[var(--font-syne)] font-black mb-6">Help us feed India smarter.</h2>
         <p className="text-xl text-white/80 font-light mb-10">One WhatsApp message at a time.</p>
         <button onClick={() => window.location.href = 'mailto:founders@kisaanai.tech'} className="inline-flex items-center justify-center px-10 py-5 text-lg font-bold text-[var(--color-leaf)] transition-all bg-white rounded-full hover:bg-[var(--color-accent)] hover:text-[var(--color-soil)] shadow-xl hover:-translate-y-1 hover:shadow-2xl">
           Contact the Founders <ArrowRight className="w-5 h-5 ml-2" />
         </button>
      </section>

      {/* Footer */}
      <footer className="px-6 md:px-12 py-8 flex flex-col md:flex-row items-center justify-between text-xs text-[var(--color-text-muted)] border-t border-[var(--color-border)] mt-12 gap-4 text-center md:text-left">
         <div className="font-[var(--font-syne)] font-bold text-lg text-[var(--color-leaf)]">KrishiAI</div>
         <div>Built for the Assam College Startup Hackathon &middot; 2025</div>
         <div className="flex items-center gap-1">Made with <span className="text-red-500 text-sm">♥️</span> for Indian farmers</div>
      </footer>

    </div>
  );
}
