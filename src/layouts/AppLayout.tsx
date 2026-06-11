import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ArrowRightLeft, Wallet, CreditCard, PieChart,
  Bell, HelpCircle, Settings, Search, Menu, X, ShieldAlert, History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { CurrencyConverterIsland } from '../components/CurrencyConverterIsland';
import { WalkthroughTutorial } from '../components/WalkthroughTutorial';

const NAV_ITEMS = [
  { icon: <LayoutDashboard className="w-5 h-5"/>, label: "Overview", path: "/app" },
  { icon: <Wallet className="w-5 h-5"/>, label: "Accounts", path: "/app/accounts" },
  { icon: <PieChart className="w-5 h-5"/>, label: "Invest & Earn", path: "/app/invest" },
  { icon: <CreditCard className="w-5 h-5"/>, label: "Cards", path: "/app/cards" },
  { icon: <ArrowRightLeft className="w-5 h-5"/>, label: "Payments", path: "/app/payments" },
  { icon: <History className="w-5 h-5"/>, label: "Transaction History", path: "/app/transactions" },
];

const SECONDARY_NAV = [
  { icon: <Bell className="w-5 h-5"/>, label: "Notifications", path: "/app/notifications" },
  { icon: <HelpCircle className="w-5 h-5"/>, label: "Support", path: "/app/support" },
  { icon: <ShieldAlert className="w-5 h-5"/>, label: "Security", path: "/app/security" },
  { icon: <Settings className="w-5 h-5"/>, label: "Settings", path: "/app/settings" },
];

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const extraMobileNav = [...SECONDARY_NAV];

  return (
    <div className="min-h-screen bg-bg-base flex text-cream font-sans">
      {/* Sidebar Desktop (Hidden on mobile entirely) */}
      <aside className="hidden lg:flex sticky top-0 h-screen left-0 z-40 w-64 bg-bg-paper border-r border-rule flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-rule shrink-0">
          <span className="text-xl font-display font-bold text-lime tracking-tight">Fintech.</span>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-6">
          <div className="space-y-1">
            {NAV_ITEMS.map(item => {
              const active = location.pathname === item.path || (location.pathname.startsWith(item.path) && item.path !== "/app");
              return (
                <Link key={item.path} to={item.path} className={`flex items-center gap-3 px-3 py-2.5 rounded-2 text-sm font-medium transition-colors ${active ? 'bg-rule text-lime' : 'text-bone hover:text-cream hover:bg-rule-soft'}`}>
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="h-px bg-rule mx-3" />

          <div className="space-y-1">
            {SECONDARY_NAV.map(item => {
              const active = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} className={`flex items-center gap-3 px-3 py-2.5 rounded-2 text-sm font-medium transition-colors ${active ? 'bg-rule text-lime' : 'text-bone hover:text-cream hover:bg-rule-soft'}`}>
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 border-t border-rule shrink-0">
          <div className="flex items-center gap-3 p-2 rounded-2 hover:bg-rule-soft transition-colors cursor-pointer">
            <div className="w-10 h-10 rounded-pill bg-bg-elev border border-rule flex items-center justify-center shrink-0">
              <span className="text-lime text-xs font-bold leading-none">JD</span>
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-medium text-cream truncate">John Doe</div>
              <div className="text-xs text-lime flex items-center gap-1 mt-0.5 font-medium">Verified Member</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        {/* Topbar */}
        <header className="h-16 shrink-0 bg-bg-base/80 backdrop-blur-md border-b border-rule flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <span className="lg:hidden text-xl font-display font-bold text-lime tracking-tight">Fintech.</span>
            <div className="hidden sm:block lg:hidden w-px h-6 bg-rule" />
            <div className="hidden sm:block text-sm text-bone font-medium">Fintech Platform</div>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 bg-bg-paper border border-rule rounded-2 px-3 py-1.5 text-sm text-bone w-64 hover:border-rule-strong cursor-text transition-colors">
                <Search className="w-4 h-4" />
                <span>Search features (⌘K)</span>
             </div>
             <ThemeSwitcher />
             <Link to="/app/notifications" className="text-bone hover:text-lime relative transition-transform active:scale-95 block p-1">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rust rounded-pill border-2 border-bg-base animate-pulse" />
             </Link>
          </div>
        </header>

        {/* Dashboard Content area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative">
           <WalkthroughTutorial />
           <Outlet />
        </main>
      </div>

      {/* Bottom Tab Bar (Mobile) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-bg-paper border-t border-rule flex items-center justify-around pb-safe h-16 z-40 shadow-xl">
        {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[3]].map(item => (
           <Link key={item.path} to={item.path} className="w-full h-full flex flex-col items-center justify-center">
             <motion.div 
               whileTap={{ scale: 0.86 }} 
               transition={{ type: "spring", stiffness: 380, damping: 14 }}
               className={`flex flex-col items-center justify-center space-y-1 ${location.pathname === item.path || (location.pathname.startsWith(item.path) && item.path !== "/app") ? 'text-lime' : 'text-bone'}`}
             >
               {item.icon}
               <span className="text-[10px] font-medium">{item.label}</span>
             </motion.div>
           </Link>
        ))}
        <button onClick={() => setMobileMenuOpen(true)} className="w-full h-full flex flex-col items-center justify-center">
          <motion.div 
            whileTap={{ scale: 0.86 }}
            transition={{ type: "spring", stiffness: 380, damping: 14 }}
            className={`flex flex-col items-center justify-center space-y-1 ${mobileMenuOpen ? 'text-lime' : 'text-bone'}`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-medium">More</span>
          </motion.div>
        </button>
      </div>

      {/* Mobile More Menu */}
      <AnimatePresence>
         {mobileMenuOpen && (
            <>
               <motion.div 
                 initial={{ opacity: 0 }} 
                 animate={{ opacity: 1 }} 
                 exit={{ opacity: 0 }} 
                 className="fixed inset-0 bg-bg-base/85 backdrop-blur-sm z-50 lg:hidden"
                 onClick={() => setMobileMenuOpen(false)}
               />
               <motion.div 
                 initial={{ y: '100%' }} 
                 animate={{ y: 0 }} 
                 exit={{ y: '100%' }}
                 transition={{ type: "spring", damping: 26, stiffness: 280 }}
                 drag="y"
                 dragConstraints={{ top: 0 }}
                 dragElastic={0.4}
                 onDragEnd={(e, info) => {
                   if (info.offset.y > 110 || info.velocity.y > 400) {
                     setMobileMenuOpen(false);
                   }
                 }}
                 className="fixed bottom-0 left-0 right-0 bg-bg-paper border-t border-rule rounded-t-[20px] p-6 z-50 lg:hidden pb-safe touch-none select-none max-h-[85vh] overflow-y-auto"
               >
                  {/* Elegant Tactile Bottom-Sheet Dismiss Grab handle */}
                  <div className="w-12 h-1.5 bg-rule rounded-full mx-auto mb-5 opacity-80 cursor-grab active:cursor-grabbing" />

                  <div className="flex items-center justify-between mb-6">
                     <h3 className="text-xl font-display font-bold text-cream">More Options</h3>
                     <button onClick={() => setMobileMenuOpen(false)} className="text-bone hover:text-cream p-1 active:scale-90 transition-transform">
                        <X className="w-6 h-6" />
                     </button>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-y-6 gap-x-2">
                     <Link 
                        to="/app/payments" 
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex flex-col items-center text-center gap-2"
                     >
                        <motion.div 
                          whileTap={{ scale: 0.85 }}
                          transition={{ type: "spring", stiffness: 350, damping: 12 }}
                          className="w-12 h-12 rounded-full bg-bg-elev border border-rule flex items-center justify-center text-cream"
                        >
                          <ArrowRightLeft className="w-5 h-5"/>
                        </motion.div>
                        <span className="text-[10px] font-medium text-bone leading-tight">Payments</span>
                     </Link>

                     <Link 
                        to="/app/transactions" 
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex flex-col items-center text-center gap-2"
                     >
                        <motion.div 
                           whileTap={{ scale: 0.85 }}
                           transition={{ type: "spring", stiffness: 350, damping: 12 }}
                           className="w-12 h-12 rounded-full bg-bg-elev border border-rule flex items-center justify-center text-cream"
                        >
                           <History className="w-5 h-5"/>
                        </motion.div>
                        <span className="text-[10px] font-medium text-bone leading-tight">History</span>
                     </Link>

                     {extraMobileNav.map(item => (
                        <Link 
                          key={item.path} 
                          to={item.path} 
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex flex-col items-center text-center gap-2"
                        >
                           <motion.div 
                             whileTap={{ scale: 0.85 }}
                             transition={{ type: "spring", stiffness: 350, damping: 12 }}
                             className="w-12 h-12 rounded-full bg-bg-elev border border-rule flex items-center justify-center text-cream"
                           >
                             {item.icon}
                           </motion.div>
                           <span className="text-[10px] font-medium text-bone leading-tight">{item.label}</span>
                        </Link>
                     ))}
                  </div>

                  {/* User Area in Mobile Menu */}
                  <div className="mt-8 pt-6 border-t border-rule">
                     <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-pill bg-bg-elev border border-rule flex items-center justify-center shrink-0">
                           <span className="text-lime text-sm font-bold leading-none">JD</span>
                        </div>
                        <div className="flex-1 overflow-hidden">
                           <div className="text-sm font-medium text-cream truncate">John Doe</div>
                           <div className="text-xs text-lime flex items-center gap-1 mt-0.5 font-medium">Verified Member</div>
                        </div>
                     </div>
                  </div>
               </motion.div>
            </>
         )}
      </AnimatePresence>
      
      {/* Global Currency Converter Floating Island */}
      <CurrencyConverterIsland />
    </div>
  );
}

