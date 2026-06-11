const fs = require('fs');
const path = require('path');

const modules = [
  { file: 'FlexxiInvestModule.tsx', title: 'Flexxi Investment', type: 'invest', key: 'fintech_flexxi_investments' },
  { file: 'FlexxiSavingsModule.tsx', title: 'Flexxi Savings', type: 'save', key: 'fintech_flexxi_savings' },
  { file: 'CommunityInvestModule.tsx', title: 'Community Investment', type: 'invest', key: 'fintech_community_investments' },
  { file: 'CommunitySavingsModule.tsx', title: 'Community Savings', type: 'save', key: 'fintech_community_savings' }
];

const template = (title, type, keyName) => {
  const planType = type === 'invest' ? 'investment' : 'savings';
  const verb = type === 'invest' ? 'Invest' : 'Save';
  const profitLabel = type === 'invest' ? 'Profit' : 'Payout';
  const noun = type === 'invest' ? 'Investment' : 'Savings';

  return `import React, { useState, useEffect } from "react";
import { ChevronLeft, Info, DollarSign, ChevronRight, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function ${title.replace(/\s+/g, '')}Module({ fiatAccounts, onTransact, showToast }: any) {
  const [view, setView] = useState("dashboard"); // dashboard, form, confirm, success
  const [amount, setAmount] = useState("70000");
  const [tenor, setTenor] = useState(30);
  
  const ngnAccount = fiatAccounts?.find((a: any) => a.currency === "NGN") || { balance: 450200 };
  const ngnBalance = ngnAccount.balance;

  const [activePlans, setActivePlans] = useState<any[]>(() => {
    const saved = localStorage.getItem("${keyName}");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("${keyName}", JSON.stringify(activePlans));
  }, [activePlans]);

  const numericAmount = parseFloat(amount || "0");
  const dailyRate = tenor === 15 ? 0.01 : 0.014;
  const totalInterest = numericAmount * dailyRate * tenor;
  const totalReturn = numericAmount + totalInterest;

  const handleConfirm = () => {
    if (numericAmount > ngnBalance) {
      if (showToast) showToast("Insufficient NGN balance", "error");
      return;
    }
    
    if (onTransact) {
      // Create an updated fiat accounts array
      const updatedAccounts = fiatAccounts.map((acc: any) => 
        acc.currency === "NGN" ? { ...acc, balance: acc.balance - numericAmount } : acc
      );
      // onTransact(updatedAccounts, txTitle, amountStr, details, extraInfo)
      onTransact(
        updatedAccounts, 
        "${title} Start", 
        \`-\${numericAmount}\`, 
        \`Initiated \${tenor}-day ${title} plan\`
      );
    }

    const newPlan = {
      id: Date.now().toString(),
      amount: numericAmount,
      tenor,
      totalInterest,
      totalReturn,
      date: new Date().toISOString()
    };

    setActivePlans([newPlan, ...activePlans]);
    setView("success");
  };

  const renderDashboard = () => (
    <div className="w-full max-w-md mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-rule">
        <h2 className="text-xl font-display font-medium text-cream">${title}</h2>
        <button onClick={() => setView("form")} className="px-4 py-2 bg-lime text-bg-base text-sm font-bold rounded-2">
          New Plan
        </button>
      </div>

      {activePlans.length === 0 ? (
        <div className="text-center py-12 border border-rule/50 rounded-3 bg-bg-high/30">
          <DollarSign className="w-12 h-12 text-lime/50 mx-auto mb-4" />
          <p className="text-bone">No active plans yet.</p>
          <p className="text-xs text-bone/70 mt-1">Start growing your wealth today.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activePlans.map(plan => (
            <div key={plan.id} className="p-4 rounded-3 border border-rule bg-bg-elev space-y-3">
              <h3 className="font-bold text-cream">Your ${planType} plan</h3>
              <div className="grid grid-cols-2 gap-4 text-sm mt-3">
                <div className="text-bone">Invested:</div>
                <div className="text-right text-lime font-mono font-bold">₦{plan.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                
                <div className="text-bone">Tenor:</div>
                <div className="text-right text-cream font-mono">{plan.tenor} Days</div>
                
                <div className="text-bone">Interest Expected:</div>
                <div className="text-right text-cream font-mono">₦{plan.totalInterest.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                
                <div className="text-bone font-bold">Total ${profitLabel}:</div>
                <div className="text-right text-lime font-mono font-black">₦{plan.totalReturn.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderForm = () => (
    <div className="w-full max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => setView("dashboard")} className="p-2 -ml-2 rounded-full hover:bg-bg-elev text-cream transition">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-display font-medium text-cream flex-1">${verb}</h2>
        <button className="text-xs text-lime flex items-center gap-1 hover:underline">
          Rules <Info className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mb-6">
        <label className="text-sm text-bone block mb-2">${noun} Amount (₦)</label>
        <div className="relative">
          <span className="absolute left-0 top-1/2 -translate-y-1/2 text-2xl font-black text-lime font-mono">₦</span>
          <input 
            type="number" 
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="w-full bg-transparent border-b border-rule focus:border-lime text-3xl font-black font-mono text-cream outline-none py-3 pl-8 transition-colors"
          />
        </div>
        <div className="text-xs text-bone/70 mt-2 text-right">Available Balance: ₦{ngnBalance.toLocaleString()}</div>
      </div>

      <div className="bg-bg-elev rounded-3 p-5 border border-rule mt-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-bone">How Long to Keep</span>
          <span className="text-xs font-bold text-cream">{tenor} days per term</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <button 
            onClick={() => setTenor(15)}
            className={\`p-3 rounded-2 border flex flex-col items-center justify-center transition-all \${tenor === 15 ? 'border-lime bg-lime/10 text-lime' : 'border-rule bg-bg-high text-bone hover:border-lime/30'}\`}
          >
            <span className="font-bold text-lg">15 Days</span>
            <span className="text-[10px]">Daily Interest 1.00%</span>
          </button>
          
          <button 
            onClick={() => setTenor(30)}
            className={\`p-3 rounded-2 border flex flex-col items-center justify-center transition-all \${tenor === 30 ? 'border-lime bg-lime/10 text-lime' : 'border-rule bg-bg-high text-bone hover:border-lime/30'}\`}
          >
            <span className="font-bold text-lg">30 Days</span>
            <span className="text-[10px]">Daily Interest 1.40%</span>
          </button>
        </div>

        <div className="space-y-4 pt-4 border-t border-rule/50">
          <div className="flex w-full justify-between items-center cursor-pointer group" onClick={() => setView("confirm")}>
            <span className="text-sm text-bone">Expected Returns</span>
            <div className="flex items-center gap-2 text-lime font-mono font-bold">
              ₦{totalReturn.toLocaleString(undefined, {minimumFractionDigits: 2})}
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          <div className="flex w-full justify-between text-sm">
            <span className="text-bone">Due Date</span>
            <span className="text-cream font-medium">
              {new Date(Date.now() + tenor * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-bg-elev rounded-3 border border-rule flex justify-between items-center">
        <span className="text-sm text-bone">Funding Account</span>
        <span className="text-sm font-semibold text-cream">NGN Wallet (****)</span>
      </div>

      <div className="mt-8">
        <button 
          onClick={() => setView("confirm")}
          disabled={!numericAmount || numericAmount <= 0 || numericAmount > ngnBalance}
          className="w-full h-14 bg-lime hover:bg-lime/90 text-bg-base text-base font-black rounded-pill disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(var(--color-lime),0.15)]"
        >
          Proceed
        </button>
      </div>
    </div>
  );

  const renderConfirm = () => (
    <div className="w-full max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setView("form")} className="p-2 -ml-2 rounded-full hover:bg-bg-elev text-cream transition">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-display font-medium text-cream flex-1">Details</h2>
      </div>

      <div className="bg-bg-elev rounded-3 p-5 border border-rule space-y-4">
        <div className="flex justify-between items-center border-b border-rule/50 pb-4 mb-2">
          <span className="text-bone">Total Expected</span>
          <span className="text-xl font-black text-lime font-mono">₦{totalReturn.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-bone">Principal</span>
          <span className="text-cream font-mono">₦{numericAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-bone">Service fee</span>
          <span className="text-cream font-mono">₦0.00</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-bone">Daily Interest Rate</span>
          <span className="text-cream font-mono">{(dailyRate * 100).toFixed(2)}%</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-bone">Total Interest</span>
          <span className="text-lime font-mono">₦{totalInterest.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
        </div>

        <div className="pt-4 border-t border-rule/50 mt-4 text-center">
          <button 
            onClick={handleConfirm}
            className="w-full h-14 bg-lime hover:bg-lime/90 text-bg-base text-base font-black rounded-pill transition-all"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="w-full max-w-md mx-auto text-center py-12">
      <div className="w-24 h-24 rounded-full bg-lime/10 border border-lime/30 flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-12 h-12 text-lime" />
      </div>
      <h2 className="text-2xl font-display font-bold text-cream mb-2">Success!</h2>
      <p className="text-bone mb-8">Your ${title} plan has been activated.</p>
      <button 
        onClick={() => setView("dashboard")}
        className="px-8 h-12 bg-bg-elev border border-rule hover:border-lime text-cream text-sm font-bold rounded-pill transition-all"
      >
        View Dashboard
      </button>
    </div>
  );

  return (
    <div className="w-full relative">
      <AnimatePresence mode="wait">
        <motion.div
           key={view}
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           exit={{ opacity: 0, y: -10 }}
           transition={{ duration: 0.2 }}
        >
          {view === "dashboard" && renderDashboard()}
          {view === "form" && renderForm()}
          {view === "confirm" && renderConfirm()}
          {view === "success" && renderSuccess()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
`;
};

for (const mod of modules) {
  const content = template(mod.title, mod.type, mod.key);
  fs.writeFileSync(path.join(__dirname, 'src', 'components', mod.file), content);
}
console.log('Rewritten components!');
