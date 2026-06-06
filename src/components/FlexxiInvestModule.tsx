import React, { useState, useEffect, useMemo } from "react";
import { 
  ArrowLeft, Info, Eye, EyeOff, ChevronRight, Check, Plus, Trash2, 
  Calendar, FileText, Sparkles, Building, Landmark, Flame, 
  Users, Wallet, ArrowUpRight, ArrowDownLeft, X, Smartphone, Play, AlertCircle, TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FlexxiInvestModuleProps {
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
  interestRate: number; // e.g. 18.5 for 18.5%
  profit: number; 
  dailyReward: number;
  tenor: string; // e.g. "3 Months"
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
  approxMonthlyReturn: number; 
  riskLevel: "Low" | "Moderate" | "Aggressive";
  annualReturns: string;
  about: string;
  howYouEarn: string;
  suitability: string;
  terms: string;
  icon: string;
}

export default function FlexxiInvestModule({ fiatAccounts, onTransact, showToast }: FlexxiInvestModuleProps) {
  // Screen views: "dashboard" | "onboarding" | "offers" | "offer-details" | "invest-form" | "summary" | "pin-pad" | "success" | "failed" | "active-details" | "invite-details"
  const [view, setView] = useState<
    "dashboard" | "onboarding" | "offers" | "offer-details" | "invest-form" | "summary" | "pin-pad" | "success" | "failed" | "active-details" | "invite-details"
  >("dashboard");

  // Load Naira (NGN) balances
  const ngnAccount = fiatAccounts.find(a => a.currency === "NGN") || { balance: 450200 };
  const ngnBalance = ngnAccount.balance;

  // Active portfolio state stored inside localStorage (preseeded matching heavy premium index sizes)
  const [activeInvestments, setActiveInvestments] = useState<ActiveInvestment[]>(() => {
    const saved = localStorage.getItem("finova_flexxi_investments");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [
      {
        id: "flx-act1",
        title: "Greenwood Agritech Yield Plan II",
        companyName: "Greenwood Agro International",
        invested: 1500000,
        interestRate: 18.5,
        profit: 1777500,
        dailyReward: 760,
        tenor: "6 Months",
        participants: ["You", "Merlin", "Musa"],
        icon: "🚜",
        history: [
          { date: "Today, 10:45 AM", amount: "+₦760", type: "Yield" },
          { date: "Yesterday, 12:00 PM", amount: "+₦760", type: "Yield" },
          { date: "02 Oct 2025", amount: "+₦760", type: "Yield" }
        ]
      },
      {
        id: "flx-act2",
        title: "EcoFlow Renewable Grid Pipeline",
        companyName: "EcoFlow International LLC",
        invested: 2400000,
        interestRate: 16.2,
        profit: 2788800,
        dailyReward: 1065,
        tenor: "1 Year",
        participants: ["You", "Kemi"],
        icon: "🔋",
        history: [
          { date: "Today, 09:30 AM", amount: "+₦1,065", type: "Yield" },
          { date: "Yesterday, 09:30 AM", amount: "+₦1,065", type: "Yield" }
        ]
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("finova_flexxi_investments", JSON.stringify(activeInvestments));
  }, [activeInvestments]);

  // Offers database
  const offers: Offer[] = [
    {
      id: "flx-off1",
      title: "Greenwood Agritech Yield Plan II",
      companyName: "Greenwood Agro International",
      minInvestment: 15000,
      targetSize: "₦50M",
      badges: ["AGTECH", "LOW RISK"],
      approxMonthlyReturn: 1.54,
      riskLevel: "Low",
      annualReturns: "18.50%",
      about: "Greenwood Agro opportunity fund aims to offer sustainable capital returns back to smallholder cooperatives. Profits are backed by commercial crops contracts in Northern Nigeria.",
      howYouEarn: "Returns compile from direct seasonal wholesales. Interest accrued translates to daily yield disbursements directly inside your active withdrawable Finova ledger.",
      suitability: "Highly suitable for conservative portfolios looking for guaranteed agricultural assets yields secure against typical inflation.",
      terms: "Managed by Greenwood Trust. Redeeming units before 120-day mark requires consensus authorization from joint co-signers.",
      icon: "🚜"
    },
    {
      id: "flx-off2",
      title: "Donova Petroleum Wholesales Pipeline I",
      companyName: "Donova Energy PLC",
      minInvestment: 50000,
      targetSize: "₦120M",
      badges: ["ENERGY", "STABLE INCOME"],
      approxMonthlyReturn: 1.75,
      riskLevel: "Moderate",
      annualReturns: "21.00%",
      about: "Provides expansion liquidity funding to energy downstream distribution vehicles. Fully backed by physically cleared petroleum tankers and refined fuel assets.",
      howYouEarn: "You acquire units representing physical fuel holds. Profits and yield reflect downstream energy spreads cleared on secondary markets.",
      suitability: "Designed for intermediate portfolios looking for raw commodities backing and high-interest cash flow.",
      terms: "Fully insured by Leadway Assurance. Redemption clearances occur at specified monthly cycles.",
      icon: "⛽"
    },
    {
      id: "flx-off3",
      title: "EcoFlow Renewable Grid Pipeline",
      companyName: "EcoFlow International LLC",
      minInvestment: 10000,
      targetSize: "₦35M",
      badges: ["SOLAR", "CLEANTECH"],
      approxMonthlyReturn: 1.35,
      riskLevel: "Low",
      annualReturns: "16.20%",
      about: "Clean solar grid leasing pipeline supplying clean energy storage to commercial warehouses in tech hubs across Lagos State.",
      howYouEarn: "Saves and investments acquire solar panels that generate active leasing rentals paid back symmetrically to co-investor nodes.",
      suitability: "Suited for green environmental advocates wanting fixed-income backing from physical infrastructure.",
      terms: "Guaranteed by eco-equity covenants. Zero tax caps apply.",
      icon: "🔋"
    }
  ];

  // Simulator configurations
  const [simulateNetworkError, setSimulateNetworkError] = useState(false);
  const [hideBalances, setHideBalances] = useState(false);

  // Invitation simulations
  const [inboundInvites, setInboundInvites] = useState<any[]>(() => {
    const saved = localStorage.getItem("finova_flexxi_invest_invites");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [
      {
        id: "flx-sh1",
        sender: "Femi Shodeinde",
        title: "Donova Petroleum Wholesales Pipeline I",
        companyName: "Donova Energy PLC",
        minInvestment: 50000,
        apy: 21.0,
        targetSize: "₦120M",
        riskLevel: "Moderate",
        icon: "⛽",
        about: "Hey partner! Let's pool together our liquid funds to participate in this Donova Downstream wholesale. Yield compiles at 21% APY!"
      }
    ];
  });

  const [selectedInvite, setSelectedInvite] = useState<any | null>(null);
  const [activeInviteSource, setActiveInviteSource] = useState<any | null>(null);

  useEffect(() => {
    localStorage.setItem("finova_flexxi_invest_invites", JSON.stringify(inboundInvites));
  }, [inboundInvites]);

  // Navigation states
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedActive, setSelectedActive] = useState<ActiveInvestment | null>(null);

  // Interactive Calculator Slider
  const [investAmountText, setInvestAmountText] = useState("");
  const currentInvestmentValue = parseFloat(investAmountText) || 10000;

  // Authorization Security state
  const [pin, setPin] = useState<number[]>([]);

  // Derived aggregates
  const totalAssetsInvested = activeInvestments.reduce((sum, a) => sum + a.invested, 0);
  const totalProfitEarned = activeInvestments.reduce((sum, a) => sum + (a.profit - a.invested), 0);

  // Return calculation hooks based on slider amount
  const calculatedReturns = useMemo(() => {
    if (!selectedOffer) return { daily: 0, monthly: 0, annual: 0 };
    const rate = parseFloat(selectedOffer.annualReturns) / 100;
    const annual = currentInvestmentValue * rate;
    const monthly = annual / 12;
    const daily = annual / 365;
    return {
      daily: Number(daily.toFixed(2)),
      monthly: Number(monthly.toFixed(2)),
      annual: Number(annual.toFixed(2))
    };
  }, [selectedOffer, currentInvestmentValue]);

  const handlePinKeyPress = (num: number) => {
    if (pin.length < 4) {
      setPin([...pin, num]);
    }
  };

  const handlePinBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  const executeInvestmentConfirm = () => {
    if (pin.length < 4) {
      showToast("Kindly complete your 4-digit transaction secret PIN.", "error");
      return;
    }

    if (simulateNetworkError) {
      setView("failed");
      return;
    }

    if (currentInvestmentValue > ngnBalance) {
      showToast("Insufficient Naira (₦) balance details inside your Checking Wallet!", "error");
      setView("failed");
      return;
    }

    if (!selectedOffer) return;

    const rateNum = parseFloat(selectedOffer.annualReturns);
    const addedProfit = currentInvestmentValue * (rateNum / 100);

    const newActive: ActiveInvestment = {
      id: "flx-active-inst-" + Date.now(),
      title: selectedOffer.title,
      companyName: selectedOffer.companyName,
      invested: currentInvestmentValue,
      interestRate: rateNum,
      profit: currentInvestmentValue + addedProfit,
      dailyReward: Number(((currentInvestmentValue * (rateNum / 100)) / 365).toFixed(2)),
      tenor: "6 Months",
      participants: activeInviteSource ? ["You", activeInviteSource.sender] : ["You"],
      icon: selectedOffer.icon,
      history: [
        {
          date: "Just Now",
          amount: `+₦${Number((currentInvestmentValue * (rateNum / 100) / 365).toFixed(2))}`,
          type: "Yield"
        }
      ]
    };

    // Charge checking account balances
    const updatedAccounts = fiatAccounts.map(a => {
      if (a.currency === "NGN") {
        return { ...a, balance: Number((a.balance - currentInvestmentValue).toFixed(2)) };
      }
      return a;
    });

    setActiveInvestments([newActive, ...activeInvestments]);

    if (activeInviteSource) {
      setInboundInvites(prev => prev.filter(i => i.id !== activeInviteSource.id));
      setActiveInviteSource(null);
    }

    onTransact(
      updatedAccounts,
      `Flexxi Pipeline: ${selectedOffer.companyName}`,
      `-₦${currentInvestmentValue.toLocaleString()}`,
      `Acquired fractional units inside active high-yield pipeline program "${selectedOffer.title}" at ${selectedOffer.annualReturns} APY.`
    );

    setView("success");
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
                title="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Flexxi Investments</h2>
            </div>

            {/* Premium Green Illustration banner */}
            <div className="rounded-3 p-5 bg-gradient-to-tr from-[#0e3020] to-[#121415] border border-[#55F085]/20 shadow-lg relative overflow-hidden flex items-center justify-between">
              <div className="space-y-1.5 z-10 max-w-[70%] text-left">
                <span className="text-[9px] uppercase tracking-widest text-[#55F085] font-mono font-bold block">Structural Investment Pipelines</span>
                <h3 className="text-base sm:text-lg font-black text-white tracking-wide">Dynamic Flexxi Portfolios</h3>
                <p className="text-white/80 text-[11px] sm:text-xs leading-relaxed">
                  Lock secure capital positions directly supporting real-world agriculture, storage energy, and logistics networks. Yields up to <span className="text-[#55F085] font-black">21.0% APY</span>.
                </p>
              </div>
              <div className="text-5xl select-none filter drop-shadow opacity-95">🚀</div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#55F085]/10 rounded-full blur-2xl" />
            </div>

            {/* Benefits detail board */}
            <div className="space-y-4">
              <div className="flex gap-4 p-3 rounded-2 bg-[#121415] border border-[#55F085]/10">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#55F085]/10 flex items-center justify-center text-[#55F085]">
                  <Landmark className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Tangible asset security backing</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    No algorithmic synthetic plays. Your capital is bonded to physical commodities holds clearing on physical downstream markets.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-3 rounded-2 bg-[#121415] border border-[#55F085]/10">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#55F085]/10 flex items-center justify-center text-[#55F085]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Micro-investment lower bounds</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    Start extremely small with as low as ₦10,000. Fractionalizing systems help you enjoy enterprise APY levels without huge overhead costs.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-3 rounded-2 bg-[#121415] border border-[#55F085]/10">
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#55F085]/10 flex items-center justify-center text-[#55F085]">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs sm:text-sm font-bold text-cream">Instant interest daily yields</h4>
                  <p className="text-[11px] text-bone leading-normal mt-0.5">
                    Withdraw compiled rewards anytime. You are fully liquid on earnings while your principal remains locked under secure escrow codes.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Bottom Button */}
            <div className="pt-2">
              <button
                onClick={() => setView("offers")}
                className="w-full h-12 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base font-black tracking-wider uppercase text-xs rounded-pill transition-all cursor-pointer flex items-center justify-center"
              >
                Explore Active Pipelines
              </button>
            </div>
          </motion.div>
        )}

        {/* 2. DYNAMIC INVESTMENT DASHBOARD SCREEN */}
        {view === "dashboard" && (
          <motion.div
            key="dashboard-screener"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">📈</span>
                <span className="text-lg font-bold text-cream tracking-tight">Flexxi Investments</span>
              </div>
              <button 
                onClick={() => setView("onboarding")}
                className="text-[10px] text-[#55F085] border border-[#55F085]/30 bg-[#55F085]/10 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider hover:bg-[#55F085]/20"
              >
                Learn Flexxi Flow
              </button>
            </div>

            {/* Locked asset summary board */}
            <div className="p-5 rounded-3 bg-gradient-to-br from-[#0c2317] to-[#121415] border border-[#55F085]/20 relative overflow-hidden text-left space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-bone text-xs">
                    <span>Total Invested Portfolio Holds</span>
                    <button 
                      onClick={() => setHideBalances(!hideBalances)} 
                      className="text-bone hover:text-cream cursor-pointer"
                    >
                      {hideBalances ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 animate-pulse" />}
                    </button>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-cream tracking-tight font-mono">
                    {hideBalances ? "₦ ••••••••" : `₦${totalAssetsInvested.toLocaleString()}`}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-[#55F085]/10 border border-[#55F085]/20 text-[#55F085] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Pipelines: {activeInvestments.length}
                  </span>
                </div>
              </div>

              {/* Quick totals columns */}
              <div className="grid grid-cols-2 gap-4 border-t border-rule-soft pt-3">
                <div>
                  <span className="text-[9.5px] uppercase tracking-wider text-bone block">Accrued Interest Balance</span>
                  <span className="text-sm font-bold text-[#55F085] font-mono">+₦{totalProfitEarned.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9.5px] uppercase tracking-wider text-bone block">Average Portfolio Return</span>
                  <span className="text-sm font-bold text-[#55F085] font-mono">18.35% APY</span>
                </div>
              </div>
            </div>

            {/* Sandbox Simulator tools */}
            <div className="p-3.5 bg-bg-base/30 border border-rule rounded-2 text-left text-xs space-y-3">
              <div className="space-y-0.5">
                <div className="font-bold text-cream flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-[#55F085]" />
                  <span>Interactive Flexxi Invest Simulator</span>
                </div>
                <div className="text-[11px] text-bone leading-normal">
                  Toggle sandboxed connectivity options or simulate live daily yield dividend updates instantly.
                </div>
              </div>

              <div className="flex gap-2 flex-wrap sm:flex-nowrap pt-1">
                <button
                  onClick={() => {
                    setSimulateNetworkError(!simulateNetworkError);
                    showToast(
                      `Operation error simulations: ${!simulateNetworkError ? "BLOCKED (FAILED)" : "NORMAL (SUCCESS)"}`,
                      "info"
                    );
                  }}
                  className={`text-[9.5px] font-black uppercase px-2 py-1 rounded border transition ${
                    simulateNetworkError 
                      ? "bg-rose-950/40 text-rose-400 border-rose-500/30" 
                      : "bg-[#55F085]/10 text-[#55F085] border-[#55F085]/20 hover:bg-[#55F085]/20"
                  }`}
                >
                  {simulateNetworkError ? "⚠️ Simulated Interruption ON" : "✅ Normal Sinks"}
                </button>

                <button
                  onClick={() => {
                    if (activeInvestments.length === 0) {
                      showToast("No active portfolio investments yet! Acquire units under Pipeline Offers.", "info");
                      return;
                    }
                    // Add profit yield to history
                    const addedAmt = 1250;
                    const updated = activeInvestments.map(inv => {
                      const computedProfit = inv.profit + addedAmt;
                      return {
                        ...inv,
                        profit: computedProfit,
                        history: [
                          {
                            date: "Just Now",
                            amount: `+₦${addedAmt.toLocaleString()}`,
                            type: "Interest Deposit"
                          },
                          ...inv.history
                        ]
                      };
                    });
                    setActiveInvestments(updated);
                    showToast("🎉 Disbursed simulated profit yield directly into all active portfolio contracts (₦1,250 each)!", "success");
                  }}
                  className="text-[9.5px] bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25 px-2 py-1 rounded font-black uppercase tracking-wider"
                >
                  ⚡ Trigger Daily Dividend Payout
                </button>
              </div>
            </div>

            {/* DYNAMIC PIPELINE INVITATIONS / OFFERS LINK */}
            <div className="p-4 rounded-3 bg-[#121415] border border-rule/55 text-left space-y-4" id="flexxi-invest-invitations">
              <div className="flex justify-between items-center border-b border-rule/30 pb-2.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="text-base text-[#55F085]">✉</span>
                  <span className="text-xs uppercase tracking-wider text-cream font-black">Dynamic Shared Investment Invites</span>
                </div>
                
                {/* Seed simulated invites */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const simId = "sim-act-key-" + Date.now();
                    const listCopy = [
                      {
                        id: simId,
                        sender: "Deji Adebayo",
                        title: "Greenwood Agritech Yield Plan II",
                        companyName: "Greenwood Agro International",
                        minInvestment: 15000,
                        apy: 18.5,
                        targetSize: "₦50M",
                        riskLevel: "Low",
                        icon: "🚜",
                        about: "Yo! Let's join forces on Greenwood Agro and split a slot 50/50. Real physical grain contracts cleared."
                      },
                      ...inboundInvites
                    ];
                    setInboundInvites(listCopy);
                    showToast("🔔 Received shared investment portal proposal from Deji Adebayo!", "info");
                  }}
                  className="text-[9px] font-black uppercase text-[#55F085] bg-[#55F085]/10 border border-[#55F085]/30 hover:bg-[#55F085]/20 px-2 py-0.5 rounded"
                >
                  + Simulate Shared Portal Invite
                </button>
              </div>

              {inboundInvites.length === 0 ? (
                <div className="text-center py-4 bg-bg-base/30 rounded-2 text-[11px] text-bone">
                  No pending co-investment invites. Create a simulated joint invite above!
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
                            <span className="text-[9px] uppercase tracking-wide bg-[#55F085]/10 text-[#55F085] px-1.5 py-0.2 rounded font-black">PROPOSAL: @{inv.sender}</span>
                            <span className="text-[9px] font-semibold text-amber-400 font-mono">{inv.apy}% APY Interest</span>
                          </div>
                          <span className="text-xs font-bold text-cream block mt-0.5 line-clamp-1">{inv.title}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setInboundInvites(inboundInvites.filter(i => i.id !== inv.id));
                            showToast(`Ignored joint investment request from @${inv.sender}.`, "info");
                          }}
                          className="w-7 h-7 bg-rose-950/30 hover:bg-rose-900/40 border border-rose-500/10 text-rose-400 font-bold rounded"
                          title="Ignore Invite"
                        >
                          ✕
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedInvite(inv);
                            const matchingOffer = offers.find(o => o.title.toLowerCase().includes(inv.title.toLowerCase().slice(0, 5))) || offers[0];
                            setSelectedOffer(matchingOffer);
                            setInvestAmountText(inv.minInvestment.toString());
                            setActiveInviteSource(inv);
                            setView("offer-details");
                          }}
                          className="h-7 px-3 text-[10px] uppercase font-black tracking-wider bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base rounded"
                        >
                          Joint Invest
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Portfolios breakdown list */}
            <div className="space-y-3 text-left">
              <span className="text-xs uppercase font-bold text-bone tracking-wide block">Active Portfolio Hold Nodes</span>
              {activeInvestments.map(act => (
                <div 
                  key={act.id} 
                  onClick={() => {
                    setSelectedActive(act);
                    setView("active-details");
                  }}
                  className="p-4 bg-[#121415] hover:bg-white/5 border border-rule/55 hover:border-[#55F085]/30 cursor-pointer rounded-3 transition space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{act.icon}</span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-semibold text-cream leading-tight">{act.title}</h4>
                        <span className="text-[10px] text-bone mt-0.5 block">{act.companyName}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-bone" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-rule/30 pt-3">
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-bone block">Holding Principal</span>
                      <span className="font-mono text-sm font-black text-cream">₦{act.invested.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-bone block">Target Settlement</span>
                      <span className="font-mono text-sm font-black text-[#55F085]">₦{act.profit.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA panel calling standard offers menu */}
            <div className="pt-2">
              <button
                onClick={() => setView("offers")}
                className="w-full h-12 bg-bg-elev hover:bg-[#55F085]/10 text-cream hover:text-[#55F085] border border-rule hover:border-[#55F085]/30 font-black tracking-wider uppercase text-xs rounded-pill transition"
              >
                + Browse High-Yield Structured Pipelines
              </button>
            </div>
          </motion.div>
        )}

        {/* 3. OFFERS SELECTION MENU */}
        {view === "offers" && (
          <motion.div
            key="offers-board"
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
              <h2 className="text-lg font-bold text-cream tracking-tight">Investment Opportunities</h2>
            </div>

            <p className="text-xs text-bone leading-normal">
              Select one of the validated green industrial pipelines below to lock cash and compile instant yields.
            </p>

            <div className="space-y-4">
              {offers.map(off => (
                <div
                  key={off.id}
                  onClick={() => {
                    setSelectedOffer(off);
                    setInvestAmountText(off.minInvestment.toString());
                    setView("offer-details");
                  }}
                  className="p-4 bg-[#121415] hover:bg-white/5 border border-rule/75 hover:border-[#55F085]/30 cursor-pointer rounded-3 transition flex items-start gap-4"
                >
                  <span className="text-3xl p-2.5 rounded bg-bg-base border border-rule">{off.icon}</span>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-cream group-hover:text-[#55F085] line-clamp-1">{off.title}</h4>
                        <span className="text-[10px] text-bone font-medium">{off.companyName}</span>
                      </div>
                      <span className="text-xs font-black font-mono text-[#55F085] whitespace-nowrap bg-[#55F085]/10 border border-[#55F085]/20 px-2 py-0.5 rounded">
                        {off.annualReturns} APY
                      </span>
                    </div>

                    <div className="flex gap-2.5 text-[9.5px]">
                      {off.badges.map(b => (
                        <span key={b} className="bg-bg-high text-bone border border-rule/50 px-2 py-0.2 rounded font-mono uppercase font-black tracking-wider">
                          {b}
                        </span>
                      ))}
                      <span className={`font-black uppercase tracking-wider font-mono ${
                        off.riskLevel === "Low" ? "text-[#55F085]" : off.riskLevel === "Moderate" ? "text-amber-400" : "text-rose-400"
                      }`}>
                        Risk: {off.riskLevel}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* 4. OFFER DETAILS CALCULATOR SLIDER */}
        {view === "offer-details" && selectedOffer && (
          <motion.div
            key="offers-detail-screener"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6 text-left"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView(activeInviteSource ? "dashboard" : "offers")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Opportunity details</h2>
            </div>

            <div className="p-4 rounded-3 bg-[#121415] border border-[#55F085]/15 space-y-4">
              <div className="flex items-center gap-3.5 border-b border-rule/35 pb-3">
                <span className="text-3xl filter drop-shadow">{selectedOffer.icon}</span>
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-[#55F085] font-black block font-mono">Structural Pipeline Opportunity</span>
                  <h3 className="text-sm font-bold text-cream leading-tight mt-0.5">{selectedOffer.title}</h3>
                </div>
              </div>

              {/* Dynamic projections returns board */}
              <div className="space-y-3 text-xs text-bone">
                <p className="text-[11px] leading-relaxed text-bone/90 font-medium">
                  {selectedOffer.about}
                </p>

                <div className="grid grid-cols-2 gap-4 border-t border-rule/25 pt-3">
                  <div>
                    <span className="text-[9.5px] uppercase tracking-wider text-bone block font-mono">Minimum capital Entry</span>
                    <span className="text-xs font-bold text-cream font-mono">₦{selectedOffer.minInvestment.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[9.5px] uppercase tracking-wider text-bone block font-mono">Target Pool size</span>
                    <span className="text-xs font-bold text-cream font-mono">{selectedOffer.targetSize}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* DYNAMIC CALCULATOR SLIDER SLAT WITH THE ICONIC GREEN BRAND COLOR */}
            <div className="p-4 bg-[#121415] border border-[#55F085]/15 rounded-3 space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-[#55F085] block">Returns Projection Yield Calculator</span>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-bone">Enter Investment capital:</span>
                  <div className="relative max-w-[140px]">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#55F085] font-black text-xs">₦</span>
                    <input
                      type="number"
                      value={investAmountText}
                      onChange={e => setInvestAmountText(e.target.value)}
                      placeholder={selectedOffer.minInvestment.toString()}
                      className="w-full h-8 pl-6 pr-2 bg-bg-base border border-rule rounded text-xs font-bold text-cream font-mono text-right focus:border-[#55F085]"
                    />
                  </div>
                </div>

                <input 
                  type="range" 
                  min={selectedOffer.minInvestment}
                  max="1000000" 
                  step="10000" 
                  value={currentInvestmentValue} 
                  onChange={e => setInvestAmountText(e.target.value)} 
                  className="w-full h-1.5 bg-bg-high rounded appearance-none cursor-pointer accent-[#55F085]" 
                />

                <div className="flex justify-between text-[9px] text-bone font-mono">
                  <span>Min: ₦{selectedOffer.minInvestment.toLocaleString()}</span>
                  <span>Max: ₦1,000,000</span>
                </div>
              </div>

              {/* Real-time slider calculations */}
              <div className="bg-bg-base/70 p-3 rounded-2 border border-rule-soft space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-bone">Estimated Daily Income:</span>
                  <span className="text-[#55F085] font-bold">+₦{calculatedReturns.daily.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bone">Estimated Monthly Income:</span>
                  <span className="text-[#55F085] font-bold">+₦{calculatedReturns.monthly.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-rule/30 pt-1.5 font-bold">
                  <span className="text-cream">Total Settlement yield APY ({selectedOffer.annualReturns}):</span>
                  <span className="text-[#55F085] font-black">+₦{calculatedReturns.annual.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Confirm action triggers */}
            <div className="pt-2">
              <button
                onClick={() => {
                  if (currentInvestmentValue < selectedOffer.minInvestment) {
                    showToast(`The minimum allocation bound on this portfolio is ₦${selectedOffer.minInvestment.toLocaleString()} NGN.`, "error");
                    return;
                  }
                  if (currentInvestmentValue > ngnBalance) {
                    showToast("Your liquid NGN holds are insufficient to fuel this pipeline slot.", "error");
                    return;
                  }
                  setView("summary");
                }}
                className="w-full h-11 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base text-xs font-black uppercase tracking-wider rounded-pill transition flex items-center justify-center gap-1 cursor-pointer"
              >
                Acquire Fractional Units
              </button>
            </div>
          </motion.div>
        )}

        {/* 5. CUSTODIAL TRANSACTION SUMMARY */}
        {view === "summary" && selectedOffer && (
          <motion.div
            key="pipeline-summary"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6 text-left"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setView("offer-details")}
                className="p-1.5 rounded-full hover:bg-white/10 text-bone hover:text-cream cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Settlement summary</h2>
            </div>

            <div className="p-5 rounded-3 bg-[#121415] border border-rule space-y-4">
              <div className="text-center pb-2 border-b border-rule/35">
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#55F085] font-black">Escrow Collateral Asset Contract</span>
                <h3 className="text-sm font-extrabold text-cream leading-tight mt-1">Acquiring Pipeline Units</h3>
              </div>

              <div className="space-y-3.5 text-xs text-bone font-mono">
                <div className="flex justify-between">
                  <span>Target Product:</span>
                  <span className="text-cream font-bold">{selectedOffer.title}</span>
                </div>
                <div className="flex justify-between">
                  <span>Investment Holder:</span>
                  <span className="text-cream">{selectedOffer.companyName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Principal Locked:</span>
                  <span className="text-[#55F085] font-bold">₦{currentInvestmentValue.toLocaleString()} NGN</span>
                </div>
                <div className="flex justify-between border-b border-rule/35 pb-3">
                  <span>Interest rate (Pre-tax):</span>
                  <span className="text-[#55F085] font-bold">{selectedOffer.annualReturns} APY</span>
                </div>

                <div className="flex justify-between">
                  <span>Debit Source account:</span>
                  <span className="text-cream">🇳🇬 Naira Checking (*8450)</span>
                </div>

                <div className="pt-2 bg-[#55F085]/5 p-3 rounded border border-[#55F085]/10 text-[11px] text-bone/90 leading-relaxed text-left normal-case">
                  🛡️ <strong className="text-cream font-mono">[BOND-LEDGER]</strong> By authorizing, you acknowledge fractional capital is locked for specified maturity terms. Instant daily compound harvests are cleared directly to liquid positions.
                </div>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                onClick={() => setView("offer-details")}
                className="flex-1 h-12 bg-[#121415] hover:bg-bg-elev border border-rule text-bone text-xs font-black uppercase rounded-pill transition"
              >
                Back to slider
              </button>
              <button
                onClick={() => {
                  setPin([]);
                  setView("pin-pad");
                }}
                className="flex-1 h-12 bg-[#55F085] hover:bg-[#55F085]/90 text-bg-base text-xs font-black uppercase rounded-pill transition"
              >
                Confirm Sinks
              </button>
            </div>
          </motion.div>
        )}

        {/* 6. PIN SECURITY AUTHORIZATION */}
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
              <h2 className="text-lg font-bold text-cream tracking-tight">Authorize Sinks</h2>
            </div>

            <p className="text-xs text-bone">
              Kindly input your 4-digit security code to authenticate this fractional pipeline hold.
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
                  className="h-14 bg-[#121415] hover:bg-[#202325] border border-rule/50 hover:border-[#55F085]/55 flex items-center justify-center rounded-full text-base font-bold text-cream select-none transition-all active:scale-95"
                >
                  {n}
                </button>
              ))}
              <div className="h-14 flex items-center justify-center rounded-full text-lg select-none">
                💡
              </div>
              <button
                onClick={() => handlePinKeyPress(0)}
                className="h-14 bg-[#121415] hover:bg-[#202325] border border-rule/50 hover:border-[#55F085]/35 flex items-center justify-center rounded-full text-base font-bold text-cream select-none transition-all active:scale-95"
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
                onClick={executeInvestmentConfirm}
                disabled={pin.length < 4}
                className="w-full h-12 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 font-black tracking-wider uppercase text-xs rounded-pill transition flex items-center justify-center cursor-pointer"
              >
                ✓ Sign Authorization
              </button>
            </div>
          </motion.div>
        )}

        {/* 7. SUCCESS SCREEN RECEIPT */}
        {view === "success" && selectedOffer && (
          <motion.div
            key="success-receipt"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 py-6"
          >
            <div className="w-16 h-16 rounded-full bg-[#55F085]/15 border border-[#55F085]/40 flex items-center justify-center mx-auto text-[#55F085] text-3xl shadow-[0_0_15px_rgba(85,240,133,0.2)] animate-pulse">
              ✓
            </div>

            <div className="space-y-1.5 animate-in fade-in slide-in-from-bottom-2 duration-150">
              <h2 className="text-xl font-black uppercase text-[#55F085] tracking-tight">Fractional asset acquired</h2>
              <p className="text-xs text-bone max-w-sm mx-auto">
                Your Escrow contract has been initialized successfully. Symmetrical returns accrue daily inside checking assets.
              </p>
            </div>

            <div className="bg-[#121415] border border-rule p-4 rounded text-left text-xs font-mono max-w-xs mx-auto space-y-2">
              <div className="text-[9px] uppercase tracking-wider text-[#55F085] border-b border-rule/35 pb-1">Custodial Receipt</div>
              <div className="flex justify-between">
                <span className="text-bone">Asset Name:</span>
                <span className="text-cream text-right font-sans truncate ml-2 max-w-[150px]">{selectedOffer.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bone">Principal:</span>
                <span className="text-cream">₦{currentInvestmentValue.toLocaleString()} NGN</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bone">Yield rate APY:</span>
                <span className="text-[#55F085] font-bold">{selectedOffer.annualReturns}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bone">Settlement ID:</span>
                <span className="text-cream">FLX-SETTL-{Math.floor(100000 + Math.random() * 900000)}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setView("dashboard")}
                className="w-full h-11 bg-[#55F085] text-bg-base hover:bg-[#55F085]/90 text-xs font-black uppercase tracking-wider rounded-pill transition"
              >
                Return to Portfolios
              </button>
            </div>
          </motion.div>
        )}

        {/* 8. FAILURE SCREEN RECEIPT */}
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
              <h2 className="text-lg font-bold text-rose-400 uppercase tracking-tight">Authorization Aborted</h2>
              <p className="text-xs text-bone max-w-sm mx-auto">
                Operation halted because of simulated physical server connection timeouts or insufficient Naira balances.
              </p>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => setView("summary")}
                className="flex-1 h-11 border border-rule hover:border-rule-strong text-cream text-xs font-black uppercase rounded-pill"
              >
                Retry
              </button>
              <button
                onClick={() => setView("dashboard")}
                className="flex-1 h-11 bg-rose-900 border border-transparent hover:bg-rose-805 text-xs font-black uppercase rounded-pill"
              >
                Discard
              </button>
            </div>
          </motion.div>
        )}

        {/* 9. ACTIVE INVESTMENT DETAILED HISTORY VIEWER */}
        {view === "active-details" && selectedActive && (
          <motion.div
            key="active-detailed-screener"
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
                title="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-cream tracking-tight">Portfolio Asset Hold</h2>
            </div>

            <div className="p-5 rounded-3 bg-[#121415] border border-rule text-center space-y-3 relative overflow-hidden">
              <span className="absolute top-3 right-3 text-[10px] font-bold text-[#55F085] bg-[#55F085]/10 px-2 py-0.5 rounded border border-[#55F085]/30">
                {selectedActive.interestRate}% APY
              </span>

              <div className="w-10 h-10 bg-[#55F085]/10 border border-[#55F085]/20 text-[#55F085] rounded-full flex items-center justify-center mx-auto mb-1">
                <Landmark className="w-5 h-5" />
              </div>

              <div>
                <h3 className="text-base font-bold text-cream">{selectedActive.title}</h3>
                <p className="text-[10px] text-bone mt-0.5">{selectedActive.companyName}</p>
              </div>

              {/* Status values */}
              <div className="grid grid-cols-2 gap-4 border-t border-rule/35 pt-4 text-left">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-bone block">Locked Principal</span>
                  <span className="font-mono text-sm font-black text-cream">₦{selectedActive.invested.toLocaleString()} NGN</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-bone block">Accrued Settlement</span>
                  <span className="font-mono text-sm font-black text-[#55F085]">₦{selectedActive.profit.toLocaleString()} NGN</span>
                </div>
              </div>
            </div>

            {/* History logs */}
            <div className="space-y-2">
              <span className="text-xs font-black uppercase text-bone tracking-wide block">Dynamic Returns Audit Ledger</span>
              <div className="space-y-2">
                {selectedActive.history.map((h, i) => (
                  <div key={i} className="p-3 bg-[#121415] border border-rule/50 rounded flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-cream block">{h.type} Collected</span>
                      <span className="text-[9.5px] text-bone font-mono uppercase text-stone-500">{h.date}</span>
                    </div>
                    <span className="font-mono font-black text-[#55F085]">{h.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
