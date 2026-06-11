import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Plus, Wallet, PiggyBank, RefreshCw } from 'lucide-react';
import { Button } from './ui';

export default function FlexxiSavingsModule({ fiatAccounts, onTransact, showToast }: any) {
  const ngnAccount = fiatAccounts?.find((a: any) => a.currency === "NGN") || { balance: 0 };
  const ngnBalance = Number(ngnAccount.balance || 0);

  const [savingsPlans, setSavingsPlans] = useState<any[]>(() => {
    const s = localStorage.getItem("fintech_flexxi_savings");
    return s ? JSON.parse(s) : [];
  });

  useEffect(() => {
    localStorage.setItem("fintech_flexxi_savings", JSON.stringify(savingsPlans));
  }, [savingsPlans]);

  const [view, setView] = useState<"dashboard" | "new_plan" | "details">("dashboard");
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  // New plan state
  const [targetAmtStr, setTargetAmtStr] = useState("");
  const [planName, setPlanName] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  
  // Deposit state
  const [depositAmtStr, setDepositAmtStr] = useState("");

  const createPlan = () => {
    const target = Number(targetAmtStr);
    
    if (!planName.trim()) {
      if (showToast) showToast("Enter a name for your savings plan", "error");
      return;
    }
    if (target <= 0) {
      if (showToast) showToast("Invalid target amount", "error");
      return;
    }

    const newPlan = {
      id: "FLX-SAV-" + Date.now().toString().slice(-6),
      name: planName.trim(),
      targetAmt: target,
      currentAmt: 0,
      frequency: frequency,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    
    setSavingsPlans([newPlan, ...savingsPlans]);
    
    setView("dashboard");
    setTargetAmtStr("");
    setPlanName("");
    if (showToast) showToast(`Savings Plan "${newPlan.name}" created`, "success");
  };

  const depositToPlan = () => {
    const deposit = Number(depositAmtStr);
    if (!selectedPlan) return;
    if (deposit <= 0) {
      if (showToast) showToast("Invalid deposit amount", "error");
      return;
    }
    if (deposit > ngnBalance) {
      if (showToast) showToast("Insufficient NGN balance", "error");
      return;
    }

    const updated = savingsPlans.map(p => {
      if (p.id === selectedPlan.id) {
        return {
          ...p,
          currentAmt: p.currentAmt + deposit,
          status: p.currentAmt + deposit >= p.targetAmt ? 'completed' : 'active'
        };
      }
      return p;
    });

    setSavingsPlans(updated);
    
    let updatedAccounts = [...fiatAccounts];
    const ngnIndex = updatedAccounts.findIndex(a => a.currency === "NGN");
    if (ngnIndex !== -1) {
      updatedAccounts[ngnIndex].balance -= deposit;
    }

    if (onTransact) {
      onTransact(
        updatedAccounts,
        `Flexxi Savings Deposit: ${selectedPlan.name}`,
        `₦${deposit.toLocaleString()}`,
        `Saved individually into ${selectedPlan.name}`,
        { planId: selectedPlan.id }
      );
    }
    
    setDepositAmtStr("");
    if (showToast) showToast("Deposit successful", "success");
    setSelectedPlan(updated.find(p => p.id === selectedPlan.id));
  };

  return (
    <div className="text-cream w-full h-full relative" id="flexxi-savings-module">
      <AnimatePresence mode="wait">
        {view === "dashboard" && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="p-5 rounded-3 bg-gradient-to-br from-[#0bdba6]/20 to-transparent border border-[#0bdba6]/30 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#0bdba6]/20 blur-2xl rounded-full"></div>
              <h2 className="text-lg font-display font-bold text-cream">Flexxi Savings</h2>
              <p className="text-bone text-xs mt-1 mb-4 max-w-[70%]">Personal, disciplined savings for your own goals without community pooling.</p>
              
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-bone uppercase tracking-wider font-semibold mb-0.5">Total Reserved</div>
                  <div className="text-xl font-mono font-bold text-[#0bdba6]">
                    ₦{(savingsPlans.reduce((acc, p) => acc + (p?.currentAmt || 0), 0) || 0).toLocaleString()}
                  </div>
                </div>
                <Button 
                  onClick={() => setView("new_plan")}
                  className="bg-[#0bdba6] text-bg-base font-bold shadow-md hover:scale-105 transition-transform"
                >
                  <Plus className="w-4 h-4 mr-1.5" /> New Plan
                </Button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-cream mb-4 border-b border-rule pb-2">Your Savings Goals</h3>
              {savingsPlans.length === 0 ? (
                <div className="text-center py-10 bg-bg-base/50 rounded-3 border border-rule/50">
                  <PiggyBank className="w-8 h-8 text-bone/50 mx-auto mb-3" />
                  <div className="text-bone text-sm">No savings plans created yet.</div>
                  <button onClick={() => setView("new_plan")} className="text-[#0bdba6] text-xs font-bold mt-2 hover:underline">Create a Flexxi Saving Plan</button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {savingsPlans.map(plan => {
                    const cAmt = plan?.currentAmt || 0;
                    const tAmt = plan?.targetAmt || 1;
                    const progress = Math.min((cAmt / tAmt) * 100, 100);
                    return (
                      <div 
                        key={plan.id}
                        onClick={() => { setSelectedPlan(plan); setView("details"); }}
                        className={`p-4 rounded-3 border transition-all cursor-pointer relative ${
                          plan.status === 'completed' ? 'bg-[#0bdba6]/5 border-[#0bdba6]/30' : 'bg-bg-base border-rule hover:border-[#0bdba6]/40'
                        }`}
                      >
                       <div className="flex justify-between items-start mb-3">
                          <div className="w-8 h-8 rounded-full bg-[#0bdba6]/10 flex items-center justify-center text-[#0bdba6]">
                            <PiggyBank className="w-4 h-4" />
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-mono font-bold text-[#0bdba6]">₦{cAmt.toLocaleString()}</div>
                            <div className="text-[10px] text-bone">of ₦{tAmt.toLocaleString()}</div>
                          </div>
                       </div>
                       <h3 className="text-sm font-bold text-cream mb-2 truncate">{plan.name}</h3>
                       
                       {/* Progress bar */}
                       <div className="w-full bg-rule h-1.5 rounded-full overflow-hidden mb-1.5">
                         <div className="bg-[#0bdba6] h-full transition-all" style={{ width: `${progress}%` }}></div>
                       </div>
                       <div className="flex justify-between text-[10px] text-bone font-mono">
                         <span>{progress.toFixed(1)}%</span>
                         <span className="capitalize">{plan.frequency} Target</span>
                       </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {view === "new_plan" && (
          <motion.div 
            key="new_plan"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 border-b border-rule pb-4">
              <button 
                onClick={() => { setView("dashboard"); }}
                className="w-8 h-8 rounded-full bg-bg-base border border-rule flex items-center justify-center text-bone hover:text-cream transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-lg font-display font-bold text-cream">Create Savings Plan</h2>
            </div>

            <div className="space-y-4 max-w-sm">
              <div>
                <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Goal Name</label>
                <input 
                  type="text"
                  placeholder="e.g. Dream Car, Emergency Fund"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  className="w-full bg-bg-base border border-rule hover:border-[#0bdba6]/40 focus:border-[#0bdba6] p-3 rounded-2 text-cream text-sm outline-none transition-colors"
                />
              </div>
              
              <div>
                <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Target Amount (NGN)</label>
                <div className="relative">
                  <span className="absolute left-3 top-3.5 text-cream font-mono font-bold">₦</span>
                  <input 
                    type="number"
                    placeholder="100000"
                    value={targetAmtStr}
                    onChange={(e) => setTargetAmtStr(e.target.value)}
                    className="w-full bg-bg-base border border-rule hover:border-[#0bdba6]/40 focus:border-[#0bdba6] py-3 pl-8 pr-3 rounded-2 text-cream font-mono text-base outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Deposit Frequency</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setFrequency("weekly")}
                    className={`py-2 rounded-2 text-xs font-bold transition-all border ${frequency === "weekly" ? "bg-[#0bdba6]/10 text-[#0bdba6] border-[#0bdba6]/50" : "bg-bg-base border-rule text-bone"}`}
                  >
                    Weekly
                  </button>
                  <button 
                    onClick={() => setFrequency("monthly")}
                    className={`py-2 rounded-2 text-xs font-bold transition-all border ${frequency === "monthly" ? "bg-[#0bdba6]/10 text-[#0bdba6] border-[#0bdba6]/50" : "bg-bg-base border-rule text-bone"}`}
                  >
                    Monthly
                  </button>
                </div>
              </div>

              <Button 
                onClick={createPlan}
                className="w-full bg-[#0bdba6] text-bg-base font-extrabold shadow-[0_2.5px_0_var(--color-lime-deep)] py-3 rounded-pill mt-4"
              >
                Create Goal
              </Button>
            </div>
          </motion.div>
        )}

        {view === "details" && selectedPlan && (
          <motion.div 
            key="details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 border-b border-rule pb-4">
              <button 
                onClick={() => setView("dashboard")}
                className="w-8 h-8 rounded-full bg-bg-base border border-rule flex items-center justify-center text-bone hover:text-cream transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-lg font-display font-bold text-cream">Plan Overview</h2>
            </div>
            
            <div className="bg-bg-elev p-5 rounded-3 border border-rule">
               <h3 className="text-base font-bold text-cream mb-1">{selectedPlan.name}</h3>
               <div className="flex justify-between items-end mb-4">
                 <div>
                    <div className="text-[10px] text-bone mb-0.5">Saved So Far</div>
                    <div className="text-2xl font-mono font-bold text-[#0bdba6]">₦{(selectedPlan.currentAmt || 0).toLocaleString()}</div>
                 </div>
                 <div className="text-right">
                    <div className="text-[10px] text-bone mb-0.5">Target</div>
                    <div className="text-sm font-mono font-bold text-cream">₦{(selectedPlan.targetAmt || 0).toLocaleString()}</div>
                 </div>
               </div>
               
               {/* Progress bar */}
               <div className="w-full bg-bg-base h-2 rounded-full overflow-hidden mb-2">
                 <div className="bg-[#0bdba6] h-full transition-all" style={{ width: `${Math.min(((selectedPlan.currentAmt || 0) / (selectedPlan.targetAmt || 1)) * 100, 100)}%` }}></div>
               </div>
               <div className="text-[10px] text-bone font-mono">{Math.min(((selectedPlan.currentAmt || 0) / (selectedPlan.targetAmt || 1)) * 100, 100).toFixed(1)}% Completed</div>
            </div>

            {selectedPlan.status !== 'completed' && (
              <div className="bg-bg-base p-5 rounded-3 border border-[#0bdba6]/30">
                <h4 className="text-sm font-bold text-cream mb-3">Add Funds</h4>
                <div className="text-xs text-bone mb-3">
                  Available Naira Wallet: <strong className="font-mono text-[#0bdba6]">₦{ngnBalance.toLocaleString()}</strong>
                </div>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-3.5 text-cream font-mono font-bold">₦</span>
                    <input 
                      type="number"
                      placeholder="0.00"
                      value={depositAmtStr}
                      onChange={(e) => setDepositAmtStr(e.target.value)}
                      className="w-full bg-bg-elev border border-rule hover:border-[#0bdba6]/40 focus:border-[#0bdba6] py-3 pl-8 pr-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors"
                    />
                  </div>
                  <Button onClick={depositToPlan} className="bg-[#0bdba6] text-bg-base font-bold whitespace-nowrap">
                    <Wallet className="w-4 h-4 mr-1.5" /> Deposit
                  </Button>
                </div>
              </div>
            )}
            
            {selectedPlan.status === 'completed' && (
              <div className="bg-[#0bdba6]/10 border border-[#0bdba6]/30 p-4 rounded-3 text-[#0bdba6] text-sm text-center font-bold">
                Goal Accomplished! You have reached your target.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
