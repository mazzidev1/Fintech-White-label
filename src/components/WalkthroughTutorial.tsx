import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, ChevronRight, Check } from 'lucide-react';

const TUTORIALS: Record<string, { title: string, steps: string[] }> = {
  "/app": {
    title: "Dashboard Overview",
    steps: [
      "Welcome to your global fintech dashboard.",
      "Track your total net worth and recent transactions in real-time.",
      "Use Quick Actions for instant deposits, sending money, or paying bills."
    ]
  },
  "/app/accounts": {
    title: "Currency Accounts",
    steps: [
      "Manage your multi-currency balances here.",
      "Instantly exchange between USD, NGN, EUR, and Crypto.",
      "Add internal notes to specific accounts to track budgets."
    ]
  },
  "/app/invest": {
    title: "Invest & Earn",
    steps: [
      "Grow your wealth with high-yield savings and cooperatve pools.",
      "Trade stocks or tokenized assets on the global active market.",
      "Stake cryptocurrency and explore decentralized liquidity options."
    ]
  },
  "/app/cards": {
    title: "Card Management",
    steps: [
      "Create virtual standard or physical debit cards.",
      "Link distinct fiat accounts for specific card spending limits.",
      "Use 'Simulate Swipe' to securely test card active spending."
    ]
  },
  "/app/payments": {
    title: "Bills & Vendor Payments",
    steps: [
      "Pay for Airtime, Data, Electricity, and Cable TV instantly.",
      "Transfer money via local NUBAN or scan Vendor QR Codes.",
      "Leverage the Flash Sales tab for 500MB+ data discounts."
    ]
  }
};

export function WalkthroughTutorial() {
  const location = useLocation();
  const path = location.pathname;
  const tutorial = TUTORIALS[path] || null;

  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (tutorial) {
      const completed = localStorage.getItem(`tutorial_completed_${path}`);
      if (!completed) {
        setIsOpen(true);
        setCurrentStep(0);
      }
    } else {
      setIsOpen(false);
    }
  }, [path, tutorial]);

  const handleNext = () => {
    if (!tutorial) return;
    if (currentStep < tutorial.steps.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      localStorage.setItem(`tutorial_completed_${path}`, 'true');
      setIsOpen(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem(`tutorial_completed_${path}`, 'true');
    setIsOpen(false);
  };

  if (!isOpen || !tutorial) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          className="bg-lime/10 border border-lime shadow-lg rounded-3 p-4 mb-4 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-lime/20 blur-3xl -z-10 rounded-full" />
          
          <button 
            onClick={handleDismiss}
            className="absolute top-3 right-3 text-lime hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-4 z-10 relative">
            <div className="w-10 h-10 rounded-full bg-lime/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-lime" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-black text-lime uppercase tracking-widest">{tutorial.title} Tutorial</h4>
              <p className="text-sm text-cream mt-1 leading-relaxed">
                {tutorial.steps[currentStep]}
              </p>
              
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-1.5">
                  {tutorial.steps.map((_, i) => (
                    <div 
                      key={i} 
                      className={`h-1.5 rounded-full transition-all ${i === currentStep ? 'w-4 bg-lime' : 'w-1.5 bg-lime/30'}`}
                    />
                  ))}
                </div>
                <button
                  onClick={handleNext}
                  className="bg-lime hover:bg-lime-soft text-bg-base text-xs font-bold px-4 py-2 rounded flex items-center gap-1 transition-colors"
                >
                  {currentStep === tutorial.steps.length - 1 ? (
                    <>Got it <Check className="w-4 h-4" /></>
                  ) : (
                    <>Next <ChevronRight className="w-4 h-4" /></>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
