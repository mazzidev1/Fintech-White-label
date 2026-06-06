import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, Info, Eye, EyeOff, ChevronRight, Check, Plus, Trash2, 
  Calendar, FileText, Sparkles, Building, Landmark, Flame, Edit,
  Users, Wallet, ArrowUpRight, ArrowDownLeft, X, Smartphone, Play, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CommunitySavingsModuleProps {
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

interface ActiveSavingGoal {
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
}

export default function CommunitySavingsModule({ fiatAccounts, onTransact, showToast }: CommunitySavingsModuleProps) {
  // Screen views: "dashboard" | "onboarding" | "create-goal" | "edit-goal" | "summary" | "pin-pad" | "success" | "failed" | "goal-details" | "participant-details" | "invite-details"
  const [view, setView] = useState<
    "dashboard" | "onboarding" | "create-goal" | "edit-goal" | "summary" | "pin-pad" | "success" | "failed" | "goal-details" | "participant-details" | "invite-details"
  >("dashboard");

  // Load Naira/NGN balance from accounts
  const ngnAccount = fiatAccounts.find(a => a.currency === "NGN");
  const ngnBalance = ngnAccount ? ngnAccount.balance : 450200;

  // Active savings state
  const [savingsGoals, setSavingsGoals] = useState<ActiveSavingGoal[]>(() => {
    const saved = localStorage.getItem("finova_community_savings");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    // Pre-seed some beautiful goals matching your screenshots exactly
    return [
      {
        id: "goal-1",
        name: "Samsung S24 Ultra Sync",
        goalAmount: 1800000,
        savedAmount: 800000,
        remainsAmount: 100000, // ₦1,800,000 goal, ₦800,000 saved, remaining is 100,000 in screenshot (simulating exact screenshot values)
        tenor: "6 Months",
        contributionAmount: 50000,
        frequency: "Weekly",
        dateCreated: "12-10-2024",
        monthsLeftText: "5 months left",
        paymentTypeText: "Weekly payment",
        participants: [
          { id: "me", name: "Onyx124900 (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" },
          { id: "p1", name: "Merlin chucks", isMe: false, bankName: "Kuda Bank", accountNumber: "7012354921" },
          { id: "p2", name: "Musa Idowu", isMe: false, bankName: "GTBank", accountNumber: "0124458990" }
        ],
        history: [
          { id: "h1", name: "Onyx124900", paid: true, amount: 50000, date: "Today, 02:44 PM" },
          { id: "h2", name: "Merlin chucks", paid: true, amount: 50000, date: "Yesterday, 11:15 AM" },
          { id: "h3", name: "Musa Idowu", paid: false, amount: -50000, date: "Yesterday, 09:00 AM" }
        ]
      },
      {
        id: "goal-2",
        name: "Gas cooker",
        goalAmount: 800000,
        savedAmount: 100000,
        remainsAmount: 700000,
        tenor: "1 Year",
        contributionAmount: 20000,
        frequency: "Weekly",
        dateCreated: "12-10-2024",
        monthsLeftText: "7month left",
        paymentTypeText: "Weekly payment",
        participants: [
          { id: "me", name: "Onyx124900 (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" },
          { id: "p1", name: "Merlin chucks", isMe: false, bankName: "Opay", accountNumber: "8058077458" },
          { id: "p2", name: "Musa Idowu", isMe: false, bankName: "GTBank", accountNumber: "0192847583" }
        ],
        history: [
          { id: "h11", name: "James martins", paid: true, amount: 80, date: "01 Jul 2024 15:59:02" },
          { id: "h12", name: "James martins", paid: true, amount: 80, date: "01 Jul 2024 15:59:02" },
          { id: "h13", name: "James martins", paid: true, amount: 80, date: "01 Jul 2024 15:59:02" },
          { id: "h14", name: "James martins", paid: true, amount: 80, date: "01 Jul 2024 15:59:02" },
          { id: "h15", name: "Gabriel rack", paid: false, amount: -20000, date: "01 Jul 2024 15:59:02" }
        ]
      }
    ];
  });

  // Keep track of changes to local storage
  useEffect(() => {
    localStorage.setItem("finova_community_savings", JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  // General configuration variables
  const [hideBalances, setHideBalances] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<ActiveSavingGoal | null>(null);

  // Inbound co-savings invitations and sim status
  const [inboundInvites, setInboundInvites] = useState<any[]>(() => {
    const saved = localStorage.getItem("finova_community_savings_invites");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [
      {
        id: "invite-s1",
        sender: "Merlin chucks",
        name: "Dubai 2026 Getaway Fund",
        goalAmount: 3000000,
        contributionAmount: 100000,
        frequency: "Monthly",
        tenor: "1 Year",
        monthsLeftText: "12 months left",
        icon: "✈️",
        about: "Let's save up for our collective group holiday in Dubai by November 2026! Contribution locks symmetrically each month.",
        participants: [
          { id: "p1", name: "Merlin chucks", isMe: false, bankName: "Opay", accountNumber: "7012354921" },
          { id: "p2", name: "Musa Idowu", isMe: false, bankName: "GTBank", accountNumber: "0124458990" }
        ]
      },
      {
        id: "invite-s2",
        sender: "naiiil",
        name: "Office Co-working Upgrade",
        goalAmount: 600000,
        contributionAmount: 25000,
        frequency: "Weekly",
        tenor: "6 Months",
        monthsLeftText: "6 months left",
        icon: "💻",
        about: "Let's collectively fund a joint upgrade for our shared tech workspace furnishings and backup solar inverter.",
        participants: [
          { id: "p1", name: "naiiil", isMe: false, bankName: "Kuda Bank", accountNumber: "8123456789" },
          { id: "p2", name: "uuiaiiia", isMe: false, bankName: "Zenith Bank", accountNumber: "2019384756" }
        ]
      }
    ];
  });

  const [selectedInvite, setSelectedInvite] = useState<any | null>(null);
  const [activeInviteSource, setActiveInviteSource] = useState<any | null>(null);

  useEffect(() => {
    localStorage.setItem("finova_community_savings_invites", JSON.stringify(inboundInvites));
  }, [inboundInvites]);

  // Form State for creating / editing saving goal
  const [goalName, setGoalName] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [tenor, setTenor] = useState("1 year");
  const [contributionAmount, setContributionAmount] = useState("");
  const [frequency, setFrequency] = useState("Weekly");
  const [participants, setParticipants] = useState<Participant[]>([
    { id: "me", name: "Onyx124900 (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" }
  ]);
  const [newParticipantUsername, setNewParticipantUsername] = useState("");
  const [newParticipantBank, setNewParticipantBank] = useState("Opay");
  const [newParticipantAccountNumber, setNewParticipantAccountNumber] = useState("");

  // Simulated state for network error testing
  const [simulateNetworkError, setSimulateNetworkError] = useState(false);

  // Pin authentication code state
  const [pin, setPin] = useState<number[]>([]);
  const pinCodeStr = pin.join("");

  // Edit target savings goal
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);

  // Active Total Saved summation
  const totalSaved = savingsGoals.reduce((sum, g) => sum + g.savedAmount, 0);

  // Helper actions
  const addParticipant = () => {
    if (!newParticipantUsername.trim()) {
      showToast("Please enter a participant username", "error");
      return;
    }
    const alreadyExists = participants.some(
      p => p.name.toLowerCase() === newParticipantUsername.toLowerCase()
    );
    if (alreadyExists) {
      showToast("This participant is already added!", "info");
      return;
    }

    const newAttendee: Participant = {
      id: "p-" + Date.now(),
      name: newParticipantUsername.trim(),
      isMe: false,
      bankName: newParticipantBank,
      accountNumber: newParticipantAccountNumber.trim() || undefined
    };

    setParticipants([...participants, newAttendee]);
    setNewParticipantUsername("");
    setNewParticipantAccountNumber("");
    showToast(`${newAttendee.name} added to attendees list.`, "success");
  };

  const removeParticipant = (id: string) => {
    const isMe = id === "me";
    if (isMe) {
      showToast("You are the creator. You cannot remove yourself entirely!", "info");
      return;
    }
    setParticipants(participants.filter(p => p.id !== id));
    showToast("Participant removed.", "info");
  };

  // Keyboard pad click action
  const handlePinKeyPress = (num: number) => {
    if (pin.length < 4) {
      setPin([...pin, num]);
    }
  };

  const handlePinBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  const executeGoalConfirmation = () => {
    if (pin.length < 4) {
      showToast("Please enter your 4-digit transaction PIN", "error");
      return;
    }

    // Checking simulation network mode
    if (simulateNetworkError) {
      setView("failed");
      return;
    }

    // Deduct initial contribution amount or first payment
    const totalAmtToDeduct = parseFloat(contributionAmount) || 100;
    
    if (totalAmtToDeduct > ngnBalance) {
      showToast("Insufficient balance inside your NGN wallet!", "error");
      setView("failed");
      return;
    }

    if (editingGoalId) {
      // We are editing
      setSavingsGoals(prev => prev.map(goal => {
        if (goal.id === editingGoalId) {
          return {
            ...goal,
            name: goalName,
            goalAmount: parseFloat(goalAmount) || 50000,
            tenor,
            contributionAmount: parseFloat(contributionAmount) || 1000,
            frequency,
            participants,
            monthsLeftText: tenor === "1 year" ? "12month left" : "3 months left",
            paymentTypeText: `${frequency} payment`,
            remainsAmount: (parseFloat(goalAmount) || 50000) - goal.savedAmount
          };
        }
        return goal;
      }));
      showToast("Saving goal updated successfully!", "success");
      setView("success");
    } else {
      // Creating a brand new goal!
      const newGoal: ActiveSavingGoal = {
        id: "goal-" + Date.now(),
        name: goalName || "New Savings Goal",
        goalAmount: parseFloat(goalAmount) || 500000,
        savedAmount: totalAmtToDeduct,
        remainsAmount: (parseFloat(goalAmount) || 500000) - totalAmtToDeduct,
        tenor,
        contributionAmount: totalAmtToDeduct,
        frequency,
        dateCreated: new Date().toLocaleDateString("en-GB").replace(/\//g, "-"),
        participants,
        monthsLeftText: tenor || "12month left",
        paymentTypeText: `${frequency} payment`,
        history: [
          {
            id: "h-init",
            name: "Onyx124900 (Me)",
            paid: true,
            amount: totalAmtToDeduct,
            date: new Date().toLocaleString()
          }
        ]
      };

      // Execute Parent transaction
      const updatedAccounts = fiatAccounts.map(acc => {
        if (acc.currency === "NGN") {
          return { ...acc, balance: acc.balance - totalAmtToDeduct };
        }
        return acc;
      });

      // Saving it
      setSavingsGoals([newGoal, ...savingsGoals]);

      // Remove invitation if accepted from an inbound source
      if (activeInviteSource) {
        setInboundInvites(prev => prev.filter(inv => inv.id !== activeInviteSource.id));
        setActiveInviteSource(null);
      }

      onTransact(
        updatedAccounts,
        `Consensus Goal: ${newGoal.name}`,
        `-₦${totalAmtToDeduct.toLocaleString()}`,
        `Funded initial contribution toward ${newGoal.name} split with ${participants.length - 1} peers.`
      );

      setView("success");
    }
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
              <h2 className="text-lg font-bold text-cream tracking-tight">Community Savings</h2>
            </div>

            {/* Illustration Banner (matches Image 5 purple banner) */}
            <div className="rounded-3 p-5 bg-gradient-to-br from-[#6D3DFF] to-[#3B159E] border border-violet-500/10 shadow-lg relative overflow-hidden flex items-center justify-between">
              <div className="space-y-1.5 z-10 max-w-[70%]">
                <h3 className="text-base sm:text-lg font-black text-white tracking-wide">Community Savings</h3>
                <p className="text-white/80 text-[11px] sm:text-xs leading-relaxed">
                  Save with families, friends and colleagues towards a specific target.
                </p>
              </div>
              <div className="text-5xl select-none filter drop-shadow opacity-95">👥</div>
              {/* Radial gradient background accent */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-violet-400/20 rounded-full blur-2xl" />
            </div>

            {/* Info Items List */}
            <div className="space-y-4">
              <div className="flex gap-4 p-3 rounded-2 bg-bg-base/30 border border-rule/20">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400">
                  <Users className="w-5 h-5 text-[#55F085]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Invite Participant</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    You can invite anyone as a participant to join and contribute to your saving goal.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-3 rounded-2 bg-bg-base/30 border border-rule/20">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400">
                  <Calendar className="w-5 h-5 text-[#55F085]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Savings Duration</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    One to twelve months
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-3 rounded-2 bg-bg-base/30 border border-rule/20">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400">
                  <Wallet className="w-5 h-5 text-[#55F085]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Savings Top-up</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    Anytime (manual or automatic top-up options available)
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-3 rounded-2 bg-bg-base/30 border border-rule/20">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400">
                  <ArrowDownLeft className="w-5 h-5 text-[#55F085]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Withdrawal</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    You can withdraw anytime but, doing so before maturity means your goal will be delayed.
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
                    { id: "me", name: "Onyx124900 (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" }
                  ]);
                  setEditingGoalId(null);
                  setView("create-goal");
                }}
                className="w-full h-12 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base font-black tracking-wider uppercase text-xs rounded-pill transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                Create goal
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
                <span className="text-xl">👥</span>
                <h2 className="text-lg font-bold text-cream tracking-tight">Community Savings</h2>
              </div>
              <button 
                onClick={() => setView("onboarding")}
                className="text-[11px] text-[#55F085] border border-[#55F085]/30 bg-[#55F085]/10 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider hover:bg-[#55F085]/20"
              >
                About & Onboarding
              </button>
            </div>

            {/* Total Locked Wealth Display (matches Image 6) */}
            <div className="p-5 rounded-3 bg-gradient-to-r from-bg-base to-bg-high/80 border border-rule/80 relative overflow-hidden">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-bone text-xs">
                    <span>Total Saved</span>
                    <button 
                      onClick={() => setHideBalances(!hideBalances)} 
                      className="text-bone hover:text-cream cursor-pointer"
                    >
                      {hideBalances ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-cream tracking-tight font-mono">
                    {hideBalances ? "₦ ••••••••" : `₦${totalSaved.toLocaleString()}`}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-[#55F085]/10 border border-[#55F085]/20 text-[#55F085] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Active savings: {savingsGoals.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Settings: Network Simulator */}
            <div className="p-3 bg-bg-base/20 border border-rule-strong rounded-2 flex justify-between items-center text-xs">
              <div className="flex items-center gap-2 text-bone">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Simulate Connection Mode for sandbox testing?</span>
              </div>
              <button
                onClick={() => {
                  setSimulateNetworkError(!simulateNetworkError);
                  showToast(
                    `Created saving transaction will now result in: ${!simulateNetworkError ? 'SIMULATED FAILED SCREEN' : 'SIMULATED SUCCESS SCREEN'}`,
                    "info"
                  );
                }}
                className={`px-3 py-1 rounded font-bold uppercase text-[10px] tracking-wider transition-all ${
                  simulateNetworkError ? "bg-rose-950/40 text-rose-400 border border-rose-500/30" : "bg-emerald-950/40 text-[#55F085] border border-emerald-500/20"
                }`}
              >
                {simulateNetworkError ? "⚠️ Simulated Offline" : "✅ Simulated Online"}
              </button>
            </div>

            {/* INBOUND CO-SAVINGS INVITATIONS & SIMULATOR CONTROLS */}
            <div className="space-y-4 p-4 rounded-3 bg-[#111] hover:bg-white/5 border border-rule/50" id="co-savings-inbound-section">
              <div className="flex justify-between items-center pb-2 border-b border-rule/20">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">🔔</span>
                  <span className="text-xs font-black uppercase text-cream tracking-wider">Inbound Savings Invites</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const newId = "sim-s-" + Date.now();
                      const sampleInvite = {
                        id: newId,
                        sender: "Joy Chinedu",
                        name: "Festive Season Hamper",
                        goalAmount: 200000,
                        contributionAmount: 20000,
                        frequency: "Weekly",
                        tenor: "1 Month",
                        monthsLeftText: "1 month left",
                        icon: "🎁",
                        about: "Let's save weekly to purchase massive hampers and food staples for sharing by the end of this month! Multi-user consensus consensus locked.",
                        participants: [
                          { id: "p1", name: "Joy Chinedu", isMe: false, bankName: "Opay", accountNumber: "9087541235" }
                        ]
                      };
                      setInboundInvites([sampleInvite, ...inboundInvites]);
                      showToast("🔔 Received co-savings invite from @Joy Chinedu!", "info");
                    }}
                    className="text-[9px] bg-[#55F085]/10 border border-[#55F085]/30 text-[#55F085] hover:bg-[#55F085]/20 px-2 py-1 rounded font-bold uppercase transition-all cursor-pointer"
                  >
                    + Sim Hamper
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const newId = "sim-s-" + Date.now();
                      const sampleInvite = {
                        id: newId,
                        sender: "Chidi Tech",
                        name: "Joint Solar Backup Fund",
                        goalAmount: 1200000,
                        contributionAmount: 300000,
                        frequency: "Monthly",
                        tenor: "4 Months",
                        monthsLeftText: "3 months left",
                        icon: "🔋",
                        about: "Hey buddies, let us pool together our resources to construct a robust solar backup option for our home office workspace securely.",
                        participants: [
                          { id: "p1", name: "Chidi Tech", isMe: false, bankName: "Kuda", accountNumber: "7019284756" },
                          { id: "p2", name: "Merlin chucks", isMe: false, bankName: "Access Bank", accountNumber: "0102938475" }
                        ]
                      };
                      setInboundInvites([sampleInvite, ...inboundInvites]);
                      showToast("🔔 Received co-savings invite from @Chidi Tech!", "info");
                    }}
                    className="text-[9px] bg-sky-500/10 border border-sky-500/30 text-sky-400 hover:bg-sky-500/20 px-2 py-1 rounded font-bold uppercase transition-all cursor-pointer"
                  >
                    + Sim Solar
                  </button>
                </div>
              </div>

              {inboundInvites.length === 0 ? (
                <div className="text-center py-4 bg-bg-base/30 rounded-2 text-[11px] text-bone">
                  No pending co-savings invites. Click buttons above to simulate incoming requests!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {inboundInvites.map(invite => (
                    <div 
                      key={invite.id}
                      className="p-3 rounded-2 bg-bg-base/60 border border-rule/40 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{invite.icon}</span>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9.5px] text-[#55F085] bg-[#55F085]/10 px-1.5 py-0.2 rounded font-bold">BY @{invite.sender}</span>
                            <span className="text-[9px] text-[#FF7A85] font-mono">{invite.frequency}: ₦{invite.contributionAmount.toLocaleString()}</span>
                          </div>
                          <span className="text-xs font-bold text-cream block mt-0.5 line-clamp-1">{invite.name}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setInboundInvites(inboundInvites.filter(i => i.id !== invite.id));
                            showToast(`Declined savings invitation from @${invite.sender}`, "info");
                          }}
                          className="w-7 h-7 rounded bg-rose-950/20 hover:bg-rose-900/30 border border-rose-500/20 flex items-center justify-center text-rose-400 text-xs transition-colors cursor-pointer"
                          title="Decline"
                        >
                          ✕
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedInvite(invite);
                            setView("invite-details");
                          }}
                          className="px-2.5 h-7 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base text-[10px] font-black uppercase tracking-wider rounded transition-all cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Goals list (matches Image 6 cards layout) */}
            <div className="space-y-3">
              <div className="text-xs uppercase font-bold tracking-wider text-bone flex justify-between items-center">
                <span>Active Goals Locked</span>
                <span>Split Consensus</span>
              </div>

              {savingsGoals.length === 0 ? (
                <div className="p-8 text-center bg-bg-base/30 rounded-3 border border-dashed border-rule/55 space-y-3">
                  <p className="text-xs text-bone">No community savings goals found. Kickstart split goals with friends!</p>
                  <button
                    onClick={() => setView("onboarding")}
                    className="h-9 px-4 bg-transparent hover:bg-white/5 text-xs text-[#55F085] border border-[#55F085]/40 font-bold uppercase tracking-wider rounded-2"
                  >
                    Get started
                  </button>
                </div>
              ) : (
                savingsGoals.map(goal => (
                  <div 
                    key={goal.id}
                    onClick={() => {
                      setSelectedGoal(goal);
                      setView("goal-details");
                    }}
                    className="p-4 rounded-3 bg-[#111] hover:bg-white/5 border border-rule/50 hover:border-[#55F085]/30 cursor-pointer transition-all duration-200 group relative"
                  >
                    {/* Goal Header */}
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm bg-[#55F085]/10 px-2 py-0.5 rounded font-bold text-[#55F085]">
                          {goal.name.split(" ")[0]}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-cream group-hover:text-[#55F085] transition-colors">
                          {goal.name}
                        </h4>
                      </div>
                      <ChevronRight className="w-4 h-4 text-bone group-hover:text-cream transition-transform group-hover:translate-x-0.5" />
                    </div>

                    {/* Columns grid matching Image 6 (Goal | Saved | Remains) */}
                    <div className="grid grid-cols-3 gap-2 border-t border-rule/20 pt-3 text-left">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-bone uppercase font-medium flex items-center gap-0.5">
                          🎯 Goal
                        </span>
                        <div className="text-xs sm:text-sm font-black font-mono text-cream">
                          ₦{goal.goalAmount.toLocaleString()}
                        </div>
                      </div>
                      <div className="space-y-0.5 border-l border-rule/20 pl-3">
                        <span className="text-[10px] text-bone uppercase font-medium flex items-center gap-0.5">
                          💼 Saved
                        </span>
                        <div className="text-xs sm:text-sm font-black font-mono text-[#55F085]">
                          ₦{goal.savedAmount.toLocaleString()}
                        </div>
                      </div>
                      <div className="space-y-0.5 border-l border-rule/20 pl-3">
                        <span className="text-[10px] text-bone uppercase font-medium flex items-center gap-0.5">
                          ⌛ Remains
                        </span>
                        <div className="text-xs sm:text-sm font-black font-mono text-[#FF7A85]">
                          ₦{goal.remainsAmount.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Quick indicator of participants */}
                    <div className="mt-3 flex items-center justify-between text-[10px] text-bone border-t border-rule/15 pt-2.5">
                      <span className="flex items-center gap-1 font-semibold">
                        👥 Partners: {goal.participants.map(p => p.name.split(" ")[0]).join(", ")}
                      </span>
                      <span className="uppercase text-[9px] font-bold text-bone font-mono bg-bg-base px-2 py-0.5 rounded">
                        {goal.tenor} • {goal.frequency}
                      </span>
                    </div>

                  </div>
                ))
              )}
            </div>

            {/* Bottom Button (matches Image 6 "Create goal") */}
            <div className="pt-2">
              <button
                onClick={() => {
                  setGoalName("");
                  setGoalAmount("");
                  setContributionAmount("");
                  setParticipants([
                    { id: "me", name: "Onyx124900 (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" }
                  ]);
                  setEditingGoalId(null);
                  setView("create-goal");
                }}
                className="w-full h-12 bg-bg-elev hover:bg-[#55F085]/10 text-cream hover:text-[#55F085] border border-rule-strong hover:border-[#55F085]/50 transition-all font-bold tracking-wider uppercase text-xs rounded-pill flex items-center justify-center cursor-pointer"
              >
                Create Goal
              </button>
            </div>
          </motion.div>
        )}

        {/* 3. CREATE / EDIT GOAL DIALOGUE WINDOWS */ }
        {(view === "create-goal" || view === "edit-goal") && (
          <motion.div
            key="goal-form"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView(editingGoalId ? "goal-details" : "dashboard")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">
                {view === "edit-goal" ? "Edit Goal" : "Create Goal"}
              </h2>
            </div>

            <p className="text-[11px] sm:text-xs text-bone leading-relaxed">
              Kindly follow the steps below to create the ultimate saving goal with trusted partners locked.
            </p>

            {/* Form Inputs */}
            <div className="space-y-4">
              
              {/* Goal name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-bone block">Goal Name</label>
                <input 
                  type="text"
                  value={goalName}
                  onChange={e => setGoalName(e.target.value)}
                  placeholder="What you like to name your goal"
                  className="w-full h-11 px-3.5 rounded-2 bg-[#1d1d1f] border border-rule focus:border-[#55F085] text-sm text-cream transition"
                />
              </div>

              {/* Goal Amount prefix */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-bone block">Goal Amount</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream font-bold text-sm">₦</span>
                  <input 
                    type="number"
                    value={goalAmount}
                    onChange={e => setGoalAmount(e.target.value)}
                    placeholder="Enter your goal amount"
                    className="w-full h-11 pl-8 pr-3.5 rounded-2 bg-[#1d1d1f] border border-rule focus:border-[#55F085] text-sm text-cream transition font-mono"
                  />
                </div>
              </div>

              {/* TenorDropdown (matches selector in Image 1) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-bone block">Tenor</label>
                <select 
                  value={tenor}
                  onChange={e => setTenor(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2 bg-[#1d1d1f] border border-rule focus:border-[#55F085] text-sm text-cream transition cursor-pointer"
                >
                  <option value="1 month">1 month</option>
                  <option value="3 months">3 months</option>
                  <option value="6 months">6 months</option>
                  <option value="1 year">1 year</option>
                </select>
              </div>

              {/* Goal Contribution amount */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-bone block">Contribution Amount</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cream font-bold text-sm">₦</span>
                  <input 
                    type="number"
                    value={contributionAmount}
                    onChange={e => setContributionAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full h-11 pl-8 pr-3.5 rounded-2 bg-[#1d1d1f] border border-rule focus:border-[#55F085] text-sm text-cream transition font-mono"
                  />
                </div>
                <div className="text-[10px] text-bone/70 italic">Minimum of ₦100</div>
              </div>

              {/* Frequency selection dropdown matches Image 1 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-bone block">Frequency</label>
                <select 
                  value={frequency}
                  onChange={e => setFrequency(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2 bg-[#1d1d1f] border border-rule focus:border-[#55F085] text-sm text-cream transition cursor-pointer"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>

              {/* ADD PARTICIPANT SECTION */}
              <div className="pt-2 space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-[#55F085] block">Add Participant</label>
                
                {/* List participants */}
                <div className="space-y-2">
                  {participants.map(p => (
                    <div 
                      key={p.id}
                      className="p-3 bg-bg-base/50 border border-rule/50 rounded-2 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-violet-600/20 text-[#55F085] flex items-center justify-center text-base">
                          {p.isMe ? "😊" : "👤"}
                        </div>
                        <div>
                          <div className="font-bold text-cream">{p.name}</div>
                          <div className="text-[10px] text-bone italic max-w-xs">
                            {p.isMe 
                              ? "you are added to this investment by default, click the button to remove yourself." 
                              : `Bank split linked: ${p.bankName || "Opay"} (${p.accountNumber || "No account info"})`
                            }
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeParticipant(p.id)}
                        className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-rose-400 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/10 hover:border-rose-400/30 rounded"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                {/* Participant input widget */}
                <div className="p-3 bg-bg-base border border-rule/60 rounded-2 space-y-3">
                  <div className="text-[11px] uppercase font-bold text-bone">Add New Participant Split Partner</div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] text-bone uppercase block">Participant Username</span>
                      <input 
                        type="text"
                        value={newParticipantUsername}
                        onChange={e => setNewParticipantUsername(e.target.value)}
                        placeholder="Enter name"
                        className="w-full h-9 px-3 rounded bg-bg-high border border-rule/60 text-xs text-cream focus:border-[#55F085]"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-bone uppercase block">Account Details (Bank)</span>
                      <select 
                        value={newParticipantBank}
                        onChange={e => setNewParticipantBank(e.target.value)}
                        className="w-full h-9 px-2 rounded bg-bg-high border border-rule/60 text-xs text-cream focus:border-[#55F085] cursor-pointer"
                      >
                        <option value="Opay">Opay</option>
                        <option value="Kuda Bank">Kuda Bank</option>
                        <option value="GTBank">GTBank</option>
                        <option value="Access Bank">Access Bank</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-bone uppercase block">Account Number (Optional)</span>
                    <input 
                      type="text"
                      value={newParticipantAccountNumber}
                      onChange={e => setNewParticipantAccountNumber(e.target.value)}
                      placeholder="e.g. 8058077458"
                      className="w-full h-9 px-3 rounded bg-bg-high border border-rule/60 text-xs text-cream focus:border-[#55F085] font-mono"
                    />
                  </div>

                  <button
                    onClick={addParticipant}
                    className="inline-flex items-center gap-1.5 text-xs text-[#55F085] hover:text-[#55F085]/80 font-black tracking-wider uppercase cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add another participant
                  </button>
                </div>
              </div>

            </div>

            {/* Action buttons (matches Image 1 Bottom buttons) */}
            <div className="pt-3">
              <button
                onClick={() => {
                  if (!goalName.trim() || !goalAmount.trim() || !contributionAmount.trim()) {
                    showToast("Please fill out all goal name, target amount, and contribution details.", "error");
                    return;
                  }
                  setView("summary");
                }}
                className="w-full h-12 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 font-black tracking-wider uppercase text-xs sm:text-sm rounded-pill transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                {view === "edit-goal" ? "Update changes" : "Confirm"}
              </button>
            </div>
          </motion.div>
        )}

        {/* 4. SUMMARY DIALOGUE WINDOWS (Matches Image 3 / Image 10) */}
        {view === "summary" && (
          <motion.div
            key="summary"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("create-goal")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Summary</h2>
            </div>

            <p className="text-[11px] sm:text-xs text-bone leading-relaxed">
              Verify your consensus escrow split details before allocating wallet funds to the smart escrow.
            </p>

            {/* Summary details list (matches Image 3) */}
            <div className="p-4 rounded-3 border border-rule/80 bg-bg-base/40 space-y-4">
              
              <div className="border-b border-rule/35 pb-3">
                <h3 className="text-xs uppercase tracking-wider font-bold text-[#55F085] mb-2">Your Goal</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-bone">Date created:</span>
                    <span className="text-cream font-medium font-mono">{new Date().toLocaleDateString("en-GB").replace(/\//g, "-")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Goal name:</span>
                    <span className="text-cream font-bold">{goalName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Goal Amount:</span>
                    <span className="text-[#55F085] font-black font-mono">₦{parseFloat(goalAmount).toLocaleString()}.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Tenor:</span>
                    <span className="text-cream font-medium">{tenor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Contribution amount:</span>
                    <span className="text-cream font-bold font-mono">₦{parseFloat(contributionAmount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Frequency:</span>
                    <span className="text-cream font-medium">{frequency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">No of participant:</span>
                    <span className="text-[#55F085] font-black font-mono">{participants.length}</span>
                  </div>
                </div>
              </div>

              {/* Me Block */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-bone mb-2">Constituent Split Members</h3>
                <div className="space-y-2">
                  {participants.map((p, idx) => (
                    <div 
                      key={p.id}
                      className="p-2.5 bg-bg-high/50 rounded-2 border border-rule/30 flex justify-between items-center text-xs"
                    >
                      <div>
                        <span className="font-bold text-cream block">{p.name} {p.isMe ? "(Creator)" : ""}</span>
                        <span className="text-[10px] text-bone font-mono">{p.bankName || "Opay"} - {p.accountNumber || "N/A"}</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#55F085]/10 text-[#55F085] border border-[#55F085]/20 uppercase font-black">
                        {idx === 0 ? "Me" : `Participant ${idx}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Actions button */}
            <div className="pt-3">
              <button
                onClick={() => {
                  setPin([]);
                  setView("pin-pad");
                }}
                className="w-full h-12 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 font-black tracking-wider uppercase text-xs sm:text-sm rounded-pill transition-all cursor-pointer flex items-center justify-center"
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}

        {/* 5. TRANSACTION PIN WINDOWS (Matches Image 4) */}
        {view === "pin-pad" && (
          <motion.div
            key="pin-pad"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6"
          >
            {/* Header / Title */}
            <div className="flex items-center justify-between">
              <button 
                onClick={() => setView("summary")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-base font-bold text-cream uppercase tracking-wider">Transaction Pin</h2>
              <button 
                onClick={() => setView("dashboard")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-rose-400 font-bold"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Interactive Keypad Pins */}
            <div className="flex flex-col items-center justify-center py-6 space-y-4">
              
              {/* Digit Cards (Matches Image 4: four gray text elements) */}
              <div className="flex gap-4 justify-center">
                {[0, 1, 2, 3].map((val) => {
                  const hasVal = pin[val] !== undefined;
                  return (
                    <div 
                      key={val}
                      className="w-14 h-14 bg-bg-high/80 border border-rule rounded-2 flex items-center justify-center font-mono font-black text-lg text-cream relative"
                    >
                      {hasVal ? (
                        <span className="w-3.5 h-3.5 rounded-full bg-[#55F085] animate-scale" />
                      ) : (
                        <span className="text-char/40 font-light">-</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Forgot link button */}
              <button
                onClick={() => showToast("Default PIN: Enter any 4 numbers.", "info")}
                className="text-xs text-bone hover:text-cream underline font-medium cursor-pointer"
              >
                Forgot transaction pin?
              </button>

              {/* Keyboard Grid 1-9 & Back / Proced items (Matches Image 4) */}
              <div className="w-full max-w-[280px] grid grid-cols-3 gap-y-4 gap-x-6 pt-5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    onClick={() => handlePinKeyPress(num)}
                    className="w-16 h-16 rounded-full bg-bg-elev hover:bg-white/15 text-cream text-lg font-bold flex items-center justify-center cursor-pointer transition-all border border-rule/10 active:scale-95"
                  >
                    {num}
                  </button>
                ))}

                {/* Backspace Pink button (Matches Image 4) */}
                <button
                  onClick={handlePinBackspace}
                  className="w-16 h-16 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 flex items-center justify-center cursor-pointer transition-all border border-rose-500/10 active:scale-95"
                >
                  <Trash2 className="w-5 h-5 text-rose-400" />
                </button>

                {/* Number 0 */}
                <button
                  onClick={() => handlePinKeyPress(0)}
                  className="w-16 h-16 rounded-full bg-bg-elev hover:bg-white/15 text-cream text-lg font-bold flex items-center justify-center cursor-pointer transition-all border border-rule/10 active:scale-95"
                >
                  0
                </button>

                {/* Proceed Button styled with solid violet matching Image 4 */}
                <button
                  onClick={executeGoalConfirmation}
                  className="w-16 h-16 rounded-full bg-[#6D3DFF] hover:bg-[#55F085] hover:text-bg-base text-white flex items-center justify-center cursor-pointer transition-all border border-white/10 active:scale-95"
                >
                  <ChevronRight className="w-6 h-6 animate-pulse" />
                </button>
              </div>

              {/* Helper guide */}
              <p className="text-[10px] text-bone/60 pt-4 max-w-xs text-center leading-normal">
                Default pin authentication simulated: Enter any 4 digits to proceed smoothly.
              </p>

            </div>
          </motion.div>
        )}

        {/* 6. SUCCESS SPLIT STATUS SCREEN (Matches Image 8) */}
        {view === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center text-center py-8 space-y-6"
          >
            {/* Tick indicator (Matches Image 8) */}
            <div className="w-24 h-24 rounded-full bg-[#3B159E] border-4 border-[#55F085]/40 flex items-center justify-center shadow-[0_0_24px_rgba(85,240,133,0.15)]">
              <Check className="w-12 h-12 text-[#55F085] stroke-[4]" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide">Success</h1>
              <p className="text-xs sm:text-sm text-bone max-w-xs leading-relaxed px-2">
                You and {participants.length - 1} others have successfully saved ₦{(parseFloat(contributionAmount) || 100).toLocaleString()}.00 daily for a year. Kudos on your saving journey.
              </p>
            </div>

            {/* Bottom buttons (Matches Image 8: Back / Go home) */}
            <div className="pt-6 grid grid-cols-2 gap-4 w-full">
              <button
                onClick={() => setView("create-goal")}
                className="h-12 bg-[#2d2d30] border border-rule text-bone rounded-pill hover:bg-neutral-800 text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => {
                  setGoalName("");
                  setGoalAmount("");
                  setContributionAmount("");
                  setParticipants([
                    { id: "me", name: "Onyx124900 (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" }
                  ]);
                  setView("dashboard");
                }}
                className="h-12 bg-[#3B159E] text-white hover:bg-[#55F085] hover:text-bg-base rounded-pill text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center cursor-pointer shadow-lg"
              >
                Go home
              </button>
            </div>
          </motion.div>
        )}

        {/* 7. FAILED SPLIT STATUS SCREEN (Matches Image 2) */}
        {view === "failed" && (
          <motion.div
            key="failed"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center text-center py-8 space-y-6"
          >
            {/* Fail Cross Container (Matches Image 2) */}
            <div className="w-24 h-24 rounded-full bg-rose-950/40 border-4 border-rose-500/40 flex items-center justify-center shadow-[0_0_24px_rgba(244,63,94,0.15)]">
              <X className="w-12 h-12 text-rose-500 stroke-[4]" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-black text-rose-400 tracking-wide">Failed</h1>
              <p className="text-xs sm:text-sm text-bone max-w-xs leading-relaxed px-2">
                Please make sure your connected to the internet, and try again
              </p>
            </div>

            {/* Bottom buttons (Matches Image 2: Back / Try again) */}
            <div className="pt-6 grid grid-cols-2 gap-4 w-full">
              <button
                onClick={() => setView("summary")}
                className="h-12 bg-[#2d2d30] border border-rule text-bone rounded-pill hover:bg-neutral-800 text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => {
                  setView("pin-pad");
                }}
                className="h-12 bg-[#3B159E] text-white hover:bg-rose-500 hover:text-white rounded-pill text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center cursor-pointer shadow-lg"
              >
                Try again
              </button>
            </div>
          </motion.div>
        )}

        {/* 8. ACTIVE GOAL DETAILS HUB VIEW (Matches Image 9) */}
        {view === "goal-details" && selectedGoal && (
          <motion.div
            key="goal-details"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Header with Title and Edit Icon (Matches Image 9) */}
            <div className="flex items-center justify-between border-b border-rule/20 pb-3">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setView("dashboard")}
                  className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-cream tracking-tight">{selectedGoal.name}</h2>
                </div>
              </div>
              <button 
                onClick={() => {
                  setGoalName(selectedGoal.name);
                  setGoalAmount(String(selectedGoal.goalAmount));
                  setTenor(selectedGoal.tenor);
                  setContributionAmount(String(selectedGoal.contributionAmount));
                  setFrequency(selectedGoal.frequency);
                  setParticipants(selectedGoal.participants);
                  setEditingGoalId(selectedGoal.id);
                  setView("edit-goal");
                }}
                className="p-2 rounded-lg bg-bg-high hover:bg-[#55F085]/10 border border-rule text-[#55F085] hover:text-[#55F085] cursor-pointer transition"
                title="Edit saving target"
              >
                <Edit className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-Header tags row (Matches Image 9) */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="bg-amber-950/40 border border-amber-500/20 text-amber-300 px-3 py-1 rounded font-bold uppercase tracking-wider text-[10px]">
                  {selectedGoal.monthsLeftText}
                </span>
                <span className="bg-violet-950/40 border border-violet-500/20 text-violet-300 px-3 py-1 rounded font-bold uppercase tracking-wider text-[10px]">
                  {selectedGoal.paymentTypeText}
                </span>
              </div>
              <button 
                onClick={() => setHideBalances(!hideBalances)}
                className="p-2 bg-bg-high/60 border border-rule rounded-pill text-bone hover:text-cream cursor-pointer text-xs flex items-center justify-center"
              >
                {hideBalances ? <EyeOff className="w-3.5 h-3.5 mr-1" /> : <Eye className="w-3.5 h-3.5 mr-1" />}
                Hide Balances
              </button>
            </div>

            {/* Sizable Active Metrics Card Columns (Matches Image 9 columns) */}
            <div className="p-5 bg-gradient-to-br from-[#121213] to-[#1e1e21] border border-rule rounded-3">
              <div className="grid grid-cols-3 gap-2 text-left">
                <div className="space-y-1">
                  <span className="text-[10px] text-bone uppercase font-medium block">🎯 Goal</span>
                  <div className="text-sm sm:text-base font-black font-mono text-cream">
                    ₦{hideBalances ? "••••••" : selectedGoal.goalAmount.toLocaleString()}
                  </div>
                </div>
                <div className="space-y-1 border-l border-rule/30 pl-4">
                  <span className="text-[10px] text-bone uppercase font-medium block">💼 Saved</span>
                  <div className="text-sm sm:text-base font-black font-mono text-[#55F085]">
                    ₦{hideBalances ? "••••••" : selectedGoal.savedAmount.toLocaleString()}
                  </div>
                </div>
                <div className="space-y-1 border-l border-rule/30 pl-4">
                  <span className="text-[10px] text-bone uppercase font-medium block">⌛ Remains</span>
                  <div className="text-sm sm:text-base font-black font-mono text-rose-400">
                    ₦{hideBalances ? "••••••" : selectedGoal.remainsAmount.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Bottom buttons (Matches Image 9 Withdraw / Details >) */}
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-rule/20 pt-4">
                <button
                  onClick={() => {
                    const savedAtm = selectedGoal.savedAmount;
                    if (savedAtm <= 0) {
                      showToast("No active saving balance to liquidate!", "info");
                      return;
                    }

                    // Withdraw logic adding back to wallet
                    const updatedAccounts = fiatAccounts.map(acc => {
                      if (acc.currency === "NGN") {
                        return { ...acc, balance: acc.balance + savedAtm };
                      }
                      return acc;
                    });

                    // Remove or set amount saved to 0
                    setSavingsGoals(prev => prev.map(g => {
                      if (g.id === selectedGoal.id) {
                        return {
                          ...g,
                          savedAmount: 0,
                          remainsAmount: g.goalAmount,
                          history: [
                            {
                              id: "h-" + Date.now(),
                              name: "System Refund",
                              paid: true,
                              amount: -savedAtm,
                              date: "Liquidated!"
                            },
                            ...g.history
                          ]
                        };
                      }
                      return g;
                    }));

                    onTransact(
                      updatedAccounts,
                      `Refund: ${selectedGoal.name}`,
                      `+₦${savedAtm.toLocaleString()}`,
                      `Withdrew early consensus savings from ${selectedGoal.name} back to NGN wallet.`
                    );

                    showToast(`₦${savedAtm.toLocaleString()} swiped cleanly back to your NGN Wallet.`, "success");
                    setView("dashboard");
                  }}
                  className="h-11 bg-rose-950/20 text-rose-400 hover:bg-rose-950/40 border border-rose-500/20 text-xs font-black uppercase tracking-wider rounded-pill flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <span>💸 Withdraw</span>
                </button>
                <button
                  onClick={() => setView("participant-details")}
                  className="h-11 bg-[#3B159E] hover:bg-[#55F085] text-white hover:text-bg-base border border-[#55F085]/20 text-xs font-bold uppercase rounded-pill flex items-center justify-center gap-1 cursor-pointer transition"
                >
                  <span>Participants Details 🡒</span>
                </button>
              </div>
            </div>

            {/* Quick action: Make Manual Contribution Split */}
            <div className="p-4 rounded-3 border border-rule/50 bg-[#141416] flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-cream font-mono">Simulate Payment</h4>
                <p className="text-[10px] text-bone mt-0.5">Increment savings with payment contribution.</p>
              </div>
              <button
                onClick={() => {
                  const contribAmt = selectedGoal.contributionAmount;
                  if (contribAmt > ngnBalance) {
                    showToast("Insufficient NGN Wallet funds to complete simulated payment!", "error");
                    return;
                  }

                  const updatedAccounts = fiatAccounts.map(acc => {
                    if (acc.currency === "NGN") {
                      return { ...acc, balance: acc.balance - contribAmt };
                    }
                    return acc;
                  });

                  // Add contribution history log
                  const newLogItem: SavingHistoryItem = {
                    id: "h-" + Date.now(),
                    name: "Onyx124900 (Me)",
                    paid: true,
                    amount: contribAmt,
                    date: "Just now, " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  };

                  setSavingsGoals(prev => prev.map(g => {
                    if (g.id === selectedGoal.id) {
                      const nextSaved = g.savedAmount + contribAmt;
                      return {
                        ...g,
                        savedAmount: nextSaved,
                        remainsAmount: Math.max(0, g.goalAmount - nextSaved),
                        history: [newLogItem, ...g.history]
                      };
                    }
                    return g;
                  }));

                  // Update detailed tracker view
                  setSelectedGoal(prev => {
                    if (!prev) return null;
                    const nextSaved = prev.savedAmount + contribAmt;
                    return {
                      ...prev,
                      savedAmount: nextSaved,
                      remainsAmount: Math.max(0, prev.goalAmount - nextSaved),
                      history: [newLogItem, ...prev.history]
                    };
                  });

                  onTransact(
                    updatedAccounts,
                    `Contribute: ${selectedGoal.name}`,
                    `-₦${contribAmt.toLocaleString()}`,
                    `Paid manual installment towards ${selectedGoal.name}.`
                  );

                  showToast(`₦${contribAmt.toLocaleString()} sent representing your split segment!`, "success");
                }}
                className="h-9 px-4 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 text-xs font-black uppercase tracking-wider rounded-pill cursor-pointer flex items-center justify-center"
              >
                + Pay Segment
              </button>
            </div>

            {/* History Section displaying contributions (Matches Image 9) */}
            <div className="space-y-3">
              <h3 className="text-xs uppercase font-bold tracking-wider text-bone block">History</h3>
              
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {selectedGoal.history.map(item => (
                  <div 
                    key={item.id}
                    className="p-3 rounded-2 bg-bg-base border border-rule/50 flex justify-between items-center text-xs"
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5 text-cream">
                        <span>{item.name}</span>
                        <span className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded font-sans leading-none ${
                          item.paid 
                            ? "bg-emerald-950/40 text-emerald-300 border border-emerald-500/10" 
                            : "bg-rose-950/40 text-rose-300 border border-rose-500/10"
                        }`}>
                          {item.paid ? "Paid" : "Unpaid"}
                        </span>
                      </div>
                      <div className="text-[10px] text-bone mt-0.5">{item.date}</div>
                    </div>

                    <div className={`font-mono font-black ${item.paid ? "text-[#55F085]" : "text-rose-400"}`}>
                      {item.paid ? "+" : ""}{item.amount < 0 ? `-₦${Math.abs(item.amount).toLocaleString()}` : `₦${item.amount.toLocaleString()}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        )}

        {/* 9. SUB-VIEW DETAILS LISTING Escrow constituent items */}
        {view === "participant-details" && selectedGoal && (
          <motion.div
            key="participant-details"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-rule/20 pb-3">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setView("goal-details")}
                  className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h2 className="text-base sm:text-lg font-bold text-cream tracking-tight">Savings Details</h2>
              </div>
              <button 
                onClick={() => setView("dashboard")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone font-bold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Savings Details Box breakdown (Matches Image 3) */}
            <div className="p-4 rounded-3 border border-rule bg-bg-base/40 space-y-4">
              
              <div className="border-b border-rule/35 pb-3">
                <h3 className="text-xs uppercase tracking-wider font-bold text-[#55F085] mb-2">Your Goal Details</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-bone">Date created:</span>
                    <span className="text-cream font-medium font-mono">{selectedGoal.dateCreated}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Goal name:</span>
                    <span className="text-cream font-bold">{selectedGoal.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Goal Amount:</span>
                    <span className="text-cream font-bold font-mono">₦{selectedGoal.goalAmount.toLocaleString()}.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Tenor:</span>
                    <span className="text-cream font-medium">{selectedGoal.tenor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Contribution amount:</span>
                    <span className="text-[#55F085] font-black font-mono">₦{selectedGoal.contributionAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Frequency:</span>
                    <span className="text-cream font-medium">{selectedGoal.frequency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">No of participant:</span>
                    <span className="text-cream font-bold font-mono">{selectedGoal.participants.length}</span>
                  </div>
                </div>
              </div>

              {/* Members block matches Image 3 details page */}
              <div className="space-y-4">
                <h3 className="text-xs uppercase tracking-wider font-bold text-bone">Registered Members</h3>
                <div className="space-y-2">
                  {selectedGoal.participants.map((p, index) => (
                    <div 
                      key={p.id}
                      className="p-3 bg-[#171719] border border-rule/50 rounded-2 text-xs space-y-1.5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-bone font-medium">
                          {p.isMe ? "Me" : `Participant ${index}`}
                        </span>
                        <span className="text-[#55F085] font-black text-[10px] uppercase font-mono">
                          Linked Bank Split
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-bone">Username:</span>
                        <span className="text-[#6D3DFF] font-bold font-mono text-right">{p.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-bone">Bank Source:</span>
                        <span className="text-cream text-right">{p.bankName || "Opay"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-bone">Account No:</span>
                        <span className="text-cream text-right font-mono">{p.accountNumber || "8058077458"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Back to details */}
            <div className="pt-2">
              <button
                onClick={() => setView("goal-details")}
                className="w-full h-11 bg-bg-elev border border-rule hover:border-cream text-cream text-xs font-bold rounded-pill uppercase tracking-wider cursor-pointer"
              >
                Back To Goal Hub
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW: INBOUND SAVINGS INVITATION SPECIFICS */}
        {view === "invite-details" && selectedInvite && (
          <motion.div 
            key="invite-details"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setView("dashboard")}
                  className="w-8 h-8 rounded-full bg-rule/20 hover:bg-rule/40 text-cream flex items-center justify-center transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 text-cream" />
                </button>
                <h2 className="text-sm font-bold text-cream tracking-tight">Co-Savings Invitation</h2>
              </div>
              <span className="text-[10px] bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2.5 py-1 rounded font-bold uppercase tracking-wider text-[9px] leading-none">Pending Action</span>
            </div>

            {/* Profile asset card */}
            <div className="p-4 rounded-3 border border-rule bg-[#111] relative overflow-hidden space-y-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2 bg-[#55F085]/10 flex items-center justify-center text-xl text-[#55F085]">
                  {selectedInvite.icon}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-display text-cream leading-none">{selectedInvite.name}</h3>
                  <span className="text-[10px] text-bone block uppercase font-mono">Split Consensus Group Savings</span>
                </div>
              </div>

              {/* Invitation note from initiator */}
              <div className="p-3 bg-[#171719] border border-rule/30 rounded-2 text-xs leading-relaxed text-bone italic">
                <span className="font-bold font-display text-[#55F085] not-italic block mb-0.5 font-sans">💬 Message from @{selectedInvite.sender}:</span>
                "{selectedInvite.about || 'Join our group savings plan to lock down this high-ticket project goal together!'}"
              </div>

              {/* Co-saving parameters split */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-rule/30">
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5 font-display">⏱️ Your Share Saving</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-[#55F085]">₦{selectedInvite.contributionAmount.toLocaleString()} ({selectedInvite.frequency})</span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5 font-display">📦 Overall Group Goal</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-cream">₦{selectedInvite.goalAmount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">⌛ Lock Tenor</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-cream">{selectedInvite.tenor}</span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">🎯 Active Frequency</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-cream">{selectedInvite.frequency} sweeps</span>
                </div>
              </div>

              {/* Joint Members list */}
              <div className="space-y-1.5">
                <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">Joint Consensus Members</span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  <div className="flex justify-between text-xs bg-emerald-950/20 p-2.5 rounded border border-[#55F085]/20 text-[#55F085]">
                    <span className="font-semibold">🔒 You (Invitee: @Onyx124900)</span>
                    <span className="font-bold text-[10px] uppercase">Awaiting consensus key</span>
                  </div>
                  {selectedInvite.participants.map((p: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-xs bg-[#171719] p-2.5 rounded border border-rule/30 text-bone">
                      <span>✅ Co-saver: @{p.name}</span>
                      <span className="font-bold text-cream text-[10px] font-mono">{p.bankName} Account verified</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions row */}
              <div className="pt-2 grid grid-cols-2 gap-3">
                <button 
                  onClick={() => {
                    setInboundInvites(inboundInvites.filter(i => i.id !== selectedInvite.id));
                    showToast(`Declined savings invitation from @${selectedInvite.sender}`, "info");
                    setView("dashboard");
                  }}
                  className="h-10 bg-rose-950/25 text-rose-400 hover:bg-rose-950/45 border border-rose-500/20 text-xs font-black uppercase tracking-wider rounded-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  ✕ Decline Invite
                </button>
                <button 
                  onClick={() => {
                    // Populate goal configs for checkout summary view!
                    setGoalName(selectedInvite.name);
                    setGoalAmount(String(selectedInvite.goalAmount));
                    setTenor(selectedInvite.tenor);
                    setContributionAmount(String(selectedInvite.contributionAmount));
                    setFrequency(selectedInvite.frequency);
                    setParticipants([
                      { id: "me", name: "Onyx124900 (Me)", isMe: true, bankName: "Opay", accountNumber: "8058077458" },
                      ...selectedInvite.participants
                    ]);
                    setActiveInviteSource(selectedInvite);
                    setView("summary");
                    showToast("Saving terms confirmed! Review co-savings mandate below...", "success");
                  }}
                  className="h-10 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base text-xs font-black uppercase tracking-wider rounded-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  ✓ Accept & Join Goal
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
