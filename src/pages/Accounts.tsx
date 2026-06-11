import React, { useState, useEffect } from "react";
import { Card, Button, Input } from "../components/ui";
import { 
  Plus, ArrowRightLeft, ArrowUpRight, ArrowDownRight, Wallet as WalletIcon, 
  Landmark, X, ChevronDown, Check, ExternalLink, ShieldCheck, Copy, Sparkles, PiggyBank 
} from "lucide-react";
import { Link } from "react-router-dom";
import { BiometricModal } from "../components/BiometricModal";
import { useToast } from "../components/Toast";

interface Account {
  id: string;
  currency: string;
  name: string;
  symbol: string;
  balance: number;
  fiatValue?: string;
  color: string;
  type: "fiat" | "crypto";
  primary?: boolean;
}

interface SavingsGoal {
  id: string;
  title: string;
  current: number;
  target: number;
  col: string;
}

interface PaymentSource {
  id: string;
  type: "bank" | "card";
  name: string;
  details: string;
  holder: string;
}

const DEFAULT_FIAT_ACCOUNTS: Account[] = [
  { id: "usd", currency: "USD", name: "US Dollar", symbol: "$", balance: 100000000.00, color: "bg-green-500", type: "fiat", primary: true },
  { id: "eur", currency: "EUR", name: "Euro", symbol: "€", balance: 100000000.00, color: "bg-blue-600", type: "fiat" },
  { id: "ngn", currency: "NGN", name: "Nigerian Naira", symbol: "₦", balance: 100000000.00, color: "bg-emerald-600", type: "fiat" }
];

const DEFAULT_CRYPTO_ACCOUNTS: Account[] = [
  { id: "btc", currency: "BTC", name: "Bitcoin", symbol: "₿", balance: 100000000.00, fiatValue: "$6,500,000,000,000.00", color: "bg-[#F7931A]", type: "crypto" },
  { id: "eth", currency: "ETH", name: "Ethereum", symbol: "Ξ", balance: 100000000.00, fiatValue: "$340,000,000,000.00", color: "bg-[#627EEA]", type: "crypto" },
  { id: "usdc", currency: "USDC", name: "USD Coin", symbol: "$", balance: 100000000.00, fiatValue: "$100,000,000.00", color: "bg-[#2775CA]", type: "crypto" }
];

const DEFAULT_GOALS: SavingsGoal[] = [
  { id: "goal-1", title: "Emergency Fund", current: 8000, target: 10000, col: "bg-[#008751]" },
  { id: "goal-2", title: "Travel to Japan", current: 1500, target: 5000, col: "bg-[#6BB6E8]" },
  { id: "goal-3", title: "New Car", current: 2400, target: 4000, col: "bg-[#F0B23E]" },
  { id: "goal-4", title: "Wedding", current: 5000, target: 20000, col: "bg-[#D6FF3F]" }
];

// Helper for custom dropdown
function CustomDropdown({ 
  label, 
  options, 
  selected, 
  onChange, 
  placeholder = "Select option..." 
}: { 
  label?: string; 
  options: any[]; 
  selected: any; 
  onChange: (val: any) => void; 
  placeholder?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="relative w-full">
      {label && <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">{label}</label>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-11 flex items-center justify-between bg-bg-base border border-rule rounded-2 px-3 text-sm text-cream hover:border-lime/50 transition-colors text-left font-medium"
      >
        <span className="truncate">{selected ? (selected.name || selected.label || selected) : placeholder}</span>
        <ChevronDown className={`w-4 h-4 text-bone transition-transform shrink-0 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-bg-elev border border-rule-strong rounded-2 shadow-xl z-50 py-1 divide-y divide-rule/30">
            {options.map((opt, i) => {
              const displayVal = opt.name || opt.label || opt;
              const isSel = selected === opt || (selected && opt && (selected.id === opt.id || selected === opt.id));
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 text-xs text-bone hover:text-cream hover:bg-rule-soft transition-colors flex items-center justify-between"
                >
                  <span className="font-medium">{displayVal}</span>
                  {isSel && <Check className="w-3.5 h-3.5 text-lime shrink-0" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default function Accounts() {
  const { showToast } = useToast();
  
  // Storage States
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [paymentSources, setPaymentSources] = useState<PaymentSource[]>([]);

  // Modal States
  const [activeModal, setActiveModal] = useState<"none" | "deposit" | "withdraw" | "exchange" | "addMoney" | "newAccount" | "goalDetails" | "newGoal">("none");
  const [selectedCurrency, setSelectedCurrency] = useState<string>("");
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);

  // Form Fields
  const [amount, setAmount] = useState("");
  const [fiatSource, setFiatSource] = useState<PaymentSource | null>(null);
  const [cryptoNetwork, setCryptoNetwork] = useState("Native Chain");
  const [cryptoAddress, setCryptoAddress] = useState("");
  
  // Exchange Modal Fields
  const [exchangeFrom, setExchangeFrom] = useState<Account | null>(null);
  const [exchangeTo, setExchangeTo] = useState<Account | null>(null);
  const [exchangeAmount, setExchangeAmount] = useState("");

  // Goal Interaction Fields
  const [goalAmount, setGoalAmount] = useState("");
  const [goalActionType, setGoalActionType] = useState<"deposit" | "withdraw">("deposit");

  // New Goal Fields
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalColor, setNewGoalColor] = useState("bg-[#D6FF3F]");

  // Biometrics
  const [showBio, setShowBio] = useState(false);
  const [bioAction, setBioAction] = useState("");
  const [queuedAction, setQueuedAction] = useState<() => void>(() => {});

  // Load state from local storage on mount
  useEffect(() => {
    // 1. Load accounts
    const savedAccs = localStorage.getItem("fintech_accounts");
    if (savedAccs) {
      setAccounts(JSON.parse(savedAccs));
    } else {
      const initial = [...DEFAULT_FIAT_ACCOUNTS, ...DEFAULT_CRYPTO_ACCOUNTS];
      localStorage.setItem("fintech_accounts", JSON.stringify(initial));
      setAccounts(initial);
    }

    // 2. Load goals
    const savedGoals = localStorage.getItem("fintech_goals");
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    } else {
      localStorage.setItem("fintech_goals", JSON.stringify(DEFAULT_GOALS));
      setGoals(DEFAULT_GOALS);
    }

    // 3. Load linked payment sources
    const savedSources = localStorage.getItem("fintech_payment_sources");
    if (savedSources) {
      setPaymentSources(JSON.parse(savedSources));
    } else {
      const DEFAULT_SOURCES: PaymentSource[] = [
        { id: "src-1", type: "bank", name: "Bank of America", details: "****4920", holder: "John Doe" },
        { id: "src-2", type: "bank", name: "Chase Bank", details: "****1142", holder: "John Doe" },
        { id: "src-3", type: "card", name: "Debit Card (Visa)", details: "****5521", holder: "John Doe" },
      ];
      localStorage.setItem("fintech_payment_sources", JSON.stringify(DEFAULT_SOURCES));
      setPaymentSources(DEFAULT_SOURCES);
    }
  }, [activeModal]);

  // Sync to local storage helper
  const updateAccountsInStorage = (updatedList: Account[]) => {
    localStorage.setItem("fintech_accounts", JSON.stringify(updatedList));
    setAccounts(updatedList);
  };

  const updateGoalsInStorage = (updatedGoals: SavingsGoal[]) => {
    localStorage.setItem("fintech_goals", JSON.stringify(updatedGoals));
    setGoals(updatedGoals);
  };

  // Action Launchers
  const handleAction = (modal: typeof activeModal, currencyCode?: string, goal?: SavingsGoal) => {
    setAmount("");
    setGoalAmount("");
    setExchangeAmount("");
    setSelectedCurrency(currencyCode || "USD");
    setSelectedGoal(goal || null);
    
    if (modal === "exchange") {
      const usdAcc = accounts.find(a => a.currency === "USD") || accounts[0];
      const eurAcc = accounts.find(a => a.currency === "EUR") || accounts[1];
      setExchangeFrom(usdAcc || null);
      setExchangeTo(eurAcc || null);
    }

    // Default primary payment source if available
    if (paymentSources.length > 0) {
      setFiatSource(paymentSources[0]);
    } else {
      setFiatSource(null);
    }

    setActiveModal(modal);
  };

  const closeModal = () => {
    setActiveModal("none");
    setSelectedGoal(null);
  };

  const triggerBiometric = (actionLabel: string, actionCallback: () => void) => {
    setBioAction(actionLabel);
    setQueuedAction(() => actionCallback);
    setShowBio(true);
  };

  const handleBioSuccess = () => {
    queuedAction();
    setShowBio(false);
    closeModal();
  };

  // --- ACTIONS IMPLEMENTATION ---

  // 1. ADD MONEY (Top right button to fund fiat balances)
  const executeAddMoney = () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      showToast("Please enter a valid deposit amount.", "error");
      return;
    }
    if (!fiatSource) {
      showToast("Please select or link a payment source.", "error");
      return;
    }

    triggerBiometric(`Deposit $${val.toFixed(2)} from ${fiatSource.name}`, () => {
      const updated = accounts.map(a => {
        if (a.currency === "USD") {
          return { ...a, balance: a.balance + val };
        }
        return a;
      });
      updateAccountsInStorage(updated);
      showToast(`Deposited $${val.toLocaleString()} from ${fiatSource.name} successfully!`, "success");
    });
  };

  // 2. FIAT/CRYPTO DEPOSIT (Specific Account Card Click)
  const executeDepositSpecific = () => {
    const activeAcc = accounts.find(a => a.currency === selectedCurrency);
    if (!activeAcc) return;

    if (activeAcc.type === "fiat") {
      const val = parseFloat(amount);
      if (!val || val <= 0) {
        showToast("Enter a valid deposit amount.", "error");
        return;
      }
      if (!fiatSource) {
        showToast("Please select a valid funding source.", "error");
        return;
      }

      triggerBiometric(`Deposit ${activeAcc.symbol}${val} into ${selectedCurrency} Account`, () => {
        const updated = accounts.map(a => {
          if (a.currency === selectedCurrency) {
            return { ...a, balance: a.balance + val };
          }
          return a;
        });
        updateAccountsInStorage(updated);
        showToast(`Funded ${selectedCurrency} balance with ${activeAcc.symbol}${val.toLocaleString()}.`, "success");
      });
    } else {
      // Crypto Deposits are passive (simulation of transfer)
      const val = parseFloat(amount);
      if (!val || val <= 0) {
        showToast("Enter simulated crypto transfer amount.", "error");
        return;
      }

      triggerBiometric(`Simulate reception of ${val} ${selectedCurrency}`, () => {
        const updated = accounts.map(a => {
          if (a.currency === selectedCurrency) {
            return { ...a, balance: a.balance + val };
          }
          return a;
        });
        updateAccountsInStorage(updated);
        showToast(`Simulated transaction verified! Added ${val} ${selectedCurrency} to your wallet.`, "success");
      });
    }
  };

  // 3. WITHDRAW (Fiat/Crypto specific Withdrawal)
  const executeWithdraw = () => {
    const activeAcc = accounts.find(a => a.currency === selectedCurrency);
    if (!activeAcc) return;

    const val = parseFloat(amount);
    if (!val || val <= 0) {
      showToast("Please enter a valid withdrawal amount.", "error");
      return;
    }

    if (val > activeAcc.balance) {
      showToast(`Insufficient balance in your ${selectedCurrency} account.`, "error");
      return;
    }

    if (activeAcc.type === "fiat") {
      if (!fiatSource) {
        showToast("Please select withdrawal destination account.", "error");
        return;
      }

      triggerBiometric(`Withdraw ${activeAcc.symbol}${val.toFixed(2)} to ${fiatSource.name}`, () => {
        const updated = accounts.map(a => {
          if (a.currency === selectedCurrency) {
            return { ...a, balance: a.balance - val };
          }
          return a;
        });
        updateAccountsInStorage(updated);
        showToast(`Withdrew ${activeAcc.symbol}${val.toLocaleString()} to ${fiatSource.name}. Funds arriving in 1-2 business days.`, "success");
      });
    } else {
      // Crypto Withdrawal logic
      if (!cryptoAddress) {
        showToast("Please specify a destination wallet address.", "error");
        return;
      }
      if (cryptoAddress.length < 12) {
        showToast("Please enter a valid crypto wallet address.", "error");
        return;
      }

      const fee = selectedCurrency === "BTC" ? 0.0005 : (selectedCurrency === "ETH" ? 0.005 : 2.5);
      const totalCost = val + fee;

      if (totalCost > activeAcc.balance) {
        showToast(`Insufficient balance to cover withdrawal amount plus network fee (${fee} ${selectedCurrency}).`, "error");
        return;
      }

      triggerBiometric(`Withdraw ${val} ${selectedCurrency} to external wallet`, () => {
        const updated = accounts.map(a => {
          if (a.currency === selectedCurrency) {
            return { ...a, balance: a.balance - totalCost };
          }
          return a;
        });
        updateAccountsInStorage(updated);
        showToast(`Sent ${val} ${selectedCurrency} to address successfully. Network Fee: ${fee} ${selectedCurrency}.`, "success");
      });
    }
  };

  // 4. EXCHANGE (Swap fiat/crypto between accounts)
  const executeExchange = () => {
    if (!exchangeFrom || !exchangeTo) return;
    if (exchangeFrom.currency === exchangeTo.currency) {
      showToast("Cannot exchange same currency.", "error");
      return;
    }

    const val = parseFloat(exchangeAmount);
    if (!val || val <= 0) {
      showToast("Please enter a valid exchange amount.", "error");
      return;
    }

    if (val > exchangeFrom.balance) {
      showToast(`Insufficient ${exchangeFrom.currency} balance.`, "error");
      return;
    }

    // Exchange Rates mock
    let rate = 1.0;
    if (exchangeFrom.currency === "USD" && exchangeTo.currency === "EUR") rate = 0.92;
    else if (exchangeFrom.currency === "EUR" && exchangeTo.currency === "USD") rate = 1.09;
    else if (exchangeFrom.currency === "USD" && exchangeTo.currency === "BTC") rate = 0.000015;
    else if (exchangeFrom.currency === "BTC" && exchangeTo.currency === "USD") rate = 67000;
    else if (exchangeFrom.currency === "USD" && exchangeTo.currency === "ETH") rate = 0.0003;
    else if (exchangeFrom.currency === "ETH" && exchangeTo.currency === "USD") rate = 3300;
    else rate = 1.15; // default fallback

    const receiveVal = val * rate;

    triggerBiometric(`Exchange ${val} ${exchangeFrom.currency} for ${receiveVal.toFixed(exchangeTo.type === "crypto" ? 6 : 2)} ${exchangeTo.currency}`, () => {
      const updated = accounts.map(a => {
        if (a.currency === exchangeFrom.currency) {
          return { ...a, balance: a.balance - val };
        }
        if (a.currency === exchangeTo.currency) {
          return { ...a, balance: a.balance + receiveVal };
        }
        return a;
      });
      updateAccountsInStorage(updated);
      showToast(`Exchanged ${val} ${exchangeFrom.currency} to ${receiveVal.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${exchangeTo.currency} instantly!`, "success");
    });
  };

  // 5. OPEN NEW ACCOUNT
  const executeOpenNewAccount = (assetName: string, currencyCode: string, type: "fiat" | "crypto") => {
    // Check if account already exists
    const exists = accounts.find(a => a.currency === currencyCode);
    if (exists) {
      showToast(`You already have an active ${currencyCode} account.`, "error");
      return;
    }

    const colCode = type === "fiat" ? "bg-amber-600" : "bg-[#D6FF3F]/80";
    const symbolCode = type === "fiat" ? "£" : "✦";

    triggerBiometric(`Register and open ${currencyCode} account`, () => {
      const newAcc: Account = {
        id: currencyCode.toLowerCase(),
        currency: currencyCode,
        name: assetName,
        symbol: symbolCode,
        balance: 0.00,
        color: colCode,
        type: type
      };
      const updated = [...accounts, newAcc];
      updateAccountsInStorage(updated);
      showToast(`Your new ${assetName} holds 0.00, ready for immediate transactions!`, "success");
    });
  };

  // 6. SAVINGS GOALS (Interact with goals)
  const executeGoalUpdate = () => {
    if (!selectedGoal) return;
    const val = parseFloat(goalAmount);
    if (!val || val <= 0) {
      showToast("Please enter a valid amount.", "error");
      return;
    }

    if (goalActionType === "deposit") {
      // Move from checking balance (USD) to general goal
      const checking = accounts.find(a => a.currency === "USD");
      if (!checking || checking.balance < val) {
        showToast("Insufficient USD checking account balance to make this Contribution.", "error");
        return;
      }

      triggerBiometric(`Contribute $${val} to ${selectedGoal.title}`, () => {
        // deduct USD checking
        const updatedAccs = accounts.map(a => {
          if (a.currency === "USD") return { ...a, balance: a.balance - val };
          return a;
        });
        updateAccountsInStorage(updatedAccs);

        // add to goal current
        const updatedGoals = goals.map(g => {
          if (g.id === selectedGoal.id) return { ...g, current: g.current + val };
          return g;
        });
        updateGoalsInStorage(updatedGoals);

        showToast(`Successfully contributed $${val.toLocaleString()} into your "${selectedGoal.title}" Goal!`, "success");
      });
    } else {
      // Withdraw from Goal to USD balance
      if (val > selectedGoal.current) {
        showToast("Outstanding goal balance is less than required withdrawal.", "error");
        return;
      }

      triggerBiometric(`Release $${val} from ${selectedGoal.title}`, () => {
        // deduct goal
        const updatedGoals = goals.map(g => {
          if (g.id === selectedGoal.id) return { ...g, current: g.current - val };
          return g;
        });
        updateGoalsInStorage(updatedGoals);

        // add to checking
        const updatedAccs = accounts.map(a => {
          if (a.currency === "USD") return { ...a, balance: a.balance + val };
          return a;
        });
        updateAccountsInStorage(updatedAccs);

        showToast(`Released $${val.toLocaleString()} back to your USD Account.`, "success");
      });
    }
  };

  // 7. CREATE NEW SAVINGS GOAL
  const executeCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle || !newGoalTarget) {
      showToast("Please declare a goal target title and amount.", "error");
      return;
    }

    const tar = parseFloat(newGoalTarget);
    if (!tar || tar <= 0) {
      showToast("Goal target must be a positive number.", "error");
      return;
    }

    const newGoal: SavingsGoal = {
      id: `goal-${Date.now()}`,
      title: newGoalTitle,
      current: 0,
      target: tar,
      col: newGoalColor
    };

    const updated = [...goals, newGoal];
    updateGoalsInStorage(updated);
    showToast(`Savings Goal "${newGoalTitle}" has been opened!`, "success");
    
    // reset form fields
    setNewGoalTitle("");
    setNewGoalTarget("");
    closeModal();
  };

  // Categorize accounts
  const fiatList = accounts.filter(a => a.type === "fiat");
  const cryptoList = accounts.filter(a => a.type === "crypto");

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto pb-24 lg:pb-0 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-cream">Accounts</h1>
          <p className="text-bone text-sm mt-1">Manage your Fiat and Crypto balances.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Link to="/app/sources" className="flex-1 sm:flex-none">
            <Button variant="secondary" className="w-full gap-2 px-4 shadow-sm border-rule hover:border-rule-strong">
              <Landmark className="w-4 h-4 text-lime" /> Link Source
            </Button>
          </Link>
          <Button variant="secondary" className="flex-1 sm:flex-none gap-2 px-5" onClick={() => handleAction("exchange")}>
            <ArrowRightLeft className="w-4 h-4"/> Swap
          </Button>
          <Button className="flex-1 sm:flex-none gap-2 px-6" onClick={() => handleAction("addMoney")}>
            <Plus className="w-4 h-4"/> Add Money
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Fiat Balances */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-bone tracking-wider uppercase">Fiat Accounts</h2>
          <div className="space-y-3">
            {fiatList.map(a => (
              <AccountCard 
                key={a.id}
                currency={a.currency}
                name={a.name}
                symbol={a.symbol}
                balance={a.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                color={a.color}
                primary={a.primary}
                onDeposit={() => handleAction("deposit", a.currency)}
                onWithdraw={() => handleAction("withdraw", a.currency)}
              />
            ))}

            <button 
              onClick={() => handleAction("newAccount")} 
              className="w-full h-14 rounded-3 border border-dashed border-rule text-bone flex items-center justify-center gap-2 hover:text-cream hover:border-rule-strong hover:bg-rule-soft transition-all text-sm font-bold"
            >
              <Plus className="w-4 h-4" /> Open New Account
            </button>
          </div>
        </div>

        {/* Crypto Balances */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-bone tracking-wider uppercase mt-6 lg:mt-0">Crypto Wallets</h2>
          <div className="space-y-3">
            {cryptoList.map(a => (
              <AccountCard 
                key={a.id}
                currency={a.currency}
                name={a.name}
                symbol={a.symbol}
                balance={a.balance.toString()}
                fiatValue={a.fiatValue}
                color={a.color}
                onDeposit={() => handleAction("deposit", a.currency)}
                onWithdraw={() => handleAction("withdraw", a.currency)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Savings Goals */}
      <div className="mt-8 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-bold text-bone tracking-wider uppercase">Savings Goals</h2>
          <button 
            onClick={() => handleAction("newGoal")}
            className="flex items-center gap-1.5 text-xs font-bold text-lime hover:text-lime-soft transition-colors"
          >
            <Plus className="w-4 h-4" /> New Goal
          </button>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {goals.map(g => (
            <div 
              key={g.id} 
              onClick={() => handleAction("goalDetails", undefined, g)}
              className="cursor-pointer"
            >
              <GoalCard 
                title={g.title} 
                current={g.current} 
                target={g.target} 
                col={g.col} 
              />
            </div>
          ))}
        </div>
      </div>

      {/* Overlays & Interactive Modals */}
      {activeModal !== "none" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-bg-base/80 backdrop-blur-sm" onClick={closeModal}></div>
          <Card className="relative w-full max-w-md p-6 shadow-2xl border border-rule-strong animate-in zoom-in-95 duration-200">
            <button onClick={closeModal} className="absolute right-4 top-4 text-bone hover:text-cream transition-colors">
              <X className="w-5 h-5" />
            </button>

            {/* EXCHANGE / SWAP FUNDS */}
            {activeModal === "exchange" && (
              <div className="space-y-5">
                <h2 className="text-lg font-bold text-cream font-display flex items-center gap-2"><ArrowRightLeft className="w-5 h-5 text-lime"/> Swap Currency</h2>
                <p className="text-xs text-bone">Convert fiat currencies or cryptocurrencies instantly inside the platform wallet.</p>
                
                <div className="space-y-4">
                  {/* From Selector */}
                  <div>
                    <span className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">From Currency</span>
                    <CustomDropdown 
                      selected={exchangeFrom}
                      options={accounts}
                      onChange={(acc) => {
                        setExchangeFrom(acc);
                        if (exchangeTo?.currency === acc.currency) {
                          setExchangeTo(accounts.find(a => a.currency !== acc.currency) || null);
                        }
                      }}
                    />
                    <div className="text-[11px] text-bone mt-1.5 flex justify-between px-1">
                      <span>Available: {exchangeFrom?.symbol}{exchangeFrom?.balance.toLocaleString(undefined, { maximumFractionDigits: 6 })}</span>
                      <span className="text-lime cursor-pointer hover:underline" onClick={() => setExchangeAmount(exchangeFrom?.balance.toString() || "")}>Use Max</span>
                    </div>
                  </div>

                  {/* Input Amount */}
                  <div>
                    <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Amount to Swap</label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      value={exchangeAmount}
                      onChange={e => setExchangeAmount(e.target.value)}
                      className="text-lg font-mono text-cream"
                    />
                  </div>

                  {/* Target To Selector */}
                  <div>
                    <span className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">To Currency</span>
                    <CustomDropdown 
                      selected={exchangeTo}
                      options={accounts.filter(a => a.currency !== exchangeFrom?.currency)}
                      onChange={(acc) => setExchangeTo(acc)}
                    />
                  </div>

                  {/* Swap rate visual info */}
                  {exchangeFrom && exchangeTo && exchangeAmount && (
                    <div className="p-3 bg-bg-base border border-rule rounded-2 text-xs space-y-1">
                      <div className="flex justify-between text-bone">
                        <span>Market rate:</span>
                        <span className="text-cream font-mono">1 {exchangeFrom.currency} = {
                          exchangeFrom.currency === "USD" && exchangeTo.currency === "EUR" ? "0.92 EUR" :
                          exchangeFrom.currency === "EUR" && exchangeTo.currency === "USD" ? "1.09 USD" :
                          exchangeFrom.currency === "USD" && exchangeTo.currency === "BTC" ? "0.000015 BTC" : "Rate update..."
                        }</span>
                      </div>
                      <div className="flex justify-between text-bone font-bold mt-1 pt-1 border-t border-rule/50">
                        <span>You will receive:</span>
                        <span className="text-lime font-mono">
                          {exchangeTo.symbol}{(Number(exchangeAmount) * (
                            (exchangeFrom.currency === "USD" && exchangeTo.currency === "EUR") ? 0.92 :
                            (exchangeFrom.currency === "EUR" && exchangeTo.currency === "USD") ? 1.09 :
                            (exchangeFrom.currency === "USD" && exchangeTo.currency === "BTC") ? 0.000015 :
                            (exchangeFrom.currency === "BTC" && exchangeTo.currency === "USD") ? 67000 : 0.85
                          )).toLocaleString(undefined, { maximumFractionDigits: 6 })}
                        </span>
                      </div>
                    </div>
                  )}

                  <Button className="w-full h-11 text-sm font-bold" onClick={executeExchange} disabled={!exchangeAmount}>
                    Confirm Swap Order
                  </Button>
                </div>
              </div>
            )}

            {/* ADD MONEY GENERAL */}
            {activeModal === "addMoney" && (
              <div className="space-y-5">
                <h2 className="text-lg font-bold text-cream font-display">Add Money</h2>
                <p className="text-xs text-bone">Deposit cash instantly into your fiat workspace using any verified source.</p>

                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Deposit Amount (USD)</label>
                    <Input 
                      type="number" 
                      placeholder="$0.00" 
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="text-lg font-mono font-bold text-cream"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Select Source</span>
                    {paymentSources.length > 0 ? (
                      <CustomDropdown 
                        selected={fiatSource ? `${fiatSource.name} (${fiatSource.details})` : null}
                        options={paymentSources.map(s => ({ ...s, label: `${s.name} (${s.details})` }))}
                        onChange={(opt) => setFiatSource(paymentSources.find(s => s.id === opt.id) || null)}
                      />
                    ) : (
                      <div className="p-3 bg-bg-base border border-dashed border-rule rounded-2 text-center text-xs space-y-2">
                        <p className="text-bone">No payment sources linked yet.</p>
                        <Link to="/app/sources" className="inline-block text-lime font-bold hover:underline">Link Bank or Card Source →</Link>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-bone bg-bg-base p-3 rounded-2 border border-rule">
                    <span>Fee:</span>
                    <span className="text-lime font-bold font-mono">Free</span>
                  </div>

                  <Button className="w-full h-12" onClick={executeAddMoney} disabled={!amount}>
                    Deposit Funds Now
                  </Button>
                </div>
              </div>
            )}

            {/* DEPOSIT (Specific Currency Card Click) */}
            {activeModal === "deposit" && (
              <div className="space-y-5">
                <h2 className="text-lg font-bold text-cream font-display flex items-center gap-1.5">
                  Deposit {selectedCurrency}
                </h2>
                
                {/* FIAT DEPOSIT SPLIT */}
                {accounts.find(a => a.currency === selectedCurrency)?.type === "fiat" ? (
                  <div className="space-y-4">
                    <p className="text-xs text-bone">Deposit fiat cash immediately into your checked balance wallet.</p>
                    <div>
                      <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Amount to Deposit</label>
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        value={amount}
                        className="font-mono text-lg text-cream"
                        onChange={e => setAmount(e.target.value)}
                      />
                    </div>

                    <div>
                      <span className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Funding Source</span>
                      {paymentSources.length > 0 ? (
                        <CustomDropdown 
                          selected={fiatSource ? `${fiatSource.name} (${fiatSource.details})` : null}
                          options={paymentSources.map(s => ({ ...s, label: `${s.name} (${s.details})` }))}
                          onChange={(opt) => setFiatSource(paymentSources.find(s => s.id === opt.id) || null)}
                        />
                      ) : (
                        <div className="p-3 bg-bg-base border border-dashed border-rule rounded-2 text-center text-xs">
                          <Link to="/app/sources" className="text-lime font-bold hover:underline">Link payment source first →</Link>
                        </div>
                      )}
                    </div>

                    <Button className="w-full h-11 mt-4" onClick={executeDepositSpecific} disabled={!amount}>
                      Fund Account
                    </Button>
                  </div>
                ) : (
                  /* CRYPTO DEPOSIT FLOW */
                  <div className="space-y-4">
                    <p className="text-xs text-bone">Receive crypto safely. Ensure you are sending over the selected network blockchain.</p>
                    
                    <div>
                      <span className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Blockchain Network</span>
                      <CustomDropdown 
                        selected={cryptoNetwork}
                        options={["Bitcoin Native Network", "Ethereum ERC-20", "Solana Chain", "BNB Smart Chain"]}
                        onChange={net => setCryptoNetwork(net)}
                      />
                    </div>

                    <div className="bg-bg-elev p-3 rounded-2 border border-rule text-center flex flex-col items-center">
                      <div className="w-36 h-36 bg-cream flex flex-col items-center justify-center p-3 rounded border text-black font-bold text-[10px] select-none gap-2 mb-3">
                        <PiggyBank className="w-8 h-8 text-lime" />
                        Scan Address QR Code
                        <span className="w-24 h-5 bg-lime text-bg-base flex items-center justify-center rounded font-mono text-[9px] font-extrabold uppercase">Verified API</span>
                      </div>

                      <div className="text-left w-full">
                        <label className="text-[10px] text-bone uppercase tracking-wider mb-1 block">Your Deposit Address ({selectedCurrency})</label>
                        <div className="flex gap-2 w-full">
                          <Input 
                            readOnly 
                            value={selectedCurrency === "BTC" ? "bc1qxy2kgdygjrsqtzq2n0yrf249" : "0x7bdfeae7a250392c4c9f"} 
                            className="font-mono text-xs text-cream select-all flex-1 h-9 bg-bg-base" 
                          />
                          <Button 
                            variant="secondary" 
                            className="h-9 px-3 shrink-0"
                            onClick={() => {
                              navigator.clipboard.writeText(selectedCurrency === "BTC" ? "bc1qxy2kgdygjrsqtzq2n0yrf249" : "0x7bdfeae7a250392c4c9f");
                              showToast("Deposit Address Copied", "success");
                            }}
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Simulation Inbound Transfer Tool */}
                    <div className="border border-lime/30 bg-lime/5 rounded-3 p-3 space-y-2">
                      <div className="flex items-center gap-1.5 text-lime font-bold text-xs">
                        <Sparkles className="w-4 h-4 text-lime animate-pulse" /> Simulate Inbound Transfer
                      </div>
                      <p className="text-[11px] text-bone">Easily fund this wallet by defining an amount to simulate receiving assets from outside.</p>
                      <div className="flex gap-2">
                        <Input 
                          type="number" 
                          placeholder="Amount..." 
                          value={amount} 
                          onChange={e => setAmount(e.target.value)} 
                          className="h-9 flex-1 text-xs bg-bg-base" 
                        />
                        <Button className="h-9 text-xs px-4" onClick={executeDepositSpecific} disabled={!amount}>
                          Simulate deposit
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* WITHDRAW (Fiat/Crypto specific withdrawal) */}
            {activeModal === "withdraw" && (
              <div className="space-y-5">
                <h2 className="text-lg font-bold text-cream font-display">Withdraw {selectedCurrency}</h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Withdrawal Amount</label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="font-mono text-lg text-cream"
                    />
                  </div>

                  {/* CRYPTO VS FIAT SPLIT */}
                  {accounts.find(a => a.currency === selectedCurrency)?.type === "fiat" ? (
                    <div>
                      {/* Fiat Withdrawal */}
                      <span className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Transfer Destination Account</span>
                      {paymentSources.length > 0 ? (
                        <CustomDropdown 
                          selected={fiatSource ? `${fiatSource.name} (${fiatSource.details})` : null}
                          options={paymentSources.map(s => ({ ...s, label: `${s.name} (${s.details})` }))}
                          onChange={(o) => setFiatSource(paymentSources.find(s => s.id === o.id) || null)}
                        />
                      ) : (
                        <div className="p-3 bg-bg-base border border-dashed border-rule rounded-2 text-center text-xs">
                          <Link to="/app/sources" className="text-lime font-bold hover:underline">Link bank payout account →</Link>
                        </div>
                      )}
                      
                      <div className="p-3 bg-bg-base rounded-2 border border-rule text-xs space-y-1.5 mt-4">
                        <div className="flex justify-between text-bone">
                          <span>Network Handling Fee:</span>
                          <span className="text-lime font-semibold">Free (0.00)</span>
                        </div>
                        <div className="flex justify-between text-bone">
                          <span>Processing time:</span>
                          <span className="text-cream">1 - 2 Business Days</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Crypto Withdrawal */
                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] text-bone uppercase tracking-wider mb-1 block">Recipient Wallet Address</label>
                        <Input 
                          type="text" 
                          placeholder="Please paste destination address (e.g. 0x...)" 
                          value={cryptoAddress}
                          onChange={e => setCryptoAddress(e.target.value)}
                          className="font-mono text-xs text-cream"
                        />
                      </div>

                      <div>
                        <span className="text-[11px] text-bone uppercase tracking-wider mb-1 block">Choose Network</span>
                        <CustomDropdown 
                          selected={cryptoNetwork}
                          options={["Bitcoin Native Blockchain", "ERC-20 Mainnet", "Solana SPL", "BSC Chain"]}
                          onChange={e => setCryptoNetwork(e)}
                        />
                      </div>

                      <div className="p-3 bg-bg-base border border-rule rounded-2 text-xs space-y-1 mt-2">
                        <div className="flex justify-between text-bone font-medium">
                          <span>Withdrawal fee:</span>
                          <span className="text-rust font-mono">
                            {selectedCurrency === "BTC" ? "0.0005 BTC" : selectedCurrency === "ETH" ? "0.005 ETH" : "2.5 USDC"}
                          </span>
                        </div>
                        <div className="flex justify-between text-bone text-[11px]">
                          <span>Arrival estimate:</span>
                          <span className="text-cream">~10 minutes</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button className="w-full h-11" onClick={executeWithdraw} disabled={!amount}>
                    Confirm Authorization
                  </Button>
                </div>
              </div>
            )}

            {/* OPEN NEW ACCOUNT */}
            {activeModal === "newAccount" && (
              <div className="space-y-5">
                <h2 className="text-lg font-bold text-cream font-display">Open New Account</h2>
                <p className="text-xs text-bone">Instantly register checked balance accounts or wallets for any major currency.</p>
                
                <div className="space-y-2 mt-4 max-h-[300px] overflow-y-auto pr-1">
                  {[
                    { name: "British Pound Sterling", code: "GBP", type: "fiat" },
                    { name: "Canadian Dollar", code: "CAD", type: "fiat" },
                    { name: "Swiss Franc", code: "CHF", type: "fiat" },
                    { name: "Solana Coin", code: "SOL", type: "crypto" },
                    { name: "Cardano Token", code: "ADA", type: "crypto" },
                    { name: "Ripple Swaps", code: "XRP", type: "crypto" }
                  ].map((asset, i) => {
                    const isOwned = accounts.some(a => a.currency === asset.code);
                    return (
                      <div 
                        key={i} 
                        className={`flex items-center justify-between p-3 rounded-2 border border-rule hover:bg-rule-soft transition-colors transition-all ${isOwned ? 'opacity-50 cursor-not-allowed bg-rule-soft' : 'cursor-pointer'}`}
                        onClick={() => {
                          if (!isOwned) {
                            executeOpenNewAccount(asset.name, asset.code, asset.type as any);
                          }
                        }}
                      >
                        <div>
                          <p className={`font-bold text-sm ${isOwned ? 'text-bone' : 'text-cream'}`}>{asset.name}</p>
                          <p className="font-mono text-xs text-bone uppercase">{asset.code} · {asset.type}</p>
                        </div>
                        {isOwned ? (
                          <div className="text-[10px] text-lime font-bold uppercase tracking-wider">Active</div>
                        ) : (
                          <div className="w-7 h-7 bg-rule flex items-center justify-center rounded-full hover:bg-rule-strong text-lime">
                            <Plus className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SAVINGS GOAL DETAILS */}
            {activeModal === "goalDetails" && selectedGoal && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-cream font-display flex items-center gap-2"><PiggyBank className="w-5 h-5 text-lime"/> Goal Overview</h2>
                </div>

                <div className="bg-bg-base border border-rule rounded-3 p-4 text-center">
                  <span className="text-[11px] text-bone uppercase tracking-wider block">Currently Saved</span>
                  <h3 className="text-3xl font-mono font-black text-cream tracking-tight mt-1 mb-2">
                    ${selectedGoal.current.toLocaleString()}
                  </h3>
                  <div className="text-xs text-bone mb-3">
                    Target Goal Amount: <span className="font-bold text-cream">${selectedGoal.target.toLocaleString()}</span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="h-2.5 w-full bg-bg-elev border border-rule rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${selectedGoal.col} transition-all duration-1000`} 
                      style={{ width: `${Math.min((selectedGoal.current / selectedGoal.target) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-bone mt-2 font-mono">
                    <span>{((selectedGoal.current / selectedGoal.target) * 100).toFixed(0)}% reached</span>
                    <span>${(selectedGoal.target - selectedGoal.current).toLocaleString()} remaining</span>
                  </div>
                </div>

                {/* Sub-form to contribute/release funds */}
                <div className="space-y-4">
                  <div className="flex bg-bg-base border border-rule rounded-pill p-1">
                    <button 
                      type="button" 
                      onClick={() => setGoalActionType("deposit")}
                      className={`flex-1 text-center py-1.5 text-xs font-bold rounded-pill transition-all ${goalActionType === "deposit" ? 'bg-rule text-lime' : 'text-bone hover:text-cream'}`}
                    >
                      Contribute Funds
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setGoalActionType("withdraw")}
                      className={`flex-1 text-center py-1.5 text-xs font-bold rounded-pill transition-all ${goalActionType === "withdraw" ? 'bg-rule text-lime' : 'text-bone hover:text-cream'}`}
                    >
                      Release Back to Balance
                    </button>
                  </div>

                  <div>
                    <label className="text-[11px] text-bone uppercase tracking-wider mb-1 block">Amount (USD Checking Source)</label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      value={goalAmount}
                      onChange={e => setGoalAmount(e.target.value)}
                      className="font-mono text-base text-cream"
                    />
                  </div>

                  <Button className="w-full h-11" onClick={executeGoalUpdate} disabled={!goalAmount}>
                    {goalActionType === "deposit" ? "Add to Savings Goal" : "Withdraw to checked USD Balance"}
                  </Button>
                </div>
              </div>
            )}

            {/* CREATE NEW SAVINGS GOAL */}
            {activeModal === "newGoal" && (
              <form onSubmit={executeCreateGoal} className="space-y-5">
                <h2 className="text-lg font-bold text-cream font-display">Create Savings Goal</h2>
                <p className="text-xs text-bone">Separate funds into a dedicated visual goal compartment for your targeted purchases.</p>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Goal Title / Purpose</label>
                    <Input 
                      type="text" 
                      placeholder="e.g. Dream House, Vacation, Tax" 
                      value={newGoalTitle}
                      onChange={e => setNewGoalTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Target Goal Amount (USD)</label>
                    <Input 
                      type="number" 
                      placeholder="$1,000" 
                      value={newGoalTarget}
                      onChange={e => setNewGoalTarget(e.target.value)}
                      required
                      className="font-mono"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Goal Color Accent</span>
                    <div className="flex gap-2.5">
                      {["bg-[#D6FF3F]", "bg-[#6BB6E8]", "bg-[#F0B23E]", "bg-[#008751]", "bg-[#E25C5C]"].map((c, idx) => (
                        <button 
                          key={idx}
                          type="button"
                          onClick={() => setNewGoalColor(c)}
                          className={`w-8 h-8 rounded-full ${c} border-2 hover:scale-105 active:scale-95 transition-all text-center flex items-center justify-center shrink-0 ${newGoalColor === c ? 'border-white' : 'border-transparent'}`}
                        >
                          {newGoalColor === c && <Check className="w-4 h-4 text-bg-base" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" className="w-full h-11 mt-4">
                    Open Savings Compartment
                  </Button>
                </div>
              </form>
            )}

          </Card>
        </div>
      )}

      {/* Unified Secure Biometrics Overlay */}
      <BiometricModal isOpen={showBio} onClose={() => setShowBio(false)} onSuccess={handleBioSuccess} actionText={bioAction} />
    </div>
  );
}

function AccountCard({ currency, name, symbol, balance, fiatValue, color, primary, onDeposit, onWithdraw }: any) {
  return (
    <Card className={`p-4 sm:p-5 flex flex-col gap-4 transition-all hover:border-lime/30 group ${primary ? 'border-lime/20 bg-lime/5' : ''}`}>
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 ${color}`}>
            {symbol}
          </div>
          <div>
            <div className="text-cream font-bold">{name}</div>
            <div className="text-xs text-bone font-mono">{currency}</div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-lg font-mono font-bold text-cream tabular-nums">{symbol}{balance}</div>
          {fiatValue && <div className="text-xs text-bone font-mono">{fiatValue}</div>}
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={onDeposit} className="flex-1 h-8 text-xs bg-bg-elev">Deposit</Button>
        <Button variant="secondary" size="sm" onClick={onWithdraw} className="flex-1 h-8 text-xs bg-bg-elev text-rust hover:text-rust hover:border-rust border-bg-elev hover:bg-bg-elev transition-colors">Withdraw</Button>
      </div>
    </Card>
  );
}

function GoalCard({ title, current, target, col }: any) {
  const percent = Math.min((current / target) * 100, 100);
  return (
    <Card className="p-5 flex flex-col gap-3 hover:border-lime/20 hover:bg-rule-soft/20 transition-all">
      <div className="flex justify-between items-center gap-2">
        <div className="font-bold text-cream truncate flex-1 min-w-0" title={title}>{title}</div>
        <div className="text-xs font-mono text-bone shrink-0 whitespace-nowrap">
          <span className="text-lime font-bold">${current.toLocaleString()}</span>
          <span className="opacity-40">/</span>
          <span>${target.toLocaleString()}</span>
        </div>
      </div>
      <div className="h-3 w-full bg-bg-base border border-rule rounded-full overflow-hidden">
        <div className={`h-full ${col} transition-all duration-1000`} style={{ width: `${percent}%` }}></div>
      </div>
      <div className="text-[10px] text-bone text-right">{percent.toFixed(0)}% reached</div>
    </Card>
  );
}
