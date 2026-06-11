import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, Plus, CheckCircle, Percent, Target } from 'lucide-react';
import { Button } from './ui';

export default function FlexxiInvestModule({ fiatAccounts, onTransact, showToast }: any) {
  const ngnAccount = fiatAccounts?.find((a: any) => a.currency === "NGN") || { balance: 0 };
  const ngnBalance = Number(ngnAccount.balance || 0);

  const OPTIONS = [
    { id: 'opt1', name: 'Premium Mutual Fund', type: 'Mutual Fund', minAmt: 50000, roi: 0.15, duration: 12, risk: "Low", description: "Diversified pool of equities and bonds managed by professional fund managers for steady growth." },
    { id: 'opt2', name: 'Federal Govt Bonds', type: 'Bond', minAmt: 100000, roi: 0.12, duration: 24, risk: "Very Low", description: "Secure government-backed debt securities with guaranteed fixed interest payouts." },
    { id: 'opt3', name: 'Commercial Real Estate', type: 'REIT', minAmt: 250000, roi: 0.20, duration: 36, risk: "Medium", description: "Fractional ownership in high-yield commercial real estate properties across major cities." },
  ];

  const [investments, setInvestments] = useState<any[]>(() => {
    const s = localStorage.getItem("fintech_flexxi_investments");
    return s ? JSON.parse(s) : [];
  });

  useEffect(() => {
    localStorage.setItem("fintech_flexxi_investments", JSON.stringify(investments));
  }, [investments]);

  const [view, setView] = useState<"dashboard" | "new_invest" | "details">("dashboard");
  const [selectedOption, setSelectedOption] = useState<any>(null);
  const [amountStr, setAmountStr] = useState("");
  const [selectedInvestment, setSelectedInvestment] = useState<any>(null);

  const createInvestment = () => {
    const amt = Number(amountStr);
    if (!selectedOption) return;
    if (amt > ngnBalance) {
      if (showToast) showToast("Insufficient NGN balance", "error");
      return;
    }
    if (amt < selectedOption.minAmt) {
      if (showToast) showToast(`Minimum amount is ₦${selectedOption.minAmt.toLocaleString()}`, "error");
      return;
    }
    
    const newInv = {
      id: "FLX-" + Date.now().toString().slice(-6),
      optionId: selectedOption.id,
      amount: amt,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    
    setInvestments([newInv, ...investments]);
    
    let updatedAccounts = [...fiatAccounts];
    const ngnIndex = updatedAccounts.findIndex(a => a.currency === "NGN");
    if (ngnIndex !== -1) {
      updatedAccounts[ngnIndex].balance -= amt;
    }

    if (onTransact) {
      onTransact(
        updatedAccounts,
        `Flexxi Investment: ${selectedOption.name}`,
        `₦${amt.toLocaleString()}`,
        `Invested individually into ${selectedOption.name}`,
        newInv
      );
    }
    
    setView("dashboard");
    setAmountStr("");
    if (showToast) showToast("Flexxi Investment created successfully", "success");
  };

  const getOption = (id: string) => OPTIONS.find(o => o.id === id);

  return (
    <div className="text-cream w-full h-full relative" id="flexxi-invest-module">
      <AnimatePresence mode="wait">
        {view === "dashboard" && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="p-5 rounded-3 bg-gradient-to-br from-lime-tint/20 to-transparent border border-lime/30 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-lime/20 blur-2xl rounded-full"></div>
              <h2 className="text-lg font-display font-bold text-cream">Flexxi Investment</h2>
              <p className="text-bone text-xs mt-1 mb-4 max-w-[80%]">Individual, targeted investments into high-yield funds. No pools, no sharing—just pure ROI for you.</p>
              
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-bone uppercase tracking-wider font-semibold mb-0.5">Total Invested</div>
                  <div className="text-xl font-mono font-bold text-lime">
                    ₦{(investments.reduce((acc, p) => acc + (p?.amount || 0), 0) || 0).toLocaleString()}
                  </div>
                </div>
                <Button 
                  onClick={() => setView("new_invest")}
                  className="bg-lime text-bg-base font-bold shadow-md hover:scale-105 transition-transform"
                >
                  <Plus className="w-4 h-4 mr-1.5" /> Start Investing
                </Button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-cream mb-4 border-b border-rule pb-2">Your Active Investments</h3>
              {investments.length === 0 ? (
                <div className="text-center py-10 bg-bg-base/50 rounded-3 border border-rule/50">
                  <Target className="w-8 h-8 text-bone/50 mx-auto mb-3" />
                  <div className="text-bone text-sm">No active investments yet.</div>
                  <button onClick={() => setView("new_invest")} className="text-lime text-xs font-bold mt-2 hover:underline">Create your first Flexxi Investment</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {investments.filter(i => i).map(inv => {
                    const opt = getOption(inv.optionId);
                    return (
                      <div 
                        key={inv.id} 
                        onClick={() => { setSelectedInvestment(inv); setView("details"); }}
                        className="p-4 rounded-3 bg-bg-base border border-rule hover:border-lime/40 cursor-pointer transition-all flex justify-between items-center group"
                      >
                        <div className="flex gap-4 items-center">
                          <div className="w-10 h-10 rounded-full bg-lime/10 flex items-center justify-center text-lime group-hover:scale-110 transition-transform">
                            <Target className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-cream">{opt?.name || "Unknown Option"}</div>
                            <div className="text-[11px] text-bone flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono">{inv.id}</span>
                              <span className="w-1 h-1 rounded-full bg-rule-strong"></span>
                              <span>ROI {((opt?.roi || 0) * 100)}%</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-mono font-bold text-lime">₦{(inv.amount || 0).toLocaleString()}</div>
                          <div className="text-[10px] text-bone mt-1 capitalize text-green-400">{inv.status || 'Active'}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {view === "new_invest" && (
          <motion.div 
            key="new_invest"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 border-b border-rule pb-4">
              <button 
                onClick={() => { setView("dashboard"); setSelectedOption(null); setAmountStr(""); }}
                className="w-8 h-8 rounded-full bg-bg-base border border-rule flex items-center justify-center text-bone hover:text-cream transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-lg font-display font-bold text-cream">Select Investment Option</h2>
            </div>
            
            <div className="text-xs text-bone bg-bg-paper p-3 rounded-2 border border-rule">
              Available Naira Balance: <strong className="font-mono text-lime ml-1">₦{ngnBalance.toLocaleString()}</strong>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {OPTIONS.map(opt => (
                <div 
                  key={opt.id}
                  onClick={() => setSelectedOption(opt)}
                  className={`p-4 rounded-3 border transition-all cursor-pointer relative ${
                    selectedOption?.id === opt.id ? 'bg-lime/5 border-lime shadow-[0_0_15px_rgba(153,255,51,0.1)]' : 'bg-bg-base border-rule hover:border-lime/40'
                  }`}
                >
                  {selectedOption?.id === opt.id && (
                    <div className="absolute right-3 top-3 text-lime">
                      <CheckCircle className="w-5 h-5 bg-bg-base rounded-full" />
                    </div>
                  )}
                  <div className="text-[10px] font-bold uppercase tracking-widest text-lime mb-2">{opt.type}</div>
                  <h3 className="text-base font-bold text-cream mb-1">{opt.name}</h3>
                  <p className="text-[11px] text-bone line-clamp-2 mb-4 h-8">{opt.description}</p>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-bg-elev p-2 rounded-2">
                      <div className="text-[10px] text-bone mb-0.5">ROI p.a.</div>
                      <div className="text-xs font-mono font-bold text-lime">{opt.roi * 100}%</div>
                    </div>
                    <div className="bg-bg-elev p-2 rounded-2">
                      <div className="text-[10px] text-bone mb-0.5">Duration</div>
                      <div className="text-xs font-mono font-bold text-cream">{opt.duration} mos</div>
                    </div>
                  </div>
                  
                  <div className="text-[10px] text-bone">Min: <span className="font-mono">₦{opt.minAmt.toLocaleString()}</span></div>
                </div>
              ))}
            </div>

            {selectedOption && (
              <div className="bg-bg-elev p-5 rounded-3 border border-lime/30 space-y-4">
                <h4 className="text-sm font-bold text-cream border-b border-rule pb-2">Your Investment</h4>
                <div>
                  <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Investment Amount (NGN)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3.5 text-cream font-mono font-bold">₦</span>
                    <input 
                      type="number"
                      placeholder={selectedOption.minAmt.toString()}
                      value={amountStr}
                      onChange={(e) => setAmountStr(e.target.value)}
                      className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime py-3 pl-8 pr-3 rounded-2 text-cream font-mono text-base outline-none transition-colors"
                    />
                  </div>
                  <div className="flex justify-between items-center mt-1.5">
                    <span className="text-[10px] text-bone">Minimum: ₦{selectedOption.minAmt.toLocaleString()}</span>
                    {(Number(amountStr) > 0) && (
                      <span className="text-[10px] text-lime font-mono">
                        Est. ROI: ₦{(Number(amountStr) * selectedOption.roi * (selectedOption.duration / 12)).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <Button 
                  onClick={createInvestment}
                  className="w-full bg-lime text-bg-base font-extrabold shadow-[0_2.5px_0_var(--color-lime-deep)] py-3 rounded-pill mt-2"
                >
                  Confirm & Invest ₦{Number(amountStr) || 0}
                </Button>
              </div>
            )}
          </motion.div>
        )}

        {view === "details" && selectedInvestment && (
          <motion.div 
            key="details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {(() => {
              const opt = getOption(selectedInvestment.optionId);
              return (
                <>
                  <div className="flex items-center gap-3 border-b border-rule pb-4">
                    <button 
                      onClick={() => setView("dashboard")}
                      className="w-8 h-8 rounded-full bg-bg-base border border-rule flex items-center justify-center text-bone hover:text-cream transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <h2 className="text-lg font-display font-bold text-cream">Investment Details</h2>
                  </div>

                  <div className="text-center py-6 bg-bg-elev/50 border border-rule rounded-3">
                    <div className="text-xs text-bone mb-2">Total Invested</div>
                    <div className="text-3xl font-mono font-bold text-lime mb-2">₦{(selectedInvestment.amount || 0).toLocaleString()}</div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime/10 border border-lime/20 text-lime text-[11px] font-bold">
                      <Percent className="w-3 h-3" /> {(opt?.roi || 0) * 100}% ROI Active
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-3 border border-rule bg-bg-base">
                      <div className="text-[11px] text-bone mb-1">Fund Name</div>
                      <div className="text-sm font-bold text-cream">{opt?.name}</div>
                    </div>
                    <div className="p-4 rounded-3 border border-rule bg-bg-base">
                      <div className="text-[11px] text-bone mb-1">Duration</div>
                      <div className="text-sm font-bold text-cream">{opt?.duration} Months</div>
                    </div>
                    <div className="p-4 rounded-3 border border-rule bg-bg-base">
                      <div className="text-[11px] text-bone mb-1">Created</div>
                      <div className="text-sm font-bold text-cream">{new Date(selectedInvestment.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div className="p-4 rounded-3 border border-rule bg-bg-base">
                      <div className="text-[11px] text-bone mb-1">Asset ID</div>
                      <div className="text-sm font-mono font-bold text-cream">{selectedInvestment.id}</div>
                    </div>
                  </div>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
