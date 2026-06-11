import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Users, Bell, ChevronLeft, Plus, CheckCircle, Search, Percent, HandCoins } from 'lucide-react';
import { Button } from './ui';
import { cn } from '../lib/utils';

export default function CommunityInvestModule({ fiatAccounts, onTransact, showToast }: any) {
  const ngnAccount = fiatAccounts?.find((a: any) => a.currency === "NGN") || { balance: 0 };
  const ngnBalance = Number(ngnAccount.balance || 0);

  const OPTIONS = [
    { id: 'opt1', name: 'Premium Mutual Fund', type: 'Mutual Fund', minAmt: 1000000, roi: 0.15, duration: 12, maxUsers: 10, risk: "Low", description: "Diversified pool of equities and bonds managed by professional fund managers for steady growth." },
    { id: 'opt2', name: 'Federal Govt Bonds', type: 'Bond', minAmt: 500000, roi: 0.12, duration: 24, maxUsers: 5, risk: "Very Low", description: "Secure government-backed debt securities with guaranteed fixed interest payouts." },
    { id: 'opt3', name: 'Commercial Real Estate', type: 'REIT', minAmt: 2000000, roi: 0.20, duration: 36, maxUsers: 20, risk: "Medium", description: "Fractional ownership in high-yield commercial real estate properties across major cities." },
  ];

  const [pools, setPools] = useState<any[]>(() => {
    const s = localStorage.getItem("fintech_community_pools");
    return s ? JSON.parse(s) : [];
  });

  const [invites, setInvites] = useState<any[]>(() => {
    const s = localStorage.getItem("fintech_community_invites");
    if (s) return JSON.parse(s);
    return [];
  });

  useEffect(() => {
    localStorage.setItem("fintech_community_pools", JSON.stringify(pools));
  }, [pools]);

  useEffect(() => {
    localStorage.setItem("fintech_community_invites", JSON.stringify(invites));
  }, [invites]);

  const simulateInvite = () => {
    const newInv = {
      id: "INV-" + Date.now().toString().slice(-6),
      sender: "@" + ["satoshi", "vitalik", "alice", "bob"][Math.floor(Math.random()*4)],
      optionId: OPTIONS[Math.floor(Math.random()*OPTIONS.length)].id,
      targetAmt: 0,
      currentAmt: Math.floor(Math.random() * 400000) + 100000,
      status: 'pending'
    };
    newInv.targetAmt = OPTIONS.find(o => o.id === newInv.optionId)?.minAmt || 1000000;
    setInvites([newInv, ...invites]);
    if (showToast) showToast(`New invite received from ${newInv.sender}!`, 'success');
  };

  const [view, setView] = useState<"dashboard" | "new_pool" | "join_pool" | "pool_details">("dashboard");
  const [selectedOption, setSelectedOption] = useState<any>(null);
  const [selectedInvite, setSelectedInvite] = useState<any>(null);
  const [selectedPool, setSelectedPool] = useState<any>(null);
  const [targetAmtStr, setTargetAmtStr] = useState("");
  const [myContributionStr, setMyContributionStr] = useState("");
  const [inviteUsername, setInviteUsername] = useState("");
  const [invitedUsers, setInvitedUsers] = useState<string[]>([]);
  
  const handleInviteUser = () => {
    const username = inviteUsername.trim();
    if (!username) return;
    if (!username.startsWith("@")) {
      if (showToast) showToast('Username must start with @', 'error');
      return;
    }
    if (invitedUsers.includes(username)) {
      if (showToast) showToast('User already invited', 'error');
      return;
    }
    setInvitedUsers([...invitedUsers, username]);
    setInviteUsername("");
  };

  const createPool = () => {
    const contribution = Number(myContributionStr);
    const targetAmt = Number(targetAmtStr) || selectedOption?.minAmt || 0;
    if (!selectedOption) return;
    if (contribution > ngnBalance) {
      if (showToast) showToast("Insufficient NGN balance", "error");
      return;
    }
    if (contribution <= 0) {
      if (showToast) showToast("Invalid contribution amount", "error");
      return;
    }
    if (targetAmt < selectedOption.minAmt) {
      if (showToast) showToast(`Pool target must be at least ₦${selectedOption.minAmt.toLocaleString()}`, "error");
      return;
    }
    if (contribution > targetAmt) {
      if (showToast) showToast("Contribution cannot exceed maximum target", "error");
      return;
    }
    
    const newPool = {
      id: "PL-" + Date.now().toString().slice(-6),
      optionId: selectedOption.id,
      targetAmt: targetAmt,
      currentAmt: contribution,
      members: [
        { username: "@you", amount: contribution }
      ],
      pendingInvites: [...invitedUsers],
      status: contribution >= targetAmt ? 'active' : 'funding',
      createdAt: new Date().toISOString()
    };
    
    setPools([newPool, ...pools]);
    
    if (onTransact) {
      const updatedAccounts = fiatAccounts.map((a: any) => 
        a.currency === "NGN" ? { ...a, balance: a.balance - contribution } : a
      );
      onTransact(
        updatedAccounts,
        "Community Pool Created",
        `-${contribution}`,
        `Invested in ${selectedOption.name} with ${invitedUsers.length} invites`,
        { network: "Fintech Co-op" }
      );
    }
    
    setView("dashboard");
    setSelectedOption(null);
    setTargetAmtStr("");
    setMyContributionStr("");
    setInvitedUsers([]);
    if (showToast) showToast("Community Pool Created", "success");
  };

  const openJoinPool = (invite: any) => {
    setSelectedInvite(invite);
    setView("join_pool");
  };

  const confirmJoinPool = () => {
    if (!selectedInvite) return;
    const minNeeded = selectedInvite.targetAmt - selectedInvite.currentAmt;
    const amount = Number(myContributionStr);
    
    if (isNaN(amount) || amount <= 0) {
      if (showToast) showToast('Invalid contribution amount', 'error');
      return;
    }
    
    if (amount > ngnBalance) {
      if (showToast) showToast("Insufficient NGN balance", "error");
      return;
    }
    if (amount > minNeeded) {
      if (showToast) showToast("Amount exceeds pool requirement", "error");
      return;
    }
    
    const newPool = {
      id: "PL-" + Date.now().toString().slice(-6),
      optionId: selectedInvite.optionId,
      targetAmt: selectedInvite.targetAmt,
      currentAmt: selectedInvite.currentAmt + amount,
      members: [
        { username: selectedInvite.sender, amount: selectedInvite.currentAmt },
        { username: "@you", amount: amount }
      ],
      pendingInvites: [],
      status: (selectedInvite.currentAmt + amount) >= selectedInvite.targetAmt ? 'active' : 'funding',
      createdAt: new Date().toISOString()
    };
    
    setPools([newPool, ...pools]);
    const updatedInvites = invites.filter(i => i.id !== selectedInvite.id);
    setInvites(updatedInvites);

    if (onTransact) {
      const updatedAccounts = fiatAccounts.map((a: any) => 
        a.currency === "NGN" ? { ...a, balance: a.balance - amount } : a
      );
      const opt = OPTIONS.find(o => o.id === selectedInvite.optionId);
      onTransact(
        updatedAccounts,
        "Joined Community Pool",
        `-${amount}`,
        `Contributed to ${selectedInvite.sender}'s ${opt?.name} pool`,
        { network: "Fintech Co-op" }
      );
    }
    
    if (showToast) showToast("Joined Pool Successfully", "success");
    setView("dashboard");
    setSelectedInvite(null);
    setMyContributionStr("");
  };

  const projectedROI = React.useMemo(() => {
    if (!selectedOption || !myContributionStr) return 0;
    const amt = Number(myContributionStr) || 0;
    return amt * selectedOption.roi;
  }, [selectedOption, myContributionStr]);

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {view === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Header & Simulator */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-rule/50 pb-5">
              <div>
                <h3 className="font-bold text-cream font-display text-lg">Community Investments</h3>
                <p className="text-sm text-bone">Pool funds with friends to reach high-yield asset minimums.</p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="secondary" size="sm" onClick={simulateInvite} className="bg-bg-elev border-rule text-bone hover:text-cream whitespace-nowrap">
                  Simulate Invite
                </Button>
                <Button onClick={() => setView("new_pool")} className="bg-lime hover:bg-lime/90 text-bg-base font-bold whitespace-nowrap">
                  <Plus className="w-4 h-4 mr-2" />
                  New Pool
                </Button>
              </div>
            </div>

            {/* Pending Invites */}
            {invites.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-bone uppercase tracking-wider">Pending Invites</h4>
                {invites.map((inv) => {
                  const opt = OPTIONS.find(o => o.id === inv.optionId);
                  return (
                    <div key={inv.id} className="bg-lime/10 border border-lime/30 rounded-3 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-lime/20 text-lime flex items-center justify-center shrink-0">
                          <Bell className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm text-cream"><span className="font-bold">{inv.sender}</span> invited you!</p>
                          <p className="text-xs text-bone mt-1">{opt?.name} • ₦{inv.currentAmt.toLocaleString()} funded out of ₦{inv.targetAmt.toLocaleString()}</p>
                        </div>
                      </div>
                      <Button onClick={() => openJoinPool(inv)} size="sm" className="bg-lime hover:bg-lime/90 text-bg-base">
                        Join Pool
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Active Pools */}
            <div>
              <h4 className="text-xs font-bold text-bone uppercase tracking-wider mb-3">Your Investment Pools</h4>
              {pools.length === 0 ? (
                <div className="text-center py-10 border border-rule border-dashed rounded-3">
                  <p className="text-bone text-sm">You are not in any community pools.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {pools.map(pool => {
                    const opt = OPTIONS.find(o => o.id === pool.optionId);
                    const progress = Math.min((pool.currentAmt / pool.targetAmt) * 100, 100);
                    const myShare = pool.members.find((m: any) => m.username === "@you")?.amount || 0;
                    
                    return (
                      <div key={pool.id} onClick={() => { setSelectedPool(pool); setView("pool_details"); }} className="bg-bg-elev border border-rule hover:border-lime/50 rounded-3 p-5 cursor-pointer transition-colors">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h5 className="font-bold text-cream">{opt?.name}</h5>
                            <div className="text-xs text-bone mt-1 flex items-center gap-2">
                              <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase", pool.status === 'active' ? "bg-emerald-500/20 text-emerald-500" : "bg-amber-500/20 text-amber-500")}>
                                {pool.status}
                              </span>
                              <span>• {opt?.duration} Months</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-bone uppercase tracking-wider mb-1">Your ROI Expected</div>
                            <div className="font-mono font-bold text-lime">₦{(myShare * (opt?.roi || 0)).toLocaleString()}</div>
                          </div>
                        </div>

                        <div className="mt-4 bg-bg-base/50 rounded-2 p-3 text-xs flex justify-between items-center mb-3 text-bone border border-rule/50">
                           <span>Pool Target: ₦{pool.targetAmt.toLocaleString()}</span>
                           <span className="font-bold text-cream">₦{pool.currentAmt.toLocaleString()} Funded</span>
                        </div>

                        <div className="h-1.5 bg-bg-base rounded-full overflow-hidden">
                          <div className={cn("h-full transition-all", pool.status === 'active' ? 'bg-emerald-500' : 'bg-lime')} style={{ width: `${progress}%` }} />
                        </div>

                        <div className="mt-4 pt-4 border-t border-rule/50 flex -space-x-2">
                           {pool.members.map((m: any, idx: number) => (
                             <div key={idx} className="w-8 h-8 rounded-full bg-lime text-xs font-bold flex items-center justify-center border-2 border-bg-elev shadow-sm text-bg-base" title={`${m.username}: ₦${m.amount}`}>
                               {m.username.charAt(1).toUpperCase()}
                             </div>
                           ))}
                           {pool.pendingInvites?.map((inv: string, idx: number) => (
                             <div key={idx + 10} className="w-8 h-8 rounded-full ring-2 ring-inset ring-rule border-2 border-bg-elev bg-transparent text-bone text-[10px] font-bold flex items-center justify-center border-dashed" title={`Pending: ${inv}`}>
                               ?
                             </div>
                           ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </motion.div>
        )}

        {view === "new_pool" && (
          <motion.div
            key="new_pool"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 cursor-pointer text-bone hover:text-cream transition-colors" onClick={() => { setView("dashboard"); setSelectedOption(null); }}>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to Pools</span>
            </div>

            <div>
               <h2 className="text-2xl font-black text-cream font-display mb-2">Create a Community Pool</h2>
               <p className="text-sm text-bone">Select an asset class to begin funding.</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 items-start">
               {/* Left Column: Selection & Configuration */}
               <div className="space-y-6">
                 {/* Asset Selection */}
                 {!selectedOption && (
                   <div className="space-y-3">
                     <h3 className="text-xs font-bold text-bone uppercase tracking-wider mb-2">Select Asset Option</h3>
                     {OPTIONS.map(opt => (
                       <div 
                         key={opt.id} 
                         onClick={() => { setSelectedOption(opt); setTargetAmtStr(opt.minAmt.toString()); }}
                         className="bg-bg-elev border border-rule hover:border-lime/50 p-4 rounded-3 cursor-pointer transition-colors group flex justify-between items-center"
                       >
                         <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold text-cream text-sm">{opt.name}</h4>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-lime/10 text-lime uppercase font-bold">{opt.type}</span>
                               <span className="text-[10px] px-1.5 py-0.5 rounded bg-bg-base border border-rule text-bone uppercase font-bold">Risk: {opt.risk}</span>
                            </div>
                            <p className="text-xs text-bone mb-2">{opt.description}</p>
                            <p className="text-xs text-bone">Min Target: ₦{opt.minAmt.toLocaleString()} • {(opt.roi * 100).toFixed(0)}% ROI</p>
                         </div>
                         <ChevronRight className="w-4 h-4 text-bone group-hover:text-lime transition-colors" />
                       </div>
                     ))}
                   </div>
                 )}

                 {/* Contribution & Invites Setup */}
                 {selectedOption && (
                   <div className="space-y-6">
                     <div className="bg-bg-elev border border-lime/30 rounded-3 p-4">
                       <div className="flex justify-between items-start mb-4 border-b border-rule/50 pb-4">
                         <div>
                           <div className="text-xs text-bone mb-1 uppercase tracking-wider">Selected Option</div>
                           <h4 className="font-bold text-cream">{selectedOption.name}</h4>
                         </div>
                         <div className="text-right">
                           <div className="text-xs text-bone mb-1 uppercase tracking-wider">Min Required Target</div>
                           <h4 className="font-mono text-lime font-bold">₦{selectedOption.minAmt.toLocaleString()}</h4>
                         </div>
                       </div>
                       
                       <Button variant="secondary" size="sm" onClick={() => setSelectedOption(null)} className="w-full text-xs h-8">
                         Change Option
                       </Button>
                     </div>

                     <div className="bg-bg-elev border border-rule rounded-3 p-5 space-y-5">
                       <div>
                         <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-2">Pool Target Amount (₦)</label>
                         <input 
                           type="number" 
                           value={targetAmtStr}
                           onChange={(e) => setTargetAmtStr(e.target.value)}
                           placeholder={selectedOption.minAmt.toString()}
                           className="w-full bg-transparent border-b border-rule focus:border-lime text-3xl font-black font-mono text-cream outline-none py-2 transition-colors placeholder:text-bone/30"
                         />
                         <div className="mt-2 text-xs text-bone">Must be at least ₦{selectedOption.minAmt.toLocaleString()}</div>
                       </div>
                       
                       <div>
                         <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-2">Your Initial Contribution (₦)</label>
                         <input 
                           type="number" 
                           value={myContributionStr}
                           onChange={(e) => setMyContributionStr(e.target.value)}
                           placeholder="0.00"
                           className="w-full bg-transparent border-b border-rule focus:border-lime text-3xl font-black font-mono text-cream outline-none py-2 transition-colors placeholder:text-bone/30"
                         />
                         <div className="flex justify-between mt-2 text-xs text-bone">
                           <span>Avail: ₦{ngnBalance.toLocaleString()}</span>
                           {Number(myContributionStr) > 0 && targetAmtStr && Number(targetAmtStr) > 0 && <span className="text-lime">{(Number(myContributionStr)/Number(targetAmtStr) * 100).toFixed(1)}% of Target</span>}
                         </div>
                       </div>

                       <div className="pt-2">
                         <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-2">Invite Friends (by @username)</label>
                         <div className="flex gap-2">
                           <div className="relative flex-1">
                             <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-bone" />
                             <input 
                               value={inviteUsername}
                               onChange={(e) => setInviteUsername(e.target.value)}
                               onKeyDown={(e) => e.key === 'Enter' && handleInviteUser()}
                               placeholder="@username"
                               className="w-full bg-bg-base/50 border border-rule rounded-2 outline-none h-10 pl-9 pr-3 text-sm text-cream placeholder:text-bone/50 focus:border-lime/50"
                             />
                           </div>
                           <Button onClick={handleInviteUser} className="bg-bg-base border border-rule text-cream hover:bg-rule">Add</Button>
                         </div>
                       </div>

                       {invitedUsers.length > 0 && (
                         <div className="flex flex-wrap gap-2 pt-2">
                           {invitedUsers.map(u => (
                             <div key={u} className="flex items-center gap-1.5 px-2 py-1 rounded bg-lime/10 text-lime text-xs font-bold border border-lime/20">
                               {u}
                               <button onClick={() => setInvitedUsers(invitedUsers.filter(x => x !== u))} className="hover:text-cream transition-colors ml-1">&times;</button>
                             </div>
                           ))}
                         </div>
                       )}

                     </div>

                     <Button 
                       onClick={createPool} 
                       className="w-full bg-lime hover:bg-lime/90 text-bg-base"
                       disabled={!myContributionStr || Number(myContributionStr) <= 0 || Number(targetAmtStr) < selectedOption.minAmt}
                     >
                       Confirm & Create Pool
                     </Button>
                   </div>
                 )}
               </div>

               {/* Right Column: Calculations & Projections */}
               {selectedOption && (
                 <div className="bg-lime/5 border border-lime/20 rounded-3 p-6 space-y-6">
                   <h3 className="font-display font-bold text-cream text-lg">Your ROI Projection</h3>
                   
                   <div className="space-y-4">
                     <div className="flex justify-between items-center">
                       <span className="text-sm text-bone">Expected APY</span>
                       <span className="text-lg font-bold text-lime font-mono">{(selectedOption.roi * 100).toFixed(0)}%</span>
                     </div>
                     <div className="flex justify-between items-center">
                       <span className="text-sm text-bone">Maturity Duration</span>
                       <span className="text-sm text-cream font-medium">{selectedOption.duration} Months</span>
                     </div>
                     <div className="pt-4 border-t border-rule flex justify-between items-center">
                       <span className="font-bold text-cream">Projected Returns</span>
                       <span className="text-2xl font-black text-emerald-500 font-mono">₦{projectedROI.toLocaleString(undefined, {minimumFractionDigits: 0})}</span>
                     </div>
                   </div>

                   <div className="bg-bg-base/50 p-4 rounded-3 text-xs text-bone leading-relaxed border border-rule/50">
                     <strong className="text-cream block mb-1">How Community Pools Work:</strong>
                     Your ROI is calculated strictly based on your pro-rata contribution to the final funded target. If the pool fails to reach the target amount within 7 days, all funds are automatically returned to contributors' wallets without fees.
                   </div>
                 </div>
               )}
            </div>
          </motion.div>
        )}

        {view === "join_pool" && selectedInvite && (
          <motion.div
            key="join_pool"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 cursor-pointer text-bone hover:text-cream transition-colors" onClick={() => setView("dashboard")}>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to Invites</span>
            </div>

            <div>
               <h2 className="text-2xl font-black text-cream font-display mb-2">Join Community Pool</h2>
               <p className="text-sm text-bone">You were invited by {selectedInvite.sender}</p>
            </div>

            {(() => {
              const opt = OPTIONS.find(o => o.id === selectedInvite.optionId);
              const minNeeded = selectedInvite.targetAmt - selectedInvite.currentAmt;
              const expectedMyROI = opt ? (Number(myContributionStr) || 0) * opt.roi : 0;
              return (
                <div className="grid lg:grid-cols-2 gap-6 items-start">
                  <div className="space-y-6">
                     <div className="bg-bg-elev border border-rule rounded-3 p-4 space-y-4">
                       <div className="flex justify-between items-start border-b border-rule/50 pb-4">
                         <div>
                           <div className="text-xs text-bone mb-1 uppercase tracking-wider">Asset</div>
                           <h4 className="font-bold text-cream">{opt?.name}</h4>
                         </div>
                         <div className="text-right">
                           <div className="text-xs text-bone mb-1 uppercase tracking-wider">Target</div>
                           <h4 className="font-mono text-lime font-bold">₦{selectedInvite.targetAmt.toLocaleString()}</h4>
                         </div>
                       </div>
                       
                       <div className="bg-bg-base/50 rounded-2 p-3 text-xs flex justify-between items-center text-bone border border-rule/50">
                         <span>Already Funded</span>
                         <span className="font-bold text-cream">₦{selectedInvite.currentAmt.toLocaleString()}</span>
                       </div>
                     </div>

                     <div className="bg-bg-elev border border-rule rounded-3 p-5 space-y-5">
                       <div>
                         <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-2">Your Contribution (₦)</label>
                         <input 
                           type="number" 
                           value={myContributionStr}
                           onChange={(e) => setMyContributionStr(e.target.value)}
                           placeholder="0.00"
                           className="w-full bg-transparent border-b border-rule focus:border-lime text-3xl font-black font-mono text-cream outline-none py-2 transition-colors placeholder:text-bone/30"
                         />
                         <div className="flex justify-between mt-2 text-xs text-bone">
                           <span>Avail: ₦{ngnBalance.toLocaleString()}</span>
                           <span className="text-lime">Max Needed: ₦{minNeeded.toLocaleString()}</span>
                         </div>
                       </div>
                     </div>

                     <Button 
                       onClick={confirmJoinPool} 
                       className="w-full bg-lime hover:bg-lime/90 text-bg-base"
                       disabled={!myContributionStr || Number(myContributionStr) <= 0 || Number(myContributionStr) > minNeeded}
                     >
                       Confirm Contribution
                     </Button>
                  </div>

                  <div className="bg-lime/5 border border-lime/20 rounded-3 p-6 space-y-6">
                   <h3 className="font-display font-bold text-cream text-lg">Your ROI Projection</h3>
                   
                   <div className="space-y-4">
                     <div className="flex justify-between items-center">
                       <span className="text-sm text-bone">Expected APY</span>
                       <span className="text-lg font-bold text-lime font-mono">{(opt?.roi || 0 * 100).toFixed(0)}%</span>
                     </div>
                     <div className="flex justify-between items-center">
                       <span className="text-sm text-bone">Maturity Duration</span>
                       <span className="text-sm text-cream font-medium">{opt?.duration} Months</span>
                     </div>
                     <div className="pt-4 border-t border-rule flex justify-between items-center">
                       <span className="font-bold text-cream">Projected Returns</span>
                       <span className="text-2xl font-black text-emerald-500 font-mono">₦{expectedMyROI.toLocaleString(undefined, {minimumFractionDigits: 0})}</span>
                     </div>
                   </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}

        {view === "pool_details" && selectedPool && (
          <motion.div
            key="pool_details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 cursor-pointer text-bone hover:text-cream transition-colors" onClick={() => setView("dashboard")}>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to Pools</span>
            </div>

            {(() => {
              const opt = OPTIONS.find(o => o.id === selectedPool.optionId);
              const progress = Math.min((selectedPool.currentAmt / selectedPool.targetAmt) * 100, 100);
              const myShare = selectedPool.members.find((m: any) => m.username === "@you")?.amount || 0;
              const expectedMyROI = opt ? myShare * opt.roi : 0;
              
              return (
                <div className="grid lg:grid-cols-2 gap-6 items-start">
                  <div className="space-y-6">
                    <div>
                       <h2 className="text-2xl font-black text-cream font-display mb-2">{opt?.name}</h2>
                       <div className="flex gap-2">
                         <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase", selectedPool.status === 'active' ? "bg-emerald-500/20 text-emerald-500" : "bg-amber-500/20 text-amber-500")}>
                            {selectedPool.status}
                         </span>
                         <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-bg-base text-bone border border-rule">
                           {opt?.duration} Months Duration
                         </span>
                       </div>
                    </div>

                    <div className="bg-bg-elev border border-rule rounded-3 p-5">
                       <div className="flex justify-between text-xs text-bone mb-2">
                         <span>Funding Progress</span>
                         <span>{progress.toFixed(1)}%</span>
                       </div>
                       <div className="h-2 bg-bg-base rounded-full overflow-hidden mb-4">
                         <div className={cn("h-full transition-all", selectedPool.status === 'active' ? 'bg-emerald-500' : 'bg-lime')} style={{ width: `${progress}%` }} />
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4">
                         <div>
                           <div className="text-xs text-bone mb-1 uppercase tracking-wider">Current</div>
                           <div className="font-mono font-bold text-cream">₦{selectedPool.currentAmt.toLocaleString()}</div>
                         </div>
                         <div>
                           <div className="text-xs text-bone mb-1 uppercase tracking-wider">Target</div>
                           <div className="font-mono font-bold text-lime">₦{selectedPool.targetAmt.toLocaleString()}</div>
                         </div>
                       </div>
                    </div>

                    <div className="bg-bg-elev border border-rule rounded-3 p-5 space-y-4">
                       <h4 className="text-xs font-bold text-bone uppercase tracking-wider">Contributors</h4>
                       <div className="space-y-3">
                         {selectedPool.members.map((m: any, idx: number) => (
                           <div key={idx} className="flex justify-between items-center text-sm">
                             <div className="flex items-center gap-2">
                               <div className="w-6 h-6 rounded-full bg-lime text-bg-base text-[10px] font-bold flex items-center justify-center">
                                 {m.username.charAt(1).toUpperCase()}
                               </div>
                               <span className="text-cream">{m.username}</span>
                             </div>
                             <span className="font-mono text-bone">₦{m.amount.toLocaleString()}</span>
                           </div>
                         ))}
                         {selectedPool.pendingInvites?.map((inv: string, idx: number) => (
                           <div key={idx + 10} className="flex justify-between items-center text-sm opacity-50">
                             <div className="flex items-center gap-2">
                               <div className="w-6 h-6 rounded-full border border-dashed border-rule bg-transparent text-bone text-[10px] font-bold flex items-center justify-center">
                                 ?
                               </div>
                               <span className="text-bone">{inv}</span>
                             </div>
                             <span className="text-xs text-bone uppercase">Pending</span>
                           </div>
                         ))}
                       </div>
                    </div>
                  </div>

                  <div className="bg-lime/5 border border-lime/20 rounded-3 p-6 space-y-6">
                   <h3 className="font-display font-bold text-cream text-lg">Your Investment</h3>
                   
                   <div className="space-y-4">
                     <div className="flex justify-between items-center">
                       <span className="text-sm text-bone">Your Share</span>
                       <span className="text-lg font-bold text-cream font-mono">₦{myShare.toLocaleString()}</span>
                     </div>
                     <div className="flex justify-between items-center">
                       <span className="text-sm text-bone">Ownership</span>
                       <span className="text-lg font-bold text-lime font-mono">{((myShare / selectedPool.targetAmt) * 100).toFixed(1)}%</span>
                     </div>
                     <div className="pt-4 border-t border-rule flex justify-between items-center">
                       <span className="font-bold text-cream">Projected ROI Returns</span>
                       <span className="text-2xl font-black text-emerald-500 font-mono">₦{expectedMyROI.toLocaleString(undefined, {minimumFractionDigits: 0})}</span>
                     </div>
                   </div>

                   {selectedPool.status === 'funding' && (
                     <div className="bg-amber-500/10 p-4 rounded-3 text-xs text-amber-500/80 leading-relaxed border border-amber-500/20">
                       <strong className="text-amber-500 block mb-1">Status: Active Funding</strong>
                       This pool is currently accumulating funds. ROI calculations will begin immediately once the target is reached. If the target is not reached, funds will be returned.
                     </div>
                   )}
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
