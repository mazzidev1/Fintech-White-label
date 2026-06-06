import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, Info, Eye, EyeOff, ChevronRight, Check, Plus, Trash2, 
  Calendar, FileText, Sparkles, Building, Landmark, Flame, 
  Users, Wallet, ArrowUpRight, ArrowDownLeft, X, Smartphone, Play
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CommunityInvestModuleProps {
  fiatAccounts: any[];
  onTransact: (updatedAccounts: any[], txTitle: string, amountStr: string, details: string, extraInfo?: any) => void;
  showToast: (msg: string, type: "success" | "error" | "info") => void;
}

interface Participant {
  id: string;
  name: string;
  isMe: boolean;
}

interface ActiveInvestment {
  id: string;
  title: string;
  companyName: string;
  invested: number;
  interestRate: number; // e.g. 30 (for 30%)
  profit: number; // Invested + Interest
  dailyReward: number;
  tenor: string; // e.g. "1 Month"
  participants: string[];
  history: { date: string; amount: string; type: string }[];
  icon: string;
}

interface Offer {
  id: string;
  title: string;
  companyName: string;
  minInvestment: number;
  targetSize: string;
  badges: string[];
  approxMonthlyReturn: number; // e.g. 10.12
  riskLevel: "Low" | "Moderate" | "Aggressive";
  annualReturns: string;
  about: string;
  howYouEarn: string;
  suitability: string;
  terms: string;
  icon: string;
}

export default function CommunityInvestModule({ fiatAccounts, onTransact, showToast }: CommunityInvestModuleProps) {
  // Screen views: "dashboard" | "onboarding" | "offers" | "offer-details" | "invest-form" | "summary" | "pin-pad" | "success" | "active-details" | "invite-details"
  const [view, setView] = useState<"dashboard" | "onboarding" | "offers" | "offer-details" | "invest-form" | "summary" | "pin-pad" | "success" | "active-details" | "invite-details">("dashboard");

  // Load NGN Wallet Balance
  const ngnAccount = fiatAccounts.find(a => a.currency === "NGN");
  const ngnBalance = ngnAccount ? ngnAccount.balance : 450200;

  // Active investments data stored back to local storage
  const [activeInvestments, setActiveInvestments] = useState<ActiveInvestment[]>(() => {
    const saved = localStorage.getItem("finova_community_investments");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    // Hardcoded initial high quality mock data satisfying ₦8,000,000 total active investments
    return [
      {
        id: "active-1",
        title: "Donova Oil & Gas",
        companyName: "Donovan ventures",
        invested: 700000,
        interestRate: 30,
        profit: 910000,
        dailyReward: 100,
        tenor: "1 Month",
        participants: ["Onyx124900", "Merlin chucks"],
        icon: "⛽",
        history: [
          { date: "06 Jun 2026 15:59:02", amount: "+₦100", type: "Interest" },
          { date: "05 Jun 2026 15:59:02", amount: "+₦100", type: "Interest" },
          { date: "04 Jun 2026 15:59:02", amount: "+₦100", type: "Interest" },
          { date: "03 Jun 2026 15:59:02", amount: "+₦100", type: "Interest" },
          { date: "02 Jun 2026 15:59:02", amount: "+₦100", type: "Interest" },
        ]
      },
      {
        id: "active-2",
        title: "Vanguard Retail Pipeline",
        companyName: "Vanguard Energy Labs",
        invested: 5300000,
        interestRate: 32,
        profit: 6996000,
        dailyReward: 480,
        tenor: "3 Months",
        participants: ["Onyx124900", "Merlin chucks", "Musa Idowu"],
        icon: "🚚",
        history: [
          { date: "06 Jun 2026 14:12:00", amount: "+₦480", type: "Interest" },
          { date: "05 Jun 2026 14:12:00", amount: "+₦480", type: "Interest" },
          { date: "04 Jun 2026 14:12:00", amount: "+₦480", type: "Interest" },
        ]
      },
      {
        id: "active-3",
        title: "Horizon Mechanized Farming",
        companyName: "Horizon Ventures PLC",
        invested: 2000000,
        interestRate: 25,
        profit: 2500000,
        dailyReward: 250,
        tenor: "6 Months",
        participants: ["Onyx124900", "Musa Idowu"],
        icon: "🚜",
        history: [
          { date: "06 Jun 2026 11:30:15", amount: "+₦250", type: "Interest" },
          { date: "05 Jun 2026 11:30:15", amount: "+₦250", type: "Interest" },
        ]
      }
    ];
  });

  // Write investments back
  useEffect(() => {
    localStorage.setItem("finova_community_investments", JSON.stringify(activeInvestments));
  }, [activeInvestments]);

  // Offers Data
  const offers: Offer[] = [
    {
      id: "offer-1",
      title: "Donova Oil & Gas Income opportunity Fund I",
      companyName: "Donovan ventures",
      minInvestment: 10000,
      targetSize: "₦24M",
      badges: ["OIL", "GAS"],
      approxMonthlyReturn: 10.12,
      riskLevel: "Aggressive",
      annualReturns: "10.12%",
      about: "Donova oil & gas income opportunity fund I seeks to provide safety, liquidity, diversification and competitive return. It invests in high-quality short term money market and energy wholesale logistics securities.",
      howYouEarn: "This fund invests in instruments like treasury bills and fuel logistics. Daily, you earn shares of the fund's returns on your current balance. These accumulated returns are paid into your active investment balance.",
      suitability: "This Fund is suitable for investors looking for stable regular income, robust structural backing, and intermediate safety of capital with strong yields.",
      terms: "This fund is provided by United Capital Asset Management. However, all transactions are aggregated by EcoFuel. As such, you can only redeem purchased units of this mutual fund directly through EcoFuel API pathways synced into Voltex.",
      icon: "⛽"
    },
    {
      id: "offer-2",
      title: "Greenwood Agro-cooperative Yield Plan II",
      companyName: "Greenwood Agro Services",
      minInvestment: 5000,
      targetSize: "₦40M",
      badges: ["AGRI", "YIELD"],
      approxMonthlyReturn: 8.45,
      riskLevel: "Moderate",
      annualReturns: "8.45%",
      about: "Greenwood Agro-cooperative aggregates capital to fund cold-chain transport networks across Southern retail markets, reducing post-harvest waste.",
      howYouEarn: "Investors yield a fractional share of storage lease payouts, distributed at 72-hour intervals directly into their portfolio balances.",
      suitability: "Ideal for community members eager to promote sustainable agribusiness while receiving resilient dividends.",
      terms: "Standard co-op custody apply. Withdrawals permitted anytime but early unlock before the 1-month tenor incurs a 2.5% administration processing charge.",
      icon: "🌾"
    },
    {
      id: "offer-3",
      title: "NEXUS High-Street Commercial Lease Index",
      companyName: "NEXUS Realties Ltd",
      minInvestment: 50000,
      targetSize: "₦150M",
      badges: ["REIT", "LEASE"],
      approxMonthlyReturn: 12.00,
      riskLevel: "Low",
      annualReturns: "12.00%",
      about: "A co-investment pipeline directed strictly at shopping arcade and logistics parking lot leases in core metropolitan zones.",
      howYouEarn: "Returns are generated via physical rental receivables accrued daily and paid out as dividends monthly to co-pledgers.",
      suitability: "Suited for wealth preservation seekers looking to beat traditional inflation bounds with physical collateral support.",
      terms: "Backed by direct asset lockups. This real estate holding cannot be liquidated prior to the minimum selected tenure.",
      icon: "🏢"
    }
  ];

  // Selection state
  const [selectedOffer, setSelectedOffer] = useState<Offer>(offers[0]);
  const [selectedActive, setSelectedActive] = useState<ActiveInvestment | null>(null);

  // Inbound co-invest invitations and simulation status
  const [inboundInvites, setInboundInvites] = useState<any[]>(() => {
    const saved = localStorage.getItem("finova_community_invest_invites");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [
      {
        id: "invite-i1",
        sender: "Merlin chucks",
        title: "Greenwood Agro-cooperative Yield Plan II",
        companyName: "Greenwood Agro Services",
        minInvestment: 80000,
        badges: ["AGRI", "CO-OP"],
        approxMonthlyReturn: 8.45,
        tenor: "1 Month",
        totalPoolAmount: 240000,
        icon: "🌾",
        about: "Greenwood Agro-cooperative aggregates capital to fund cold-chain transport networks across Southern retail markets, reducing post-harvest waste.",
        participants: ["Merlin chucks", "Musa Idowu"]
      },
      {
        id: "invite-i2",
        sender: "huiiia",
        title: "NEXUS High-Street Commercial Lease Index",
        companyName: "NEXUS Realties Ltd",
        minInvestment: 150000,
        badges: ["REIT", "LEASE"],
        approxMonthlyReturn: 12.00,
        tenor: "3 Months",
        totalPoolAmount: 450000,
        icon: "🏢",
        about: "A co-investment pipeline directed strictly at shopping arcade and logistics parking lot leases in core metropolitan zones.",
        participants: ["huiiia", "naiiil"]
      }
    ];
  });

  const [selectedInvite, setSelectedInvite] = useState<any | null>(null);
  const [activeInviteSource, setActiveInviteSource] = useState<any | null>(null);

  useEffect(() => {
    localStorage.setItem("finova_community_invest_invites", JSON.stringify(inboundInvites));
  }, [inboundInvites]);

  // Investment Configuration Fields
  const [amountStr, setAmountStr] = useState<string>("10000");
  const [tenor, setTenor] = useState<string>("1 Month");
  const [participants, setParticipants] = useState<Participant[]>([
    { id: "me", name: "Onyx124900", isMe: true },
    { id: "p1", name: "Merlin chucks", isMe: false }
  ]);
  const [newParticipant, setNewParticipant] = useState<string>("");

  // Transaction PIN
  const [pin, setPin] = useState<string[]>([]);
  const [hideBalances, setHideBalances] = useState<boolean>(false);

  // Derived calculations
  const parsedAmt = Number(amountStr) || 0;
  const computedInterestRate = tenor === "1 Month" ? 30 : tenor === "3 Months" ? 32 : tenor === "6 Months" ? 35 : 40;
  const computedProfit = Math.round(parsedAmt * (1 + computedInterestRate / 100));
  const estimatedEarnedPayout = Math.round(parsedAmt * (computedInterestRate / 100));

  // Dynamic portfolio aggregation
  const totalInvestedSum = activeInvestments.reduce((sum, item) => sum + item.invested, 0);

  // Add a participant to the pending investment formulation
  const handleAddParticipant = () => {
    if (!newParticipant.trim()) {
      showToast("Please enter a valid participant username.", "error");
      return;
    }
    if (participants.some(p => p.name.toLowerCase() === newParticipant.trim().toLowerCase())) {
      showToast("This merchant or custom user is already added to this pool.", "error");
      return;
    }
    const newP: Participant = {
      id: "p-" + Date.now(),
      name: newParticipant.trim(),
      isMe: false
    };
    setParticipants([...participants, newP]);
    setNewParticipant("");
    showToast(`Participant @${newP.name} added to plan formulation.`, "success");
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants(participants.filter(p => p.id !== id));
  };

  // Triggered when PIN pad confirm is pressed
  const executeInvestmentCommit = () => {
    if (parsedAmt < selectedOffer.minInvestment) {
      showToast(`Minimum investment on this offer is ₦${selectedOffer.minInvestment.toLocaleString()}`, "error");
      return;
    }
    if (parsedAmt > ngnBalance) {
      showToast("Insufficient Naira available balance in your wallet account.", "error");
      return;
    }

    // Deduct NGN wallet balance
    const updatedAccounts = fiatAccounts.map(acc => {
      if (acc.currency === "NGN") {
        return { ...acc, balance: acc.balance - parsedAmt };
      }
      return acc;
    });

    // Create active investment object
    const newActive: ActiveInvestment = {
      id: "active-" + Date.now(),
      title: selectedOffer.title.split(" Income")[0],
      companyName: selectedOffer.companyName,
      invested: parsedAmt,
      interestRate: computedInterestRate,
      profit: computedProfit,
      dailyReward: Math.round(parsedAmt * 0.00015) || 120, // realistic daily flow
      tenor: tenor,
      participants: participants.map(p => p.name),
      icon: selectedOffer.icon,
      history: [
        { date: "Just now", amount: `+₦${Math.round(parsedAmt * 0.00015)}`, type: "Setup" }
      ]
    };

    setActiveInvestments([newActive, ...activeInvestments]);

    // Remove if accepted from an inbound invitation source
    if (activeInviteSource) {
      setInboundInvites(prev => prev.filter(inv => inv.id !== activeInviteSource.id));
      setActiveInviteSource(null);
    }

    // Handle transaction log in parent view
    onTransact(
      updatedAccounts,
      "Community Investment Capital",
      `-₦${parsedAmt.toLocaleString()}`,
      `Pledged capital into ${selectedOffer.title} with ${participants.length} participants`,
      { sender: "Naira Wallet", receiver: selectedOffer.title }
    );

    // Swap to success screen
    setView("success");
    setPin([]);
  };

  // Keyboard pad actions
  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      setPin([...pin, num]);
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  // Complete investment execution triggered inside Pin Pad
  const handlePinSubmit = () => {
    if (pin.length < 4) {
      showToast("Please complete your transaction PIN sequence.", "error");
      return;
    }
    executeInvestmentCommit();
  };

  return (
    <div className="relative text-cream w-full min-h-[550px] flex flex-col justify-between" id="community-invest-viewport">
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: ONBOARDING INTRO */}
        {view === "onboarding" && (
          <motion.div 
            key="onboarding"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("dashboard")}
                className="w-8 h-8 rounded-full bg-rule/20 hover:bg-rule/40 text-cream flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-cream" />
              </button>
              <h2 className="text-base font-bold text-cream tracking-tight">Community Investment Information</h2>
            </div>

            {/* Premium Banner */}
            <div className="bg-gradient-to-r from-emerald-950 to-bg-elev/90 border border-[#55F085]/30 rounded-3 p-5 flex items-center justify-between relative overflow-hidden">
              <div className="space-y-2 z-10 max-w-[65%]">
                <span className="text-[10px] font-black uppercase text-[#55F085] tracking-widest bg-[#55F085]/10 px-2 py-0.5 rounded-pill">Co-Investing</span>
                <h3 className="text-base sm:text-lg font-bold font-display text-cream leading-tight">Community Investment</h3>
                <p className="text-bone text-[11px] sm:text-xs leading-relaxed">
                  Add families, friends and colleagues to access various premium companies to invest in globally.
                </p>
              </div>
              
              {/* Graphic container styled to match green brand */}
              <div className="w-24 h-24 rounded-full bg-[#55F085]/10 flex items-center justify-center shrink-0 border border-[#55F085]/20 shadow-[0_0_15px_rgba(85,240,133,0.1)] relative">
                <div className="absolute inset-0 bg-[#55F085]/5 rounded-full animate-ping pointer-events-none" />
                <span className="text-3xl">💹</span>
              </div>
            </div>

            {/* Features list */}
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-2 bg-bg-elev border border-rule/50">
                <div className="w-10 h-10 rounded-pill bg-[#55F085]/10 flex items-center justify-center text-[#55F085] shrink-0 border border-[#55F085]/20">
                  <Users className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase text-cream tracking-widest">Invite Participants</h4>
                  <p className="text-bone text-xs">You can invite anyone as a participant to join and contribute to your specific shared investment target.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2 bg-bg-elev border border-rule/50">
                <div className="w-10 h-10 rounded-pill bg-[#55F085]/10 flex items-center justify-center text-[#55F085] shrink-0 border border-[#55F085]/20">
                  <Building className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase text-cream tracking-widest">Lots of Offers</h4>
                  <p className="text-bone text-xs">Access diversified blue-chip sectors including agricultural aggregates, petrochemical pipelines and tech realestate.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2 bg-bg-elev border border-rule/50">
                <div className="w-10 h-10 rounded-pill bg-[#55F085]/10 flex items-center justify-center text-[#55F085] shrink-0 border border-[#55F085]/20">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase text-cream tracking-widest">Investment Duration</h4>
                  <p className="text-bone text-xs">Symmetric lockups tailored explicitly to target durations ranging between one and twelve months.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2 bg-bg-elev border border-rule/50">
                <div className="w-10 h-10 rounded-pill bg-[#55F085]/10 flex items-center justify-center text-[#55F085] shrink-0 border border-[#55F085]/20">
                  <Wallet className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase text-cream tracking-widest">Withdrawal</h4>
                  <p className="text-bone text-xs">You can withdraw anytime, but doing so prior to structural maturity means your yield rate is dynamically recalculated.</p>
                </div>
              </div>
            </div>

            {/* Action */}
            <div className="pt-4">
              <button 
                onClick={() => setView("offers")}
                className="w-full h-12 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 font-black tracking-wider uppercase text-xs sm:text-sm shadow-[0_4px_12px_rgba(85,240,133,0.2)] rounded-2 transition-all flex items-center justify-center cursor-pointer"
              >
                View recommended offers →
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW 2: CURRENT PORTFOLIO DASHBOARD */}
        {view === "dashboard" && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Inner actions header matching design */}
            <div className="flex justify-between items-center bg-bg-elev border border-rule/30 p-3 rounded-2">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-[#55F085]" />
                <span className="text-xs font-black tracking-widest uppercase text-bone">Community Vaults</span>
              </div>
              <button 
                onClick={() => setView("onboarding")}
                className="flex items-center gap-1.5 text-xs text-[#55F085] hover:text-[#55F085]/80 font-bold bg-[#55F085]/10 px-2.5 py-1 rounded-full transition-all"
              >
                <span>About</span>
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Total stats pane */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-3 border border-rule-strong bg-gradient-to-b from-bg-base to-bg-elev/30 shadow-md">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] text-bone uppercase tracking-widest font-black block">Total Investment</span>
                  <button onClick={() => setHideBalances(!hideBalances)} className="text-bone/60 hover:text-cream">
                    {hideBalances ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                </div>
                <div className="text-lg sm:text-2xl font-black font-display text-cream tracking-tight">
                  {hideBalances ? "••••••" : `₦${totalInvestedSum.toLocaleString()}`}
                </div>
              </div>

              <div className="p-4 rounded-3 border border-rule-strong bg-gradient-to-b from-bg-base to-bg-elev/30 shadow-md flex flex-col justify-center">
                <span className="text-[10px] text-bone uppercase tracking-widest font-black block mb-1">Active Pools</span>
                <div className="text-lg sm:text-2xl font-black font-display text-[#55F085]">
                  {activeInvestments.length} <span className="text-xs text-bone ml-1 font-mono">contracts</span>
                </div>
              </div>
            </div>

            {/* Wallet Balance Info */}
            <div className="p-3 rounded-2 bg-emerald-950/20 border border-[#55F085]/20 flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#55F085]" />
                <span className="text-bone">Available Margin (Naira Account):</span>
              </div>
              <span className="font-mono font-bold text-[#55F085]">₦{ngnBalance.toLocaleString()}</span>
            </div>

            {/* INBOUND CO-INVEST INVITATIONS & SIMULATOR CONTROLS */}
            <div className="space-y-4 p-4 rounded-3 bg-bg-elev/80 border border-rule-strong" id="co-invest-inbound-section">
              <div className="flex justify-between items-center pb-2 border-b border-rule/30">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">🔔</span>
                  <span className="text-xs font-black uppercase text-cream tracking-wider">Inbound Co-invest Invites</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Simulating getting a new Greenwood farm invite
                      const newId = "sim-i-" + Date.now();
                      const sampleInvite = {
                        id: newId,
                        sender: "Adebayo retail",
                        title: "Greenwood Agro Yield Plan II",
                        companyName: "Greenwood Agro Services",
                        minInvestment: 50000,
                        badges: ["AGRI", "YIELD"],
                        approxMonthlyReturn: 8.45,
                        tenor: "6 Months",
                        totalPoolAmount: 150000,
                        icon: "🌾",
                        about: "Join Adebayo in backing fresh agricultural distributions to fast-shipping routes inside Lagos. Yield interest is locked synchronously.",
                        participants: ["Adebayo retail", "Merlin chucks"]
                      };
                      setInboundInvites([sampleInvite, ...inboundInvites]);
                      showToast("🔔 Received co-investment invite from @Adebayo retail!", "info");
                    }}
                    className="text-[9px] bg-[#55F085]/10 border border-[#55F085]/30 text-[#55F085] hover:bg-[#55F085]/20 px-2 py-1 rounded font-bold uppercase transition-all cursor-pointer"
                  >
                    + Sim Agro
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Simulating getting a NEXUS Realities lease invite
                      const newId = "sim-i-" + Date.now();
                      const sampleInvite = {
                        id: newId,
                        sender: "Yomi Realtor",
                        title: "NEXUS High-Street Commercial Lease Index",
                        companyName: "NEXUS Realties Ltd",
                        minInvestment: 100000,
                        badges: ["REIT", "LEASE"],
                        approxMonthlyReturn: 12.00,
                        tenor: "1 Month",
                        totalPoolAmount: 300000,
                        icon: "🏢",
                        about: "Co-invest with Yomi and group inside prime shopping mall retail leases in Ikeja. Backed symmetrically with rental yield bonds.",
                        participants: ["Yomi Realtor", "huiiia"]
                      };
                      setInboundInvites([sampleInvite, ...inboundInvites]);
                      showToast("🔔 Received co-investment invite from @Yomi Realtor!", "info");
                    }}
                    className="text-[9px] bg-sky-500/10 border border-sky-500/30 text-sky-400 hover:bg-sky-500/20 px-2 py-1 rounded font-bold uppercase transition-all cursor-pointer"
                  >
                    + Sim REIT
                  </button>
                </div>
              </div>

              {inboundInvites.length === 0 ? (
                <div className="text-center py-4 bg-bg-base/30 rounded-2 text-[11px] text-bone">
                  No pending co-investment invites. Click buttons above to simulate incoming requests!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {inboundInvites.map(invite => (
                    <div 
                      key={invite.id}
                      className="p-3 rounded-2 bg-bg-base/60 border border-rule-strong flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{invite.icon}</span>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9.5px] text-[#55F085] bg-[#55F085]/10 px-1.5 py-0.2 rounded font-bold">BY @{invite.sender}</span>
                            <span className="text-[9px] text-[#FF7A85] font-mono">Pledge: ₦{invite.minInvestment.toLocaleString()}</span>
                          </div>
                          <span className="text-xs font-bold text-cream block mt-0.5 line-clamp-1">{invite.title}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setInboundInvites(inboundInvites.filter(i => i.id !== invite.id));
                            showToast(`Declined invitation from @${invite.sender}`, "info");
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

            {/* Active Investments list */}
            <div className="space-y-4">
              <h3 className="text-xs sm:text-sm font-bold uppercase text-bone tracking-wider">Your Active Pledges</h3>
              
              {activeInvestments.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-rule/50 rounded-2 text-bone text-xs">
                  Nothing active yet. Select a cooperative offer below to fund your first pool.
                </div>
              ) : (
                <div className="grid gap-4">
                  {activeInvestments.map(item => (
                    <div 
                      key={item.id}
                      onClick={() => {
                        setSelectedActive(item);
                        setView("active-details");
                      }}
                      className="p-4 rounded-3 border border-rule-strong bg-bg-elev hover:border-[#55F085]/40 transition-all cursor-pointer relative overflow-hidden group space-y-4 shadow-sm"
                    >
                      {/* Top summary row */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2 bg-[#55F085]/15 border border-[#55F085]/30 flex items-center justify-center text-[#55F085] text-lg">
                            {item.icon}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-cream tracking-tight font-display">{item.title}</h4>
                            <span className="text-[10px] text-bone block uppercase">{item.companyName}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-[#55F085]/10 text-[#55F085] border border-[#55F085]/30 px-2 py-0.5 rounded-full font-mono">{item.tenor}</span>
                          <ChevronRight className="w-4 h-4 text-bone group-hover:text-cream group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </div>

                      {/* Detail structural grid matching wireframe */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-3 border-t border-rule/30">
                        <div>
                          <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">⏱️ Invested</span>
                          <span className="text-xs sm:text-sm font-black font-mono text-cream">₦{item.invested.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">📈 Interest</span>
                          <span className="text-xs sm:text-sm font-black font-mono text-[#55F085]">₦{(item.profit - item.invested).toLocaleString()} ({item.interestRate}%)</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">🎯 Expected Value</span>
                          <span className="text-xs sm:text-sm font-black font-mono text-cream">₦{item.profit.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">💰 Recd Daily</span>
                          <span className="text-xs sm:text-sm font-black font-mono text-[#55F085]">₦{item.dailyReward.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Actions view limits */}
            <div className="pt-4">
              <button 
                onClick={() => setView("offers")}
                className="w-full h-11 bg-transparent hover:bg-[#55F085]/10 border border-[#55F085] text-[#55F085] font-black uppercase text-xs tracking-wider rounded-2 transition-all flex items-center justify-center cursor-pointer"
              >
                🔍 Explore Investment Offers
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW 3: OFFERS / PRIMARY & RECOMMENDED OFFERS */}
        {view === "offers" && (
          <motion.div 
            key="offers"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setView("dashboard")}
                  className="w-8 h-8 rounded-full bg-rule/20 hover:bg-rule/40 text-cream flex items-center justify-center transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 text-cream" />
                </button>
                <h2 className="text-base font-bold font-display text-cream tracking-tight flex items-center gap-1.5">
                  <span>Recommended Offers</span>
                  <Flame className="w-4 h-4 text-[#55F085] fill-current animate-pulse" />
                </h2>
              </div>
            </div>

            {/* List structure */}
            <div className="space-y-4">
              {offers.map(offer => (
                <div 
                  key={offer.id}
                  className="p-4 rounded-3 border border-rule bg-bg-elev/60 hover:border-[#55F085]/30 transition-all space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2 bg-emerald-950/30 border border-[#55F085]/20 flex items-center justify-center text-[#55F085] text-lg">
                        {offer.icon}
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold font-display text-cream leading-snug">{offer.title}</h4>
                        <span className="text-[10px] text-bone block uppercase">{offer.companyName}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing details */}
                  <div className="grid grid-cols-2 gap-4 pb-2 border-b border-rule/30">
                    <div>
                      <span className="text-[9px] text-bone uppercase block">Min. investment</span>
                      <span className="text-[#55F085] font-mono font-bold text-xs sm:text-sm">₦{offer.minInvestment.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-bone uppercase block">Target size</span>
                      <span className="text-cream font-mono font-bold text-xs sm:text-sm">{offer.targetSize}</span>
                    </div>
                  </div>

                  {/* Badges array */}
                  <div className="flex flex-wrap gap-2 pt-2 items-center justify-between">
                    <div className="flex gap-1.5">
                      {offer.badges.map(b => (
                        <span key={b} className="text-[8px] sm:text-[9px] font-black uppercase text-[#55F085] bg-[#55F085]/10 px-2 py-0.5 rounded-full border border-[#55F085]/20">
                          🔥 {b}
                        </span>
                      ))}
                    </div>

                    <button 
                      onClick={() => {
                        setSelectedOffer(offer);
                        setView("offer-details");
                      }}
                      className="text-[11px] font-bold text-bg-base bg-[#55F085] hover:bg-[#55F085]/90 px-3.5 py-1.5 rounded-pill shadow-sm transition-all flex items-center gap-1"
                    >
                      <span>View offer</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Back button link footer */}
            <div className="text-center">
              <button 
                onClick={() => setView("dashboard")}
                className="text-xs text-bone hover:text-cream underline underline-offset-4"
              >
                Back to community dashboard
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW 4: DETAILED OFFER SPECIFICS & HISTORICAL GRAPHS */}
        {view === "offer-details" && selectedOffer && (
          <motion.div 
            key="offer-details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Header with back */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("offers")}
                className="w-8 h-8 rounded-full bg-rule/20 hover:bg-rule/40 text-cream flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-cream" />
              </button>
              <h2 className="text-sm font-bold text-cream tracking-tight">Investment Overview</h2>
            </div>

            {/* Offer profile Card */}
            <div className="p-4 rounded-3 border border-[#55F085]/30 bg-bg-elev/95 relative overflow-hidden space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2 bg-[#55F085]/10 flex items-center justify-center text-xl text-[#55F085]">
                  {selectedOffer.icon}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-display text-cream leading-tight">{selectedOffer.title}</h3>
                  <span className="text-[10px] text-[#55F085] uppercase tracking-wider block font-bold">{selectedOffer.companyName}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs pt-3 border-t border-rule/30">
                <div>
                  <span className="text-[10px] text-bone uppercase block mb-0.5">Min. Pledging Bounds</span>
                  <span className="font-mono text-cream font-bold text-sm">₦{selectedOffer.minInvestment.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-bone uppercase block mb-0.5">Target Cap Limit</span>
                  <span className="font-mono text-cream font-bold text-sm">{selectedOffer.targetSize}</span>
                </div>
              </div>

              <button 
                onClick={() => {
                  // Set initial setup values for the invest formulation
                  setAmountStr(String(selectedOffer.minInvestment));
                  setTenor("1 Month");
                  setParticipants([
                    { id: "me", name: "Onyx124900", isMe: true },
                    { id: "p1", name: "Merlin chucks", isMe: false }
                  ]);
                  setView("invest-form");
                }}
                className="w-full h-11 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 font-black tracking-wider uppercase text-xs rounded-2 mt-2 transition-all flex items-center justify-center cursor-pointer"
              >
                Invest now
              </button>
            </div>

            {/* Metrics Overview Tabs */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase text-bone tracking-widest">Performance & Assessment</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-2 bg-bg-elev border border-rule/50">
                  <span className="text-[10px] text-bone block uppercase mb-1">Annual Returns</span>
                  <span className="text-sm font-black font-mono text-[#55F085] block">{selectedOffer.annualReturns}</span>
                  <span className="text-[9px] text-[#55F085]/80 uppercase block">Compounding Potential</span>
                </div>
                <div className="p-3 rounded-2 bg-bg-elev border border-rule/50">
                  <span className="text-[10px] text-bone block uppercase mb-1">Risk Level</span>
                  <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full inline-block ${
                    selectedOffer.riskLevel === "Aggressive" ? "bg-red-950/40 text-red-400 border border-red-500/30" : "bg-yellow-950/40 text-yellow-400 border border-yellow-500/30"
                  }`}>
                    {selectedOffer.riskLevel}
                  </span>
                </div>
              </div>

              {/* Performance logs */}
              <div className="bg-bg-elev/40 border border-rule/50 p-4 rounded-2 space-y-3">
                <h5 className="text-[10px] text-bone block uppercase font-bold tracking-wider">Historical Returns Performance</h5>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-bg-base border border-rule/30 rounded-2">
                    <div className="text-bone text-[10px] mb-1">2021</div>
                    <div className="text-xs font-bold text-[#55F085] font-mono">📈 +8.0%</div>
                  </div>
                  <div className="p-2 bg-bg-base border border-rule/30 rounded-2">
                    <div className="text-bone text-[10px] mb-1">2022</div>
                    <div className="text-xs font-bold text-rose-400 font-mono">📉 -6.0%</div>
                  </div>
                  <div className="p-2 bg-bg-base border border-rule/30 rounded-2">
                    <div className="text-bone text-[10px] mb-1">2023</div>
                    <div className="text-xs font-bold text-[#55F085] font-mono">📈 +10.0%</div>
                  </div>
                </div>
              </div>

              {/* Context text panels */}
              <div className="space-y-4 text-xs pr-1 leading-relaxed text-bone">
                <div className="p-3 bg-bg-elev/20 border border-rule/30 rounded-2">
                  <h5 className="font-bold text-cream mb-1 text-[11px] uppercase tracking-wider">About this fund</h5>
                  <p>{selectedOffer.about}</p>
                </div>

                <div className="p-3 bg-bg-elev/20 border border-rule/30 rounded-2">
                  <h5 className="font-bold text-cream mb-1 text-[11px] uppercase tracking-wider">How you earn</h5>
                  <p>{selectedOffer.howYouEarn}</p>
                </div>

                <div className="p-3 bg-bg-elev/20 border border-rule/30 rounded-2">
                  <h5 className="font-bold text-cream mb-1 text-[11px] uppercase tracking-wider">Suitability</h5>
                  <p>{selectedOffer.suitability}</p>
                </div>

                <div className="p-3 bg-bg-elev/20 border border-rule/30 rounded-2">
                  <h5 className="font-bold text-cream mb-1 text-[11px] uppercase tracking-wider">Terms of use</h5>
                  <p className="italic text-[11px] text-bone/80">{selectedOffer.terms}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 5: INVEST FORM / EDIT INVESTMENT FORM */}
        {view === "invest-form" && (
          <motion.div 
            key="invest-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("offer-details")}
                className="w-8 h-8 rounded-full bg-rule/20 hover:bg-rule/40 text-cream flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-cream" />
              </button>
              <h2 className="text-sm font-bold text-cream tracking-tight">Pledge Capital Configuration</h2>
            </div>

            {/* Fund short overview */}
            <div className="p-3 rounded-2 bg-bg-elev border border-rule-strong flex items-center gap-2.5">
              <div className="text-xl">{selectedOffer.icon}</div>
              <div>
                <h4 className="text-xs font-bold text-cream leading-none">{selectedOffer.title}</h4>
                <span className="text-[9px] text-[#55F085] block font-mono">Min limit: ₦{selectedOffer.minInvestment.toLocaleString()}</span>
              </div>
            </div>

            {/* How much are you investing */}
            <div className="space-y-2">
              <label className="text-[10px] text-bone uppercase tracking-widest font-black block">How Much Are You Investing?</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-black text-[#55F085] font-mono">₦</span>
                <input 
                  type="number"
                  value={amountStr}
                  onChange={e => setAmountStr(e.target.value)}
                  className="w-full h-12 pl-9 pr-4 text-sm font-black font-mono bg-bg-base/70 border border-rule focus:border-[#55F085]/60 hover:border-rule/80 focus:ring-1 focus:ring-[#55F085]/20 rounded-2 text-cream outline-none"
                  placeholder="Enter amount eg. 10000"
                />
              </div>
              <div className="flex justify-between items-center text-[10px] sm:text-xs">
                <span className="text-bone">Minimum of ₦{selectedOffer.minInvestment.toLocaleString()}</span>
                <span className="text-[#55F085] font-bold">Available balance NGN: ₦{ngnBalance.toLocaleString()}</span>
              </div>
            </div>

            {/* Tenor Dropdown Selector */}
            <div className="space-y-2">
              <label className="text-[10px] text-bone uppercase tracking-widest font-black block">Investment Tenor Lockup</label>
              <div className="relative">
                <select 
                  value={tenor}
                  onChange={e => setTenor(e.target.value)}
                  className="w-full h-11 px-3 bg-bg-base/80 border border-rule focus:border-[#55F085]/60 rounded-2 text-cream text-xs outline-none appearance-none"
                >
                  <option value="1 Month">1 Month — 30% yield</option>
                  <option value="3 Months">3 Months — 32% yield</option>
                  <option value="6 Months">6 Months — 35% yield</option>
                  <option value="12 Months">12 Months — 40% yield</option>
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-bone/60 pointer-events-none text-xs">▼</div>
              </div>
              <span className="text-[10px] text-[#55F085] block leading-normal mt-1">★ Yield of {computedInterestRate}% will apply dynamically at lockup expiration.</span>
            </div>

            {/* Return yield summary preview */}
            <div className="p-3.5 rounded-2 bg-emerald-950/20 border border-[#55F085]/20 flex justify-between items-center text-xs">
              <span className="text-bone">Estimated Total Payout Return:</span>
              <span className="font-mono font-black text-[#55F085]">₦{computedProfit.toLocaleString()}</span>
            </div>

            {/* Add Participant block */}
            <div className="space-y-3 pt-2">
              <label className="text-[10px] text-bone uppercase tracking-widest font-black block">Add Co-investing Participants</label>
              
              <div className="space-y-2">
                {participants.map(p => (
                  <div key={p.id} className="p-3 bg-bg-elev border border-rule/50 rounded-2 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-[#55F085]/15 flex items-center justify-center text-[10px] text-[#55F085] font-bold uppercase">
                        {p.name.charAt(0)}
                      </div>
                      <span className="text-cream font-bold">@{p.name} {p.isMe && <span className="text-[9px] text-[#55F085] ml-1 bg-[#55F085]/10 px-1.5 py-0.2 rounded-pill font-mono">ME</span>}</span>
                    </div>
                    
                    {!p.isMe && (
                      <button 
                        onClick={() => handleRemoveParticipant(p.id)}
                        className="text-rose-400 hover:text-rose-300 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Username Input formulation */}
              <div className="space-y-2 pt-1 border-t border-rule/20">
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={newParticipant}
                    onChange={e => setNewParticipant(e.target.value)}
                    className="flex-1 h-10 px-3 bg-bg-base border border-rule focus:border-[#55F085]/50 rounded-2 text-xs text-cream placeholder:text-bone/50 outline-none"
                    placeholder="Enter participant username"
                  />
                  <button 
                    onClick={handleAddParticipant}
                    className="px-4 bg-[#55F085]/10 hover:bg-[#55F085]/20 border border-[#55F085]/40 text-[#55F085] h-10 rounded-2 text-xs font-bold transition-all flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
                <span className="text-[9px] text-bone block leading-snug">Invite friends to co-pledge. Payouts and locks will distribute uniformly dynamically based on total participants count.</span>
              </div>
            </div>

            {/* Confirm action button */}
            <div className="pt-4">
              <button 
                onClick={() => setView("summary")}
                disabled={parsedAmt <= 0 || parsedAmt > ngnBalance}
                className="w-full h-11 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 disabled:opacity-40 font-black uppercase text-xs tracking-wider rounded-2 transition-all flex items-center justify-center cursor-pointer"
              >
                Continue to verification
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW 5b: CAPITAL SUMMARY RECEIPT DOCK */}
        {view === "summary" && (
          <motion.div 
            key="summary"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("invest-form")}
                className="w-8 h-8 rounded-full bg-rule/20 hover:bg-rule/40 text-cream flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-cream" />
              </button>
              <h2 className="text-sm font-bold text-cream tracking-tight">Confirm Pledge Details</h2>
            </div>

            {/* Structural receipt box exactly like mockup */}
            <div className="p-5 rounded-3 border border-rule bg-bg-elev/90 space-y-4 shadow-xl">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#55F085] border-b border-rule/30 pb-2">Your Pledging Receipt</h3>
              
              <div className="space-y-2.5 text-xs text-bone">
                <div className="flex justify-between items-center">
                  <span>Investment Tier:</span>
                  <span className="text-cream font-bold font-display">{selectedOffer.title.split(" Income")[0]}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Tenure Pool:</span>
                  <span className="text-cream font-mono font-bold">{tenor}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Capital Pledged:</span>
                  <span className="text-cream font-mono font-black text-[#55F085]">₦{parsedAmt.toLocaleString()}.00</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Interest Yield APY:</span>
                  <span className="text-[#55F085] font-mono font-bold">{computedInterestRate}.00%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Est. Expected Profit:</span>
                  <span className="text-[#55F085] font-mono font-black text-sm">₦{estimatedEarnedPayout.toLocaleString()}.00</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Total Lockup Maturate:</span>
                  <span className="text-cream font-mono font-black">₦{computedProfit.toLocaleString()}.00</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Total Co-Partners:</span>
                  <span className="text-cream font-mono font-bold">{participants.length} users</span>
                </div>
              </div>

              {/* Participants listing inside receipt */}
              <div className="pt-3 border-t border-rule/30 space-y-2">
                <span className="text-[9px] text-[#55F085] uppercase tracking-wider block font-bold">Consensus Members</span>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {participants.map((p, idx) => (
                    <div key={p.id} className="flex justify-between text-[11px] bg-bg-base/60 p-2 rounded border border-rule/40 text-bone">
                      <span>{idx === 0 ? "Me (Lead Initiator)" : `Partner co-pledger ${idx}:`}</span>
                      <span className="text-cream font-mono font-bold">@{p.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions button */}
            <div className="space-y-3">
              <button 
                onClick={() => {
                  setPin([]);
                  setView("pin-pad");
                }}
                className="w-full h-12 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 font-black uppercase text-xs tracking-wider rounded-2 shadow-lg transition-all flex items-center justify-center cursor-pointer"
              >
                Continue to sign mandate
              </button>
              <button 
                onClick={() => setView("invest-form")}
                className="w-full text-center text-xs text-bone hover:text-cream underline"
              >
                Go back & adjust amount
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW 6: Live interactive Security Screen (TRANSACTION PIN) */}
        {view === "pin-pad" && (
          <motion.div 
            key="pin-pad"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6 max-w-sm mx-auto"
          >
            {/* Header */}
            <div className="flex justify-between items-center">
              <button 
                onClick={() => setView("summary")}
                className="w-8 h-8 rounded-full bg-rule/20 hover:bg-rule/40 text-cream flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-cream" />
              </button>
              <h2 className="text-sm font-bold text-cream">Transaction PIN Authorization</h2>
              <div className="w-8" /> {/* Balance */}
            </div>

            {/* Instruction mockup */}
            <div className="text-center space-y-1">
              <span className="text-xl">🔒</span>
              <p className="text-xs text-bone leading-normal">Enter your 4-digit security PIN to confirm ₦{parsedAmt.toLocaleString()} community investment in {selectedOffer.companyName}.</p>
            </div>

            {/* PIN boxes indicators exact as mockup */}
            <div className="flex justify-center gap-3 py-4">
              {[0, 1, 2, 3].map(index => (
                <div 
                  key={index}
                  className={`w-12 h-12 rounded-2 border flex items-center justify-center text-lg font-black transition-all ${
                    pin[index] ? "border-[#55F085] bg-[#55F085]/10 text-[#55F085]" : "border-rule bg-bg-elev/40 text-bone"
                  }`}
                >
                  {pin[index] ? "★" : ""}
                </div>
              ))}
            </div>

            {/* Forgot pin link */}
            <div className="text-center">
              <span className="text-[11px] text-[#55F085]/80 hover:text-[#55F085] cursor-pointer">Forgot transaction PIN?</span>
            </div>

            {/* Authentic custom keypad pad layout */}
            <div className="grid grid-cols-3 gap-y-3 gap-x-4 max-w-[280px] mx-auto pt-2">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(num => (
                <button 
                  key={num}
                  onClick={() => handleKeyPress(num)}
                  className="w-14 h-14 rounded-full bg-bg-elev/60 hover:bg-bg-elev border border-rule/30 text-cream text-lg font-black font-mono transition-all flex items-center justify-center"
                >
                  {num}
                </button>
              ))}
              
              {/* Backspace delete */}
              <button 
                onClick={handleBackspace}
                className="w-14 h-14 rounded-full bg-rose-950/25 hover:bg-rose-900/30 border border-rose-500/10 text-rose-400 text-lg transition-all flex items-center justify-center"
              >
                ⌫
              </button>

              {/* Zero */}
              <button 
                onClick={() => handleKeyPress("0")}
                className="w-14 h-14 rounded-full bg-bg-elev/60 hover:bg-bg-elev border border-rule/30 text-cream text-lg font-black font-mono transition-all flex items-center justify-center"
              >
                0
              </button>

              {/* Forward confirm key exactly like mock blue/purple play key but in green for Voltex theme! */}
              <button 
                onClick={handlePinSubmit}
                disabled={pin.length < 4}
                className="w-14 h-14 rounded-full bg-[#55F085] hover:bg-[#55F085]/90 disabled:opacity-45 text-bg-base text-lg transition-all flex items-center justify-center shadow-lg shadow-[#55F085]/20"
              >
                ➔
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW 8: SUCCESS PAGE ANIMATED SCREEN */}
        {view === "success" && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-8 space-y-6 max-w-sm mx-auto"
          >
            {/* Checked checkmark */}
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-emerald-950/40 border-2 border-[#55F085]/60 flex items-center justify-center text-3xl text-[#55F085] relative shadow-[0_0_20px_rgba(85,240,133,0.25)]">
                <Check className="w-8 h-8 text-[#55F085] stroke-[3px]" />
                <div className="absolute inset-x-0 inset-y-0 border border-[#55F085]/30 rounded-full animate-ping pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-black font-display text-cream tracking-tight">Investment Successful!</h3>
              <p className="text-xs text-bone leading-relaxed">
                Your community investment of <span className="font-mono text-cream font-bold">₦{parsedAmt.toLocaleString()}</span> in <span className="text-[#55F085] font-bold">{selectedOffer.title.split(" Income")[0]}</span> is fully executed and structurally bonded.
              </p>
            </div>

            {/* Quick summary overview */}
            <div className="p-4 rounded-2 bg-bg-elev border border-[#55F085]/20 text-xs text-left text-bone space-y-2">
              <div className="flex justify-between">
                <span>Contract ReferenceID:</span>
                <span className="text-cream font-mono font-bold uppercase">TX-{Math.floor(100000 + Math.random() * 900000)}-CIV</span>
              </div>
              <div className="flex justify-between">
                <span>Yield Lock APY:</span>
                <span className="text-[#55F085] font-mono font-bold">+{computedInterestRate}% guaranteed</span>
              </div>
              <div className="flex justify-between">
                <span>Maturity Yield Value:</span>
                <span className="text-cream font-mono font-bold">₦{computedProfit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Pledge Group members:</span>
                <span className="text-cream font-mono font-bold">{participants.length} consensus partners</span>
              </div>
            </div>

            {/* Options button */}
            <div className="pt-2 grid grid-cols-2 gap-3">
              <button 
                onClick={() => {
                  setAmountStr("10000");
                  setView("dashboard");
                }}
                className="h-10 border border-[#55F085] hover:bg-[#55F085]/10 text-[#55F085] text-xs font-black uppercase tracking-wider rounded-2 transition-all flex items-center justify-center cursor-pointer"
              >
                Back
              </button>
              <button 
                onClick={() => {
                  setAmountStr("10000");
                  setView("dashboard");
                }}
                className="h-10 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 text-xs font-black uppercase tracking-wider rounded-2 transition-all flex items-center justify-center cursor-pointer"
              >
                Go home
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW 9: ACTIVE INVESTMENT SPECIFICS & INTEREST HISTORY LIST */}
        {view === "active-details" && selectedActive && (
          <motion.div 
            key="active-details"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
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
                <h2 className="text-sm font-bold text-cream tracking-tight">Active Investment details</h2>
              </div>

              <span className="text-[9px] bg-[#55F085]/10 text-[#55F085] border border-[#55F085]/30 px-2 py-0.5 rounded-pill font-mono font-bold uppercase tracking-widest text-[9px]">Active Pledging</span>
            </div>

            {/* Profile asset card */}
            <div className="p-4 rounded-3 border border-rule bg-bg-elev/80 relative overflow-hidden space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2 bg-[#55F085]/10 flex items-center justify-center text-xl text-[#55F085]">
                  {selectedActive.icon}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-display text-cream leading-none">{selectedActive.title}</h3>
                  <span className="text-[10px] text-bone block uppercase">{selectedActive.companyName}</span>
                </div>
              </div>

              {/* Dynamic metrics grid precisely as screenshot */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-rule/30">
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">⏱️ Invested</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-cream">₦{selectedActive.invested.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">📈 Interest</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-[#55F085]">
                    ₦{(selectedActive.profit - selectedActive.invested).toLocaleString()} ({selectedActive.interestRate}%)
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">🎯 Expected Value</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-cream">₦{selectedActive.profit.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5 font-bold">💰 Received Daily</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-[#55F085]">₦{selectedActive.dailyReward.toLocaleString()}</span>
                </div>
              </div>

              {/* Group members */}
              <div className="pt-2">
                <span className="text-[9px] text-bone uppercase block mb-1">Consent participants</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedActive.participants.map(p => (
                    <span key={p} className="text-[9px] font-bold text-[#55F085] bg-[#55F085]/5 border border-[#55F085]/20 px-2 py-0.5 rounded-full">
                      @{p}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions row: Withdraw (cash bag) and More */}
              <div className="pt-2 grid grid-cols-2 gap-3">
                <button 
                  onClick={() => {
                    // Logic to withdraw active investment capital early, adding it back to wallet
                    const updatedAccounts = fiatAccounts.map(acc => {
                      if (acc.currency === "NGN") {
                        return { ...acc, balance: acc.balance + selectedActive.invested };
                      }
                      return acc;
                    });
                    
                    setActiveInvestments(activeInvestments.filter(i => i.id !== selectedActive.id));
                    onTransact(
                      updatedAccounts,
                      "Community Early Unlock",
                      `+₦${selectedActive.invested.toLocaleString()}`,
                      `Liquidated community pledge ${selectedActive.title} prior to maturity`
                    );
                    showToast(`Pledge liquidated! ₦${selectedActive.invested.toLocaleString()} has been swept back to your Naira Wallet account.`, "success");
                    setView("dashboard");
                  }}
                  className="h-10 bg-rose-950/20 text-rose-400 hover:bg-rose-950/40 border border-rose-500/20 text-xs font-black uppercase tracking-wider rounded-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <span>💸 Withdraw Early</span>
                </button>
                <button 
                  onClick={() => setView("dashboard")}
                  className="h-10 bg-transparent hover:bg-rule/20 border border-rule/50 text-cream text-xs font-bold rounded-2 uppercase transition-all flex items-center justify-center cursor-pointer"
                >
                  Manage More...
                </button>
              </div>
            </div>

            {/* History list */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-bone tracking-widest block">Accrual Receipts History</h4>
              
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {selectedActive.history.map((h, i) => (
                  <div 
                    key={i}
                    className="p-3 bg-bg-elev/40 border border-rule/30 rounded-2 flex justify-between items-center text-xs"
                  >
                    <div>
                      <span className="text-cream block font-bold font-display">{h.type} Accrual paid</span>
                      <span className="text-[10px] text-bone block font-mono">{h.date}</span>
                    </div>
                    <span className="font-mono text-[#55F085] font-black text-sm">{h.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW: INBOUND INVITATION SPECIFICS DETAIL */}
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
                <h2 className="text-sm font-bold text-cream tracking-tight">Co-Investment Invitation</h2>
              </div>
              <span className="text-[10px] bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2.5 py-1 rounded font-bold uppercase tracking-wider text-[9px] leading-none">Pending Action</span>
            </div>

            {/* Profile asset card */}
            <div className="p-4 rounded-3 border border-rule bg-bg-elev/80 relative overflow-hidden space-y-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2 bg-[#55F085]/10 flex items-center justify-center text-xl text-[#55F085]">
                  {selectedInvite.icon}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-display text-cream leading-none">{selectedInvite.title}</h3>
                  <span className="text-[10px] text-bone block uppercase">{selectedInvite.companyName}</span>
                </div>
              </div>

              {/* Invitation note from initiator */}
              <div className="p-3 bg-bg-base border border-rule/30 rounded-2 text-xs leading-relaxed text-bone italic">
                <span className="font-bold font-display text-[#55F085] not-italic block mb-0.5">💬 Message from @{selectedInvite.sender}:</span>
                "{selectedInvite.about || 'Join our group pledge contract to hit this corporate venture lock yield together!'}"
              </div>

              {/* Co-investing split calculations */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-rule/30">
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">⏱️ Your Required Share</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-[#55F085]">₦{selectedInvite.minInvestment.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">📦 Total Group Pool</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-cream">₦{selectedInvite.totalPoolAmount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">⌛ Lock Tenor</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-cream">{selectedInvite.tenor}</span>
                </div>
                <div>
                  <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5 font-bold font-display">📈 Approx Yield APY</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-[#55F085]">+{selectedInvite.approxMonthlyReturn}% monthly returns</span>
                </div>
              </div>

              {/* Split Consensus participants list */}
              <div className="space-y-1.5">
                <span className="text-[9px] text-bone uppercase tracking-widest block mb-0.5">Pledgers Consensus Partners</span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  <div className="flex justify-between text-xs bg-emerald-950/20 p-2.5 rounded border border-[#55F085]/20 text-[#55F085]">
                    <span className="font-semibold">🔒 You (Invitee: @Onyx124900)</span>
                    <span className="font-bold text-[10px] uppercase">Pending lock key</span>
                  </div>
                  {selectedInvite.participants.map((p: string, idx: number) => (
                    <div key={idx} className="flex justify-between text-xs bg-bg-base/50 p-2.5 rounded border border-rule/30 text-bone">
                      <span>✅ Co-partner (Lead: @{p})</span>
                      <span className="font-bold text-cream text-[10px] uppercase">Verified pledged</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Rows */}
              <div className="pt-2 grid grid-cols-2 gap-3">
                <button 
                  onClick={() => {
                    setInboundInvites(inboundInvites.filter(i => i.id !== selectedInvite.id));
                    showToast(`Declined co-investment invitation from @${selectedInvite.sender}`, "info");
                    setView("dashboard");
                  }}
                  className="h-10 bg-rose-950/25 text-rose-400 hover:bg-rose-950/40 border border-rose-500/20 text-xs font-black uppercase tracking-wider rounded-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  ✕ Decline Invite
                </button>
                <button 
                  onClick={() => {
                    // Accept invitation and pre-populate checkout summary!
                    // Let's find corresponding Offer
                    const correspondingOffer = offers.find(o => o.title.toLowerCase().startsWith(selectedInvite.title.toLowerCase().split(" ")[0])) || offers[0];
                    setSelectedOffer(correspondingOffer);
                    setAmountStr(String(selectedInvite.minInvestment));
                    setTenor(selectedInvite.tenor);
                    setParticipants([
                      { id: "me", name: "Onyx124900", isMe: true },
                      ...selectedInvite.participants.map((n: string) => ({ id: n, name: n, isMe: false }))
                    ]);
                    setActiveInviteSource(selectedInvite);
                    setView("summary");
                    showToast("Invitation terms verified. Confirming split pledge contract...", "success");
                  }}
                  className="h-10 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base text-xs font-black uppercase tracking-wider rounded-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  ✓ Accept & Co-Invest
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
