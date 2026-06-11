import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Users, Bell, ChevronLeft, Plus, CheckCircle, Search, RefreshCw, Calendar } from 'lucide-react';
import { Button } from './ui';
import { cn } from '../lib/utils';

export default function CommunitySavingsModule({ fiatAccounts, onTransact, showToast }: any) {
  const ngnAccount = fiatAccounts?.find((a: any) => a.currency === "NGN") || { balance: 0 };
  const ngnBalance = Number(ngnAccount.balance || 0);

  const [pools, setPools] = useState<any[]>(() => {
    const s = localStorage.getItem("fintech_rosca_pools");
    return s ? JSON.parse(s) : [];
  });

  const [invites, setInvites] = useState<any[]>(() => {
    const s = localStorage.getItem("fintech_rosca_invites");
    if (s) return JSON.parse(s);
    return [];
  });

  useEffect(() => {
    localStorage.setItem("fintech_rosca_pools", JSON.stringify(pools));
  }, [pools]);

  useEffect(() => {
    localStorage.setItem("fintech_rosca_invites", JSON.stringify(invites));
  }, [invites]);

  const [view, setView] = useState<"dashboard" | "new_pool" | "pool_details">("dashboard");
  const [selectedPool, setSelectedPool] = useState<any>(null);

  // New pool state
  const [contributionAmtStr, setContributionAmtStr] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  const [inviteUsername, setInviteUsername] = useState("");
  const [invitedUsers, setInvitedUsers] = useState<string[]>([]);
  // We'll manage payout schedule after creating, but maybe set up initial order
  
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
    const contribution = Number(contributionAmtStr);
    
    if (contribution <= 0) {
      if (showToast) showToast("Invalid contribution amount", "error");
      return;
    }
    if (invitedUsers.length < 1) {
      if (showToast) showToast("Invite at least 1 person to form a circle", "error");
      return;
    }
    
    // Total members including the creator
    const membersList = ["@you", ...invitedUsers];
    const schedule = membersList.map((user, idx) => ({
      round: idx + 1,
      recipient: user,
      completed: false,
      date: new Date(Date.now() + (idx + 1) * (frequency === 'weekly' ? 7 : 30) * 24 * 60 * 60 * 1000).toISOString()
    }));

    const newPool = {
      id: "ROSCA-" + Date.now().toString().slice(-6),
      contributionAmt: contribution,
      frequency: frequency,
      members: membersList.map(u => ({ username: u, status: 'joined' })),
      schedule,
      currentRound: 1,
      status: 'active',
      createdAt: new Date().toISOString(),
      potSize: contribution * membersList.length
    };
    
    setPools([newPool, ...pools]);
    
    setView("dashboard");
    setContributionAmtStr("");
    setInvitedUsers([]);
    if (showToast) showToast("Community Savings Circle Created", "success");
  };

  const simulateInvite = () => {
    const newInv = {
      id: "RINV-" + Date.now().toString().slice(-6),
      sender: "@" + ["satoshi", "vitalik", "alice", "bob"][Math.floor(Math.random()*4)],
      contributionAmt: 50000,
      frequency: 'monthly',
      totalMembers: 5,
      potSize: 250000
    };
    setInvites([newInv, ...invites]);
    if (showToast) showToast(`New savings circle invite from ${newInv.sender}!`, 'success');
  };

  const acceptInvite = (invite: any) => {
    const newPool = {
      id: "ROSCA-" + Date.now().toString().slice(-6),
      contributionAmt: invite.contributionAmt,
      frequency: invite.frequency,
      members: [
        { username: invite.sender, status: 'joined' },
        { username: "@you", status: 'joined' },
        // mock others silently
        ...Array.from({ length: invite.totalMembers - 2 }).map((_, i) => ({ username: `@member${i+1}`, status: 'joined' }))
      ],
      schedule: Array.from({ length: invite.totalMembers }).map((_, i) => ({
        round: i + 1,
        recipient: i === 0 ? invite.sender : (i === 1 ? "@you" : `@member${i-1}`),
        completed: false,
        date: new Date(Date.now() + (i + 1) * (invite.frequency === 'weekly' ? 7 : 30) * 24 * 60 * 60 * 1000).toISOString()
      })),
      currentRound: 1,
      status: 'active',
      createdAt: new Date().toISOString(),
      potSize: invite.potSize
    };
    
    setPools([newPool, ...pools]);
    setInvites(invites.filter(i => i.id !== invite.id));
    if (showToast) showToast("Joined Savings Circle", "success");
  };

  const updateScheduleRecipient = (roundIndex: number, newRecipient: string) => {
    if (!selectedPool) return;

    // Check if the recipient is already assigned to a different round, swap them to prevent duplicates
    const updatedSchedule = [...selectedPool.schedule];
    const existingIndex = updatedSchedule.findIndex(s => s.recipient === newRecipient);
    
    if (existingIndex !== -1 && existingIndex !== roundIndex) {
      // Swap!
      const oldRecipient = updatedSchedule[roundIndex].recipient;
      updatedSchedule[existingIndex].recipient = oldRecipient;
    }
    
    updatedSchedule[roundIndex].recipient = newRecipient;

    const updatedPool = { ...selectedPool, schedule: updatedSchedule };
    setSelectedPool(updatedPool);
    setPools(pools.map(p => p.id === updatedPool.id ? updatedPool : p));
  };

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
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-rule/50 pb-5">
              <div>
                <h3 className="font-bold text-cream font-display text-lg">Community Savings (ROSCAs)</h3>
                <p className="text-sm text-bone">Rotate group contributions with zero interest.</p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="secondary" size="sm" onClick={simulateInvite} className="bg-bg-elev border-rule text-bone hover:text-cream whitespace-nowrap">
                  Simulate Invite
                </Button>
                <Button onClick={() => setView("new_pool")} className="bg-lime hover:bg-lime/90 text-bg-base font-bold whitespace-nowrap">
                  <Plus className="w-4 h-4 mr-2" />
                  New Circle
                </Button>
              </div>
            </div>

            {/* Pending Invites */}
            {invites.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-bone uppercase tracking-wider">Pending Invites</h4>
                {invites.map((inv) => (
                  <div key={inv.id} className="bg-lime/10 border border-lime/30 rounded-3 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-lime/20 text-lime flex items-center justify-center shrink-0">
                        <Bell className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm text-cream"><span className="font-bold">{inv.sender}</span> invited you to a circle!</p>
                        <p className="text-xs text-bone mt-1">₦{inv.contributionAmt.toLocaleString()} {inv.frequency} • Pot: ₦{inv.potSize.toLocaleString()}</p>
                      </div>
                    </div>
                    <Button onClick={() => acceptInvite(inv)} size="sm" className="bg-lime hover:bg-lime/90 text-bg-base font-bold">
                      Join
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Active Pools */}
            <div>
              <h4 className="text-xs font-bold text-bone uppercase tracking-wider mb-3">Your Active Circles</h4>
              {pools.length === 0 ? (
                <div className="text-center py-10 border border-rule border-dashed rounded-3">
                  <p className="text-bone text-sm">You are not in any savings circles.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {pools.map(pool => (
                    <div 
                      key={pool.id} 
                      onClick={() => { setSelectedPool(pool); setView("pool_details"); }} 
                      className="bg-bg-elev border border-rule hover:border-lime/50 rounded-3 p-5 cursor-pointer transition-colors"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h5 className="font-bold text-cream">Circle: ₦{pool.potSize.toLocaleString()} Pot</h5>
                          <div className="text-xs text-bone mt-1 flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-lime/20 text-lime">
                              {pool.status}
                            </span>
                            <span className="capitalize">• {pool.frequency}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-bone uppercase tracking-wider mb-1">Your Turn</div>
                          {(() => {
                            const myRound = pool.schedule.find((s: any) => s.recipient === "@you");
                            return (
                              <div className="font-mono text-xs font-bold text-cream">
                                Round {myRound?.round || '?'}
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="mt-4 bg-bg-base/50 rounded-2 p-3 text-xs flex justify-between items-center mb-3 text-bone border border-rule/50">
                         <span>Contribution:</span>
                         <span className="font-bold text-cream font-mono">₦{pool.contributionAmt.toLocaleString()}</span>
                      </div>

                      <div className="mt-4 pt-4 border-t border-rule/50 flex items-center justify-between">
                         <div className="flex -space-x-2">
                           {pool.members.map((m: any, idx: number) => (
                             <div key={idx} className="w-8 h-8 rounded-full bg-lime text-xs font-bold flex items-center justify-center border-2 border-bg-elev shadow-sm text-bg-base" title={m.username}>
                               {m.username.charAt(1).toUpperCase()}
                             </div>
                           ))}
                         </div>
                         <div className="text-xs text-bone font-mono flex items-center gap-1.5">
                           <RefreshCw className="w-3.5 h-3.5" />
                           {pool.members.length} Rounds
                         </div>
                      </div>
                    </div>
                  ))}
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
            <div className="flex items-center gap-3 cursor-pointer text-bone hover:text-cream transition-colors" onClick={() => { setView("dashboard"); }}>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to Circles</span>
            </div>

            <div>
               <h2 className="text-2xl font-black text-cream font-display mb-2">Start a Savings Circle</h2>
               <p className="text-sm text-bone">Group members contribute a set amount. One person takes the total pot each period.</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 items-start">
               <div className="space-y-6">
                 <div className="bg-bg-elev border border-rule rounded-3 p-5 space-y-5">
                   <div>
                     <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-2">Contribution per Member (₦)</label>
                     <input 
                       type="number" 
                       value={contributionAmtStr}
                       onChange={(e) => setContributionAmtStr(e.target.value)}
                       placeholder="10000"
                       className="w-full bg-transparent border-b border-rule focus:border-lime text-3xl font-black font-mono text-cream outline-none py-2 transition-colors placeholder:text-bone/30"
                     />
                     <div className="mt-2 text-xs text-bone">This amount will be collected from everyone per round.</div>
                   </div>

                   <div>
                     <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-2">Frequency</label>
                     <div className="flex gap-2">
                       {['weekly', 'bi-weekly', 'monthly'].map(f => (
                         <button
                           key={f}
                           onClick={() => setFrequency(f)}
                           className={cn("flex-1 py-2 text-sm rounded-2 border font-medium capitalize", frequency === f ? "bg-lime/20 border-lime/50 text-lime" : "bg-bg-base/50 border-rule text-bone")}
                         >
                           {f}
                         </button>
                       ))}
                     </div>
                   </div>

                   <div className="pt-2">
                     <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-2">Invite Members (by @username)</label>
                     <p className="text-[10px] text-bone/80 mb-2 leading-relaxed">Each member added equals one round in the circle.</p>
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
                   className="w-full bg-lime hover:bg-lime/90 text-bg-base font-bold"
                   disabled={!contributionAmtStr || Number(contributionAmtStr) <= 0 || invitedUsers.length === 0}
                 >
                   Establish Savings Circle
                 </Button>
               </div>

               <div className="bg-lime/5 border border-lime/20 rounded-3 p-6 space-y-6">
                 <h3 className="font-display font-bold text-cream text-lg">Circle Projections</h3>
                 
                 <div className="space-y-4">
                   <div className="flex justify-between items-center">
                     <span className="text-sm text-bone">Total Members</span>
                     <span className="text-lg font-bold text-lime font-mono">{invitedUsers.length + 1}</span>
                   </div>
                   <div className="flex justify-between items-center">
                     <span className="text-sm text-bone">Total Rounds</span>
                     <span className="text-sm text-cream font-medium">{invitedUsers.length + 1} ({frequency})</span>
                   </div>
                   <div className="pt-4 border-t border-rule flex justify-between items-center">
                     <span className="font-bold text-cream">Pot Size (Payout)</span>
                     <span className="text-2xl font-black text-emerald-500 font-mono">
                       ₦{((Number(contributionAmtStr) || 0) * (invitedUsers.length + 1)).toLocaleString()}
                     </span>
                   </div>
                 </div>

                 <div className="bg-bg-base/50 p-4 rounded-3 text-xs text-bone leading-relaxed border border-rule/50">
                   <strong className="text-cream block mb-1">How it works:</strong>
                   Every {frequency}, everyone contributes ₦{(Number(contributionAmtStr) || 0).toLocaleString()}. One person gets the full pot of ₦{((Number(contributionAmtStr) || 0) * (invitedUsers.length + 1)).toLocaleString()}. This rotates until everyone has received the pot once.
                 </div>
               </div>
            </div>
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
            <div className="flex items-center gap-3 cursor-pointer text-bone hover:text-cream transition-colors" onClick={() => { setView("dashboard"); setSelectedPool(null); }}>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to Circles</span>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-1 space-y-6">
                 <div>
                    <h2 className="text-2xl font-black text-cream font-display mb-2">Circle Overview</h2>
                    <div className="flex gap-2">
                       <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-500">
                          Active
                       </span>
                       <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-bg-base text-bone border border-rule">
                          {selectedPool.frequency}
                       </span>
                    </div>
                 </div>

                 <div className="bg-bg-elev border border-rule rounded-3 p-5 space-y-4">
                    <div>
                      <div className="text-xs text-bone mb-1 uppercase tracking-wider">Pot Size (Total)</div>
                      <div className="text-3xl font-black text-lime font-mono">₦{selectedPool.potSize.toLocaleString()}</div>
                    </div>
                    <div className="pt-4 border-t border-rule">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-bone uppercase tracking-wider">Your Contribution</span>
                        <span className="font-mono text-sm text-cream">₦{selectedPool.contributionAmt.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-bone uppercase tracking-wider">Total Rounds</span>
                        <span className="font-mono text-sm text-cream">{selectedPool.members.length}</span>
                      </div>
                    </div>
                 </div>

                 <div className="bg-bg-elev border border-rule rounded-3 p-5">
                    <h4 className="text-xs font-bold text-bone uppercase tracking-wider mb-4">Members Inside</h4>
                    <div className="flex flex-wrap gap-3">
                      {selectedPool.members.map((m: any, idx: number) => (
                        <div key={idx} className="flex flex-col items-center gap-1">
                           <div className="w-10 h-10 rounded-full bg-lime text-bg-base font-bold flex items-center justify-center border border-lime shadow-sm">
                             {m.username.charAt(1).toUpperCase()}
                           </div>
                           <span className="text-[10px] text-cream truncate max-w-[60px]">{m.username}</span>
                        </div>
                      ))}
                    </div>
                 </div>
              </div>

              <div className="lg:col-span-2">
                 <div className="bg-bg-elev border border-rule rounded-3 p-5 md:p-8 space-y-6">
                    <div className="flex justify-between items-center border-b border-rule/50 pb-4">
                       <h3 className="font-bold text-cream font-display text-lg">Rotation Schedule</h3>
                       <span className="text-xs text-bone bg-bg-base px-2 py-1 border border-rule rounded">You can swap recipients</span>
                    </div>

                    <div className="space-y-3">
                      {selectedPool.schedule.map((sch: any, idx: number) => {
                        const isCurrent = poolCurrentCheck(idx, selectedPool.currentRound);
                        return (
                          <div key={idx} className={cn("flex flex-col sm:flex-row justify-between sm:items-center gap-4 p-4 border rounded-3 transition-colors", isCurrent ? 'border-lime/50 bg-lime/5' : 'border-rule bg-bg-base/50')}>
                             <div className="flex items-center gap-4">
                               <div className={cn("w-12 h-12 rounded-full flex flex-col items-center justify-center shrink-0 font-bold border", isCurrent ? 'bg-lime text-bg-base border-transparent' : 'bg-bg-elev border-rule text-bone')}>
                                  <span className="text-[10px] uppercase leading-none opacity-80">RND</span>
                                  <span className="text-lg leading-tight">{sch.round}</span>
                               </div>
                               <div>
                                  <div className="flex items-center gap-2">
                                     <Calendar className="w-3.5 h-3.5 text-bone" />
                                     <span className="text-sm font-medium text-cream">{new Date(sch.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric'})}</span>
                                  </div>
                                  <p className={cn("text-xs mt-1", isCurrent ? "text-lime font-bold" : "text-bone")}>
                                     {isCurrent ? "Active Funding Window" : sch.completed ? "Round Closed" : "Upcoming Round"}
                                  </p>
                               </div>
                             </div>

                             <div className="flex items-center gap-3">
                               <span className="text-xs text-bone uppercase tracking-wider hidden sm:inline-block">Gets: </span>
                               <span className="text-sm font-mono font-bold text-emerald-500 mr-2">₦{selectedPool.potSize.toLocaleString()}</span>
                               
                               <select 
                                 value={sch.recipient}
                                 onChange={(e) => updateScheduleRecipient(idx, e.target.value)}
                                 disabled={sch.completed}
                                 className={cn("bg-bg-elev border border-rule text-sm rounded outline-none px-2 py-1.5 focus:border-lime", sch.completed && 'opacity-50 cursor-not-allowed')}
                               >
                                 {selectedPool.members.map((m: any) => (
                                   <option key={m.username} value={m.username}>{m.username}</option>
                                 ))}
                               </select>
                             </div>
                          </div>
                        );
                      })}
                    </div>
                 </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function poolCurrentCheck(index: number, currentRound: number) {
  return index + 1 === currentRound;
}
