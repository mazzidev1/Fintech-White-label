import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, ArrowRight, Check, Diamond, Globe, ShieldCheck, CreditCard, ChevronRight, TrendingUp, Zap, Fingerprint, RefreshCcw, Star, Landmark as LandMark } from 'lucide-react';
import { Button, Card, Chip } from '../components/ui';
import { Link } from 'react-router-dom';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string, key?: React.Key }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function FadeInTr({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string, key?: React.Key }) {
  return (
    <motion.tr
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.tr>
  );
}

export default function Landing() {
  return (
    <div className="flex flex-col flex-1">
      <HeroSection />
      <ProductsSection />
      <MarketsSection />
      <CardsSection />
      <FeaturesSection />
      <TrustSection />
      <FinalCTASection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="pt-24 pb-16 px-6 relative border-b border-rule overflow-hidden">
      <div className="max-w-7xl mx-auto text-center lg:text-left grid lg:grid-cols-2 gap-16 items-center">
         <FadeIn>
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-[1.1] mb-6">
               All your money.<br/>
               <i className="font-serif font-normal italic text-lime">One app.</i>
            </h1>
            <p className="text-lg text-bone mb-10 max-w-lg mx-auto lg:mx-0 leading-relaxed">
               Spend fiat globally with virtual cards, invest in stocks, or trade securely on our non-custodial DEX. Traditional and modern finance, united.
            </p>
            <div className="flex flex-wrap flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
               <Link to="/signup" className="w-full sm:w-auto">
                  <Button size="lg" className="h-14 w-full bg-lime text-bg-base font-bold hover:bg-lime/90">Get Started Free</Button>
               </Link>
               <Link to="/signup" className="w-full sm:w-auto">
                  <Button variant="ghost" size="lg" className="h-[54px] w-full text-bone hover:text-cream transition-colors gap-2 font-medium">
                     <Play className="w-[18px] h-[18px] shrink-0 text-lime" />
                     See how it works
                  </Button>
               </Link>
            </div>
         </FadeIn>

         <FadeIn delay={0.2} className="relative hidden lg:block h-[500px]">
            <div className="relative w-full h-full max-w-[500px] mx-auto perspective-[1000px]">
               {/* Abstract decorative elements */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-lime-tint rounded-full blur-[120px] opacity-10 pointer-events-none"></div>
               
               {/* UI Mockup composition */}
               <Card className="absolute top-4 right-4 w-64 p-4 shadow-2xl z-20 hover:-translate-y-2 transition-transform transform-gpu rotate-[2deg]">
                  <div className="text-xs text-bone mb-2">Total Net Worth</div>
                  <div className="text-3xl font-display font-bold text-cream tabular-nums">$42,350</div>
                  <div className="text-sm text-good mt-1 font-medium">+3.01% today</div>
               </Card>

               <div className="absolute top-32 left-0 w-80 p-6 rounded-3 bg-gradient-to-br from-[#1a1c20] to-[#0f1013] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-rule z-30 hover:-translate-y-2 transition-transform transform-gpu -rotate-[4deg]">
                  <div className="flex justify-between items-center mb-10">
                     <div className="text-xl font-display font-bold text-cream">Fintech Card</div>
                     <div className="text-2xl italic font-bold text-lime">VISA</div>
                  </div>
                  <div className="font-mono text-2xl tracking-widest text-cream mb-6">4521 8933 2194 ••••</div>
                  <div className="flex justify-between text-xs text-bone uppercase tracking-wider">
                     <span>John Doe</span>
                     <span>12/28</span>
                  </div>
               </div>

               <Card className="absolute bottom-10 right-10 w-72 p-5 shadow-2xl z-10 hover:-translate-y-2 transition-transform transform-gpu rotate-[3deg]">
                  <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-bold text-black text-2xl leading-none"></div>
                        <div>
                           <div className="text-sm font-bold text-cream">Apple Inc.</div>
                           <div className="text-xs text-bone font-mono">AAPL</div>
                        </div>
                     </div>
                     <Star className="w-5 h-5 text-lime" fill="currentColor"/>
                  </div>
                  <div className="flex justify-between items-end">
                     <div className="font-mono text-2xl text-cream tabular-nums">$175.24</div>
                     <Chip variant="success" className="font-bold">+1.2%</Chip>
                  </div>
               </Card>
            </div>
         </FadeIn>
      </div>

      <FadeIn delay={0.4} className="mt-24 pt-8 border-t border-rule grid grid-cols-2 md:grid-cols-4 gap-8 text-sm font-medium text-bone border-b border-rule-soft pb-8 md:border-b-0 md:pb-0 max-w-7xl mx-auto text-center md:text-left">
         <div><div className="text-2xl font-display font-bold text-cream mb-1">50+</div> Assets Supported</div>
         <div><div className="text-2xl font-display font-bold text-cream mb-1">0%</div> Global FX Fees</div>
         <div><div className="text-2xl font-display font-bold text-cream mb-1">5.2%</div> High-Yield Savings</div>
         <div><div className="text-2xl font-display font-bold text-cream mb-1">24/7</div> Access & Support</div>
      </FadeIn>
    </section>
  );
}

function ProductsSection() {
  const products = [
    { title: "Global Payments", desc: "Send, receive, and manage multiple fiat currencies instantly.", icon: <Globe className="w-6 h-6"/>, highlight: false },
    { title: "Virtual Cards", desc: "Spend any currency globally with zero FX markup fees.", icon: <CreditCard className="w-6 h-6"/>, highlight: true },
    { title: "Stocks", desc: "Invest early in companies you believe in, fractionally.", icon: <TrendingUp className="w-6 h-6"/>, highlight: false },
    { title: "DeFi & Staking", desc: "Swap via non-custodial DEX and earn yield on your crypto.", icon: <Zap className="w-6 h-6"/>, highlight: false },
  ];

  return (
    <section className="py-24 px-6 border-b border-rule bg-bg-elev">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="mb-16 text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">
            Everything you need. <br/> Nothing you <i className="font-serif font-normal italic text-bone">don't.</i>
          </h2>
          <p className="text-bone leading-relaxed">Stop bouncing between 5 different apps to manage your money. Fintech combines your bank, broker, and crypto wallet securely.</p>
        </FadeIn>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p, i) => (
            <FadeIn key={i} delay={i * 0.1} className="h-full">
              <Link to="/signup" className="block h-full">
                <Card className={`p-8 h-full flex flex-col group hover:-translate-y-1 hover:border-lime-line transition-all duration-300 ${p.highlight ? 'bg-lime text-bg-base border-lime-deep' : 'hover:border-rule-strong'}`}>
                  <div className={`w-12 h-12 rounded-pill flex items-center justify-center mb-6 transition-colors ${p.highlight ? 'bg-bg-base text-lime' : 'bg-rule text-cream group-hover:bg-lime group-hover:text-bg-base'}`}>
                     {p.icon}
                  </div>
                  <h3 className="font-display font-bold text-xl mb-3">{p.title}</h3>
                  <p className={`text-sm mb-8 leading-relaxed ${p.highlight ? 'text-bg-high/80' : 'text-bone'}`}>{p.desc}</p>
                </Card>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

const sparklineData = [10, 15, 13, 20, 18, 25, 23, 28, 25, 30];
const sparkline = sparklineData.map((v, i) => ({ val: v, name: i }));

function MarketsSection() {
  const assets = [
    { name: 'Apple Inc.', ticker: 'AAPL', price: '$175.24', change: '+1.20%', isUp: true, type: 'Stock' },
    { name: 'Bitcoin', ticker: 'BTC', price: '$64,200', change: '+4.20%', isUp: true, type: 'Crypto' },
    { name: 'Tesla', ticker: 'TSLA', price: '$210.45', change: '-2.40%', isUp: false, type: 'Stock' },
    { name: 'Ethereum', ticker: 'ETH', price: '$3,450', change: '+2.10%', isUp: true, type: 'Crypto' },
    { name: 'US Treasury 10Y', ticker: 'US10Y', price: '4.25%', change: '+0.05', isUp: true, type: 'Bond' },
  ];

  return (
    <section className="py-24 px-6 border-b border-rule">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
             <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">
               Trade across boundaries.
             </h2>
             <p className="text-bone">Equities, Crypto, or Bonds. Access the global markets from one interface.</p>
          </div>
          <Link to="/signup">
             <Button variant="secondary" className="gap-2">View all markets <ChevronRight className="w-4 h-4" /></Button>
          </Link>
        </FadeIn>

        <div className="overflow-x-auto border border-rule rounded-3 bg-bg-elev">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="text-xs text-bone border-b border-rule bg-bg-base/50">
                <th className="py-4 font-medium pl-6 uppercase tracking-wider">Asset</th>
                <th className="py-4 font-medium uppercase tracking-wider">Type</th>
                <th className="py-4 font-medium uppercase tracking-wider hidden md:table-cell">Trend</th>
                <th className="py-4 font-medium uppercase tracking-wider text-right">Price</th>
                <th className="py-4 font-medium uppercase tracking-wider text-right pr-6">Change</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((coin, i) => (
                <FadeInTr key={coin.ticker} delay={i * 0.1} className="table-row group border-b border-rule last:border-0 hover:bg-rule-soft transition-colors cursor-pointer">
                  <td className="py-5 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-bg-base border border-rule flex items-center justify-center font-bold text-sm shrink-0">{coin.ticker[0]}</div>
                      <div>
                        <div className="font-medium text-cream">{coin.name}</div>
                        <div className="text-xs text-bone font-mono">{coin.ticker}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-5">
                     <Chip variant="neutral">{coin.type}</Chip>
                  </td>
                  <td className="py-5 hidden md:table-cell w-32">
                    <div className="h-10 w-28">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sparkline}>
                          <Area type="monotone" dataKey="val" stroke={coin.isUp ? 'var(--color-good)' : 'var(--color-bad)'} strokeWidth={2} fill="transparent" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </td>
                  <td className="py-5 text-right">
                    <div className="font-mono text-cream font-medium tabular-nums">{coin.price}</div>
                  </td>
                  <td className="py-5 text-right pr-6">
                    <div className={`font-mono font-medium ${coin.isUp ? 'text-good' : 'text-bad'}`}>{coin.change}</div>
                  </td>
                </FadeInTr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function CardsSection() {
   return (
      <section className="py-24 md:py-32 px-6 border-b border-rule overflow-hidden bg-bg-elev">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
         <div className="relative h-[300px] sm:h-[400px] flex items-center justify-center perspective-[1000px] order-2 lg:order-1">
            <div className="absolute w-[300px] sm:w-[360px] aspect-[1.58] rounded-[20px] bg-gradient-to-br from-[#1a1c20] to-[#0f1013] border border-rule shadow-[0_20px_50px_rgba(0,0,0,0.5)] rotate-[12deg] transform-gpu translate-z-[100px] flex flex-col justify-between p-6 sm:p-8 z-20 transition-transform hover:rotate-0 hover:translate-z-[150px] duration-500">
               <div className="flex justify-between items-center">
                  <div className="text-lg sm:text-xl font-display font-bold text-cream">Fintech Black</div>
                  <div className="text-xl sm:text-2xl italic font-bold text-lime">VISA</div>
               </div>
               <div>
                  <div className="font-mono text-xl sm:text-2xl tracking-widest text-cream mb-4">4521 8933 2194 ••••</div>
                  <div className="flex justify-between text-xs sm:text-sm text-bone uppercase tracking-wider font-medium">
                     <span>John Doe</span>
                     <span>12/28</span>
                  </div>
               </div>
            </div>
            
            <div className="absolute w-[300px] sm:w-[360px] aspect-[1.58] rounded-[20px] bg-[#1e2329] border border-slate-700 shadow-xl -rotate-[5deg] transform-gpu translate-x-12 -translate-y-8 flex flex-col justify-between p-6 sm:p-8 opacity-80 z-10 transition-transform hover:rotate-0 hover:translate-x-16 hover:-translate-y-12 duration-500">
               <div className="flex justify-between items-center">
                  <div className="text-lg sm:text-xl font-display font-bold text-cream">Fintech Euro</div>
                  <div className="text-xl sm:text-2xl italic font-bold text-white">VISA</div>
               </div>
               <div>
                  <div className="font-mono text-xl sm:text-2xl tracking-widest text-cream mb-4">•••• •••• •••• 1024</div>
                  <div className="flex justify-between text-xs sm:text-sm text-bone uppercase tracking-wider font-medium">
                     <span>John Doe</span>
                     <span>04/27</span>
                  </div>
               </div>
            </div>
         </div>

        <FadeIn className="z-10 order-1 lg:order-2">
          <h2 className="text-3xl md:text-5xl font-display font-bold leading-tight mb-6">
            Cards configured for a <br/><i className="font-serif font-normal italic text-lime">global lifestyle.</i>
          </h2>
          <p className="text-lg text-bone mb-10 leading-relaxed">
            Generate unlimited virtual cards instantly. Link them to specific fiat currencies or stablecoins, and spend anywhere in the world with zero hidden transaction fees.
          </p>
          <ul className="space-y-4 mb-8">
             <li className="flex items-center gap-4 text-cream"><div className="w-8 h-8 rounded-full bg-lime/10 flex items-center justify-center shrink-0"><Check className="w-5 h-5 text-lime" /></div> <span>Apple Pay & Google Pay ready out of the box.</span></li>
             <li className="flex items-center gap-4 text-cream"><div className="w-8 h-8 rounded-full bg-lime/10 flex items-center justify-center shrink-0"><Check className="w-5 h-5 text-lime" /></div> <span>Auto-convert crypto to fiat at the point of sale.</span></li>
             <li className="flex items-center gap-4 text-cream"><div className="w-8 h-8 rounded-full bg-lime/10 flex items-center justify-center shrink-0"><Check className="w-5 h-5 text-lime" /></div> <span>Set strict spending limits per card.</span></li>
          </ul>
        </FadeIn>
      </div>
    </section>
   )
}

function FeaturesSection() {
  const features = [
    { icon: <ShieldCheck className="w-6 h-6"/>, title: "Bank-grade security", desc: "Cold storage for 98% of crypto funds, and FDIC insurance up to $2M via partner banks." },
    { icon: <Globe className="w-6 h-6"/>, title: "Borderless infrastructure", desc: "Send money to 50+ countries instantly using our optimized fiat rails and stablecoin ledgers." },
    { icon: <LandMark className="w-6 h-6"/>, title: "Yield generation", desc: "Earn up to 5.2% APY on idle cash or stake crypto for network rewards natively." },
    { icon: <Fingerprint className="w-6 h-6"/>, title: "Biometric Login", desc: "Secure your account with native device biometrics. Face ID and Touch ID fully supported." },
    { icon: <RefreshCcw className="w-6 h-6"/>, title: "Auto-Invest (DCA)", desc: "Set up recurring purchases to dollar-cost average into your favorite stocks and crypto." },
    { icon: <Diamond className="w-6 h-6"/>, title: "All-Inclusive Access", desc: "Every user gets full access to zero-fee DEX trades, fractional stocks, and premium limits by default." },
  ];

  return (
    <section className="py-24 px-6 border-b border-rule">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">
            Built for modern <i className="font-serif font-normal italic text-bone">wealth.</i>
          </h2>
          <p className="text-bone">Powerful tools designed to increase your net worth and protect what you already have.</p>
        </FadeIn>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          {features.map((f, i) => (
            <FadeIn key={i} delay={i * 0.1} className="flex gap-5">
              <div className="shrink-0 w-12 h-12 rounded-2 bg-bg-elev border border-rule flex items-center justify-center text-lime shadow-sm hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <div>
                <h4 className="font-bold text-cream mb-2 font-display text-lg">{f.title}</h4>
                <p className="text-sm text-bone leading-relaxed">{f.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrustSection() {
  return (
    <section className="py-24 md:py-32 px-6 border-b border-rule text-center flex flex-col items-center bg-bg-elev relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
      
      <FadeIn className="max-w-4xl relative z-10">
        <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">Audited, Insured, & Transparent.</h2>
        <p className="text-bone mb-16 text-lg max-w-2xl mx-auto">Your security is our absolute highest priority. We maintain exhaustive compliance and industry-leading infrastructural protection.</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
           <div className="flex flex-col items-center bg-bg-base p-6 rounded-3 border border-rule">
             <div className="text-3xl md:text-4xl font-display font-bold text-cream mb-2">SOC 2</div>
             <div className="text-sm text-bone">Type II Certified</div>
           </div>
           <div className="flex flex-col items-center bg-bg-base p-6 rounded-3 border border-rule">
             <div className="text-3xl md:text-4xl font-display font-bold text-cream mb-2">$2M</div>
             <div className="text-sm text-bone">FDIC Insured*</div>
           </div>
           <div className="flex flex-col items-center bg-bg-base p-6 rounded-3 border border-rule">
             <div className="text-3xl md:text-4xl font-display font-bold text-cream mb-2">98%</div>
             <div className="text-sm text-bone">Crypto Cold Storage</div>
           </div>
           <div className="flex flex-col items-center bg-bg-base p-6 rounded-3 border border-rule">
             <div className="text-3xl md:text-4xl font-display font-bold text-cream mb-2">AES</div>
             <div className="text-sm text-bone">256-bit Encryption</div>
           </div>
        </div>
        
        <p className="text-xs text-stone max-w-xl mx-auto">*FDIC insurance is provided by our partner banks and applies to USD fiat deposits up to the legal limits. Cryptocurrencies are not governed by the FDIC.</p>
      </FadeIn>
    </section>
  )
}

function FinalCTASection() {
  return (
    <section className="py-32 px-6 text-center bg-bg-base relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
         <div className="w-[800px] h-[800px] bg-lime-tint rounded-full blur-[120px] opacity-10"></div>
      </div>
      <FadeIn className="relative z-10 max-w-3xl mx-auto">
        <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">Consolidate your financial life.</h2>
        <p className="text-lg text-bone mb-10">Join over 2.4 million users who manage their fiat, crypto, and stocks in one unified app.</p>
        <Link to="/signup">
          <Button size="lg" className="h-14 px-10 text-lg shadow-xl shadow-lime-tint/20 hover:scale-[1.02] transition-transform">Create free account</Button>
        </Link>
      </FadeIn>
    </section>
  )
}
