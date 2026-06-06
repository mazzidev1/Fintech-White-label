import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, Info, Eye, EyeOff, ChevronRight, Check, Plus, Trash2, 
  Calendar, FileText, Sparkles, Building, Landmark, Flame, Edit,
  Users, Wallet, ArrowUpRight, ArrowDownLeft, X, Smartphone, Play, AlertCircle, TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FlexxiSavingsModuleProps {
  fiatAccounts: any[];
  onTransact: (updatedAccounts: any[], txTitle: string, amountStr: string, details: string, extraInfo?: any) => void;
  showToast: (msg: string, type: "success" | "error" | "info") => void;
}

interface Participant {
  id: string;
  name: string;
  isMe: boolean;
  bankName?: string;
  accountNumber?: string;
}

interface SavingHistoryItem {
  id: string;
  name: string;
  paid: boolean;
  amount: number;
  date: string;
}

interface ActiveSavingsPlan {
  id: string;
  name: string;
  goalAmount: number;
  savedAmount: number;
  remainsAmount: number;
  tenor: string;
  contributionAmount: number;
  frequency: string;
  dateCreated: string;
  participants: Participant[];
  history: SavingHistoryItem[];
  monthsLeftText: string;
  paymentTypeText: string;
  apy: number;
}

export default function FlexxiSavingsModule({ fiatAccounts, onTransact, showToast }: FlexxiSavingsModuleProps) {
  // Screen views: "dashboard" | "onboarding" | "create-goal" | "summary" | "pin-pad" | "success" | "failed" | "goal-details" | "invite-details"
  const [view, setView] = useState<
    "dashboard" | "onboarding" | "create-goal" | "summary" | "pin-pad" | "success" | "failed" | "goal-details" | "invite-details"
  >("dashboard");

  // Load account balances
  const ngnAccount = fiatAccounts.find(a => a.currency === "NGN") || { balance: 450200 };
  const usdAccount = fiatAccounts.find(a => a.currency === "USD") || { balance: 8450 };

  // Track selected currency for new goals and deposits: NGN (default to match screenshot) or USD
  const [selectedCurrency, setSelectedCurrency] = useState<"NGN" | "USD">("NGN");

  // Active savings state stored in localStorage
  const [plans, setPlans] = useState<ActiveSavingsPlan[]>(() => {
    const saved = localStorage.getItem("finova_flexxi_savings");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    // High premium seed goals
    return [
      {
        id: "flexxi-g1",
        name: "Flexxi Tech Upgrade Target",
        goalAmount: 1200000,
        savedAmount: 600000,
        remainsAmount: 600000,
        tenor: "6 Months",
        contributionAmount: 100000,
        frequency: "Monthly",
        dateCreated: "10-10-2025",
        monthsLeftText: "4 months left",
        paymentTypeText: "Monthly payment",
        apy: 11.5,
        participants: [
          { id: "me", name: "You (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" },
          { id: "p1", name: "Deji Adebayo", isMe: false, bankName: "Kuda Bank", accountNumber: "7022839201" }
        ],
        history: [
          { id: "h1", name: "You", paid: true, amount: 100000, date: "Today, 11:20 AM" },
          { id: "h2", name: "Deji Adebayo", paid: true, amount: 100000, date: "Yesterday, 04:12 PM" },
          { id: "h3", name: "Deji Adebayo", paid: true, amount: 100000, date: "01 Nov 2025, 09:00 AM" }
        ]
      },
      {
        id: "flexxi-g2",
        name: "Zanzibar Summer Escapade",
        goalAmount: 3000000,
        savedAmount: 1800000,
        remainsAmount: 1200000,
        tenor: "1 Year",
        contributionAmount: 150000,
        frequency: "Monthly",
        dateCreated: "12-05-2025",
        monthsLeftText: "7 months left",
        paymentTypeText: "Monthly payment",
        apy: 12.0,
        participants: [
          { id: "me", name: "You (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" },
          { id: "p4", name: "Timi Peters", isMe: false, bankName: "GTBank", accountNumber: "0123984572" },
          { id: "p5", name: "Kemi Lewis", isMe: false, bankName: "Zenith Bank", accountNumber: "2019384756" }
        ],
        history: [
          { id: "h11", name: "You", paid: true, amount: 150000, date: "Today, 02:40 PM" },
          { id: "h12", name: "Timi Peters", paid: true, amount: 150000, date: "Yesterday, 09:15 AM" },
          { id: "h13", name: "Kemi Lewis", paid: false, amount: -150000, date: "Yesterday, 08:30 AM" }
        ]
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("finova_flexxi_savings", JSON.stringify(plans));
  }, [plans]);

  // General configuration state
  const [hideBalances, setHideBalances] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<ActiveSavingsPlan | null>(null);

  // Inbound Flexxi savings invitation simulation list
  const [inboundInvites, setInboundInvites] = useState<any[]>(() => {
    const saved = localStorage.getItem("finova_flexxi_savings_invites");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [
      {
        id: "flexxi-inv1",
        sender: "Aisha Yusuf",
        name: "Flexxi Auto-Lease Downpayment",
        goalAmount: 5000000,
        contributionAmount: 250000,
        frequency: "Monthly",
        tenor: "1 Year",
        apy: 12.5,
        monthsLeftText: "12 months left",
        icon: "🚗",
        about: "Let's save collectively for our flexxi corporate vehicle leasing. We get access to 12.5% APY green bonus yield compounded monthly!",
        participants: [
          { id: "p1", name: "Aisha Yusuf", isMe: false, bankName: "Opay", accountNumber: "9012348576" }
        ]
      }
    ];
  });

  const [selectedInvite, setSelectedInvite] = useState<any | null>(null);
  const [activeInviteSource, setActiveInviteSource] = useState<any | null>(null);

  useEffect(() => {
    localStorage.setItem("finova_flexxi_savings_invites", JSON.stringify(inboundInvites));
  }, [inboundInvites]);

  // Goal creation Form State
  const [goalName, setGoalName] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [tenor, setTenor] = useState("1 year");
  const [contributionAmount, setContributionAmount] = useState("");
  const [frequency, setFrequency] = useState("Weekly");
  const [participants, setParticipants] = useState<Participant[]>([
    { id: "me", name: "You (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" }
  ]);
  
  // Custom Participant Addition
  const [newParticipantName, setNewParticipantName] = useState("");
  const [newParticipantBank, setNewParticipantBank] = useState("Opay");
  const [newParticipantAccount, setNewParticipantAccount] = useState("");

  // Simulated state for network error testing
  const [simulateNetworkError, setSimulateNetworkError] = useState(false);

  // Authentication PIN state
  const [pin, setPin] = useState<number[]>([]);
  const pinCodeStr = pin.join("");

  // Total accumulation calculations
  const totalSavedValue = plans.reduce((sum, p) => sum + p.savedAmount, 0);

  const addParticipant = () => {
    if (!newParticipantName.trim()) {
      showToast("Please enter a participant username", "error");
      return;
    }
    if (participants.some(p => p.name.toLowerCase() === newParticipantName.toLowerCase())) {
      showToast("This participant is already added!", "info");
      return;
    }

    const teammate: Participant = {
      id: "p-" + Date.now(),
      name: newParticipantName.trim(),
      isMe: false,
      bankName: newParticipantBank,
      accountNumber: newParticipantAccount.trim() || undefined
    };

    setParticipants([...participants, teammate]);
    setNewParticipantName("");
    setNewParticipantAccount("");
    showToast(`${teammate.name} successfully appended to split partners list.`, "success");
  };

  const removeParticipant = (id: string) => {
    if (id === "me") {
      showToast("You are the master creator, you cannot remove yourself from payments split!", "info");
      return;
    }
    setParticipants(participants.filter(p => p.id !== id));
    showToast("Teammate removed.", "info");
  };

  const handlePinKeyPress = (num: number) => {
    if (pin.length < 4) {
      setPin([...pin, num]);
    }
  };

  const handlePinBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  const handleCreateNewGoalConfirm = () => {
    if (pin.length < 4) {
      showToast("Please enter your 4-digit security PIN", "error");
      return;
    }

    if (simulateNetworkError) {
      setView("failed");
      return;
    }

    const deductedVal = parseFloat(contributionAmount) || 10000;
    const activeBalance = selectedCurrency === "NGN" ? ngnAccount.balance : usdAccount.balance;

    if (deductedVal > activeBalance) {
      showToast(`Insufficient Liquid balances inside your ${selectedCurrency} Wallet!`, "error");
      setView("failed");
      return;
    }

    const selectedAPY = tenor === "1 year" ? 12.0 : tenor === "6 months" ? 11.5 : 10.5;

    const newGoal: ActiveSavingsPlan = {
      id: "flexxi-goal-" + Date.now(),
      name: goalName || "Flexxi Goal Target",
      goalAmount: parseFloat(goalAmount) || 1000000,
      savedAmount: deductedVal,
      remainsAmount: (parseFloat(goalAmount) || 1000000) - deductedVal,
      tenor,
      contributionAmount: deductedVal,
      frequency,
      dateCreated: new Date().toLocaleDateString("en-GB").replace(/\//g, "-"),
      apy: selectedAPY,
      participants,
      monthsLeftText: tenor === "1 year" ? "12 months left" : tenor === "6 months" ? "6 months left" : "1 month left",
      paymentTypeText: `${frequency} collection flow`,
      history: [
        {
          id: "h-init-" + Date.now(),
          name: "You",
          paid: true,
          amount: deductedVal,
          date: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]
    };

    // Charge user wallet balance
    const updatedAccounts = fiatAccounts.map(a => {
      if (a.currency === selectedCurrency) {
        return { ...a, balance: Number((a.balance - deductedVal).toFixed(2)) };
      }
      return a;
    });

    setPlans([newGoal, ...plans]);

    if (activeInviteSource) {
      setInboundInvites(prev => prev.filter(inv => inv.id !== activeInviteSource.id));
      setActiveInviteSource(null);
    }

    onTransact(
      updatedAccounts,
      `Green Flexxi Goal: ${newGoal.name}`,
      `-${selectedCurrency === "NGN" ? "₦" : "$"}${deductedVal.toLocaleString()}`,
      `Established a locked high-yield Flexxi Saving Target with ${participants.length - 1} co-owners at ${selectedAPY}% APY.`
    );

    setView("success");
  };

  // Perform a manual quick top-up deposit inside selected details plan
  const handleDetailsQuickTopUp = (amt: number) => {
    if (!selectedPlan) return;
    const balanceToCheck = selectedCurrency === "NGN" ? ngnAccount.balance : usdAccount.balance;
    if (amt > balanceToCheck) {
      showToast(`Insufficient checking funds inside your ${selectedCurrency} Wallet.`, "error");
      return;
    }

    const updatedPlans = plans.map(p => {
      if (p.id === selectedPlan.id) {
        const addedAmount = Number(p.savedAmount + amt);
        const newRemains = Math.max(0, p.goalAmount - addedAmount);
        return {
          ...p,
          savedAmount: addedAmount,
          remainsAmount: newRemains,
          history: [
            {
              id: "h-topup-" + Date.now(),
              name: "You",
              paid: true,
              amount: amt,
              date: "Just Now"
            },
            ...p.history
          ]
        };
      }
      return p;
    });

    setPlans(updatedPlans);
    const linkedPlan = updatedPlans.find(p => p.id === selectedPlan.id);
    if (linkedPlan) setSelectedPlan(linkedPlan);

    const updatedAccounts = fiatAccounts.map(a => {
      if (a.currency === selectedCurrency) {
        return { ...a, balance: Number((a.balance - amt).toFixed(2)) };
      }
      return a;
    });

    onTransact(
      updatedAccounts,
      `Flexxi Save Topup: ${selectedPlan.name}`,
      `-${selectedCurrency === "NGN" ? "₦" : "$"}${amt.toLocaleString()}`,
      `Added extra savings contribution into active Flexxi plan "${selectedPlan.name}" to speed up target maturity.`
    );

    showToast(`Deposited $${amt.toLocaleString()} to ${selectedPlan.name}!`, "success");
  };

  return (
    <div className="relative text-cream min-h-[500px]">
      <AnimatePresence mode="wait">

        {/* 1. ONBOARDING WELCOME SCREEN */}
        {view === "onboarding" && (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("dashboard")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Flexxi Green Savings Option</h2>
            </div>

            {/* Illustration Banner */}
            <div className="rounded-3 p-5 bg-gradient-to-br from-[#1b4332] to-[#081c15] border border-[#55F085]/20 shadow-lg relative overflow-hidden flex items-center justify-between">
              <div className="space-y-1.5 z-10 max-w-[70%] text-left">
                <span className="text-[9px] uppercase tracking-widest text-[#55F085] font-mono font-bold block">Flexxi Savings Instrument</span>
                <h3 className="text-base sm:text-lg font-black text-white tracking-wide">Flexible Green Target Pools</h3>
                <p className="text-white/80 text-[11px] sm:text-xs leading-relaxed">
                  Earn competitive yield rates starting from <span className="text-[#55F085] font-black">11.50% - 12.0% Interest APY</span> with custom withdrawal lock intervals.
                </p>
              </div>
              <div className="text-5xl select-none filter drop-shadow opacity-95">💰</div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#55F085]/10 rounded-full blur-2xl" />
            </div>

            {/* Benefit Grid Items with the iconic Green styling */}
            <div className="space-y-4">
              <div className="flex gap-4 p-3 rounded-2 bg-[#121415] border border-[#55F085]/10">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#55F085]/10 flex items-center justify-center text-[#55F085]">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Eco High-Interest Compounding</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    Interest compiles daily on active saves and converts directly into your withdrawable liquid balance index without dynamic tax caps.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-3 rounded-2 bg-[#121415] border border-[#55F085]/10">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#55F085]/10 flex items-center justify-center text-[#55F085]">
                  <Users className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Split-payment consensus locking</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    Save securely beside partner profiles. Dynamic thresholds keep users aligned. Liquid funds can only unlock once predetermined team voting occurs.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-3 rounded-2 bg-[#121415] border border-[#55F085]/10">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#55F085]/10 flex items-center justify-center text-[#55F085]">
                  <Flame className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Uncapped Flexible Topups</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    No strict deadlines. Top up matching checking balances anytime manually or execute auto-save triggers on specified calendars.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Bottom Button */}
            <div className="pt-2">
              <button
                onClick={() => {
                  setGoalName("");
                  setGoalAmount("");
                  setContributionAmount("");
                  setParticipants([
                    { id: "me", name: "You (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" }
                  ]);
                  setView("create-goal");
                }}
                className="w-full h-12 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base font-black tracking-wider uppercase text-xs rounded-pill transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                Create Flexxi Goal
              </button>
            </div>
          </motion.div>
        )}

        {/* 2. SAVINGS DASHBOARD SCREEN */}
        {view === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">⚡</span>
                <span className="text-lg font-bold text-cream tracking-tight">Flexxi Green Savings</span>
              </div>
              <button 
                onClick={() => setView("onboarding")}
                className="text-[10px] text-[#55F085] border border-[#55F085]/30 bg-[#55F085]/10 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider hover:bg-[#55F085]/20"
              >
                Product Details
              </button>
            </div>

            {/* Green HUD display */}
            <div className="p-5 rounded-3 bg-gradient-to-br from-[#0c2317] to-[#121415] border border-[#55F085]/20 relative overflow-hidden text-left space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-bone text-xs">
                    <span>Flexxi Capital Holds</span>
                    <button 
                      onClick={() => setHideBalances(!hideBalances)} 
                      className="text-bone hover:text-cream cursor-pointer"
                    >
                      {hideBalances ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-cream tracking-tight font-mono">
                    {hideBalances ? "₦ ••••••••" : `₦${totalSavedValue.toLocaleString()}`}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-[#55F085]/10 border border-[#55F085]/20 text-[#55F085] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
                    Max yield: 12.0%
                  </span>
                </div>
              </div>

              {/* Quick statistics */}
              <div className="grid grid-cols-2 gap-4 border-t border-[#55F085]/10 pt-3">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-bone block">Deduction Method</span>
                  <span className="text-xs font-bold text-[#55F085]">Automatic & Flexible</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-bone block">Average Daily Accrual</span>
                  <span className="text-xs font-bold text-[#55F085]/90 font-mono">+₦{(totalSavedValue * 0.12 / 365).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Simulation settings */}
            <div className="p-3.5 bg-bg-base/30 border border-rule rounded-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-left">
              <div className="space-y-0.5">
                <div className="font-bold text-cream flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-[#55F085]" />
                  <span>Interactive Flexxi Savings Sandbox</span>
                </div>
                <div className="text-[11px] text-bone leading-normal">
                  Toggle modes to preview offline transaction errors or simulate fast APY payout increases instantly.
                </div>
              </div>

              <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                <button
                  onClick={() => {
                    setSimulateNetworkError(!simulateNetworkError);
                    showToast(
                      `Simulated operations configured: ${!simulateNetworkError ? "BLOCKED (FAIL)" : "NORMAL (SUCCESS)"}`,
                      "info"
                    );
                  }}
                  className={`text-[9px] font-black uppercase px-2 py-1 rounded border transition ${
                    simulateNetworkError 
                      ? "bg-rose-950/40 text-rose-400 border-rose-500/30" 
                      : "bg-[#55F085]/10 text-[#55F085] border-[#55F085]/20 hover:bg-[#55F085]/20"
                  }`}
                >
                  {simulateNetworkError ? "⚠️ Simulated Error ON" : "✅ Error-Free Mode"}
                </button>

                <button
                  onClick={() => {
                    // Simulate compounding interest on active plans instantly
                    if (plans.length === 0) {
                      showToast("Create a savings plan first before compounding earnings!", "info");
                      return;
                    }
                    const interestRatio = 0.05; // Simulate a massive 5% bonus compound!
                    const updated = plans.map(p => {
                      const added = Number((p.savedAmount * interestRatio).toFixed(2));
                      return {
                        ...p,
                        savedAmount: p.savedAmount + added,
                        remainsAmount: Math.max(0, p.goalAmount - (p.savedAmount + added)),
                        history: [
                          {
                            id: "h-[compound]-" + Date.now(),
                            name: "Live Compounding Yield",
                            paid: true,
                            amount: added,
                            date: "Just Now"
                          },
                          ...p.history
                        ]
                      };
                    });
                    setPlans(updated);
                    showToast("🎉 Compounded interest yield injected successfully across all active saving instruments!", "success");
                  }}
                  className="text-[9px] bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25 px-2 py-1 rounded font-black uppercase tracking-wider"
                >
                  ⚡ Compounding Bonus
                </button>
              </div>
            </div>

            {/* INBOUND CO-SAVINGS INVITATION COMPONENT */}
            <div className="p-4 rounded-3 bg-[#121415] border border-rule/55 text-left space-y-4" id="flexxi-savings-invitations">
              <div className="flex justify-between items-center border-b border-rule/30 pb-2.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="text-base text-[#55F085]">✉</span>
                  <span className="text-xs uppercase tracking-wider text-cream font-black">Dynamic Flexxi Invitations</span>
                </div>
                
                {/* Seed simulated invites */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const simId = "sim-key-" + Date.now();
                    const listCopy = [
                      {
                        id: simId,
                        sender: "Kelechi Nnamdi",
                        name: "Flexxi Workspace Backup Rig",
                        goalAmount: 850000,
                        contributionAmount: 50000,
                        frequency: "Weekly",
                        tenor: "3 Months",
                        apy: 11.8,
                        monthsLeftText: "3 months left",
                        icon: "🔋",
                        about: "Hi folks! Let's save collectively to complete a workspace solar upgrade. Flexxi secure smart locks are active.",
                        participants: [
                          { id: "p1", name: "Kelechi Nnamdi", isMe: false, bankName: "Kuda Bank", accountNumber: "9005829103" }
                        ]
                      },
                      ...inboundInvites
                    ];
                    setInboundInvites(listCopy);
                    showToast("🔔 Received new shared Flexxi invite from Kelechi Nnamdi!", "info");
                  }}
                  className="text-[9px] font-black uppercase text-[#55F085] bg-[#55F085]/10 border border-[#55F085]/30 hover:bg-[#55F085]/20 px-2 py-0.5 rounded"
                >
                  + Simulate Shared Invite
                </button>
              </div>

              {inboundInvites.length === 0 ? (
                <div className="text-center py-4 bg-bg-base/30 rounded-2 text-[11px] text-bone">
                  No pending co-savings invitations. Simulate an induction invite using the button above!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {inboundInvites.map(inv => (
                    <div 
                      key={inv.id}
                      className="p-3 bg-bg-base/60 border border-[#55F085]/10 hover:border-[#55F085]/20 rounded-2 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{inv.icon}</span>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9px] uppercase tracking-wide bg-[#55F085]/10 text-[#55F085] px-1.5 py-0.2 rounded font-black">BY @{inv.sender}</span>
                            <span className="text-[9px] font-semibold text-amber-400 font-mono">{inv.apy}% APY Interest</span>
                          </div>
                          <span className="text-xs font-bold text-cream block mt-0.5 mt-1 line-clamp-1">{inv.name}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setInboundInvites(inboundInvites.filter(i => i.id !== inv.id));
                            showToast(`Declined invitation pack from @${inv.sender}.`, "info");
                          }}
                          className="w-7 h-7 bg-rose-950/30 hover:bg-rose-900/40 border border-rose-500/10 text-rose-400 font-bold rounded"
                          title="Reject Invitation"
                        >
                          ✕
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedInvite(inv);
                            setView("invite-details");
                          }}
                          className="h-7 px-3 text-[10px] uppercase font-black tracking-wider bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base rounded"
                        >
                          View Plan
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Flexxi Target Goals Cards */}
            <div className="space-y-3">
              <div className="flex justify-between items-center font-bold uppercase tracking-wider text-bone text-[11px]">
                <span>Active Targets</span>
                <span className="text-[#55F085]">Compounding Daily</span>
              </div>

              {plans.length === 0 ? (
                <div className="p-10 text-center bg-bg-base/30 rounded-3 border border-dashed border-rule/55 space-y-3">
                  <p className="text-xs text-bone">No active Flexxi savings target setup. Configure flexible yields today!</p>
                  <button
                    onClick={() => setView("onboarding")}
                    className="h-9 px-4 bg-transparent hover:bg-white/5 text-xs text-[#55F085] border border-[#55F085]/40 font-bold uppercase tracking-wider rounded-2"
                  >
                    Learn benefits
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plans.map(plan => {
                    const pct = Math.min(100, (plan.savedAmount / plan.goalAmount) * 100);
                    return (
                      <div
                        key={plan.id}
                        onClick={() => {
                          setSelectedPlan(plan);
                          setView("goal-details");
                        }}
                        className="p-4 rounded-3 bg-[#111] hover:bg-white/5 border border-rule/60 hover:border-[#55F085]/30 cursor-pointer transition-all duration-200 text-left relative overflow-hidden flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase bg-[#55F085]/10 px-2 py-0.5 rounded text-[#55F085] font-mono">
                              {plan.apy}% APY Yield
                            </span>
                            <ChevronRight className="w-4 h-4 text-bone" />
                          </div>

                          <div>
                            <h4 className="text-xs sm:text-sm font-semibold text-cream line-clamp-1">{plan.name}</h4>
                            <span className="text-[9px] text-[#55F085] font-mono block mt-0.5">Established {plan.dateCreated}</span>
                          </div>

                          {/* Dynamic progress bar */}
                          <div className="space-y-1">
                            <div className="flex justify-between font-mono text-[10px] text-bone">
                              <span>Saved {pct.toFixed(0)}%</span>
                              <span className="text-[#55F085]">₦{plan.savedAmount.toLocaleString()}</span>
                            </div>
                            <div className="w-full h-1.5 bg-bg-high rounded-full overflow-hidden">
                              <div className="h-full bg-[#55F085] transition-all" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-2 border-t border-rule/30 flex justify-between items-center text-[9px] text-bone">
                          <span>👤 {plan.participants.length} Active Partners</span>
                          <span className="font-bold text-[#55F085] font-mono">{plan.frequency}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom action bar */}
            <div className="pt-2">
              <button
                onClick={() => {
                  setGoalName("");
                  setGoalAmount("");
                  setContributionAmount("");
                  setParticipants([
                    { id: "me", name: "You (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" }
                  ]);
                  setView("create-goal");
                }}
                className="w-full h-12 bg-bg-elev hover:bg-[#55F085]/10 text-cream hover:text-[#55F085] border border-[#55F085]/10 hover:border-[#55F085]/30 transition-all font-bold tracking-wider uppercase text-xs rounded-pill flex items-center justify-center cursor-pointer"
              >
                + Establish Dynamic New Savings Target
              </button>
            </div>
          </motion.div>
        )}

        {/* 3. CREATE GOAL TARGET */}
        {(view === "create-goal") && (
          <motion.div
            key="create-goal-panel"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6 text-left"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("dashboard")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Setup Locked Saving Instrument</h2>
            </div>

            {/* Multi-currency selectors under green theme */}
            <div className="grid grid-cols-2 gap-2 bg-[#121415] p-1 border border-[#55F085]/10 rounded-pill">
              <button
                onClick={() => setSelectedCurrency("NGN")}
                className={`py-2 rounded-pill text-xs font-bold transition-all ${
                  selectedCurrency === "NGN" ? "bg-[#55F085] text-bg-base" : "text-bone hover:text-cream"
                }`}
              >
                🇳🇬 Nigerian Naira (₦)
              </button>
              <button
                onClick={() => setSelectedCurrency("USD")}
                className={`py-2 rounded-pill text-xs font-bold transition-all ${
                  selectedCurrency === "USD" ? "bg-[#55F085] text-bg-base" : "text-bone hover:text-cream"
                }`}
              >
                🇺🇸 US Dollar ($)
              </button>
            </div>

            <div className="space-y-4">
              {/* Target Goal Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-bone">Savings Plan / Target Name</label>
                <input
                  type="text"
                  value={goalName}
                  onChange={e => setGoalName(e.target.value)}
                  placeholder="e.g. Dream House, Flexxi Auto Fund"
                  className="w-full h-11 px-3.5 rounded-2 bg-[#121415] border border-rule/70 focus:border-[#55F085] text-sm text-cream transition"
                />
              </div>

              {/* Goal volume Target */}
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-bone">Goal target amount</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#55F085] font-bold text-sm">
                    {selectedCurrency === "NGN" ? "₦" : "$"}
                  </span>
                  <input
                    type="number"
                    value={goalAmount}
                    onChange={e => setGoalAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full h-11 pl-8 pr-3.5 rounded-2 bg-[#121415] border border-rule/70 focus:border-[#55F085] text-sm text-cream transition font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Tenor select */}
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-bone">Lock Duration</label>
                  <select
                    value={tenor}
                    onChange={e => setTenor(e.target.value)}
                    className="w-full h-11 px-3 rounded-2 bg-[#121415] border border-rule/70 text-xs text-cream focus:border-[#55F085]"
                  >
                    <option value="1 month">1 month (10.50% APY)</option>
                    <option value="6 months">6 months (11.50% APY)</option>
                    <option value="1 year">1 year (12.00% APY)</option>
                  </select>
                </div>

                {/* Frequency selection */}
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-bone">Top-Up Schedule</label>
                  <select
                    value={frequency}
                    onChange={e => setFrequency(e.target.value)}
                    className="w-full h-11 px-3 rounded-2 bg-[#121415] border border-rule/70 text-xs text-cream focus:border-[#55F085]"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Saves Flex">Manual Flextime</option>
                  </select>
                </div>
              </div>

              {/* Initial top-up payment */}
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-bone">First Seed Deposit</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#55F085] font-bold text-sm">
                    {selectedCurrency === "NGN" ? "₦" : "$"}
                  </span>
                  <input
                    type="number"
                    value={contributionAmount}
                    onChange={e => setContributionAmount(e.target.value)}
                    placeholder="Initial fund pledge amount"
                    className="w-full h-11 pl-8 pr-3.5 rounded-2 bg-[#121415] border border-rule/70 focus:border-[#55F085] text-sm text-cream transition font-mono"
                  />
                </div>
                <div className="text-[10px] text-bone italic">Minimum entry holds: NGN 5,000 or USD 100.</div>
              </div>

              {/* ADD PARTICIPANT ACCORDION */}
              <div className="p-4 bg-[#121415] border border-rule rounded-2 space-y-4">
                <span className="text-xs font-black uppercase text-[#55F085] tracking-wider block">Add Collaborative Co-Owners</span>
                <p className="text-[11px] text-bone leading-normal">
                  Lock shared savings collectively! Split goals are secured by peer multi-user smart contract policies.
                </p>

                {/* Team lists */}
                <div className="space-y-1.5">
                  {participants.map(p => (
                    <div key={p.id} className="p-2.5 bg-bg-base border border-rule/50 rounded flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-cream block">{p.name}</span>
                        {p.isMe ? (
                          <span className="text-[10px] text-[#55F085]">Admin</span>
                        ) : (
                          <span className="text-[10px] text-bone italic">Co-Saver: {p.bankName} ({p.accountNumber || "No account info"})</span>
                        )}
                      </div>
                      {!p.isMe && (
                        <button
                          onClick={() => removeParticipant(p.id)}
                          className="text-rose-400 hover:text-rose-300 text-[11px]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Teammate input panel */}
                <div className="bg-[#181a1b] p-3 border border-rule rounded space-y-3">
                  <div className="text-[10px] uppercase font-bold text-bone">Add Team Partner Information</div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newParticipantName}
                      onChange={e => setNewParticipantName(e.target.value)}
                      placeholder="Username, e.g. aisha_y"
                      className="h-9 px-3.5 rounded bg-bg-base border border-rule/65 text-xs text-cream"
                    />
                    <select
                      value={newParticipantBank}
                      onChange={e => setNewParticipantBank(e.target.value)}
                      className="h-9 px-2 rounded bg-bg-base border border-rule/65 text-xs text-cream cursor-pointer"
                    >
                      <option value="Opay">Opay</option>
                      <option value="Kuda Bank">Kuda Bank</option>
                      <option value="GTBank">GTBank</option>
                      <option value="Access Bank">Access Bank</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newParticipantAccount}
                      onChange={e => setNewParticipantAccount(e.target.value)}
                      placeholder="Bank account details (optional)"
                      className="h-9 px-3.5 rounded bg-bg-base border border-rule/65 text-xs font-mono text-cream flex-1"
                    />
                    <button
                      onClick={addParticipant}
                      className="px-4 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base text-xs font-black rounded uppercase"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Confirm Actions */}
            <div className="pt-2">
              <button
                onClick={() => {
                  if (!goalName.trim() || !goalAmount.trim() || !contributionAmount.trim()) {
                    showToast("Please fully complete name, target, and first seed deposit.", "error");
                    return;
                  }
                  setView("summary");
                }}
                className="w-full h-12 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 font-black tracking-wider uppercase text-xs sm:text-sm rounded-pill transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                Proceed to Security Lock
              </button>
            </div>
          </motion.div>
        )}

        {/* 4. PLAN SUMMARY BEFORE PIN */}
        {view === "summary" && (
          <motion.div
            key="summary-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6 text-left"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("create-goal")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Savings Ledger Summary</h2>
            </div>

            <div className="p-5 rounded-3 bg-[#121415] border border-[#55F085]/10 space-y-4">
              <div className="text-center pb-2 border-b border-rule/45">
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#55F085] font-black">Flexible Target Smart Contract</span>
                <h3 className="text-sm font-extrabold text-cream leading-tight mt-1">Locked Under Custodial Nodes</h3>
              </div>

              <div className="space-y-3.5 text-xs text-bone">
                <div className="flex justify-between">
                  <span>Investment Name:</span>
                  <span className="text-cream font-bold">{goalName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Target Amount:</span>
                  <span className="text-cream font-mono font-bold">
                    {selectedCurrency === "NGN" ? "₦" : "$"}{parseFloat(goalAmount).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-b border-rule/35 pb-3">
                  <span>Contract Maturity / Lock:</span>
                  <span className="text-cream uppercase font-bold">{tenor}</span>
                </div>

                <div className="flex justify-between">
                  <span>Compounding Yield Yield Rate:</span>
                  <span className="text-[#55F085] font-black font-mono">
                    {tenor === "1 year" ? "12.00%" : tenor === "6 months" ? "11.50%" : "10.50%"} APY
                  </span>
                </div>

                <div className="flex justify-between border-t border-rule/35 pt-3">
                  <span>Immediate checking charge:</span>
                  <span className="text-[#55F085] font-black font-mono">
                    {selectedCurrency === "NGN" ? "₦" : "$"}{parseFloat(contributionAmount).toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Lock Protocol Fee (0% Promotional):</span>
                  <span className="text-[#55F085] font-bold">FREE</span>
                </div>

                <div className="pt-2 bg-emerald-950/15 p-3 rounded border border-[#55F085]/10 text-[11px] text-bone/90 leading-relaxed text-left">
                  🛡️ <strong className="text-cream">Saves Compliance Active:</strong> Early redemption of this locked instrument before full calendar schedule results in dynamic loss of compiled reward indicators. Mutual consent applies to split targets.
                </div>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                onClick={() => setView("create-goal")}
                className="flex-1 h-12 bg-[#121415] hover:bg-[#121415]/80 text-bone hover:text-cream border border-rule/65 text-xs font-black uppercase rounded-pill transition"
              >
                Back to Edit
              </button>
              <button
                onClick={() => {
                  setPin([]);
                  setView("pin-pad");
                }}
                className="flex-1 h-12 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base text-xs font-black uppercase rounded-pill transition"
              >
                Sign Savings lock
              </button>
            </div>
          </motion.div>
        )}

        {/* 5. TRANSACTION PIN COMPONENT */}
        {view === "pin-pad" && (
          <motion.div
            key="pin-pad-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6 text-center"
          >
            {/* Header */}
            <div className="flex items-center gap-3 text-left">
              <button 
                onClick={() => setView("summary")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Security Code</h2>
            </div>

            <p className="text-xs text-bone">
              Kindly input your 4-digit Transaction secure PIN to authorize creation of the locked Flexxi capital tool.
            </p>

            {/* Bubble indicators of PIN items */}
            <div className="flex justify-center gap-4 py-6">
              {[0, 1, 2, 3].map(pos => {
                const filled = pin.length > pos;
                return (
                  <div 
                    key={pos}
                    className={`w-4 h-4 rounded-full border-2 transition-all ${
                      filled ? "bg-[#55F085] border-[#55F085] scale-110 shadow-[0_0_8px_rgba(85,240,133,0.4)]" : "border-rule/80"
                    }`}
                  />
                );
              })}
            </div>

            {/* Keyboard Matrix Grid */}
            <div className="max-w-xs mx-auto grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                <button
                  key={n}
                  onClick={() => handlePinKeyPress(n)}
                  className="h-14 bg-[#121415] hover:bg-[#202325] border border-rule/50 hover:border-[#55F085]/50 flex items-center justify-center rounded-full text-base font-bold text-cream select-none transition-all active:scale-95"
                >
                  {n}
                </button>
              ))}
              <button
                onClick={() => showToast("Dynamic secure fingerprint scanned!", "info")}
                className="h-14 flex items-center justify-center rounded-full text-lg select-none hover:text-[#55F085]"
                title="Use Biometric Touch"
              >
                💡
              </button>
              <button
                onClick={() => handlePinKeyPress(0)}
                className="h-14 bg-[#121415] hover:bg-[#202325] border border-rule/50 hover:border-[#55F085]/30 flex items-center justify-center rounded-full text-base font-bold text-cream select-none transition-all active:scale-95"
              >
                0
              </button>
              <button
                onClick={handlePinBackspace}
                className="h-14 flex items-center justify-center rounded-full text-xs font-black uppercase text-rose-400 select-none hover:text-rose-300"
              >
                Delete
              </button>
            </div>

            <div className="pt-2">
              <button
                onClick={handleCreateNewGoalConfirm}
                disabled={pin.length < 4}
                className="w-full h-12 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 font-black tracking-wider uppercase text-xs rounded-pill transition flex items-center justify-center cursor-pointer"
              >
                ✓ Sign Authorization
              </button>
            </div>
          </motion.div>
        )}

        {/* 6. SUCCESS SCREEN RECEIPT */}
        {view === "success" && (
          <motion.div
            key="success-receipt"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 py-6"
          >
            <div className="w-16 h-16 rounded-full bg-[#55F085]/15 border border-[#55F085]/40 flex items-center justify-center mx-auto text-[#55F085] text-3xl shadow-[0_0_15px_rgba(85,240,133,0.2)] animate-pulse">
              ✓
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-black uppercase text-[#55F085] tracking-tight">Flexxi Capital Blocked</h2>
              <p className="text-xs text-bone max-w-sm mx-auto">
                Your initial deposit has been captured inside the custodial node. Yield compounding begins in real-time.
              </p>
            </div>

            <div className="bg-[#121415] border border-rule p-4 rounded text-left text-xs font-mono max-w-xs mx-auto space-y-2">
              <div className="text-[9px] uppercase tracking-wider text-[#55F085] border-b border-rule/35 pb-1">Custodial Receipt</div>
              <div className="flex justify-between">
                <span className="text-bone">Asset:</span>
                <span className="text-cream text-right">{goalName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bone">Seed Lock:</span>
                <span className="text-cream">
                  {selectedCurrency === "NGN" ? "₦" : "$"}{parseFloat(contributionAmount).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-bone">Estimated APY:</span>
                <span className="text-[#55F085] font-bold">
                  {tenor === "1 year" ? "12.0%" : tenor === "6 months" ? "11.5%" : "10.5%"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-bone">Reference:</span>
                <span className="text-cream">FLX-RECEPT-{Math.floor(100000 + Math.random() * 900000)}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setView("dashboard");
                }}
                className="w-full h-11 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 text-xs font-black uppercase tracking-wider rounded-pill transition"
              >
                Return to Dashboard
              </button>
            </div>
          </motion.div>
        )}

        {/* 7. FAILURE SCREEN RECEIPT */}
        {view === "failed" && (
          <motion.div
            key="failure-receipt"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 py-6"
          >
            <div className="w-16 h-16 rounded-full bg-rose-950/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400 text-3xl">
              ✕
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-rose-400 uppercase tracking-tight">Savings Lock Interrupted</h2>
              <p className="text-xs text-bone max-w-sm mx-auto">
                Operation was aborted because of simulated network failure or insufficient resources inside your {selectedCurrency} Checking Ledger.
              </p>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => setView("summary")}
                className="flex-1 h-11 border border-rule hover:border-rule-strong text-cream text-xs font-black uppercase rounded-pill"
              >
                Retry Sign
              </button>
              <button
                onClick={() => setView("dashboard")}
                className="flex-1 h-11 bg-rose-900 border border-transparent hover:bg-rose-800 text-xs font-black uppercase rounded-pill"
              >
                Discard
              </button>
            </div>
          </motion.div>
        )}

        {/* 8. GOAL DETAIL VIEW */}
        {view === "goal-details" && selectedPlan && (
          <motion.div
            key="goal-details-screener"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6 text-left"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("dashboard")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Target Goal Details</h2>
            </div>

            <div className="p-5 rounded-3 bg-[#121415] border border-rule text-center space-y-3 relative overflow-hidden">
              <span className="absolute top-3 right-3 text-[10px] font-bold text-[#55F085] bg-[#55F085]/10 px-2 py-0.5 rounded border border-[#55F085]/30">
                {selectedPlan.apy}% APY Interest
              </span>

              <div className="w-10 h-10 bg-[#55F085]/10 border border-[#55F085]/20 text-[#55F085] rounded-full flex items-center justify-center mx-auto mb-1">
                <Wallet className="w-5 h-5" />
              </div>

              <div>
                <h3 className="text-base font-bold text-cream">{selectedPlan.name}</h3>
                <p className="text-[10px] text-bone mt-0.5 font-mono">ESTABLISHED ON {selectedPlan.dateCreated}</p>
              </div>

              {/* Status breakdown */}
              <div className="grid grid-cols-3 gap-2 border-t border-rule/35 pt-4 text-left">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-bone block">🎯 Target Goal</span>
                  <span className="font-mono text-xs sm:text-sm font-black text-cream">
                    {selectedCurrency === "NGN" ? "₦" : "$"}{selectedPlan.goalAmount.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-bone block">💼 Blocked Hold</span>
                  <span className="font-mono text-xs sm:text-sm font-black text-[#55F085]">
                    {selectedCurrency === "NGN" ? "₦" : "$"}{selectedPlan.savedAmount.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-bone block">⌛ Remaining</span>
                  <span className="font-mono text-xs sm:text-sm font-black text-rose-400">
                    {selectedCurrency === "NGN" ? "₦" : "$"}{selectedPlan.remainsAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick manual topup triggers */}
            <div className="p-4 bg-[#121415] border border-[#55F085]/15 rounded-2 space-y-3.5">
              <span className="text-xs font-black uppercase tracking-wider text-[#55F085] block">Quick manual saving topup</span>
              <p className="text-[11px] text-bone leading-normal">
                Speed up target goal resolution. Deducts instantly from your linked {selectedCurrency} Checking Ledger.
              </p>

              <div className="grid grid-cols-3 gap-2.5">
                {[10000, 50000, 100000].map(amt => (
                  <button
                    key={amt}
                    onClick={() => handleDetailsQuickTopUp(amt)}
                    className="py-2.5 bg-bg-base hover:bg-[#55F085]/10 text-cream hover:text-[#55F085] border border-rule/80 hover:border-[#55F085]/40 text-xs font-bold rounded-2 font-mono"
                  >
                    +{selectedCurrency === "NGN" ? "₦" : "$"}{amt.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* History stack list */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-bone block">Co-saver Payments Audit Trail</span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {selectedPlan.history.map(item => (
                  <div key={item.id} className="p-3 bg-[#121415] hover:bg-[#121415]/70 border border-rule/50 rounded flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-cream block">{item.name}</span>
                      <span className="text-[9.5px] text-bone font-mono uppercase text-stone-500">{item.date}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-[#55F085]">
                        +{selectedCurrency === "NGN" ? "₦" : "$"}{item.amount.toLocaleString()}
                      </span>
                      <span className="text-[9px] bg-[#55F085]/10 text-[#55F085] border border-[#55F085]/20 px-1.5 py-0.2 rounded font-black block mt-1 uppercase tracking-wide">
                        Validated Node
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* 9. INBOUND INVITATION DETAIL VIEW */}
        {view === "invite-details" && selectedInvite && (
          <motion.div
            key="invitation-screener"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6 text-left"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("dashboard")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Flexxi Shared Invite</h2>
            </div>

            <div className="p-5 rounded-3 bg-[#121415] border border-[#55F085]/15 space-y-4">
              <div className="flex items-center gap-3 border-b border-rule/35 pb-3">
                <span className="text-3xl filter drop-shadow">{selectedInvite.icon}</span>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[#55F085] font-black font-mono">Shared Co-Save Invitation</span>
                  <h3 className="text-sm font-bold text-cream leading-tight mt-0.5">{selectedInvite.name}</h3>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-bone leading-normal">
                <div className="flex justify-between">
                  <span>Owner Host:</span>
                  <span className="text-cream font-bold">@{selectedInvite.sender}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shared Goal Pool Size:</span>
                  <span className="text-cream font-mono font-bold">
                    {selectedCurrency === "NGN" ? "₦" : "$"}{selectedInvite.goalAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Interest APY Yield:</span>
                  <span className="text-[#55F085] font-mono font-bold">{selectedInvite.apy}%</span>
                </div>
                <div className="flex justify-between border-b border-rule/30 pb-2">
                  <span>Calendar Cadence:</span>
                  <span className="text-cream uppercase">{selectedInvite.frequency}</span>
                </div>

                <div className="py-2.5">
                  <span className="text-[10px] text-cream uppercase block font-black font-mono mb-1">About Invitation Goal:</span>
                  <p className="text-bone/85 text-[11px] leading-relaxed italic bg-bg-base p-3 rounded border border-rule/40">
                    "{selectedInvite.about}"
                  </p>
                </div>

                <div className="p-3 bg-[#55F085]/5 border border-[#55F085]/10 rounded text-[11.5px] leading-normal text-bone">
                  🛡️ Joining commits you to a matching deposit of <strong className="text-cream">{selectedCurrency === "NGN" ? "₦" : "$"}{selectedInvite.contributionAmount.toLocaleString()}</strong> inside checking assets toward initial joint maturity.
                </div>
              </div>
            </div>

            {/* Accept or discard */}
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => {
                  setInboundInvites(inboundInvites.filter(i => i.id !== selectedInvite.id));
                  showToast(`Declined shared invitation from @${selectedInvite.sender}`, "info");
                  setView("dashboard");
                }}
                className="flex-1 py-3 border border-rule hover:border-rule-strong bg-transparent text-bone hover:text-cream text-xs font-black uppercase tracking-wider rounded-pill"
              >
                Decline Invite
              </button>
              <button
                onClick={() => {
                  setGoalName(selectedInvite.name);
                  setGoalAmount(selectedInvite.goalAmount.toString());
                  setContributionAmount(selectedInvite.contributionAmount.toString());
                  setTenor(selectedInvite.tenor.toLowerCase());
                  setFrequency(selectedInvite.frequency);
                  setParticipants([
                    { id: "me", name: "You (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" },
                    ...selectedInvite.participants
                  ]);
                  setActiveInviteSource(selectedInvite);
                  setView("summary");
                }}
                className="flex-1 py-3 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base text-xs font-black uppercase tracking-wider rounded-pill"
              >
                Accept & Joint Invest
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
