import React, { useState, useEffect } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Button } from '../components/ui';
import { ThemeSwitcher } from '../components/ThemeSwitcher';

const INITIAL_CRYPTOS = [
  { id: 'BTC', price: 64200, change: 2.4, isUp: true },
  { id: 'ETH', price: 3450, change: 1.8, isUp: true },
  { id: 'SOL', price: 142.50, change: -4.2, isUp: false },
  { id: 'USDT', price: 1.00, change: 0.1, isUp: true },
  { id: 'AAPL', price: 175.24, change: -1.2, isUp: false },
  { id: 'TSLA', price: 210.45, change: 0.5, isUp: true },
  { id: 'US10Y', price: 4.25, change: -2.1, isUp: false },
  { id: 'NVDA', price: 890.40, change: 5.5, isUp: true },
  { id: 'AMZN', price: 180.20, change: 5.1, isUp: true },
];

export function MarketingLayout() {
  const [scrolled, setScrolled] = useState(false);
  const [cryptos, setCryptos] = useState(INITIAL_CRYPTOS);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Live tick micro fluctuations for realism
    const liveInterval = setInterval(() => {
      setCryptos(prev => prev.map(item => {
        const pct = 1 + ((Math.random() * 0.0006) - 0.0003);
        return {
          ...item,
          price: item.price * pct
        };
      }));
    }, 4000);

    return () => clearInterval(liveInterval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Ticker Bar Placeholder */}
      <div className="h-[46px] bg-lime text-bg-base flex items-center overflow-hidden border-b border-rule font-mono text-xs sm:text-sm whitespace-nowrap">
        <div className="flex w-max animate-marquee">
          {Array(2).fill(0).map((_, i) => (
            <div key={i} className="flex px-4 gap-8 font-semibold">
              {cryptos.map(item => (
                <span key={item.id} className="flex items-center gap-1.5">
                  {item.id} ${item.price.toLocaleString(undefined, { maximumFractionDigits: item.price < 100 ? 2 : 0 })}
                  <span className={`mix-blend-multiply flex items-center font-bold ${item.isUp ? 'text-[#1D6F42]' : 'text-[#A12B2B]'}`}>
                    {item.isUp ? '▲' : '▼'} {Math.abs(item.change)}%
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <nav className={`sticky top-0 z-50 px-6 py-4 transition-colors duration-200 ${scrolled ? 'bg-bg-base border-b border-rule' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-xl font-display font-bold text-cream tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-lime text-bg-base flex items-center justify-center font-bold">F</div>
            Fintech
          </Link>
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-bone">
            <Link to="/features" className="hover:text-lime transition-colors">Products</Link>
            <Link to="/app/invest" className="hover:text-lime transition-colors">Invest</Link>
            <Link to="/app/cards" className="hover:text-lime transition-colors">Cards</Link>
            <Link to="/features" className="hover:text-lime transition-colors">Features</Link>
            <Link to="/help" className="hover:text-lime transition-colors">Help</Link>
          </div>
          <div className="flex flex-row items-center space-x-4">
             <ThemeSwitcher />
             <Link to="/login" className="text-sm font-medium text-bone hover:text-cream">Sign in</Link>
             <Link to="/signup">
                <Button>Open account</Button>
             </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-bg-paper border-t border-rule py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
           <div>
              <h4 className="font-bold text-cream mb-4 font-display">Products</h4>
              <ul className="space-y-2 text-sm text-bone">
                 <li><Link to="/app/accounts" className="hover:text-lime">Accounts</Link></li>
                 <li><Link to="/app/invest" className="hover:text-lime">Invest</Link></li>
                 <li><Link to="/app/cards" className="hover:text-lime">Cards</Link></li>
                 <li><Link to="/app/payments" className="hover:text-lime">Payments</Link></li>
              </ul>
           </div>
           <div>
              <h4 className="font-bold text-cream mb-4 font-display">Company</h4>
              <ul className="space-y-2 text-sm text-bone">
                 <li><Link to="/about" className="hover:text-lime">About Us</Link></li>
                 <li><Link to="/features" className="hover:text-lime">Features</Link></li>
                 <li><Link to="/help" className="hover:text-lime">Help Center</Link></li>
                 <li><Link to="/blog" className="hover:text-lime">Blog</Link></li>
              </ul>
           </div>
           <div>
              <h4 className="font-bold text-cream mb-4 font-display">Legal</h4>
              <ul className="space-y-2 text-sm text-bone">
                 <li><Link to="/help" className="hover:text-lime">Terms of Service</Link></li>
                 <li><Link to="/help" className="hover:text-lime">Privacy Policy</Link></li>
                 <li><Link to="/help" className="hover:text-lime">AML Policy</Link></li>
              </ul>
           </div>
           <div>
              <h4 className="font-bold text-cream mb-4 font-display">Connect</h4>
              <ul className="space-y-2 text-sm text-bone">
                 <li><Link to="/help" className="hover:text-lime">Support</Link></li>
                 <li><Link to="/help" className="hover:text-lime">Twitter</Link></li>
                 <li><Link to="/help" className="hover:text-lime">Telegram</Link></li>
              </ul>
           </div>
        </div>
      </footer>
    </div>
  );
}
