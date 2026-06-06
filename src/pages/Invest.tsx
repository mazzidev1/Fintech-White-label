import React, { useState, useEffect, useMemo } from "react";
import { Card, Button, Input } from "../components/ui";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { 
  Search, TrendingUp, Star, DollarSign, Wallet2, ArrowRightLeft, 
  ShieldCheck, Gem, Users, Landmark, Percent, RefreshCw, Calculator, 
  ArrowUpRight, ArrowDownLeft, ChevronRight, Check, ArrowRight, HelpCircle
} from "lucide-react";
import { BiometricModal } from "../components/BiometricModal";
import CommunityInvestModule from "../components/CommunityInvestModule";
import CommunitySavingsModule from "../components/CommunitySavingsModule";
import FlexxiSavingsModule from "../components/FlexxiSavingsModule";
import FlexxiInvestModule from "../components/FlexxiInvestModule";
import { useToast } from "../components/Toast";
import { motion, AnimatePresence } from "motion/react";

// Comprehensive centralization of Exchange rates (relative to USD)
const CORE_RATES: { [key: string]: number } = {
  USD: 1.00,
  EUR: 0.92,
  GBP: 0.79,
  NGN: 1540.00,
  BTC: 0.000015,     // 1 BTC = $66,666.67
  ETH: 0.00029,      // 1 ETH = $3,448.28
  SOL: 0.0071,       // 1 SOL = $140.85
  AAPL: 0.0057,      // 1 AAPL = $175.44
  TSLA: 0.0048,      // 1 TSLA = $208.33
  NVDA: 0.00114,     // 1 NVDA = $877.19
  GOOGL: 0.0065,     // 1 GOOGL = $153.85
  MSFT: 0.0024       // 1 MSFT = $416.67
};

const SYMBOLS: { [key: string]: string } = {
  USD: "$", EUR: "€", GBP: "£", NGN: "₦", BTC: "₿", ETH: "Ξ", SOL: "SOL",
  AAPL: "AAPL", TSLA: "TSLA", NVDA: "NVDA", GOOGL: "GOOGL", MSFT: "MSFT"
};

// Realistic deterministic mock points generator based on seed/volatility/direction
function generateChartPoints(base: number, pointsCount: number, volatility = 0.015, trend = 0.001, seedValue = 0.5) {
  let price = base * (1 - volatility * (pointsCount / 2));
  const data = [];
  // simple pseudo-random generator with seed
  let cell = seedValue;
  const rand = () => {
    const x = Math.sin(cell++) * 10000;
    return x - Math.floor(x);
  };

  for (let i = 0; i < pointsCount; i++) {
    const r = rand();
    const change = (r - 0.48) * volatility + trend;
    price = price * (1 + change);
    data.push({
      time: i.toString(),
      price: Number(price.toFixed(2))
    });
  }
  return data;
}

const ensureRepaymentPlans = (loans: any[]) => {
  if (!loans) return [];
  return loans.map(l => {
    const monthlyAmt = Number(((l.borrowed * (1 + (l.apr / 100))) / l.duration).toFixed(2));
    
    // Recalculate status of installments based on total repaid
    let remainingPaid = l.repaid || 0;
    const plan = [];
    
    const baseDate = l.date === "Today" || !l.date ? new Date() : new Date(Date.parse(l.date) || Date.now());
    
    for (let i = 1; i <= l.duration; i++) {
      const dueDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + i, baseDate.getDate());
      let installmentStatus = "Pending";
      
      if (remainingPaid >= monthlyAmt) {
        installmentStatus = "Paid";
        remainingPaid -= monthlyAmt;
      } else if (remainingPaid > 0) {
        installmentStatus = "Partially Paid";
        remainingPaid = 0;
      }
      
      plan.push({
        num: i,
        dueDate: dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        amount: monthlyAmt,
        status: installmentStatus
      });
    }
    
    return {
      ...l,
      repaymentPlan: plan
    };
  });
};

export default function Invest() {
  const [activeTab, setActiveTab] = useState("Stocks");
  const { showToast } = useToast();

  // Load and synchronize user positions & fiat/crypto balances
  const [fiatBalance, setFiatBalance] = useState(8450.00); 
  const [fiatAccounts, setFiatAccounts] = useState<any[]>([]);
  const [investmentState, setInvestmentState] = useState<any>({
    stocks: { AAPL: 10.0, TSLA: 2.0, NVDA: 0.0, GOOGL: 0.0, MSFT: 0.0 },
    staking: { ETH: 2.0, SOL: 0.0, DOT: 0.0, ADA: 0.0 },
    stakingRewards: { ETH: 0.045, SOL: 0.0, DOT: 0.0, ADA: 0.0 },
    savingsBalance: 12045.50,
    savingsEarned: 45.20,
    coopBalance: 2500.00,
    coopPools: { vanguard: 2500.00, horizon: 0.0 },
    activeLoans: [
      { id: 1, borrowed: 5000.0, repaid: 420.30, apr: 4.5, duration: 12, collateral: "3.5 ETH Locked", date: "Oct 08, 2026" }
    ]
  });

  const [searchTerm, setSearchTerm] = useState("");

  // Load everything from localStorage nicely
  const reloadData = () => {
    // Balances
    const savedAccs = localStorage.getItem("finova_accounts");
    if (savedAccs) {
      try {
        const parsed = JSON.parse(savedAccs);
        setFiatAccounts(parsed);
        const usdAcc = parsed.find((a: any) => a.currency === "USD");
        if (usdAcc) setFiatBalance(usdAcc.balance);
      } catch (e) {}
    } else {
      const defaultAccs = [
        { id: "usd", currency: "USD", name: "US Dollar", symbol: "$", balance: 8450.00, color: "bg-green-500", type: "fiat", primary: true },
        { id: "eur", currency: "EUR", name: "Euro", symbol: "€", balance: 1240.50, color: "bg-blue-600", type: "fiat" },
        { id: "ngn", currency: "NGN", name: "Nigerian Naira", symbol: "₦", balance: 450200.00, color: "bg-emerald-600", type: "fiat" },
        { id: "btc", currency: "BTC", name: "Bitcoin", symbol: "₿", balance: 0.452, fiatValue: "$28,500.20", color: "bg-[#F7931A]", type: "crypto" },
        { id: "eth", currency: "ETH", name: "Ethereum", symbol: "Ξ", balance: 2.4, fiatValue: "$8,208.00", color: "bg-[#627EEA]", type: "crypto" },
        { id: "usdc", currency: "USDC", name: "USD Coin", symbol: "$", balance: 1500.00, fiatValue: "$1,500.00", color: "bg-[#2775CA]", type: "crypto" }
      ];
      localStorage.setItem("finova_accounts", JSON.stringify(defaultAccs));
      setFiatAccounts(defaultAccs);
    }

    // Investments Core Position State
    const savedInvest = localStorage.getItem("finova_investments_state");
    if (savedInvest) {
      try {
        const parsed = JSON.parse(savedInvest);
        if (parsed.activeLoans) {
          parsed.activeLoans = ensureRepaymentPlans(parsed.activeLoans);
        }
        setInvestmentState(parsed);
      } catch (e) {}
    } else {
      const stateWithRepayments = {
        ...investmentState,
        activeLoans: ensureRepaymentPlans(investmentState.activeLoans)
      };
      localStorage.setItem("finova_investments_state", JSON.stringify(stateWithRepayments));
      setInvestmentState(stateWithRepayments);
    }
  };

  useEffect(() => {
    reloadData();
    // listen to global storage updates
    window.addEventListener("storage", reloadData);
    return () => window.removeEventListener("storage", reloadData);
  }, []);

  const saveInvestmentState = (updated: any) => {
    localStorage.setItem("finova_investments_state", JSON.stringify(updated));
    setInvestmentState(updated);
  };

  const saveFiatAccounts = (updatedAccs: any[]) => {
    localStorage.setItem("finova_accounts", JSON.stringify(updatedAccs));
    setFiatAccounts(updatedAccs);
    const usd = updatedAccs.find(a => a.currency === "USD");
    if (usd) setFiatBalance(usd.balance);
    window.dispatchEvent(new Event("storage"));
  };

  // Helper to log transaction
  const logInvestmentTransaction = (type: string, title: string, amount: string, details: string, extra = {}) => {
    const saved = localStorage.getItem("finova_transactions");
    let txs = [];
    if (saved) {
      try {
        txs = JSON.parse(saved);
      } catch (e) {}
    }
    const newTx = {
      id: Date.now(),
      type,
      title,
      date: "Today, " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      amount,
      status: "Completed" as const,
      details,
      refId: "TX-" + Math.floor(1000000 + Math.random() * 9000000) + "-INV",
      ...extra
    };
    localStorage.setItem("finova_transactions", JSON.stringify([newTx, ...txs]));
  };

  // Active sub-asset select triggers
  const [selectedStock, setSelectedStock] = useState("AAPL");
  const [selectedStaking, setSelectedStaking] = useState("ETH");

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto pb-24 lg:pb-12 text-cream">
      {/* Page Title & Tab Selector */}
      <div className="flex flex-col gap-4 border-b border-rule/30 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-cream tracking-tight">Invest & Earn</h1>
          <p className="text-bone text-xs sm:text-sm mt-1">
            Grow your net worth with automated instruments, high-yield cooperatives, collateral loans, and custom indexes.
          </p>
        </div>
        <div className="overflow-x-auto w-full -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center bg-bg-elev border border-rule/80 rounded-pill p-1 whitespace-nowrap min-w-max max-w-fit">
            {["Stocks", "Crypto DEX", "Staking", "Loans", "Community Invest", "Community Savings", "Flexxi Investment", "Flexxi Savings"].map(t => (
              <button 
                key={t}
                onClick={() => {
                  setActiveTab(t);
                  setSearchTerm("");
                }}
                className={`px-4 py-1.5 rounded-pill text-xs sm:text-sm font-bold transition-all ${
                  activeTab === t ? 'bg-[#55F085]/15 text-[#55F085] border border-[#55F085]/30' : 'text-bone hover:text-cream border border-transparent'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Main interactive product display */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-4 sm:p-6 border-rule-strong bg-bg-elev/50 backdrop-blur-md relative min-h-[500px]">
            {activeTab === "Stocks" && (
              <StocksModule 
                selectedSym={selectedStock}
                fiatBalance={fiatBalance}
                fiatAccounts={fiatAccounts}
                positions={investmentState.stocks}
                onTransact={(newSymPositions, updatedAccounts, amountUSD, txProps) => {
                  const updatedState = { ...investmentState, stocks: newSymPositions };
                  saveInvestmentState(updatedState);
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction("stock", txProps.title, txProps.amountStr, txProps.details, {
                    sender: txProps.sender,
                    receiver: txProps.receiver
                  });
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Crypto DEX" && (
              <DexModule 
                fiatAccounts={fiatAccounts}
                onTransact={(updatedAccounts, swapTitle, amountStr, details, extraInfo) => {
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction("swap", swapTitle, amountStr, details, extraInfo);
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Staking" && (
              <StakingModule 
                selectedSym={selectedStaking}
                fiatAccounts={fiatAccounts}
                investmentState={investmentState}
                onTransact={(updatedStaking, updatedStakingRewards, updatedAccounts, txTitle, amountStr, details, extraInfo) => {
                  const updatedState = {
                    ...investmentState,
                    staking: updatedStaking,
                    stakingRewards: updatedStakingRewards
                  };
                  saveInvestmentState(updatedState);
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction("staking", txTitle, amountStr, details, extraInfo);
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Normal Savings" && (
              <NormalSavingsModule 
                fiatBalance={fiatBalance}
                fiatAccounts={fiatAccounts}
                savingsBalance={investmentState.savingsBalance}
                savingsEarned={investmentState.savingsEarned}
                onTransact={(newSavings, newEarned, updatedAccounts, isDeposit, amount) => {
                  const updatedState = {
                    ...investmentState,
                    savingsBalance: newSavings,
                    savingsEarned: newEarned
                  };
                  saveInvestmentState(updatedState);
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction(
                    "savings",
                    isDeposit ? "HYSA Deposit Initiated" : "HYSA Withdrawal Executed",
                    isDeposit ? `-$${amount.toLocaleString()}` : `+$${amount.toLocaleString()}`,
                    isDeposit ? `Deposit cash into High-Yield Savings Vault @ 5.20% APY` : `Sweep principal to USD Main Checking Account`,
                    { sender: isDeposit ? "USD Checking Balance" : "HYSA Savings Ledger", receiver: isDeposit ? "HYSA Savings Ledger" : "USD Checking Balance" }
                  );
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Co-op Savings" && (
              <CoopSavingsModule 
                fiatBalance={fiatBalance}
                fiatAccounts={fiatAccounts}
                coopBalance={investmentState.coopBalance}
                coopPools={investmentState.coopPools}
                onTransact={(newCoopTotal, newPools, updatedAccounts, poolTitle, amount, isJoin) => {
                  const updatedState = {
                    ...investmentState,
                    coopBalance: newCoopTotal,
                    coopPools: newPools
                  };
                  saveInvestmentState(updatedState);
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction(
                    "coop",
                    isJoin ? `Co-op Commitment: ${poolTitle}` : `Co-op Pool Settlement`,
                    isJoin ? `-$${amount.toLocaleString()}` : `+$${amount.toLocaleString()}`,
                    isJoin ? `Joined community cooperative liquidity capital lock-up` : `Matured liquidity pool payout + cooperative interest`,
                    { sender: isJoin ? "USD Checking Account" : "Co-op Reserve Node", receiver: isJoin ? "Co-op Reserve Node" : "USD Checking Account" }
                  );
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Loans" && (
              <LoansModule 
                fiatBalance={fiatBalance}
                fiatAccounts={fiatAccounts}
                activeLoans={investmentState.activeLoans}
                stocksPositions={investmentState.stocks}
                stakingPositions={investmentState.staking}
                onTransact={(updatedLoans, updatedAccounts, txTitle, amountStr, details, extraInfo) => {
                  const updatedState = {
                    ...investmentState,
                    activeLoans: updatedLoans
                  };
                  saveInvestmentState(updatedState);
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction("loan", txTitle, amountStr, details, extraInfo);
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Community Invest" && (
              <CommunityInvestModule 
                fiatAccounts={fiatAccounts}
                onTransact={(updatedAccounts, txTitle, amountStr, details, extraInfo) => {
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction("community-invest", txTitle, amountStr, details, extraInfo);
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Community Savings" && (
              <CommunitySavingsModule 
                fiatAccounts={fiatAccounts}
                onTransact={(updatedAccounts, txTitle, amountStr, details, extraInfo) => {
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction("community-savings", txTitle, amountStr, details, extraInfo);
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Flexxi Investment" && (
              <FlexxiInvestModule 
                fiatAccounts={fiatAccounts}
                onTransact={(updatedAccounts, txTitle, amountStr, details, extraInfo) => {
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction("flexxi-invest", txTitle, amountStr, details, extraInfo);
                }}
                showToast={showToast}
              />
            )}

            {activeTab === "Flexxi Savings" && (
              <FlexxiSavingsModule 
                fiatAccounts={fiatAccounts}
                onTransact={(updatedAccounts, txTitle, amountStr, details, extraInfo) => {
                  saveFiatAccounts(updatedAccounts);
                  logInvestmentTransaction("flexxi-savings", txTitle, amountStr, details, extraInfo);
                }}
                showToast={showToast}
              />
            )}
          </Card>
        </div>

        {/* Dynamic Contextual Directory & Converter tools */}
        <div className="space-y-6">
          {/* Active directory list & Watchlists */}
          <Card className="p-4 sm:p-6 border-rule/80 bg-bg-elev/40 backdrop-blur">
            <div className="relative mb-4">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-bone" />
              <Input 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder={`Search ${activeTab.toLowerCase()} assets...`} 
                className="pl-9 h-10 w-full bg-bg-base/70 border-rule focus:border-lime/50 text-cream placeholder:text-bone/50 text-xs sm:text-sm" 
              />
            </div>

            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs sm:text-sm font-bold text-cream tracking-tight">Your {activeTab} Holding Positions</h3>
              {activeTab === "Stocks" && <span className="text-[10px] bg-lime/10 text-lime px-2 py-0.5 rounded-full font-mono uppercase font-bold tracking-widest">Active Market</span>}
            </div>

            <div className="space-y-2 mt-2 max-h-56 overflow-y-auto pr-1">
              {activeTab === "Stocks" ? (
                <StocksDirectory 
                  filter={searchTerm}
                  positions={investmentState.stocks} 
                  selected={selectedStock}
                  onSelect={setSelectedStock}
                />
              ) : activeTab === "Crypto DEX" ? (
                <CryptoDexDirectory 
                  filter={searchTerm}
                  accounts={fiatAccounts}
                />
              ) : activeTab === "Staking" ? (
                <StakingDirectory 
                  filter={searchTerm}
                  staking={investmentState.staking}
                  selected={selectedStaking}
                  onSelect={setSelectedStaking}
                />
              ) : activeTab === "Normal Savings" ? (
                <div className="py-2 px-3 bg-bg-base/30 border border-rule/30 rounded-2 text-xs leading-relaxed text-bone">
                  <div className="flex justify-between font-bold text-cream mb-1">
                    <span>Main Savings Vault</span>
                    <span className="text-lime">5.20% APY</span>
                  </div>
                  <div>Liquid deposit. FDIC protection for uninvested fiat holds.</div>
                  <div className="mt-2 text-cream font-mono font-bold">Principal: ${investmentState.savingsBalance.toLocaleString()}</div>
                </div>
              ) : activeTab === "Co-op Savings" ? (
                <div className="py-2 px-3 bg-bg-base/30 border border-rule/30 rounded-2 text-xs space-y-1.5 text-bone">
                  <div className="flex justify-between font-semibold text-cream">
                    <span>Finova Vanguard</span>
                    <span className="text-lime">${investmentState.coopPools.vanguard.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-cream">
                    <span>Horizon Community</span>
                    <span className="text-lime">${investmentState.coopPools.horizon.toLocaleString()}</span>
                  </div>
                  <div className="text-[10px] text-lime font-bold mt-1 uppercase">★ Total Pools locked: ${(investmentState.coopPools.vanguard + investmentState.coopPools.horizon).toLocaleString()}</div>
                </div>
              ) : activeTab === "Community Invest" ? (
                <div className="py-2 px-3 bg-bg-base/30 border border-rule/30 rounded-2 text-xs leading-relaxed text-bone space-y-2">
                  <div className="flex justify-between font-bold text-cream">
                    <span>Voltex Shared Pools</span>
                    <span className="text-[#55F085]">Active Nodes</span>
                  </div>
                  <div>Fractional agricultural, real estate, and petrochemical contracts bonded symmetrically with trusted consensus partners.</div>
                  <div className="text-[10px] text-[#55F085] font-black uppercase">★ Outperforming classic market bounds</div>
                </div>
              ) : activeTab === "Community Savings" ? (
                <div className="py-2 px-3 bg-bg-base/30 border border-rule/30 rounded-2 text-xs leading-relaxed text-bone space-y-2">
                  <div className="flex justify-between font-bold text-cream">
                    <span>Escrow Goal Vaults</span>
                    <span className="text-[#55F085]">Symmetrical</span>
                  </div>
                  <div>Collaborative goal-setting and split-payment collections designed to keep all parties bonded symmetrically.</div>
                  <div className="text-[10px] text-[#55F085] font-black uppercase">★ Peer-validated consensus smart contract</div>
                </div>
              ) : activeTab === "Flexxi Investment" ? (
                <div className="py-2 px-3 bg-bg-base/30 border border-[#55F085]/20 rounded-2 text-xs leading-relaxed text-bone space-y-2">
                  <div className="flex justify-between font-bold text-cream">
                    <span>Flexxi Portfolio Nodes</span>
                    <span className="text-[#55F085]">Compounding</span>
                  </div>
                  <div>Direct physical-backed clearing options with high-yielding daily interest compound rates (16% to 21% APY).</div>
                  <div className="text-[10px] text-[#55F085] font-black uppercase">★ Promoted Green Investment Pool</div>
                </div>
              ) : activeTab === "Flexxi Savings" ? (
                <div className="py-2 px-3 bg-[#55F085]/5 border border-[#55F085]/20 rounded-2 text-xs leading-relaxed text-bone space-y-2">
                  <div className="flex justify-between font-bold text-cream">
                    <span>Flexxi Goal Ledgers</span>
                    <span className="text-[#55F085]">Daily APY</span>
                  </div>
                  <div>Locked target savings supporting custom recurring calendar schedules and cooperative joint accounts.</div>
                  <div className="text-[10px] text-[#55F085] font-black uppercase">★ Multi-currency Escrow Guard</div>
                </div>
              ) : (
                <div className="space-y-1 rounded-2 overflow-hidden">
                  {investmentState.activeLoans.map((l: any) => (
                    <div key={l.id} className="p-2.5 bg-bg-base/40 border border-rule/50 rounded-2 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-cream">
                        <span>Loan Approved</span>
                        <span className="text-rose-400 font-mono">${(l.borrowed - l.repaid).toLocaleString(undefined, { maximumFractionDigits: 2 })} left</span>
                      </div>
                      <div className="text-[10px] text-bone">Collateralized via: {l.collateral}</div>
                      <div className="text-[10px] text-lime">Interest accrued: {l.apr}% APR constant</div>
                    </div>
                  ))}
                  {investmentState.activeLoans.length === 0 && (
                    <div className="text-center py-4 text-xs text-bone">No active collateral lines.</div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ==========================================
      1. STOCKS INSTRUMENT VISUALIZER
========================================== */
interface StocksModuleProps {
  selectedSym: string;
  fiatBalance: number;
  fiatAccounts: any[];
  positions: any;
  onTransact: (newPositions: any, updatedAccounts: any[], amt: number, tx: any) => void;
  showToast: any;
}

const STOCKS_DB: { [key: string]: { name: string; tag: string; basePrice: number; color: string; desc: string } } = {
  AAPL: { name: "Apple Inc.", tag: "", basePrice: 175.24, color: "#999999", desc: "Premium computing and hardware infrastructure" },
  TSLA: { name: "Tesla Inc.", tag: "⚡", basePrice: 208.33, color: "#E82127", desc: "Autonomous electric vehicles & global clean energy grids" },
  NVDA: { name: "NVIDIA Corp.", tag: "⬡", basePrice: 877.19, color: "#76B900", desc: "Artificial intelligence acceleration hardware & tensor computing" },
  GOOGL: { name: "Alphabet Inc.", tag: "G", basePrice: 153.85, color: "#4285F4", desc: "Global search, neural engineering and cloud compute nodes" },
  MSFT: { name: "Microsoft Corp.", tag: "⊞", basePrice: 416.67, color: "#00A4EF", desc: "Enterprise software, cloud operations and OpenAI integration" }
};

function StocksModule({ selectedSym, fiatBalance, fiatAccounts, positions, onTransact, showToast }: StocksModuleProps) {
  const stock = STOCKS_DB[selectedSym] || STOCKS_DB.AAPL;
  const sharesOwned = positions[selectedSym] || 0;

  // Track dynamic real-time fluctuated price
  const [livePrices, setLivePrices] = useState<{ [key: string]: number }>({
    AAPL: 175.24, TSLA: 208.33, NVDA: 877.19, GOOGL: 153.85, MSFT: 416.67
  });

  const latestPrice = livePrices[selectedSym] || stock.basePrice;

  // Fluctuates selected stock 1D price dynamically every few seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setLivePrices(prev => {
        const delta = (Math.random() - 0.49) * 0.15; // slight positive bias
        const oldVal = prev[selectedSym] || stock.basePrice;
        return {
          ...prev,
          [selectedSym]: Number(Math.max(1, oldVal + delta).toFixed(2))
        };
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [selectedSym]);

  const [timeframe, setTimeframe] = useState<"1D" | "1W" | "1M" | "1Y">("1D");

  // Chart dataset based on selected symbol + timeframe
  const chartPoints = useMemo(() => {
    const pointsCount = timeframe === "1D" ? 12 : timeframe === "1W" ? 7 : timeframe === "1M" ? 30 : 12;
    const volatility = timeframe === "1D" ? 0.003 : timeframe === "1W" ? 0.015 : timeframe === "1M" ? 0.04 : 0.15;
    
    // Choose dynamic direction/trend depending on timeframe
    let trend = 0.0005;
    if (selectedSym === "NVDA") trend = 0.0028; // NVIDIA is extremely bullish
    if (selectedSym === "TSLA") trend = -0.0004; // Tesla is slightly correcting
    
    // Seed using ASCII code sum of symbol
    const asciiSum = selectedSym.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const seed = parseFloat("0." + asciiSum);
    
    const initialList = generateChartPoints(latestPrice, pointsCount, volatility, trend, seed);
    
    // Bind latest point perfectly to the live price!
    if (initialList.length > 0) {
      initialList[initialList.length - 1].price = latestPrice;
    }
    return initialList;
  }, [selectedSym, timeframe, latestPrice]);

  const priceFormatted = latestPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const positionValue = (sharesOwned * latestPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Watchlist Star Toggle
  const [watchlist, setWatchlist] = useState<string[]>(["AAPL", "NVDA"]);
  const toggleWatchlist = (sym: string) => {
    if (watchlist.includes(sym)) {
      setWatchlist(watchlist.filter(s => s !== sym));
      showToast(`Removed ${sym} from Watchlist`, "info");
    } else {
      setWatchlist([...watchlist, sym]);
      showToast(`Added ${sym} to Watchlist`, "success");
    }
  };

  // Trade Modal overlay states
  const [tradeAction, setTradeAction] = useState<"buy" | "sell" | null>(null);
  const [tradeAmount, setTradeAmount] = useState(""); // USD or Shares
  const [isUSDMode, setIsUSDMode] = useState(true); // true = raw USD, false = shares
  const [showBiometric, setShowBiometric] = useState(false);

  // Computed live stats for Modal
  const calculatedShares = useMemo(() => {
    if (!tradeAmount) return 0;
    const val = parseFloat(tradeAmount);
    if (isNaN(val) || val <= 0) return 0;
    return isUSDMode ? val / latestPrice : val;
  }, [tradeAmount, isUSDMode, latestPrice]);

  const calculatedUSD = useMemo(() => {
    if (!tradeAmount) return 0;
    const val = parseFloat(tradeAmount);
    if (isNaN(val) || val <= 0) return 0;
    return isUSDMode ? val : val * latestPrice;
  }, [tradeAmount, isUSDMode, latestPrice]);

  const handleExecutionSuccess = () => {
    if (tradeAction === "buy") {
      if (calculatedUSD > fiatBalance) {
        showToast("Insufficient USD balance to execute this market buy order.", "error");
        return;
      }
      
      // Save changes
      const newSymPositions = {
        ...positions,
        [selectedSym]: Number((sharesOwned + calculatedShares).toFixed(6))
      };
      const updatedAccounts = fiatAccounts.map((a: any) => {
        if (a.currency === "USD") {
          return { ...a, balance: Number((a.balance - calculatedUSD).toFixed(2)) };
        }
        return a;
      });

      onTransact(newSymPositions, updatedAccounts, calculatedUSD, {
        title: `Bought ${selectedSym} Shares`,
        amountStr: `-$${calculatedUSD.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        details: `Market execution buy of ${calculatedShares.toFixed(4)} shares of ${selectedSym} at market rate of $${latestPrice.toFixed(2)}/share`,
        sender: "USD Account Main Balance",
        receiver: "NASDAQ Securities Brokerage"
      });

      showToast(`Successfully purchased ${calculatedShares.toFixed(4)} shares of ${selectedSym}`, "success");
    } else if (tradeAction === "sell") {
      if (calculatedShares > sharesOwned) {
        showToast(`Insufficient share position. You only own ${sharesOwned} shares of ${selectedSym}.`, "error");
        return;
      }

      const newSymPositions = {
        ...positions,
        [selectedSym]: Number(Math.max(0, sharesOwned - calculatedShares).toFixed(6))
      };
      const updatedAccounts = fiatAccounts.map((a: any) => {
        if (a.currency === "USD") {
          return { ...a, balance: Number((a.balance + calculatedUSD).toFixed(2)) };
        }
        return a;
      });

      onTransact(newSymPositions, updatedAccounts, calculatedUSD, {
        title: `Sold ${selectedSym} Shares`,
        amountStr: `+$${calculatedUSD.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        details: `Market execution sell of ${calculatedShares.toFixed(4)} shares of ${selectedSym} at market rate of $${latestPrice.toFixed(2)}/share`,
        sender: "NASDAQ Securities Floor",
        receiver: "USD Account Main Balance"
      });

      showToast(`Successfully liquidated ${calculatedShares.toFixed(4)} shares of ${selectedSym}`, "success");
    }
    setTradeAction(null);
    setTradeAmount("");
  };

  return (
    <div className="space-y-6">
      {/* Stock Identity Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2 bg-gradient-to-br from-bg-elev to-rule flex items-center justify-center border border-rule/50">
            <span className="text-cream font-black font-display text-lg">{stock.tag}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold font-display text-cream leading-tight">{stock.name}</h2>
            <div className="text-xs text-bone font-mono flex items-center gap-2 mt-0.5">
              <span>NASDAQ: {selectedSym}</span>
              <span className="text-[10px] bg-rule-soft px-1.5 py-0.2 rounded text-cream">{stock.desc}</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => toggleWatchlist(selectedSym)}
          className="w-9 h-9 border border-rule/60 bg-bg-base/40 hover:bg-rule/40 rounded-full flex items-center justify-center transition-colors text-bone hover:text-cream"
        >
          <Star className={`w-4 h-4 ${watchlist.includes(selectedSym) ? "text-[#55F085]" : ""}`} fill={watchlist.includes(selectedSym) ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Main Stock Rates */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-3 rounded-2 bg-bg-base/30 p-4 border border-rule/30">
        <div>
          <div className="text-xs text-bone uppercase tracking-wider font-semibold">Latest Market Value</div>
          <div className="text-3xl sm:text-4xl font-display font-black text-cream tabular-nums mt-1">${priceFormatted}</div>
          <div className="text-xs text-[#55F085] flex items-center gap-1.5 mt-1 font-bold">
            <TrendingUp className="w-3.5 h-3.5" /> +$2.14 (+1.22%) Today
            <span className="w-1.5 h-1.5 bg-[#55F085] rounded-full animate-ping" />
          </div>
        </div>

        <div className="text-sm font-semibold border-t sm:border-t-0 sm:border-l border-rule/30 pt-3 sm:pt-0 sm:pl-4">
          <div className="text-xs text-bone">Your Position</div>
          <div className="text-cream mt-0.5 tabular-nums text-lg font-bold">{sharesOwned.toFixed(2)} Shares</div>
          <div className="text-xs text-lime font-mono mt-0.5">${positionValue} value</div>
        </div>
      </div>

      {/* timescale tabs & Graph */}
      <div className="space-y-4">
        <div className="flex justify-between items-center bg-bg-base/40 p-1 rounded-2 border border-rule/30">
          <span className="text-[10px] text-bone font-bold uppercase pl-2 tracking-wider">Historical performance Index</span>
          <div className="flex items-center gap-1">
            {["1D", "1W", "1M", "1Y"].map((tf: any) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 text-[10px] font-bold rounded-1 transition-all ${
                  timeframe === tf ? "bg-rule text-[#55F085]" : "text-bone hover:text-cream"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Recharts Chart Area */}
        <div className="h-[210px] w-full bg-bg-base/15 rounded-3 p-2 relative">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartPoints} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <XAxis dataKey="time" hide />
              <YAxis domain={['auto', 'auto']} hide />
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#55F085" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#55F085" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0d0d0f",
                  border: "1px solid var(--color-rule)",
                  borderRadius: "8px",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
                }}
                labelStyle={{ display: "none" }}
                itemStyle={{ color: "#ffffff", fontFamily: "var(--font-mono)", fontSize: "11px" }}
                formatter={(val: number) => [`$${val.toLocaleString()}`, "Rate"]}
              />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke="#55F085" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#chartGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trading Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => setTradeAction("buy")}
          className="h-11 rounded-2 font-bold text-xs bg-[#008751] hover:bg-[#008751]/90 shadow-[0_2px_0_#005a36] text-white transition-all transform active:translate-y-0.5"
        >
          Buy {selectedSym}
        </button>
        <button 
          onClick={() => setTradeAction("sell")}
          disabled={sharesOwned <= 0}
          className={`h-11 rounded-2 font-bold text-xs text-white transition-all ${
            sharesOwned > 0 
              ? "bg-[#D24326] hover:bg-[#D24326]/90 shadow-[0_2px_0_#982611] transform active:translate-y-0.5" 
              : "bg-rule/40 opacity-45 cursor-not-allowed"
          }`}
        >
          Sell {selectedSym}
        </button>
      </div>

      {/* Trade execution form converted to floating popup overlay centered on the screen */}
      <AnimatePresence>
        {tradeAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div 
              className="absolute inset-0 cursor-pointer" 
              onClick={() => {
                setTradeAction(null);
                setTradeAmount("");
              }}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative z-10 w-full max-w-md bg-[#121316] border border-rule/80 rounded-3 p-6 space-y-4 shadow-2xl text-left"
            >
              <div className="flex justify-between items-center pb-2 border-b border-rule/30">
                <h4 className="text-xs sm:text-sm font-black uppercase text-cream tracking-wider flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-lime" />
                  Place {tradeAction === "buy" ? "Market Buy" : "Market Sell"} Order
                </h4>
                <button 
                  onClick={() => {
                    setTradeAction(null);
                    setTradeAmount("");
                  }}
                  className="text-xs text-bone hover:text-cream underline font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-bone uppercase tracking-wider font-semibold block mb-1">Set Transaction Mode</label>
                  <div className="flex bg-bg-base rounded-2 p-0.5 border border-rule">
                    <button 
                      type="button"
                      onClick={() => {
                        setIsUSDMode(true);
                        setTradeAmount("");
                      }} 
                      className={`flex-1 text-[10px] py-1.5 font-bold rounded ${isUSDMode ? "bg-rule text-cream" : "text-bone"}`}
                    >
                      By USD Cash
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsUSDMode(false);
                        setTradeAmount("");
                      }} 
                      className={`flex-1 text-[10px] py-1.5 font-bold rounded ${!isUSDMode ? "bg-rule text-cream" : "text-bone"}`}
                    >
                      By Shares
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-bone uppercase tracking-wider font-semibold block mb-1">
                    Amount to {tradeAction === "buy" ? "Spend" : "Liquidate"}
                  </label>
                  <div className="relative">
                    <Input 
                      value={tradeAmount}
                      onChange={e => setTradeAmount(e.target.value)}
                      placeholder={isUSDMode ? "$0.00" : "0.0 Shares"}
                      type="number"
                      className="bg-bg-base border-rule text-xs sm:text-sm h-9 pr-6"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-bone">
                      {isUSDMode ? "USD" : "UNIT"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic computed calculations preview block */}
              {parseFloat(tradeAmount) > 0 && (
                <div className="p-3 bg-bg-base/50 rounded-2 border border-rule/30 space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-bone">Estimated Rate:</span>
                    <span className="text-cream font-mono">$ {latestPrice.toFixed(2)} per share</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-bone">{isUSDMode ? "Equity Gained:" : "Cash Value Received:"}</span>
                    <span className="text-lime font-mono font-bold">
                      {isUSDMode ? `${calculatedShares.toFixed(6)} Shares` : `$${calculatedUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-bone">Estimated Brokerage Fee:</span>
                    <span className="text-[#55F085] font-black uppercase text-[10px]">Free ($0.00)</span>
                  </div>
                  
                  <div className="border-t border-rule/30 pt-2 mt-2 flex justify-between items-center font-bold">
                    <span className="text-cream">Total Wallet Impact:</span>
                    <span className={`${tradeAction === "buy" ? "text-rose-400" : "text-[#55F085]"} font-mono`}>
                      {tradeAction === "buy" ? `-$${calculatedUSD.toLocaleString()}` : `+$${calculatedUSD.toLocaleString()}`}
                    </span>
                  </div>
                  
                  {tradeAction === "buy" && calculatedUSD > fiatBalance && (
                    <div className="text-[10px] text-rose-400 font-bold bg-rose-400/5 p-1 rounded mt-2 text-center">
                      ⚠ Error: Requested spend exceeds available USD balance (${fiatBalance.toLocaleString()})
                    </div>
                  )}
                </div>
              )}

              <Button 
                onClick={() => setShowBiometric(true)}
                disabled={!tradeAmount || parseFloat(tradeAmount) <= 0 || (tradeAction === "buy" && calculatedUSD > fiatBalance) || (tradeAction === "sell" && calculatedShares > sharesOwned)}
                className={`w-full py-2.5 text-xs font-bold leading-none ${
                  tradeAction === "buy" ? "bg-[#008751] hover:bg-[#008751]" : "bg-[#D24326] hover:bg-[#D24326]"
                }`}
              >
                Authorize Trade execution
              </Button>
              
              <BiometricModal 
                isOpen={showBiometric} 
                onClose={() => setShowBiometric(false)} 
                onSuccess={handleExecutionSuccess} 
                actionText={`Authorize Secure Stock ${tradeAction === "buy" ? "Purchase" : "Liquidation"}`} 
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================
      2. DEX BLOCK (SWAP FLOW)
========================================== */
interface DexModuleProps {
  fiatAccounts: any[];
  onTransact: (updatedAccounts: any[], title: string, amountStr: string, details: string, extra: any) => void;
  showToast: any;
}

const TOKEN_START_PRICES: { [key: string]: number } = {
  ETH: 3448.28, BTC: 66666.67, SOL: 140.85, USDC: 1.00
};

function DexModule({ fiatAccounts, onTransact, showToast }: DexModuleProps) {
  const [payToken, setPayToken] = useState("ETH");
  const [receiveToken, setReceiveToken] = useState("USDC");
  const [payAmount, setPayAmount] = useState("0.5");
  const [slippage, setSlippage] = useState("0.5");
  const [showBio, setShowBio] = useState(false);

  // Dynamic values loaded from real logged accounts matching crypto tickers
  const payBalanceItem = fiatAccounts.find(a => a.currency === payToken.toUpperCase());
  const payBalance = payBalanceItem ? payBalanceItem.balance : 0.00;

  const receiveBalanceItem = fiatAccounts.find(a => a.currency === receiveToken.toUpperCase());
  const receiveBalance = receiveBalanceItem ? receiveBalanceItem.balance : 0.00;

  const calculatedReceiveVal = useMemo(() => {
    if (!payAmount || isNaN(parseFloat(payAmount)) || parseFloat(payAmount) <= 0) return 0;
    const input = parseFloat(payAmount);
    
    // convert to USD representation first
    const payRateUSD = TOKEN_START_PRICES[payToken] || 1.00;
    const receiveRateUSD = TOKEN_START_PRICES[receiveToken] || 1.00;

    const usdTotal = input * payRateUSD;
    return usdTotal / receiveRateUSD;
  }, [payAmount, payToken, receiveToken]);

  const handleSwapExecute = () => {
    const input = parseFloat(payAmount);
    if (isNaN(input) || input <= 0) {
      showToast("Please specify a positive token payment volume.", "error");
      return;
    }

    if (input > payBalance) {
      showToast(`Insufficient core wallet balance in ${payToken}. Available: ${payBalance} ${payToken}`, "error");
      return;
    }

    if (payToken === receiveToken) {
      showToast("DEX requires distinct payout and receipt tokens.", "error");
      return;
    }

    // Deduct pay and add receive wallets
    const updatedAccounts = fiatAccounts.map((a: any) => {
      if (a.currency === payToken.toUpperCase()) {
        return { ...a, balance: Number((a.balance - input).toFixed(6)) };
      }
      if (a.currency === receiveToken.toUpperCase()) {
        return { ...a, balance: Number((a.balance + calculatedReceiveVal).toFixed(6)) };
      }
      return a;
    });

    const detailsText = `Swapped ${input} ${payToken} to ${calculatedReceiveVal.toFixed(6)} ${receiveToken} inside secure non-custodial wallet routing ledger`;
    onTransact(
      updatedAccounts,
      "DEX Crypto Swap Executed",
      `-${input} ${payToken}`,
      detailsText,
      {
        fee: "0.0012 ETH Gas",
        network: `${payToken} L1 Smart Route Gateway`,
        sender: `Wallet Node (${payToken})`,
        receiver: `Swapped Pool (${receiveToken})`
      }
    );

    showToast(`DEX Aggregator routed swap successfully!`, "success");
    setPayAmount("");
  };

  return (
    <div className="animate-in fade-in duration-200 flex flex-col justify-center max-w-md mx-auto my-4 space-y-4">
      <div className="text-center">
        <h2 className="text-xl sm:text-2xl font-display font-bold text-cream mb-1">Instant Wallet DEX Swap</h2>
        <p className="text-bone text-xs leading-relaxed">
          Bridge and trade major crypto pairs through decentralized aggregation paths directly inside your locked ledger. Zero custom deposit required.
        </p>
      </div>

      <div className="space-y-3 pt-2">
        {/* PAYING FROM SECTION */}
        <div className="bg-bg-base/70 border border-rule rounded-3 p-4">
          <div className="text-[10px] text-bone font-semibold mb-2 flex justify-between uppercase">
            <span>You Swap Out</span>
            <span>Wallet Available: {payBalance} {payToken}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <input 
              type="number" 
              value={payAmount} 
              onChange={e => setPayAmount(e.target.value)}
              className="bg-transparent text-2xl sm:text-3xl font-bold text-cream outline-none w-1/2 font-mono" 
            />
            {/* Custom Interactive Token Picker */}
            <div className="flex bg-rule-soft/50 rounded-pill p-1 border border-rule/50">
              {["ETH", "BTC", "USDC"].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPayToken(t)}
                  className={`px-3 py-1 rounded-pill text-[10px] font-bold ${
                    payToken === t ? "bg-rule text-[#55F085]" : "text-bone hover:text-cream"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="text-[10px] text-bone font-mono mt-1 pt-1.5 border-t border-rule/20 flex justify-between">
            <span>Est. USD Premium:</span>
            <span>~ ${(parseFloat(payAmount || "0") * (TOKEN_START_PRICES[payToken] || 1)).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* SWAP FLOW ACCENT BUTTON */}
        <div className="flex justify-center -my-2.5 z-10 relative">
          <button 
            type="button"
            onClick={() => {
              const temp = payToken;
              setPayToken(receiveToken);
              setReceiveToken(temp);
            }}
            className="w-8 h-8 rounded-full bg-rule border-2 border-rule-strong hover:border-[#55F085] flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95"
            title="Symmetrical Swap"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-lime rotate-90" />
          </button>
        </div>

        {/* RECEIVING TO SECTION */}
        <div className="bg-bg-base/70 border border-rule rounded-3 p-4">
          <div className="text-[10px] text-bone font-semibold mb-2 flex justify-between uppercase">
            <span>You Receive (Estimated)</span>
            <span>Wallet Balance: {receiveBalance} {receiveToken}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <input 
              type="text" 
              value={calculatedReceiveVal > 0 ? calculatedReceiveVal.toFixed(6) : "0.00"} 
              className="bg-transparent text-2xl sm:text-3xl font-bold text-cream outline-none w-1/2 font-mono" 
              readOnly 
            />
            {/* Custom Interactive Token Picker */}
            <div className="flex bg-rule-soft/50 rounded-pill p-1 border border-rule/50">
              {["USDC", "ETH", "BTC"].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setReceiveToken(t)}
                  className={`px-3 py-1 rounded-pill text-[10px] font-bold ${
                    receiveToken === t ? "bg-rule text-[#55F085]" : "text-bone hover:text-cream"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="text-[10px] text-bone font-mono mt-1 pt-1.5 border-t border-rule/20 flex justify-between">
            <span>Price Impact:</span>
            <span className="text-[#55F085]">-0.01% (Aggregator optimal)</span>
          </div>
        </div>
      </div>

      {/* Dynamic Slippage selection */}
      <div className="bg-bg-base/20 border border-rule/30 rounded-2 p-3 space-y-2 text-xs">
        <div className="flex justify-between items-center text-[10px] text-bone font-bold uppercase">
          <span>Max Slippage Limit</span>
          <span className="text-lime">{slippage}% allowance</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {["0.1", "0.5", "1.0", "3.0"].map((v: string) => (
            <button
              key={v}
              type="button"
              onClick={() => setSlippage(v)}
              className={`py-1 text-[10px] font-bold rounded border ${
                slippage === v ? "border-[#55F085] bg-[#55F085]/5 text-cream" : "border-rule text-bone hover:border-rule-strong"
              }`}
            >
              {v}%
            </button>
          ))}
        </div>
      </div>

      <Button 
        onClick={() => {
          if (payToken === receiveToken) {
            showToast("Payout and Receipt tokens must be distinct.", "error");
            return;
          }
          if (parseFloat(payAmount) > payBalance) {
            showToast("Balance insufficient to sweep swap volume.", "error");
            return;
          }
          setShowBio(true);
        }}
        disabled={!payAmount || parseFloat(payAmount) <= 0 || payToken === receiveToken || parseFloat(payAmount) > payBalance}
        className="w-full h-11 text-xs font-bold leading-none bg-[#008751] hover:bg-[#008751]/95"
      >
        Complete secure DEX aggregate swap
      </Button>

      <BiometricModal 
        isOpen={showBio} 
        onClose={() => setShowBio(false)} 
        onSuccess={handleSwapExecute} 
        actionText="Confirm smart contract dex trade execution" 
      />
    </div>
  );
}

/* ==========================================
      3. STAKING VAULTS MODULE 
========================================== */
interface StakingModuleProps {
  selectedSym: string;
  fiatAccounts: any[];
  investmentState: any;
  onTransact: (updatedStaking: any, updatedRewards: any, updatedAccounts: any[], tTitle: string, amtStr: string, details: string, extra: any) => void;
  showToast: any;
}

const VAULTS_DB: { [key: string]: { name: string; apy: string; minStake: number; col: string; colorHex: string } } = {
  ETH: { name: "Ethereum 2.0 Pool", apy: "4.50%", minStake: 0.1, col: "bg-[#627EEA]", colorHex: "#627EEA" },
  SOL: { name: "Solana Liquid Stake", apy: "7.20%", minStake: 1.0, col: "bg-black border border-[#14F195]", colorHex: "#14F195" },
  DOT: { name: "Polkadot Relay Network", apy: "14.10%", minStake: 10.0, col: "bg-[#E6007A]", colorHex: "#E6007A" },
  ADA: { name: "Cardano Yield Staking", apy: "3.10%", minStake: 50.0, col: "bg-[#0033AD]", colorHex: "#0033AD" }
};

function StakingModule({ selectedSym, fiatAccounts, investmentState, onTransact, showToast }: StakingModuleProps) {
  const activeVault = VAULTS_DB[selectedSym] || VAULTS_DB.ETH;
  const currentlyStakedVal = investmentState.staking[selectedSym] || 0.00;
  const currentAwardVal = investmentState.stakingRewards[selectedSym] || 0.00;

  // Let active rewards tick up slightly live in real-time (Requirement #1)!
  const [rewardsState, setRewardsState] = useState<{ [key: string]: number }>({
    ETH: 0.045, SOL: 0.0, DOT: 0.0, ADA: 0.0
  });

  useEffect(() => {
    setRewardsState(investmentState.stakingRewards);
  }, [investmentState.stakingRewards]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRewardsState(prev => {
        const oldVal = prev[selectedSym] || 0;
        // only tick if we actually have some stake locked in this asset
        if (currentlyStakedVal > 0) {
          const tickVal = oldVal + (currentlyStakedVal * 0.00000004);
          return {
            ...prev,
            [selectedSym]: parseFloat(tickVal.toFixed(8))
          };
        }
        return prev;
      });
    }, 2000);
    return () => clearInterval(timer);
  }, [selectedSym, currentlyStakedVal]);

  const liveRewards = rewardsState[selectedSym] || 0.00;

  // forms
  const [stakingMode, setStakingMode] = useState<"stake" | "claim" | null>(null);
  const [stakeInflowInput, setStakeInflowInput] = useState("");
  const [showBio, setShowBio] = useState(false);

  // Core holding matching the crypto ticker
  const matchAcc = fiatAccounts.find((a: any) => a.currency === selectedSym.toUpperCase());
  const matchBalanceVal = matchAcc ? matchAcc.balance : 0.0;

  const handleActiveStakingConfirm = () => {
    if (stakingMode === "stake") {
      const vol = parseFloat(stakeInflowInput);
      if (isNaN(vol) || vol <= 0) {
        showToast("Stake volume must be positive.", "error");
        return;
      }
      if (vol > matchBalanceVal) {
        showToast(`Your wallet only has ${matchBalanceVal} ${selectedSym} available.`, "error");
        return;
      }

      // update staking + update accounts
      const updatedStaking = {
        ...investmentState.staking,
        [selectedSym]: Number((currentlyStakedVal + vol).toFixed(6))
      };
      const updatedAccounts = fiatAccounts.map((a: any) => {
        if (a.currency === selectedSym.toUpperCase()) {
          return { ...a, balance: Number((a.balance - vol).toFixed(6)) };
        }
        return a;
      });

      onTransact(
        updatedStaking,
        rewardsState,
        updatedAccounts,
        `Staked in ${selectedSym} Vault`,
        `-${vol} ${selectedSym}`,
        `Transferred ${vol} ${selectedSym} from instant wallet to high yield staking smart lockups @ ${activeVault.apy} APY`,
        { network: `${selectedSym} validator consensus layer`, sender: "Wallet Balance", receiver: `${selectedSym} Liquid Contract` }
      );

      showToast(`Locked ${vol} ${selectedSym} successfully inside decentralized staking vault`, "success");
    } else if (stakingMode === "claim") {
      if (liveRewards <= 0) {
        showToast("No accrued yields are ready for harvest currently.", "error");
        return;
      }

      // Add claimed rewards to wallet + nullify stakingRewards state
      const updatedStakingRewards = {
        ...rewardsState,
        [selectedSym]: 0.0
      };
      const updatedAccounts = fiatAccounts.map((a: any) => {
        if (a.currency === selectedSym.toUpperCase()) {
          return { ...a, balance: Number((a.balance + liveRewards).toFixed(6)) };
        }
        return a;
      });

      onTransact(
        investmentState.staking,
        updatedStakingRewards,
        updatedAccounts,
        `${selectedSym} Staking Harvest Payout`,
        `+${liveRewards.toFixed(6)} ${selectedSym}`,
        `Harvested accumulated rewards pool yield and transferred to user liquid balance`,
        { network: `${selectedSym} Layer 1 Validator consensus`, sender: `${selectedSym} Staking Rewards Pool`, receiver: "Main Wallet Balance" }
      );

      showToast(`Earned Staking Yield harvested into your checked wallet!`, "success");
    }
    setStakingMode(null);
    setStakeInflowInput("");
  };

  return (
    <div className="space-y-6">
      {/* Pool Header selector */}
      <h3 className="text-xs uppercase text-lime tracking-widest font-black">Consensus Staking Yields Engine</h3>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-bg-base/30 p-1 border border-rule/30 rounded-2">
        {Object.keys(VAULTS_DB).map(sym => (
          <button
            key={sym}
            onClick={() => {
              setStakingMode(null);
              setStakeInflowInput("");
            }}
            className={`py-1.5 rounded text-xs font-bold transition-all ${
              selectedSym === sym ? "bg-rule text-cream border border-rule-strong" : "text-bone hover:text-cream"
            }`}
          >
            {sym} ({VAULTS_DB[sym].apy})
          </button>
        ))}
      </div>

      <div className="p-4 bg-bg-base/20 border border-rule rounded-3 text-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white bg-rule`}>
            {selectedSym}
          </div>
          <div>
            <h4 className="font-bold text-cream select-none">{activeVault.name}</h4>
            <span className="text-[10px] text-good font-mono font-bold">Consensus Node APY Rate: {activeVault.apy}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-b border-rule/35 py-3.5">
          <div>
            <div className="text-[10px] text-bone uppercase tracking-wider">Your Stake Volume</div>
            <div className="text-lg font-bold font-mono text-cream mt-1 tabular-nums">{currentlyStakedVal.toFixed(4)} {selectedSym}</div>
          </div>
          <div>
            <div className="text-[10px] text-bone uppercase tracking-wider flex items-center gap-1">
              <span>Accruing Rewards APY</span>
              <span className="inline-block w-1.5 h-1.5 bg-[#55F085] rounded-full animate-pulse" />
            </div>
            <div className="text-lg font-bold font-mono text-[#55F085] mt-1 tabular-nums">{liveRewards.toFixed(8)} {selectedSym}</div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button 
            onClick={() => {
              setStakingMode("stake");
            }}
            className="flex-1 text-xs h-9 font-bold bg-[#008751] hover:bg-[#00a863]"
          >
            Stake more {selectedSym}
          </Button>

          <Button 
            onClick={() => {
              setStakingMode("claim");
              setShowBio(true);
            }}
            disabled={liveRewards <= 0}
            className="flex-1 text-xs h-9 font-bold bg-rule hover:bg-rule-soft text-lime"
          >
            Harvest Yields
          </Button>
        </div>
      </div>

      {stakingMode === "stake" && (
        <div className="p-4 bg-[#55F085]/5 border border-[#55F085]/20 rounded-2 space-y-4 animate-in fade-in duration-150">
          <div className="flex justify-between text-xs">
            <span className="font-bold text-cream">Deposit into Stake validator node</span>
            <span className="text-bone">Wallet Balance: {matchBalanceVal} {selectedSym}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div className="relative">
              <Input
                type="number"
                value={stakeInflowInput}
                onChange={e => setStakeInflowInput(e.target.value)}
                placeholder="Volume scale"
                className="bg-bg-base/70 border-rule pr-10 text-xs"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-bone font-bold">{selectedSym}</span>
            </div>
            <div className="text-xs text-bone leading-relaxed">
              Min commitment: {activeVault.minStake} {selectedSym}. No lock period. Harvesting rewards are instantly liquid.
            </div>
          </div>

          <Button
            onClick={() => {
              const val = parseFloat(stakeInflowInput);
              if (isNaN(val) || val <= 0) {
                showToast("Stake input must be a positive number.", "error");
                return;
              }
              if (val > matchBalanceVal) {
                showToast("Excess of available wallet holdings.", "error");
                return;
              }
              setShowBio(true);
            }}
            disabled={!stakeInflowInput || parseFloat(stakeInflowInput) <= 0}
            className="w-full text-xs h-9"
          >
            Confirm consensus state contract deposition
          </Button>
        </div>
      )}

      <BiometricModal 
        isOpen={showBio} 
        onClose={() => setShowBio(false)} 
        onSuccess={handleActiveStakingConfirm} 
        actionText={`Lock consensus staking operation on ${selectedSym} index`} 
      />
    </div>
  );
}

/* ==========================================
      4. HIGH YIELD SAVINGS ACCOUNT MODULE
========================================== */
interface HYSAProps {
  fiatBalance: number;
  fiatAccounts: any[];
  savingsBalance: number;
  savingsEarned: number;
  onTransact: (newSavings: number, newEarned: number, updatedAccounts: any[], isDeposit: boolean, amount: number) => void;
  showToast: any;
}

function NormalSavingsModule({ fiatBalance, fiatAccounts, savingsBalance, savingsEarned, onTransact, showToast }: HYSAProps) {
  // Load personal plans
  const [personalPlans, setPersonalPlans] = useState<any[]>(() => {
    const saved = localStorage.getItem("finova_personal_savings_plans");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      { id: "hysa-main", title: "Main HYSA Vault", balance: savingsBalance, apy: "5.20%", target: 20000, interestEarned: savingsEarned, created: "Jan 12, 2026" }
    ];
  });

  const [activePlanIdx, setActivePlanIdx] = useState(0);
  const [savingsMode, setSavingsMode] = useState<"deposit" | "withdraw">("deposit");
  const [actionAmount, setActionAmount] = useState("");
  const [showBio, setShowBio] = useState(false);
  const [withdrawDest, setWithdrawDest] = useState("USD");
  
  // Custom new goal creation state
  const [isCreatingGoal, setIsCreatingGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");

  const activePlan = personalPlans[activePlanIdx] || personalPlans[0];
  const parsedAmount = parseFloat(actionAmount) || 0;

  // Sync state to localstorage and parent
  useEffect(() => {
    localStorage.setItem("finova_personal_savings_plans", JSON.stringify(personalPlans));
    
    // Sync current sum of balances to parent savingsBalance
    const totalSum = personalPlans.reduce((sum, p) => sum + p.balance, 0);
    const totalInterest = personalPlans.reduce((sum, p) => sum + p.interestEarned, 0);
    if (totalSum !== savingsBalance || totalInterest !== savingsEarned) {
      onTransact(totalSum, totalInterest, fiatAccounts, true, 0);
    }
  }, [personalPlans]);

  // Read Co-op plans to compute combined portfolio values
  const coopTotalDetails = useMemo(() => {
    const saved = localStorage.getItem("finova_coop_plans");
    let totalContribution = 0;
    let earned = 120.50; // default base interest
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        parsed.forEach((p: any) => {
          const you = p.members?.find((m: any) => m.isOwner || m.id === "you");
          if (you) totalContribution += you.contribution;
        });
      } catch (e) {}
    } else {
      totalContribution = 1500; // default summer vacation contribution
    }
    return { contribution: totalContribution, interest: earned };
  }, [savingsBalance]);

  const combinedTotalSavings = personalPlans.reduce((sum, p) => sum + p.balance, 0) + coopTotalDetails.contribution;
  const combinedTotalInterest = personalPlans.reduce((sum, p) => sum + p.interestEarned, 0) + coopTotalDetails.interest;

  // Calculate destination conversion variables for withdrawals
  const destRate = CORE_RATES[withdrawDest] || 1.00;
  const feeUSD = parsedAmount * (withdrawDest === "USD" ? 0.001 : 0.0075);
  const netUSD = Math.max(0, parsedAmount - feeUSD);
  const conversionOutput = netUSD * destRate;

  // Interactive formula for 1 Year Projection
  const estimatedGrowth1Yr = useMemo(() => {
    const total = activePlan.balance + parsedAmount * (savingsMode === "deposit" ? 1 : -1);
    return total * 0.052;
  }, [activePlan.balance, parsedAmount, savingsMode]);

  // Handle plan creation
  const handleCreatePersonalGoal = () => {
    if (!newGoalTitle.trim()) {
      showToast("Please enter a valid savings goal name.", "error");
      return;
    }
    const targetVal = parseFloat(newGoalTarget) || 5000;
    const newPlan = {
      id: `hysa-${Date.now()}`,
      title: newGoalTitle.trim(),
      balance: 0,
      apy: "5.20%",
      target: targetVal,
      interestEarned: 0,
      created: "Today"
    };
    const updated = [...personalPlans, newPlan];
    setPersonalPlans(updated);
    setActivePlanIdx(updated.length - 1);
    setIsCreatingGoal(false);
    setNewGoalTitle("");
    setNewGoalTarget("");
    showToast(`Created new savings goal "${newPlan.title}"!`, "success");
  };

  const handleSavingsConfirm = () => {
    const amt = parseFloat(actionAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast("Please enter a valid amount.", "error");
      return;
    }

    if (savingsMode === "deposit") {
      if (amt > fiatBalance) {
        showToast("You do not have enough money in your checking balance.", "error");
        return;
      }

      // Deduct from USD Checking Account
      const updatedAccounts = fiatAccounts.map((a: any) => {
        if (a.currency === "USD") {
          return { ...a, balance: Number((a.balance - amt).toFixed(2)) };
        }
        return a;
      });

      const updatedPlans = personalPlans.map((p, idx) => {
        if (idx === activePlanIdx) {
          return { ...p, balance: Number((p.balance + amt).toFixed(2)) };
        }
        return p;
      });

      setPersonalPlans(updatedPlans);
      const newTotal = updatedPlans.reduce((sum, p) => sum + p.balance, 0);
      onTransact(newTotal, savingsEarned, updatedAccounts, true, amt);
      showToast(`Successfully deposited $${amt.toLocaleString()} to ${activePlan.title}!`, "success");
    } else {
      if (amt > activePlan.balance) {
        showToast("You cannot withdraw more than you have saved in this specific goal.", "error");
        return;
      }

      // Credit destination selected currency account after converting and deducting fees
      const updatedAccounts = fiatAccounts.map((a: any) => {
        if (a.currency === withdrawDest) {
          return { ...a, balance: Number((a.balance + conversionOutput).toFixed(destRate < 0.01 ? 6 : 2)) };
        }
        return a;
      });

      const updatedPlans = personalPlans.map((p, idx) => {
        if (idx === activePlanIdx) {
          return { ...p, balance: Number((p.balance - amt).toFixed(2)) };
        }
        return p;
      });

      setPersonalPlans(updatedPlans);
      const newTotal = updatedPlans.reduce((sum, p) => sum + p.balance, 0);
      onTransact(newTotal, savingsEarned, updatedAccounts, false, amt);
      showToast(`Withdrew $${amt.toLocaleString()} to ${withdrawDest}. Processing complete!`, "success");
    }

    setActionAmount("");
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto my-4 animate-in fade-in duration-200">
      
      {/* GLOBAL SAVINGS PORTFOLIO HUD BANNER */}
      <div className="p-5 bg-gradient-to-br from-[#12141C] to-[#151D18] rounded-3 border border-lime/20 text-left space-y-4 shadow-xl">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-[10px] text-lime font-black uppercase tracking-widest block font-mono">Consolidated Ledger</span>
            <h2 className="text-sm font-black uppercase text-cream tracking-tight mt-0.5">Dual Savings Portal</h2>
          </div>
          <span className="text-[10px] bg-lime/10 text-lime px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-lime/30">
            Yield Compound Live
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-rule/35 pt-3">
          <div>
            <span className="text-[10px] text-bone uppercase block">Total Saved Assets</span>
            <span className="text-xl sm:text-2xl font-mono font-black text-cream">
              ${combinedTotalSavings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-bone block mt-0.5">
              Personal: ${(personalPlans.reduce((sum, p) => sum + p.balance, 0)).toLocaleString()} | Group: ${coopTotalDetails.contribution.toLocaleString()}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-bone uppercase block">Total Lifetime Interest</span>
            <span className="text-xl sm:text-2xl font-mono font-black text-lime">
              +${combinedTotalInterest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-[#55F085]/70 block mt-0.5 font-semibold">
              APY up to 7.50% compounded
            </span>
          </div>
        </div>

        <div className="pt-1">
          <button 
            onClick={() => setIsCreatingGoal(true)}
            className="w-full py-2 bg-lime text-bg-base hover:bg-lime-soft transition text-[10px] font-black uppercase tracking-wider rounded"
          >
            ★ Create New Savings Plan or Goal
          </button>
        </div>
      </div>

      {/* Dynamic Selector Header */}
      <div className="bg-bg-elev/40 border border-rule p-4 rounded-3 flex items-center justify-between text-left">
        <div className="space-y-1">
          <label className="text-[10px] text-bone uppercase tracking-widest font-black block">Active Personal Goal</label>
          <select
            value={activePlanIdx}
            onChange={(e) => setActivePlanIdx(Number(e.target.value))}
            className="bg-bg-base border border-rule text-cream text-xs sm:text-sm font-bold px-3 py-1.5 rounded focus:outline-none focus:border-lime cursor-pointer"
          >
            {personalPlans.map((p, idx) => (
              <option key={p.id} value={idx}>{p.title} (${p.balance.toLocaleString()})</option>
            ))}
          </select>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-bone block">Target Goal</span>
          <span className="text-xs sm:text-sm font-mono font-bold text-cream">${activePlan.target.toLocaleString()}</span>
        </div>
      </div>

      {/* Selected Goal Details */}
      <div className="bg-bg-elev/25 border border-rule p-5 rounded-3 text-center space-y-3 relative overflow-hidden backdrop-blur">
        <span className="absolute top-3 right-3 text-[10px] font-bold text-lime bg-lime/10 px-2 py-0.5 rounded border border-lime/20">
          {activePlan.apy} APY Yield
        </span>

        <div className="w-10 h-10 bg-lime/10 border border-lime/30 text-lime rounded-full flex items-center justify-center mx-auto mb-1">
          <ShieldCheck className="w-5 h-5 text-[#55F085]" />
        </div>

        <div>
          <h3 className="text-base font-bold text-cream">{activePlan.title}</h3>
          <p className="text-bone text-[11px] mt-0.5 uppercase tracking-wider">
            Established: {activePlan.created} | FDIC Safe Protection
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-rule/30">
          <div>
            <span className="text-[9px] text-bone block uppercase">Bucket Balance</span>
            <span className="font-mono text-lg font-black text-cream">
              ${activePlan.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div>
            <span className="text-[9px] text-bone block uppercase">Accumulated yield</span>
            <span className="font-mono text-lg font-black text-lime">
              +${activePlan.interestEarned.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Segmented Mode Selector */}
      <div className="grid grid-cols-2 bg-bg-base p-1 rounded-pill border border-rule/50">
        <button
          onClick={() => { setSavingsMode("deposit"); setActionAmount(""); }}
          className={`py-2 rounded-pill text-xs font-bold transition ${
            savingsMode === "deposit" ? "bg-good text-bg-base" : "text-bone hover:text-cream"
          }`}
        >
          Put Money In (Deposit)
        </button>
        <button
          onClick={() => { setSavingsMode("withdraw"); setActionAmount(""); }}
          className={`py-2 rounded-pill text-xs font-bold transition ${
            savingsMode === "withdraw" ? "bg-rule text-cream" : "text-bone hover:text-cream"
          }`}
        >
          Take Money Out (Withdraw)
        </button>
      </div>

      {/* Action Deposit/withdrawal module */}
      <div className="border border-rule bg-bg-base/20 rounded-3 p-5 text-left space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-rule-soft">
          <span className="text-xs font-bold uppercase text-cream">
            {savingsMode === "deposit" ? `Fund ${activePlan.title}` : `Withdraw from ${activePlan.title}`}
          </span>
          <span className="text-xs text-bone font-mono font-bold">
            {savingsMode === "deposit" 
              ? `USD Balance: $${fiatBalance.toLocaleString()}` 
              : `Saved: $${activePlan.balance.toLocaleString()}`
            }
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-bone uppercase tracking-wider block font-semibold mb-1">Enter Amount (USD)</label>
            <div className="relative">
              <Input
                type="number"
                value={actionAmount}
                onChange={e => setActionAmount(e.target.value)}
                placeholder="0.00"
                className="bg-bg-base text-xs sm:text-sm h-10 pr-12 font-mono font-bold border-rule"
              />
              <span className="absolute right-3 text-[10px] text-bone font-bold top-1/2 -translate-y-1/2 font-mono">USD</span>
            </div>
          </div>

          <div>
            <label className="text-[10px] text-bone uppercase tracking-wider block font-semibold mb-1">
              {savingsMode === "deposit" ? "Source wallet" : "Destination account"}
            </label>
            {savingsMode === "deposit" ? (
              <div className="h-10 bg-bg-elev/40 border border-rule rounded-2 flex items-center px-3 text-xs font-semibold text-cream">
                🇺🇸 USD Checking (*8450)
              </div>
            ) : (
              <select
                value={withdrawDest}
                onChange={(e) => setWithdrawDest(e.target.value)}
                className="w-full h-10 bg-bg-base border border-rule rounded-2 text-xs font-bold px-3 text-cream focus:outline-none focus:border-lime cursor-pointer"
              >
                {fiatAccounts.map((a: any) => (
                  <option key={a.currency} value={a.currency}>
                    {a.symbol} {a.name} ({a.currency})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Dynamic projections and conversion information */}
        {parsedAmount > 0 && (
          <div className="p-3.5 rounded bg-bg-base/60 border border-rule/30 text-xs text-bone font-mono space-y-1.5 leading-relaxed">
            {savingsMode === "deposit" ? (
              <div className="text-[#55F085]/90 font-sans font-medium">
                📈 Liquid compound active. Keeping this saved generates approximately{" "}
                <strong className="text-lime">${estimatedGrowth1Yr.toFixed(2)}</strong> absolute yield in 1 year!
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="text-cream">${parsedAmount.toLocaleString()} USD</span>
                </div>
                <div className="flex justify-between">
                  <span>Conversion Rate:</span>
                  <span className="text-cream">1 USD = {destRate.toLocaleString()} {withdrawDest}</span>
                </div>
                <div className="flex justify-between border-b border-rule/30 pb-1">
                  <span>Finova Fee ({withdrawDest === "USD" ? "0.1%" : "0.75%"}):</span>
                  <span className="text-rose-400">-${feeUSD.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between pt-1 font-bold">
                  <span className="text-cream">Net Credited Payout:</span>
                  <span className="text-lime">
                    {conversionOutput.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })} {withdrawDest}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* High contrast action button */}
        <Button
          onClick={() => {
            if (parsedAmount <= 0) return;
            if (savingsMode === "deposit" && parsedAmount > fiatBalance) {
                showToast("You don't have enough money in your checking balance.", "error");
                return;
            }
            if (savingsMode === "withdraw" && parsedAmount > activePlan.balance) {
                showToast("Withdrawal amount exceeds your active savings plan balance.", "error");
                return;
            }
            setShowBio(true);
          }}
          disabled={
            parsedAmount <= 0 || 
            (savingsMode === "deposit" && parsedAmount > fiatBalance) || 
            (savingsMode === "withdraw" && parsedAmount > activePlan.balance)
          }
          className="w-full h-11 text-xs text-bg-base font-bold bg-lime hover:bg-lime-soft active:scale-95 transition"
        >
          {savingsMode === "deposit" ? "Confirm & Deposit Now" : "Confirm & Withdraw Now"}
        </Button>
      </div>

      <BiometricModal 
        isOpen={showBio} 
        onClose={() => setShowBio(false)} 
        onSuccess={handleSavingsConfirm} 
        actionText={savingsMode === "deposit" ? "Authorize Savings Deposit" : "Authorize Savings Withdrawal"} 
      />

      {/* CREATE NEW PERSONAL GOAL MODAL OVERLAY */}
      <AnimatePresence>
        {isCreatingGoal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div 
              className="absolute inset-0 cursor-pointer" 
              onClick={() => setIsCreatingGoal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative z-10 w-full max-w-md bg-[#121316] border border-rule/80 rounded-3 p-6 space-y-4 shadow-2xl text-left"
            >
              <div className="flex justify-between items-center pb-2 border-b border-rule/35">
                <h3 className="text-xs sm:text-sm font-black uppercase text-cream tracking-tight flex items-center gap-1.5">
                  ★ Establish New Savings Goal
                </h3>
                <button onClick={() => setIsCreatingGoal(false)} className="text-xs text-bone hover:text-cream underline">Close</button>
              </div>

              <div className="space-y-4 pt-1">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-bone uppercase font-semibold">Goal / Plan Title</label>
                  <Input
                    type="text"
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    placeholder="e.g. Retirement Pot, Tesla Downpayment"
                    className="bg-bg-base text-xs h-10 border-rule font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-bone uppercase font-semibold">Target Value (USD)</label>
                  <Input
                    type="number"
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    placeholder="e.g. 10000"
                    className="bg-bg-base text-xs h-10 border-rule font-bold font-mono"
                  />
                </div>

                <div className="p-3 bg-good/5 border border-good/15 rounded text-[11px] text-[#55F085]/90 leading-relaxed font-semibold">
                  APY Yield rate is synchronized automatically to match your priority HYSA tier: <span className="text-lime">5.20% APY compounded monthly</span>. FDIC Safe custody.
                </div>

                <Button
                  onClick={handleCreatePersonalGoal}
                  disabled={!newGoalTitle.trim()}
                  className="w-full h-11 text-xs text-bg-base bg-lime hover:bg-lime-soft font-bold rounded"
                >
                  Create Savings Plan
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================
      5. CO-OPERATIVE SAVINGS POOLS
========================================== */
interface COOPProps {
  fiatBalance: number;
  fiatAccounts: any[];
  coopBalance: number;
  coopPools: any;
  onTransact: (newTotal: number, newPools: any, updatedAccounts: any[], title: string, amount: number, isJoin: boolean) => void;
  showToast: any;
}

interface CoopMember {
  id: string;
  name: string;
  accountNo: string;
  contribution: number;
  isOwner: boolean;
}

function CoopSavingsModule({ fiatBalance, fiatAccounts, coopBalance, coopPools, onTransact, showToast }: COOPProps) {
  // Read and initialize group plans from localStorage for state permanence
  const [plans, setPlans] = useState<any[]>(() => {
    const saved = localStorage.getItem("finova_coop_plans");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: "plan-vacation",
        title: "Family Summer Vacation Vault",
        apy: "7.50%",
        totalFunds: 3300,
        creator: "You",
        members: [
          { id: "you", name: "You (Creator)", accountNo: "ACC-100293", contribution: 1500, isOwner: true },
          { id: "sarah", name: "sarah_k", accountNo: "ACC-883204", contribution: 1000, isOwner: false },
          { id: "mike", name: "mike_t", accountNo: "ACC-449301", contribution: 800, isOwner: false }
        ]
      }
    ];
  });

  const [activePlanIdx, setActivePlanIdx] = useState(0);
  const [savingsMode, setSavingsMode] = useState<"deposit" | "withdraw">("deposit");
  const [actionAmount, setActionAmount] = useState("");
  const [inviteInput, setInviteInput] = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [lastInvitedExternalName, setLastInvitedExternalName] = useState("");
  const [newPlanName, setNewPlanName] = useState("");
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [withdrawDest, setWithdrawDest] = useState("USD");
  const [showBio, setShowBio] = useState(false);

  const activePlan = plans[activePlanIdx] || plans[0];
  const parsedAmount = parseFloat(actionAmount) || 0;

  // Retrieve your own contribution from the active group plan
  const myMemberInfo = activePlan?.members?.find((m: CoopMember) => m.isOwner || m.id === "you") || { contribution: 0 };
  const myContribution = myMemberInfo.contribution;

  // Save state to localStorage automatically on changes
  useEffect(() => {
    localStorage.setItem("finova_coop_plans", JSON.stringify(plans));
  }, [plans]);

  // Read personal plans from localStorage to compute combined portfolio values
  const personalTotalDetails = useMemo(() => {
    const saved = localStorage.getItem("finova_personal_savings_plans");
    let totalBal = 12045.50;
    let interest = 45.20;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        totalBal = parsed.reduce((sum: number, p: any) => sum + p.balance, 0);
        interest = parsed.reduce((sum: number, p: any) => sum + p.interestEarned, 0);
      } catch (e) {}
    }
    return { balance: totalBal, interest: interest };
  }, [coopBalance]);

  const totalCoopMyContribution = plans.reduce((sum, p) => {
    const you = p.members?.find((m: any) => m.isOwner || m.id === "you");
    return sum + (you ? you.contribution : 0);
  }, 0);

  const combinedTotalSavings = personalTotalDetails.balance + totalCoopMyContribution;
  const combinedTotalInterest = personalTotalDetails.interest + 120.50; // base coop yield metrics

  // Calculate destination conversion variables for withdrawals
  const destRate = CORE_RATES[withdrawDest] || 1.00;
  const feeUSD = parsedAmount * (withdrawDest === "USD" ? 0.001 : 0.0075);
  const netUSD = Math.max(0, parsedAmount - feeUSD);
  const conversionOutput = netUSD * destRate;

  // Execute Deposit / Withdrawal on Biometric Confirmation
  const handleCoopActionConfirm = () => {
    const amt = parseFloat(actionAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast("Please enter a valid amount.", "error");
      return;
    }

    if (savingsMode === "deposit") {
      if (amt > fiatBalance) {
        showToast("You don't have enough money in your checking balance.", "error");
        return;
      }

      // Deduct from USD Checking
      const updatedAccounts = fiatAccounts.map((a: any) => {
        if (a.currency === "USD") {
          return { ...a, balance: Number((a.balance - amt).toFixed(2)) };
        }
        return a;
      });

      const updatedPlans = plans.map((p, idx) => {
        if (idx === activePlanIdx) {
          const updatedMembers = p.members.map((m: CoopMember) => {
            if (m.isOwner || m.id === "you") {
              return { ...m, contribution: Number((m.contribution + amt).toFixed(2)) };
            }
            return m;
          });
          return {
            ...p,
            totalFunds: Number((p.totalFunds + amt).toFixed(2)),
            members: updatedMembers
          };
        }
        return p;
      });

      setPlans(updatedPlans);
      const newCoopTotal = coopBalance + amt;
      onTransact(newCoopTotal, {}, updatedAccounts, activePlan.title, amt, true);
      showToast(`Successfully deposited $${amt.toLocaleString()} to ${activePlan.title}!`, "success");
    } else {
      if (amt > myContribution) {
        showToast("You cannot withdraw more than your personal contributed share on this pool.", "error");
        return;
      }

      // Credit destination selected currency account after converting and deducting fees
      const updatedAccounts = fiatAccounts.map((a: any) => {
        if (a.currency === withdrawDest) {
          return { ...a, balance: Number((a.balance + conversionOutput).toFixed(destRate < 0.01 ? 6 : 2)) };
        }
        return a;
      });

      const updatedPlans = plans.map((p, idx) => {
        if (idx === activePlanIdx) {
          const updatedMembers = p.members.map((m: CoopMember) => {
            if (m.isOwner || m.id === "you") {
              return { ...m, contribution: Number((m.contribution - amt).toFixed(2)) };
            }
            return m;
          });
          return {
            ...p,
            totalFunds: Number((Math.max(0, p.totalFunds - amt)).toFixed(2)),
            members: updatedMembers
          };
        }
        return p;
      });

      setPlans(updatedPlans);
      const newCoopTotal = Math.max(0, coopBalance - amt);
      onTransact(newCoopTotal, {}, updatedAccounts, activePlan.title, amt, false);
      showToast(`Successfully withdrew $${amt.toLocaleString()} from ${activePlan.title} to ${withdrawDest}!`, "success");
    }

    setActionAmount("");
  };

  // Add user to the plan by Username or Account Number
  const handleAddMember = () => {
    if (!inviteInput.trim()) {
      showToast("Please enter a username or account number.", "error");
      return;
    }

    const term = inviteInput.trim();
    const platformUsernames = ["sam_f", "emma_jones", "jack_v", "ACC-773322", "ACC-101102"];
    const isPlatformUser = platformUsernames.includes(term) || (term.startsWith("ACC-") && term.length === 10);

    if (isPlatformUser) {
      const updatedPlans = plans.map((p, idx) => {
        if (idx === activePlanIdx) {
          const exists = p.members.some((m: CoopMember) => m.name === term || m.accountNo === term);
          if (exists) {
            showToast(`${term} is already a member of this savings plan.`, "error");
            return p;
          }

          const newMember: CoopMember = {
            id: `mem-${Date.now()}`,
            name: term.startsWith("ACC-") ? `User (${term})` : term,
            accountNo: term.startsWith("ACC-") ? term : `ACC-${Math.floor(100000 + Math.random() * 900000)}`,
            contribution: 0,
            isOwner: false
          };

          return {
            ...p,
            members: [...p.members, newMember]
          };
        }
        return p;
      });

      setPlans(updatedPlans);
      showToast(`Added ${term} to the plan! They can now contribute.`, "success");
      setInviteInput("");
    } else {
      setLastInvitedExternalName(term);
      setShowInviteModal(true);
    }
  };

  // Remove a member from the coop (only creator "You" can do this)
  const handleRemoveMember = (memberId: string, memberName: string) => {
    const updatedPlans = plans.map((p, idx) => {
      if (idx === activePlanIdx) {
        const memberToRemove = p.members.find((m: CoopMember) => m.id === memberId);
        const refundedContribution = memberToRemove ? memberToRemove.contribution : 0;
        const filteredMembers = p.members.filter((m: CoopMember) => m.id !== memberId);
        
        return {
          ...p,
          totalFunds: Math.max(0, p.totalFunds - refundedContribution),
          members: filteredMembers
        };
      }
      return p;
    });

    setPlans(updatedPlans);
    showToast(`Removed member ${memberName} from this savings plan.`, "success");
  };

  // Create a brand new collaborative savings plan
  const handleCreateNewPlan = () => {
    if (!newPlanName.trim()) {
      showToast("Please enter a savings plan title.", "error");
      return;
    }

    const newPlan = {
      id: `plan-${Date.now()}`,
      title: newPlanName.trim(),
      apy: "7.50%",
      totalFunds: 0,
      creator: "You",
      members: [
        { id: "you", name: "You (Creator)", accountNo: "ACC-100293", contribution: 0, isOwner: true }
      ]
    };

    setPlans([...plans, newPlan]);
    setActivePlanIdx(plans.length);
    setNewPlanName("");
    setIsCreatingPlan(false);
    showToast(`Savings plan "${newPlan.title}" created successfully!`, "success");
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto my-4 animate-in fade-in duration-200 text-cream font-sans">
      
      {/* GLOBAL SAVINGS PORTFOLIO HUD BANNER */}
      <div className="p-5 bg-gradient-to-br from-[#12141C] to-[#151D18] rounded-3 border border-lime/20 text-left space-y-4 shadow-xl">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-[10px] text-lime font-black uppercase tracking-widest block font-mono">Consolidated Ledger</span>
            <h2 className="text-sm font-black uppercase text-cream tracking-tight mt-0.5">Dual Savings Portal</h2>
          </div>
          <span className="text-[10px] bg-lime/10 text-lime px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-lime/30">
            Yield Compound Live
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-rule/35 pt-3">
          <div>
            <span className="text-[10px] text-bone uppercase block">Total Saved Assets</span>
            <span className="text-xl sm:text-2xl font-mono font-black text-cream">
              ${combinedTotalSavings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-bone block mt-0.5">
              Personal: ${personalTotalDetails.balance.toLocaleString()} | Group: ${totalCoopMyContribution.toLocaleString()}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-bone uppercase block">Total Lifetime Interest</span>
            <span className="text-xl sm:text-2xl font-mono font-black text-lime">
              +${combinedTotalInterest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-[#55F085]/70 block mt-0.5 font-semibold">
              APY up to 7.50% compounded
            </span>
          </div>
        </div>

        <div className="pt-1">
          <button 
            onClick={() => setIsCreatingPlan(true)}
            className="w-full py-2 bg-lime text-bg-base hover:bg-lime-soft transition text-[10px] font-black uppercase tracking-wider rounded"
          >
            ★ Create New Savings Plan or Goal
          </button>
        </div>
      </div>

      {/* Dynamic Selector Header */}
      <div className="bg-bg-elev/40 border border-rule p-4 rounded-3 flex items-center justify-between text-left">
        <div className="space-y-1">
          <label className="text-[10px] text-bone uppercase tracking-widest font-black block">Active Co-op Plan</label>
          <select
            value={activePlanIdx}
            onChange={(e) => {
              setActivePlanIdx(Number(e.target.value));
              setIsCreatingPlan(false);
            }}
            className="bg-bg-base border border-rule text-cream text-xs sm:text-sm font-bold px-3 py-1.5 rounded focus:outline-none focus:border-lime cursor-pointer shadow-sm"
          >
            {plans.map((p, idx) => (
              <option key={p.id} value={idx}>{p.title} (${p.totalFunds.toLocaleString()})</option>
            ))}
          </select>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-bone block">Your Contribution</span>
          <span className="text-xs sm:text-sm font-mono font-bold text-lime">${myContribution.toLocaleString()}</span>
        </div>
      </div>

      {isCreatingPlan ? (
        /* Create New Plan Form */
        <div className="border border-rule bg-bg-base/30 rounded-3 p-5 space-y-4 animate-in slide-in-from-bottom-2 duration-150 text-left">
          <div className="flex justify-between items-center pb-2 border-b border-rule/35">
            <h3 className="text-sm font-bold text-cream uppercase flex items-center gap-1.5">
              <Users className="w-4 h-4 text-lime" />
              Start a New Group Co-op Plan
            </h3>
            <button onClick={() => setIsCreatingPlan(false)} className="text-xs text-bone hover:text-cream underline">Back</button>
          </div>
          
          <p className="text-bone text-xs leading-relaxed">
            Create an interest-bearing pool. Invite coworkers, friends, or family by their username to earn interest yield of <span className="text-lime font-bold">7.50% APY as a collaborative collective</span>.
          </p>

          <div className="space-y-2">
            <label className="text-[10px] text-bone uppercase font-semibold">Group Plan Name / Goal</label>
            <Input
              type="text"
              value={newPlanName}
              onChange={(e) => setNewPlanName(e.target.value)}
              placeholder="e.g. Wedding Savings, Office Cooperative"
              className="bg-bg-base text-xs h-10 border-rule font-bold"
            />
          </div>

          <Button
            onClick={handleCreateNewPlan}
            disabled={!newPlanName.trim()}
            className="w-full h-11 text-xs text-bg-base bg-lime hover:bg-lime-soft font-bold rounded"
          >
            Create Cooperative Plan
          </Button>
        </div>
      ) : (
        /* Dashboards of the selected Cooperative Program */
        <div className="space-y-6">
          
          {/* Main Info Card */}
          <div className="bg-bg-elev/25 border border-rule p-5 rounded-3 text-center space-y-3 relative overflow-hidden backdrop-blur">
            <span className="absolute top-3 right-3 text-[10px] font-bold text-[#55F085] bg-[#55F085]/10 px-2 py-0.5 rounded-pill uppercase border border-[#55F085]/30">
              {activePlan.apy} APY Yield
            </span>

            <div className="w-10 h-10 bg-lime/10 border border-lime/30 text-lime rounded-full flex items-center justify-center mx-auto mb-1">
              <Users className="w-5 h-5 text-lime" />
            </div>

            <div>
              <h2 className="text-base font-bold text-cream">{activePlan.title}</h2>
              <p className="text-bone text-[11px] mt-0.5">
                A collaborative shared vault established by <span className="text-cream font-bold">{activePlan.creator}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-rule/30">
              <div>
                <span className="text-[9px] text-bone block uppercase">Total Cooperative Pool</span>
                <span className="font-mono text-lg font-black text-lime">
                  ${activePlan.totalFunds.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div>
                <span className="text-[9px] text-bone block uppercase">Your Pledge Contributed</span>
                <span className="font-mono text-lg font-black text-cream">
                  ${myContribution.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Segmented Mode Selector */}
          <div className="grid grid-cols-2 bg-bg-base p-1 rounded-pill border border-rule/50">
            <button
              onClick={() => { setSavingsMode("deposit"); setActionAmount(""); }}
              className={`py-2 rounded-pill text-xs font-bold transition ${
                savingsMode === "deposit" ? "bg-good text-bg-base" : "text-bone hover:text-cream"
              }`}
            >
              Put Money In (Deposit)
            </button>
            <button
              onClick={() => { setSavingsMode("withdraw"); setActionAmount(""); }}
              className={`py-2 rounded-pill text-xs font-bold transition ${
                savingsMode === "withdraw" ? "bg-rule text-cream" : "text-bone hover:text-cream"
              }`}
            >
              Take Money Out (Withdraw)
            </button>
          </div>

          {/* Symmetrical deposit/withdrawal coop module */}
          <div className="border border-rule bg-bg-base/20 rounded-3 p-5 text-left space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-rule-soft">
              <span className="text-xs font-bold uppercase text-cream">
                {savingsMode === "deposit" ? `Fund ${activePlan.title}` : `Withdraw Share from ${activePlan.title}`}
              </span>
              <span className="text-xs text-bone font-mono font-bold">
                {savingsMode === "deposit" 
                  ? `Checking: $${fiatBalance.toLocaleString()}` 
                  : `Your Pledge: $${myContribution.toLocaleString()}`
                }
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-bone uppercase tracking-wider block font-semibold mb-1">Enter Amount (USD)</label>
                <div className="relative">
                  <Input
                    type="number"
                    value={actionAmount}
                    onChange={e => setActionAmount(e.target.value)}
                    placeholder="0.00"
                    className="bg-bg-base text-xs sm:text-sm h-10 pr-12 font-mono font-bold border-rule"
                  />
                  <span className="absolute right-3 text-[10px] text-bone font-bold top-1/2 -translate-y-1/2 font-mono">USD</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-bone uppercase tracking-wider block font-semibold mb-1">
                  {savingsMode === "deposit" ? "Source wallet" : "Destination account"}
                </label>
                {savingsMode === "deposit" ? (
                  <div className="h-10 bg-bg-elev/40 border border-rule rounded-2 flex items-center px-3 text-xs font-semibold text-cream">
                    🇺🇸 USD Checking (*8450)
                  </div>
                ) : (
                  <select
                    value={withdrawDest}
                    onChange={(e) => setWithdrawDest(e.target.value)}
                    className="w-full h-10 bg-bg-base border border-rule rounded-2 text-xs font-bold px-3 text-cream focus:outline-none focus:border-lime cursor-pointer"
                  >
                    {fiatAccounts.map((a: any) => (
                      <option key={a.currency} value={a.currency}>
                        {a.symbol} {a.name} ({a.currency})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Dynamic projections and conversion information */}
            {parsedAmount > 0 && (
              <div className="p-3.5 rounded bg-bg-base/60 border border-rule/30 text-xs text-bone font-mono space-y-1.5 leading-relaxed">
                {savingsMode === "deposit" ? (
                  <div className="text-[#55F085]/95">
                    🚀 Shared multiplier active. Depositing adds to the active collective pool and compiles interest at <span className="text-lime font-bold">7.50% APY</span>!
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span className="text-cream">${parsedAmount.toLocaleString()} USD</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Conversion Rate:</span>
                      <span className="text-cream">1 USD = {destRate.toLocaleString()} {withdrawDest}</span>
                    </div>
                    <div className="flex justify-between border-b border-rule/30 pb-1">
                      <span>Finova Fee ({withdrawDest === "USD" ? "0.1%" : "0.75%"}):</span>
                      <span className="text-rose-400">-${feeUSD.toFixed(2)} USD</span>
                    </div>
                    <div className="flex justify-between pt-1 font-bold">
                      <span className="text-cream">Net Credited Payout:</span>
                      <span className="text-lime">
                        {conversionOutput.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })} {withdrawDest}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            <Button
              onClick={() => {
                if (parsedAmount <= 0) return;
                if (savingsMode === "deposit" && parsedAmount > fiatBalance) {
                  showToast("You don't have enough money in your checking balance.", "error");
                  return;
                }
                if (savingsMode === "withdraw" && parsedAmount > myContribution) {
                  showToast("Withdrawal amount exceeds your individual pledge contribution.", "error");
                  return;
                }
                setShowBio(true);
              }}
              disabled={
                parsedAmount <= 0 || 
                (savingsMode === "deposit" && parsedAmount > fiatBalance) || 
                (savingsMode === "withdraw" && parsedAmount > myContribution)
              }
              className="w-full h-11 text-xs text-bg-base font-bold bg-lime hover:bg-lime-soft active:scale-95 transition"
            >
              {savingsMode === "deposit" ? "Confirm & Deposit Now" : "Confirm & Withdraw Share"}
            </Button>
          </div>

          <BiometricModal 
            isOpen={showBio} 
            onClose={() => setShowBio(false)} 
            onSuccess={handleCoopActionConfirm} 
            actionText={savingsMode === "deposit" ? "Authorize Co-op Deposit" : "Authorize Co-op Share Withdrawal"} 
          />

          {/* Add Members Section */}
          <div className="border border-rule bg-[#121316] rounded-3 p-5 space-y-3 text-left">
            <h4 className="text-xs font-bold uppercase text-cream flex items-center gap-1">
              <span>✉</span> Invite Member to Coop Plan
            </h4>
            <p className="text-[11px] text-bone leading-normal">
              Invite active team partners by <span className="text-cream font-semibold">Username</span> or register an external partner's device.
            </p>
            <div className="flex gap-2.5">
              <Input
                type="text"
                value={inviteInput}
                onChange={(e) => setInviteInput(e.target.value)}
                placeholder="e.g. emma_jones or ACC-773322"
                className="bg-bg-base border-rule text-xs h-10 flex-1 font-semibold focus:border-lime"
              />
              <Button
                onClick={handleAddMember}
                className="bg-bg-elev hover:bg-bg-elev/80 border border-rule text-[#55F085] hover:text-[#55F085]/90 text-xs font-bold px-4 h-10 shrink-0 uppercase tracking-wider"
              >
                Add Partner
              </Button>
            </div>
          </div>

          {/* Active Members & Contributions List */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <h4 className="text-xs font-bold uppercase text-bone tracking-widest">Co-op Partners ({activePlan.members.length})</h4>
              <span className="text-[10px] text-bone font-mono">Managed securely by {activePlan.creator}</span>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {activePlan.members.map((m: CoopMember) => (
                <div key={m.id} className="p-3 bg-bg-base/40 border border-rule/50 rounded-2 flex items-center justify-between text-xs hover:border-rule transition">
                  <div className="space-y-0.5">
                    <div className="font-bold text-cream flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-bg-elev border border-rule text-[9px] flex items-center justify-center font-bold text-bone">
                        {m.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span>{m.name}</span>
                    </div>
                    <div className="text-[9px] text-bone font-mono uppercase">{m.accountNo}</div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="text-[9px] text-bone block uppercase font-mono">Pledged fund</span>
                      <span className="font-mono text-xs font-black text-cream">
                        ${m.contribution.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {!m.isOwner && (
                      <button
                        onClick={() => handleRemoveMember(m.id, m.name)}
                        className="text-rust hover:text-rose-400 p-1 border border-transparent hover:border-rust/30 rounded transition active:scale-90 text-[11px] font-bold"
                        title="Remove member of coop"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Invitation Prompts for external contacts Modal Pop */}
      <AnimatePresence>
        {showInviteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121316] border border-rule p-6 rounded-3 max-w-sm w-full text-center space-y-4 text-cream shadow-2xl"
            >
              <div className="w-12 h-12 rounded-full bg-lime/15 border border-lime/30 flex items-center justify-center mx-auto text-lime text-xl font-bold">
                ✉
              </div>
              <h3 className="text-sm font-bold uppercase tracking-wider">Invite {lastInvitedExternalName} to Finova</h3>
              <p className="text-bone text-xs leading-relaxed">
                <span className="text-cream font-bold">{lastInvitedExternalName}</span> represents an external user. Issue them an on-boarding packet so they can join this vault!
              </p>

              <div className="bg-bg-base border border-rule-soft p-3 rounded text-left text-xs font-mono space-y-1 select-all relative group cursor-pointer">
                <div className="text-[9px] uppercase text-lime mb-1 border-b border-rule/30 pb-0.5">Invitation Link Packet</div>
                <div className="text-bone break-all text-[10px] leading-relaxed">
                  "Let's grow together! Join my shared Cooperative Vault '{activePlan.title}' on Finova. Earn 7.50% interest APY automatically: https://finova.app/invite?id=ACC-100293&pool={activePlan.id}"
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`Let's grow together! Join my shared Cooperative Vault '${activePlan.title}' on Finova. Earn 7.50% interest APY automatically: https://finova.app/invite?id=ACC-100293&pool=${activePlan.id}`);
                    showToast("Invitation packet copied to clipboard!", "success");
                    setShowInviteModal(false);
                    setInviteInput("");
                  }}
                  className="flex-1 py-2 bg-lime hover:bg-lime-soft text-bg-base text-xs font-black uppercase rounded transition"
                >
                  Copy & Send invite
                </button>
                <button
                  onClick={() => {
                    setShowInviteModal(false);
                    setInviteInput("");
                  }}
                  className="px-4 py-2 border border-rule hover:border-rule-strong text-bone hover:text-cream text-xs font-black uppercase rounded transition"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================
      6. DEBT INSTANT LOANS MODULE
========================================== */
interface LoansProps {
  fiatBalance: number;
  fiatAccounts: any[];
  activeLoans: any[];
  stocksPositions: any;
  stakingPositions: any;
  onTransact: (updatedLoans: any[], updatedAccounts: any[], tTitle: string, amtStr: string, details: string, extra: any) => void;
  showToast: any;
}

function LoansModule({ fiatBalance, fiatAccounts, activeLoans, stocksPositions, stakingPositions, onTransact, showToast }: LoansProps) {
  const [borrowModal, setBorrowModal] = useState(false);
  const [payAmountInput, setPayAmountInput] = useState("");
  const [selectedPaybackLoanId, setSelectedPaybackLoanId] = useState<number | null>(null);
  const [showBio, setShowBio] = useState(false);

  // Forms
  const [requestedAmount, setRequestedAmount] = useState(2500);
  const [requestedTerm, setRequestedTerm] = useState(12);

  // Derive maximum lending collateral limit based on user position (Require #1)
  const collateralValueEstimation = useMemo(() => {
    // AAPL: $175, TSLA: $210, ETH: $3450
    const aaplCount = stocksPositions.AAPL || 0;
    const tslaCount = stocksPositions.TSLA || 0;
    const ethCount = stakingPositions.ETH || 0;

    const totalVal = (aaplCount * 175) + (tslaCount * 210) + (ethCount * 3450);
    return totalVal;
  }, [stocksPositions, stakingPositions]);

  const maxLendingCredit = useMemo(() => {
    // Up to 60% LTV of available assets
    const limit = collateralValueEstimation * 0.60;
    return Math.max(1000, Number(limit.toFixed(2)));
  }, [collateralValueEstimation]);

  const activeLoanItem = selectedPaybackLoanId !== null ? activeLoans.find(l => l.id === selectedPaybackLoanId) : null;
  const matchLeft = activeLoanItem ? activeLoanItem.borrowed - activeLoanItem.repaid : 0;

  const handleActiveLoanDisbursal = () => {
    if (requestedAmount > maxLendingCredit) {
      showToast(`Collateral limit exceeded. Max available LTV borrow is $${maxLendingCredit.toLocaleString()}`, "error");
      return;
    }

    const newLoan = {
      id: Date.now(),
      borrowed: requestedAmount,
      repaid: 0,
      apr: 4.5,
      duration: requestedTerm,
      collateral: `${(requestedAmount / 175).toFixed(1)} AAPL Equiv. Vault Blocked`,
      date: "Today"
    };

    const updatedLoans = [...activeLoans, newLoan];
    const updatedAccounts = fiatAccounts.map((a: any) => {
      if (a.currency === "USD") {
        return { ...a, balance: Number((a.balance + requestedAmount).toFixed(2)) };
      }
      return a;
    });

    onTransact(
      updatedLoans,
      updatedAccounts,
      "Instant Loan Approved & Funded",
      `+$${requestedAmount.toLocaleString()}`,
      `Disbursed collateral loan principal directly to liquid checking balance over 4.5% APR repayment cycle.`,
      { network: "Finova Private Debt Ledger", sender: "Debt Issuance Pool", receiver: "USD Checking Balance" }
    );

    showToast(`Disbursed $${requestedAmount.toLocaleString()} directly to checking account!`, "success");
    setBorrowModal(false);
  };

  const handleRepayLoanSuccess = () => {
    if (!activeLoanItem) return;
    const amt = parseFloat(payAmountInput);
    if (isNaN(amt) || amt <= 0) {
      showToast("Repay volume must be positive.", "error");
      return;
    }
    if (amt > fiatBalance) {
      showToast("Insufficient checking cash to pay installment.", "error");
      return;
    }

    const updatedLoans = activeLoans.map(l => {
      if (l.id === activeLoanItem.id) {
        return { ...l, repaid: Number((l.repaid + amt).toFixed(2)) };
      }
      return l;
    }).filter(l => l.repaid < l.borrowed); // clear fully repaid

    const updatedAccounts = fiatAccounts.map((a: any) => {
      if (a.currency === "USD") {
        return { ...a, balance: Number((a.balance - amt).toFixed(2)) };
      }
      return a;
    });

    onTransact(
      updatedLoans,
      updatedAccounts,
      "Loan Repayment Executed",
      `-$${amt.toLocaleString()}`,
      `Repaid debt principal of active loan approved on ${activeLoanItem.date}`,
      { network: "Finova Private Debt Ledger", sender: "USD Checking Balance", receiver: "Lending Repayment Box" }
    );

    showToast(`Paid $${amt.toLocaleString()} successfully on loan.`, "success");
    setSelectedPaybackLoanId(null);
    setPayAmountInput("");
  };

  return (
    <div className="animate-in fade-in duration-200 text-center space-y-6 max-w-md mx-auto my-4">
      <div className="w-10 h-10 bg-lime/10 border border-lime/30 text-lime rounded-full flex items-center justify-center mx-auto">
        <Landmark className="w-5 h-5 text-lime" />
      </div>

      <div>
        <h2 className="text-xl sm:text-2xl font-display font-black text-cream leading-none">Instant Debt Lines</h2>
        <p className="text-bone text-xs leading-normal mt-1.5">
          Unlock instant liquid cash matching up to LTV (60%) of your stocks and crypto investment indexes. Clear collateral instantly.
        </p>
      </div>

      <div className="p-4 bg-bg-base/50 rounded-3 border border-rule text-left space-y-3.5">
        <div className="flex justify-between items-center text-xs">
          <span className="text-bone">Aggregated collateral valuation:</span>
          <span className="text-cream font-mono font-bold">${collateralValueEstimation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        <div className="flex justify-between items-center text-xs">
          <span className="text-bone">Available Instant Credit:</span>
          <span className="text-lime font-mono font-bold">${maxLendingCredit.toLocaleString()} USD</span>
        </div>

        <button 
          onClick={() => setBorrowModal(true)}
          className="w-full text-xs py-2.5 bg-lime hover:bg-[#55F085] text-bg-base rounded font-black uppercase transition-colors"
        >
          Request new credit line
        </button>
      </div>

      {activeLoans.length > 0 && (
        <div className="text-left space-y-2 mt-4">
          <h4 className="text-[10px] text-bone uppercase tracking-wider font-extrabold select-none">Your active credit lines</h4>
          {activeLoans.map(l => (
            <div key={l.id} className="p-3 bg-bg-base/30 border border-rule rounded-2 flex justify-between items-center gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold text-cream">Credit Line Approval ID: LN-{l.id.toString().slice(-4)}</div>
                <div className="text-[10px] font-mono text-bone">
                  Principal: <span className="text-cream">${l.borrowed.toLocaleString()}</span> | Paid: <span className="text-[#55F085]">${l.repaid.toLocaleString()}</span>
                </div>
                <div className="text-[9px] text-good font-bold uppercase tracking-wider">Collateral Index: {l.collateral}</div>
              </div>
              <button 
                onClick={() => {
                  setSelectedPaybackLoanId(l.id);
                  setPayAmountInput("");
                }}
                className="px-3 py-1 bg-rule hover:bg-rule-soft text-lime text-[10px] font-black uppercase rounded shrink-0 transition"
              >
                Pay installment
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedPaybackLoanId !== null && activeLoanItem && (
        <div className="p-4 bg-bg-base/70 border border-rule rounded-3 text-left space-y-4 animate-in slide-in-from-bottom-2 duration-150">
          <div className="flex justify-between items-center pb-2 border-b border-rule/30 text-xs">
            <span className="font-bold text-cream">Installment Repayment for LN-{activeLoanItem.id.toString().slice(-4)}</span>
            <span className="text-bone">Checking Liquid: ${fiatBalance.toLocaleString()}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div className="relative">
              <Input
                type="number"
                value={payAmountInput}
                onChange={e => setPayAmountInput(e.target.value)}
                placeholder="Repayment Size"
                className="bg-bg-base text-xs h-9 pr-6"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-bone font-bold">USD</span>
            </div>
            
            <div className="text-[11px] text-bone font-medium">
              Loan Remaining Debt: <span className="text-rose-400 font-mono font-bold">${matchLeft.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setSelectedPaybackLoanId(null)}
              className="flex-1 text-xs py-2 h-9"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                const val = parseFloat(payAmountInput);
                if (val <= 0 || val > fiatBalance || val > matchLeft) {
                  showToast("Amount surpasses checking balance or matches more than total borrowed remains", "error");
                  return;
                }
                setShowBio(true);
              }}
              disabled={!payAmountInput || parseFloat(payAmountInput) <= 0 || parseFloat(payAmountInput) > fiatBalance}
              className="flex-1 text-xs py-2 h-9 leading-none uppercase font-bold"
            >
              Sign Installment Payment
            </Button>
          </div>
        </div>
      )}

      {/* Borrow Modal Request slider sheet */}
      {borrowModal && (
        <div className="border border-rule/80 bg-bg-base/50 backdrop-blur rounded-3 p-4 text-left space-y-4 animate-in slide-in-from-bottom-2 duration-150">
          <div className="flex justify-between items-center pb-2 border-b border-rule/35">
            <span className="text-xs font-black uppercase text-cream tracking-tight">Active Repayment Calculator</span>
            <button onClick={() => setBorrowModal(false)} className="text-xs text-bone hover:text-cream underline">Close</button>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-bone">Borrow Amount</span>
                <span className="text-cream font-bold">${requestedAmount.toLocaleString()}</span>
              </div>
              <input 
                type="range" 
                min="500" 
                max={maxLendingCredit} 
                step="100" 
                value={requestedAmount} 
                onChange={e => setRequestedAmount(Number(e.target.value))} 
                className="w-full h-1 bg-rule rounded-lg appearance-none cursor-pointer accent-lime" 
                style={{ background: 'var(--color-rule)' }} 
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1 mb-1">
                <span className="text-bone">Amortization Term</span>
                <span className="text-cream font-bold">{requestedTerm} Months</span>
              </div>
              <input 
                type="range" 
                min="6" 
                max="36" 
                step="6" 
                value={requestedTerm} 
                onChange={e => setRequestedTerm(Number(e.target.value))} 
                className="w-full h-1 bg-rule rounded-lg appearance-none cursor-pointer accent-lime" 
                style={{ background: 'var(--color-rule)' }} 
              />
            </div>
          </div>

          {/* Computed Loan Cost preview */}
          {requestedAmount > 0 && (
            <div className="p-3 bg-bg-base/40 border border-rule/40 rounded-2 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-bone">Interest APR:</span>
                <span className="text-cream font-bold">4.50% constant</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bone">Monthly Installment Payment:</span>
                <span className="text-lime font-mono font-bold">
                  ${((requestedAmount * (1 + 0.045)) / requestedTerm).toFixed(2)} / mo
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-bone">LTV Collateral Margin:</span>
                <span className="text-[#55F085]">Safe ({(requestedAmount / collateralValueEstimation * 100).toFixed(0)}% Utilized)</span>
              </div>
            </div>
          )}

          <Button
            onClick={() => {
              if (requestedAmount > maxLendingCredit) {
                showToast("Loan credit limits surpassed.", "error");
                return;
              }
              setShowBio(true);
            }}
            disabled={requestedAmount <= 0}
            className="w-full h-10 text-xs text-cream uppercase font-black"
          >
            Disburse Instant collateral loan
          </Button>
        </div>
      )}

      <BiometricModal 
        isOpen={showBio} 
        onClose={() => setShowBio(false)} 
        onSuccess={selectedPaybackLoanId !== null ? handleRepayLoanSuccess : handleActiveLoanDisbursal} 
        actionText="Sign lending collateralized liability authorization" 
      />
    </div>
  );
}

/* ==========================================
      CENTRALIZED STOCKS DIRECTORY LIST
========================================== */
function StocksDirectory({ filter, positions, selected, onSelect }: any) {
  const list = Object.keys(STOCKS_DB).filter(sym => {
    const data = STOCKS_DB[sym];
    return sym.toLowerCase().includes(filter.toLowerCase()) || data.name.toLowerCase().includes(filter.toLowerCase());
  });

  return (
    <div className="space-y-1.5 font-sans">
      {list.map(sym => {
        const d = STOCKS_DB[sym];
        const shares = positions[sym] || 0;
        const isActive = selected === sym;
        return (
          <div 
            key={sym}
            onClick={() => onSelect(sym)}
            className={`p-2 rounded-2 flex justify-between items-center cursor-pointer transition ${
              isActive ? "bg-rule/40 border border-rule text-cream" : "hover:bg-bg-elev border border-transparent hover:text-cream text-bone"
            }`}
          >
            <div>
              <div className="text-xs font-bold font-sans flex items-center gap-1.5">
                <span className="text-[10px] w-4 h-4 bg-bg-base rounded flex items-center justify-center text-cream font-mono font-black select-none">{d.tag}</span>
                <span>{d.name}</span>
              </div>
              <div className="text-[9px] text-bone font-mono mt-0.5">{shares.toFixed(2)} AAPL shares • Owned</div>
            </div>
            
            <div className="text-right">
              <span className="font-mono text-xs font-bold block">${d.basePrice.toFixed(2)}</span>
              <span className="text-[9px] text-[#55F085] flex items-center gap-1 leading-none mt-0.5"><TrendingUp className="w-2.5 h-2.5" /> +1.2%</span>
            </div>
          </div>
        );
      })}
      {list.length === 0 && <div className="text-center py-4 text-xs text-bone">No matching Stocks indices found.</div>}
    </div>
  );
}

/* ==========================================
      CRYPTO WALLETS DIRECTORY LIST
========================================== */
function CryptoDexDirectory({ filter, accounts }: any) {
  const wallets = accounts.filter((a: any) => a.type === "crypto" && (a.currency.includes(filter.toUpperCase()) || a.name.toLowerCase().includes(filter.toLowerCase())));

  return (
    <div className="space-y-1.5 font-sans">
      {wallets.map((w: any) => (
        <div key={w.id} className="p-2 bg-bg-base/20 border border-rule/30 rounded-2 flex justify-between items-center">
          <div>
            <div className="text-xs font-bold text-cream flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-rule/80 text-white flex items-center justify-center text-[10px] select-none font-bold">{w.symbol}</span>
              <span>{w.name} Wallet</span>
            </div>
            <p className="text-[9px] text-bone font-mono mt-0.5">Aggregator Route enabled</p>
          </div>
          <div className="text-right">
            <span className="font-mono text-xs font-bold text-cream block">{w.balance} {w.currency}</span>
            <span className="text-[9px] text-bone font-mono block">{w.fiatValue || `$${w.balance.toLocaleString()}`}</span>
          </div>
        </div>
      ))}
      {wallets.length === 0 && <div className="text-center py-4 text-xs text-bone">No companion Crypto index found.</div>}
    </div>
  );
}

/* ==========================================
      STAKING VAULTS DIRECTORY LIST
========================================== */
function StakingDirectory({ filter, staking, selected, onSelect }: any) {
  const list = Object.keys(VAULTS_DB).filter(sym => {
    const data = VAULTS_DB[sym];
    return sym.toLowerCase().includes(filter.toLowerCase()) || data.name.toLowerCase().includes(filter.toLowerCase());
  });

  return (
    <div className="space-y-1.5 font-sans">
      {list.map(sym => {
        const d = VAULTS_DB[sym];
        const valueLocked = staking[sym] || 0.0;
        const isActive = selected === sym;
        return (
          <div 
            key={sym}
            onClick={() => onSelect(sym)}
            className={`p-2 rounded-2 flex justify-between items-center cursor-pointer transition ${
              isActive ? "bg-rule/40 border border-rule text-cream" : "hover:bg-bg-elev border border-transparent hover:text-cream text-bone"
            }`}
          >
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-cream flex items-center gap-1.5">
                <span className="w-4 h-4 bg-bg-base rounded flex items-center justify-center text-cream font-mono font-black select-none">{sym}</span>
                <span>{sym} Validator</span>
              </div>
              <div className="text-[9px] text-bone font-mono">My Locked stake: {valueLocked} {sym}</div>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-good block">{d.apy} APY</span>
              <span className="text-[9px] text-bone block uppercase">Yield compound</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ==========================================
      7. MULTI-ASSET INTEGRATED CONVERTER 
========================================== */
function ConverterWidget({ showToast }: any) {
  const [amountInput, setAmountInput] = useState("1");
  const [fromUnit, setFromUnit] = useState("ETH");
  const [toUnit, setToUnit] = useState("USD");

  const calculatedOutput = useMemo(() => {
    const val = parseFloat(amountInput);
    if (isNaN(val) || val <= 0) return 0;
    
    // convert fromUnit -> USD (1 fromUnit = x USD -> so USD value is val / CORE_RATES[fromUnit])
    const fromUnitRate = CORE_RATES[fromUnit] || 1.0;
    const toUnitRate = CORE_RATES[toUnit] || 1.0;

    const valUSD = val / fromUnitRate;
    const finalVal = valUSD * toUnitRate;
    return finalVal;
  }, [amountInput, fromUnit, toUnit]);

  return (
    <Card className="p-4 sm:p-5 border-rule-strong bg-bg-elev/40 backdrop-blur">
      <div className="flex items-center gap-2 mb-3">
        <Calculator className="w-4 h-4 text-lime" />
        <h3 className="text-xs sm:text-sm font-bold text-cream uppercase tracking-tight select-none">Global Currency & Asset Converter</h3>
      </div>

      <div className="space-y-3">
        {/* INPUT SOURCE SECTION */}
        <div>
          <label className="text-[9px] text-bone uppercase tracking-widest font-black block mb-1">Exchange From</label>
          <div className="flex gap-2">
            <Input 
              type="number"
              value={amountInput}
              onChange={e => setAmountInput(e.target.value)}
              placeholder="1.0"
              className="bg-bg-base border-rule text-xs sm:text-sm font-bold h-9 flex-1"
            />
            <select
              value={fromUnit}
              onChange={e => setFromUnit(e.target.value)}
              className="bg-bg-base border border-rule text-cream text-[11px] font-bold px-2 rounded focus:outline-none focus:border-lime"
            >
              {Object.keys(CORE_RATES).map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        {/* SWAP VALUE INDICATOR ACTION */}
        <div className="flex justify-center -my-1">
          <button 
            type="button"
            onClick={() => {
              const temp = fromUnit;
              setFromUnit(toUnit);
              setToUnit(temp);
            }}
            className="w-7 h-7 rounded-full bg-rule border border-rule-strong flex items-center justify-center hover:border-lime active:scale-95 transition-all"
            title="Symmetries Swap Conversions"
          >
            <ArrowRightLeft className="w-3 h-3 text-bone" />
          </button>
        </div>

        {/* OUTPUT DESTINATION SECTION */}
        <div>
          <label className="text-[9px] text-bone uppercase tracking-widest font-black block mb-1">Exchange To</label>
          <div className="flex gap-2">
            <div className="bg-bg-base border border-rule flex-1 rounded text-xs sm:text-sm font-bold h-9 px-3 flex items-center text-cream">
              {calculatedOutput > 0 ? (
                <span className="font-mono">{calculatedOutput.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</span>
              ) : "0.00"}
            </div>
            <select
              value={toUnit}
              onChange={e => setToUnit(e.target.value)}
              className="bg-bg-base border border-rule text-cream text-[11px] font-bold px-2 rounded focus:outline-none focus:border-lime"
            >
              {Object.keys(CORE_RATES).map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        {/* live rate helper card footer */}
        <div className="p-2 rounded bg-bg-base/30 border border-rule/30 text-[10px] text-bone flex items-center justify-between text-center font-mono">
          <span>Live Index Rate:</span>
          <span className="text-lime font-bold">1 {fromUnit} = {( (1 / (CORE_RATES[fromUnit] || 1)) * (CORE_RATES[toUnit] || 1)).toLocaleString(undefined, { maximumFractionDigits: 6 })} {toUnit}</span>
        </div>
      </div>
    </Card>
  );
}
