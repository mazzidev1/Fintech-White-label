import React, { useState, useEffect } from "react";
import { Card, Button, Input, Chip } from "../components/ui";
import { 
  Copy, CreditCard, Eye, EyeOff, Lock, Unlock, Settings, RefreshCw, 
  SmartphoneNfc, CheckCircle2, ChevronRight, Plus, Check, DollarSign,
  Trash2, Landmark, Truck, ShieldCheck, ShoppingBag, Globe, AlertCircle, Sparkles, Zap
} from "lucide-react";
import { useToast } from "../components/Toast";
import { BiometricModal } from "../components/BiometricModal";
import { motion, AnimatePresence } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";

interface CardItem {
  id: string;
  type: "virtual" | "physical";
  name: string;
  brand: "VISA" | "Mastercard";
  number: string;
  last4: string;
  expiry: string;
  cvv: string;
  isFrozen: boolean;
  fiatAccount: string; // e.g. "USD" | "EUR" | "NGN"
  spendingLimit: number;
  spendingUsed: number;
  isOnlineEnabled: boolean;
  isInternationalEnabled: boolean;
  isAtmEnabled: boolean;
  design: "slate" | "lime" | "gold" | "cyber";
  status: "active" | "ordered";
  shippingAddress?: string;
  shippingCity?: string;
  shippingZip?: string;
  shippingSpeed?: string;
}

interface AccountItem {
  id: string;
  currency: string;
  name: string;
  symbol: string;
  balance: number;
  color: string;
  type: string;
}

const DEFAULT_CARDS: CardItem[] = [
  {
    id: "card-1",
    type: "physical",
    name: "Fintech Private Slate",
    brand: "VISA",
    number: "4521 8933 2194 4821",
    last4: "4821",
    expiry: "12/28",
    cvv: "842",
    isFrozen: false,
    fiatAccount: "USD",
    spendingLimit: 10000,
    spendingUsed: 1420.50,
    isOnlineEnabled: true,
    isInternationalEnabled: true,
    isAtmEnabled: true,
    design: "slate",
    status: "active"
  },
  {
    id: "card-2",
    type: "virtual",
    name: "Daily Subscriptions",
    brand: "Mastercard",
    number: "5422 9981 1024 1152",
    last4: "1152",
    expiry: "09/29",
    cvv: "593",
    isFrozen: false,
    fiatAccount: "USD",
    spendingLimit: 250,
    spendingUsed: 44.97,
    isOnlineEnabled: true,
    isInternationalEnabled: false,
    isAtmEnabled: false,
    design: "lime",
    status: "active"
  }
];

export default function Cards() {
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [cards, setCards] = useState<CardItem[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [showBio, setShowBio] = useState<boolean>(false);
  const [bioActionText, setBioActionText] = useState<string>("");
  const [bioCallback, setBioCallback] = useState<() => void>(() => {});

  // Modal States
  const [activeModal, setActiveModal] = useState<"none" | "createCard" | "manageLimit" | "linkedAccount">("none");
  
  // Card Creation Form States
  const [createType, setCreateType] = useState<"virtual" | "physical">("virtual");
  const [cardName, setCardName] = useState<string>("");
  const [cardBrand, setCardBrand] = useState<"VISA" | "Mastercard">("VISA");
  const [cardAccount, setCardAccount] = useState<string>("USD");
  const [cardLimit, setCardLimit] = useState<number>(2500);
  const [cardDesign, setCardDesign] = useState<"slate" | "lime" | "gold" | "cyber">("slate");
  const [shippingAddress, setShippingAddress] = useState<string>("");
  const [shippingCity, setShippingCity] = useState<string>("");
  const [shippingZip, setShippingZip] = useState<string>("");
  const [shippingSpeed, setShippingSpeed] = useState<string>("standard");

  // Spending Limit Editing Status
  const [limitInput, setLimitInput] = useState<string>("");

  // Transaction Lists state
  const [transactions, setTransactions] = useState<any[]>([]);

  // Simulation State
  const [simMerchant, setSimMerchant] = useState<string>("Starbucks");
  const [simAmount, setSimAmount] = useState<string>("5.45");

  // Handle query parameter deep links
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get("action");
    if (action === "create-virtual") {
      setCreateType("virtual");
      setCardDesign("lime");
      setCardName("Instant Virtual Card");
      setActiveModal("createCard");
      navigate({ search: "" }, { replace: true });
    } else if (action === "order-physical") {
      setCreateType("physical");
      setCardDesign("slate");
      setCardName("Fintech Physical Metallic");
      setShippingAddress("100 Pine Street Ste 50");
      setShippingCity("San Francisco");
      setShippingZip("94111");
      setActiveModal("createCard");
      navigate({ search: "" }, { replace: true });
    }
  }, [location, navigate]);

  // Load state on mount
  useEffect(() => {
    // Load Cards
    const savedCards = localStorage.getItem("fintech_cards");
    if (savedCards) {
      try {
        setCards(JSON.parse(savedCards));
      } catch (e) {
        setCards(DEFAULT_CARDS);
        localStorage.setItem("fintech_cards", JSON.stringify(DEFAULT_CARDS));
      }
    } else {
      setCards(DEFAULT_CARDS);
      localStorage.setItem("fintech_cards", JSON.stringify(DEFAULT_CARDS));
    }

    // Load fiat/cash accounts
    const savedAccs = localStorage.getItem("fintech_accounts");
    if (savedAccs) {
      try {
        setAccounts(JSON.parse(savedAccs).filter((a: any) => a.type === "fiat"));
      } catch (e) {}
    } else {
      const mockAccs = [
        { id: "usd", currency: "USD", name: "US Dollar", symbol: "$", balance: 100000000.00, color: "bg-green-500", type: "fiat", primary: true },
        { id: "eur", currency: "EUR", name: "Euro", symbol: "€", balance: 100000000.00, color: "bg-blue-600", type: "fiat" },
        { id: "ngn", currency: "NGN", name: "Nigerian Naira", symbol: "₦", balance: 100000000.00, color: "bg-emerald-600", type: "fiat" }
      ];
      setAccounts(mockAccs);
    }

    // Load Transactions
    const savedTxs = localStorage.getItem("fintech_transactions");
    if (savedTxs) {
      try {
        setTransactions(JSON.parse(savedTxs));
      } catch (e) {}
    }
  }, []);

  const activeCard = cards[selectedIdx] || cards[0] || null;

  const saveCards = (updatedCards: CardItem[]) => {
    setCards(updatedCards);
    localStorage.setItem("fintech_cards", JSON.stringify(updatedCards));
  };

  const syncAccounts = (updatedAccounts: any[]) => {
    // Keep crypto accounts if there is any inside full set
    const savedAccs = localStorage.getItem("fintech_accounts");
    let fullSet = updatedAccounts;
    if (savedAccs) {
      try {
        const parsed = JSON.parse(savedAccs);
        const cryptos = parsed.filter((a: any) => a.type === "crypto");
        fullSet = [...updatedAccounts, ...cryptos];
      } catch (e) {}
    }
    localStorage.setItem("fintech_accounts", JSON.stringify(fullSet));
    setAccounts(updatedAccounts.filter((a: any) => a.type === "fiat"));
  };

  // Helper to trigger biometrics
  const triggerAuthAction = (text: string, callback: () => void) => {
    setBioActionText(text);
    setBioCallback(() => callback);
    setShowBio(true);
  };

  // Toggle Features
  const handleToggleFeature = (feature: "isOnlineEnabled" | "isInternationalEnabled" | "isAtmEnabled") => {
    if (!activeCard) return;
    const updated = cards.map((c, i) => {
      if (i === selectedIdx) {
        return { ...c, [feature]: !c[feature] };
      }
      return c;
    });
    saveCards(updated);
    showToast(`Updated card settings successfully.`, "success");
  };

  // Freeze/Unfreeze Action
  const handleToggleFreeze = () => {
    if (!activeCard) return;
    const nextState = !activeCard.isFrozen;
    const label = nextState ? "Freeze card security lookup" : "Unfreeze card authorization checks";
    triggerAuthAction(label, () => {
      const updated = cards.map((c, i) => {
        if (i === selectedIdx) {
          return { ...c, isFrozen: nextState };
        }
        return c;
      });
      saveCards(updated);
      showToast(nextState ? "Card frozen. All authorization queries will be rejected." : "Card unfrozen and functional.", "success");
    });
  };

  // Apple Pay setup
  const handleAddToApplePay = () => {
    if (!activeCard) return;
    if (activeCard.isFrozen) {
      showToast("Cannot add frozen card to Apple Pay.", "error");
      return;
    }
    triggerAuthAction(`Register ${activeCard.name} with Apple Wallet secure enclave`, () => {
      showToast(`${activeCard.name} successfully linked with Apple Wallet.`, "success");
    });
  };

  // Card Replacement
  const handleReplaceCard = () => {
    if (!activeCard) return;
    triggerAuthAction(`Revoke existing card and request new authorization set`, () => {
      // Re-generate numbers
      const brandPrefix = activeCard.brand === "VISA" ? "4532" : "5412";
      const numPart1 = Math.floor(1000 + Math.random() * 9000).toString();
      const numPart2 = Math.floor(1000 + Math.random() * 9000).toString();
      const numPart3 = Math.floor(1000 + Math.random() * 9000).toString();
      const newNum = `${brandPrefix} ${numPart1} ${numPart2} ${numPart3}`;
      
      const mon = String(Math.floor(1 + Math.random() * 12)).padStart(2, "0");
      const yr = String(new Date().getFullYear() % 100 + 5);
      
      const newCard = {
        ...activeCard,
        number: newNum,
        last4: numPart3,
        expiry: `${mon}/${yr}`,
        cvv: String(Math.floor(100 + Math.random() * 900)),
        spendingUsed: 0,
        isFrozen: false
      };

      const updated = cards.map((c, i) => i === selectedIdx ? newCard : c);
      saveCards(updated);
      showToast("Card credentials reissued successfully! Your previous card is now dead.", "success");
    });
  };

  // Delete Card (Virtual only)
  const handleDeleteCard = () => {
    if (!activeCard) return;
    triggerAuthAction(`Terminate and delete virtual card '${activeCard.name}'`, () => {
      const updated = cards.filter((c, i) => i !== selectedIdx);
      saveCards(updated);
      setSelectedIdx(0);
      showToast("Virtual card deleted from ledger.", "success");
    });
  };

  // Linked Spend Account Choice
  const handleUpdateSpendAccount = (curr: string) => {
    if (!activeCard) return;
    const updated = cards.map((c, i) => {
      if (i === selectedIdx) {
        return { ...c, fiatAccount: curr };
      }
      return c;
    });
    saveCards(updated);
    setActiveModal("none");
    showToast(`Card spending linked directly to ${curr} ledger.`, "success");
  };

  // Create Virtual/Physical card submit
  const handleCreateCardSubmit = () => {
    if (!cardName.trim()) {
      showToast("Please enter a custom label or card name.", "error");
      return;
    }

    const fundingAcctObj = accounts.find(a => a.currency === cardAccount);
    if (!fundingAcctObj) {
      showToast("Selected funding account not found.", "error");
      return;
    }

    // If Physical and express overnight order, check overnight shipping fee
    const shippingFee = (createType === "physical" && shippingSpeed === "express") ? 15.00 : 0.00;
    if (shippingFee > 0 && fundingAcctObj.balance < shippingFee) {
      showToast(`Insufficient checking balance in ${cardAccount} account to pay for $15 overnight express fee.`, "error");
      return;
    }

    const triggerLabel = createType === "virtual" 
      ? `Issue instantly active virtual ${cardBrand}`
      : `Initiate production of ${cardBrand} physical card & debit shipping fee`;

    triggerAuthAction(triggerLabel, () => {
      // Create actual card state
      const brandPrefix = cardBrand === "VISA" ? "4532" : "5412";
      const numPart1 = Math.floor(1000 + Math.random() * 9000).toString();
      const numPart2 = Math.floor(1000 + Math.random() * 9000).toString();
      const numPart3 = Math.floor(1000 + Math.random() * 9000).toString();
      const fullNum = `${brandPrefix} ${numPart1} ${numPart2} ${numPart3}`;
      
      const month = String(Math.floor(1 + Math.random() * 12)).padStart(2, "0");
      const year = String(new Date().getFullYear() % 100 + 5);
      const cvvNum = String(Math.floor(100 + Math.random() * 900));

      const newCard: CardItem = {
        id: `card-${Date.now()}`,
        type: createType,
        name: cardName.trim(),
        brand: cardBrand,
        number: fullNum,
        last4: numPart3,
        expiry: `${month}/${year}`,
        cvv: cvvNum,
        isFrozen: false,
        fiatAccount: cardAccount,
        spendingLimit: cardLimit,
        spendingUsed: 0,
        isOnlineEnabled: true,
        isInternationalEnabled: true,
        isAtmEnabled: createType === "physical",
        design: cardDesign,
        status: createType === "physical" ? "ordered" : "active",
        shippingAddress: createType === "physical" ? shippingAddress : undefined,
        shippingCity: createType === "physical" ? shippingCity : undefined,
        shippingZip: createType === "physical" ? shippingZip : undefined,
        shippingSpeed: createType === "physical" ? shippingSpeed : undefined,
      };

      // Add to list and save
      const updatedCards = [...cards, newCard];
      saveCards(updatedCards);
      setSelectedIdx(updatedCards.length - 1);

      // Handle debit if overnight physical
      let updatedAccList = [...accounts];
      if (shippingFee > 0) {
        updatedAccList = accounts.map((a: any) => {
          if (a.currency === cardAccount) {
            return { ...a, balance: Number((a.balance - shippingFee).toFixed(2)) };
          }
          return a;
        });
        syncAccounts(updatedAccList);
      }

      // Append transaction audit entry
      const savedTx = localStorage.getItem("fintech_transactions");
      let txList = [];
      if (savedTx) {
        try {
          txList = JSON.parse(savedTx);
        } catch (e) {}
      }

      const orderTx = {
        id: Date.now(),
        type: "card",
        title: createType === "virtual" ? `Virtual Card Issued` : `${cardBrand} Physical Issued`,
        date: "Just now",
        amount: shippingFee > 0 ? `-$${shippingFee.toFixed(2)}` : "$0.00",
        status: "Completed",
        details: createType === "virtual" 
          ? `Instant virtual issuance for spend management. Ending *${numPart3}`
          : `Physical card custom ordered via overnight Express. Shipped to key address. Ending *${numPart3}`,
        refId: `TX-CRD-REG-${Math.floor(100000 + Math.random() * 900000)}`,
        sender: `${cardAccount} Checking Account`,
        receiver: `Fintech Card Vault API`
      };

      const finalTxList = [orderTx, ...txList];
      setTransactions(finalTxList);
      localStorage.setItem("fintech_transactions", JSON.stringify(finalTxList));

      showToast(
        createType === "virtual"
          ? "Virtual card created successfully!"
          : "Physical card ordered! Expected delivery: 3-5 days.",
        "success"
      );
      
      // Reset form fields
      setCardName("");
      setCardLimit(2500);
      setShippingAddress("");
      setShippingCity("");
      setShippingZip("");
      setActiveModal("none");
    });
  };

  // Manage Spending Limit Submit
  const handleUpdateLimitSubmit = () => {
    const nextLimit = parseFloat(limitInput);
    if (isNaN(nextLimit) || nextLimit <= 0) {
      showToast("Please enter a valid active numeric limit.", "error");
      return;
    }

    triggerAuthAction(`Update Daily Spending Limit representing maximum authorization bounds`, () => {
      const updated = cards.map((c, i) => {
        if (i === selectedIdx) {
          return { ...c, spendingLimit: nextLimit };
        }
        return c;
      });
      saveCards(updated);
      setLimitInput("");
      setActiveModal("none");
      showToast("Daily card spending limit adjusted successfully.", "success");
    });
  };

  // Simulation of Card Swiping transaction
  const handleSimulateSwipe = () => {
    if (!activeCard) return;
    if (activeCard.isFrozen) {
      showToast("Transaction declined: Card is frozen.", "error");
      return;
    }

    const spendAmt = parseFloat(simAmount);
    if (isNaN(spendAmt) || spendAmt <= 0) {
      showToast("Please enter a valid swipe simulation amount.", "error");
      return;
    }

    const availableLimit = activeCard.spendingLimit - activeCard.spendingUsed;
    if (spendAmt > availableLimit) {
      showToast(`Transaction declined: Exceeds remaining spending limit ($${availableLimit.toFixed(2)} available).`, "error");
      return;
    }

    // Check account balance for correctness
    const matchingAccount = accounts.find(a => a.currency === activeCard.fiatAccount);
    if (!matchingAccount) {
      showToast(`Funding source account ${activeCard.fiatAccount} not found.`, "error");
      return;
    }

    if (spendAmt > matchingAccount.balance) {
      showToast(`Transaction declined: Insufficient funds in connected checking ledger (${matchingAccount.currency}).`, "error");
      return;
    }

    // If passed, trigger biometric modal as normal authorization checks
    triggerAuthAction(`Purchase authorization confirmation at ${simMerchant} for $${spendAmt.toLocaleString()}`, () => {
      // 1. Deduct checking account balance
      const updatedAccList = accounts.map((a: any) => {
        if (a.currency === activeCard.fiatAccount) {
          return { ...a, balance: Number((a.balance - spendAmt).toFixed(2)) };
        }
        return a;
      });
      syncAccounts(updatedAccList);

      // 2. Increment card spend
      const updatedCards = cards.map((c, i) => {
        if (i === selectedIdx) {
          return { ...c, spendingUsed: Number((c.spendingUsed + spendAmt).toFixed(2)) };
        }
        return c;
      });
      saveCards(updatedCards);

      // 3. Add transactional statement record
      const simulatedTx = {
        id: Date.now(),
        type: "card",
        title: simMerchant,
        date: "Just now",
        amount: `-$${spendAmt.toFixed(2)}`,
        status: "Completed",
        details: `Simulated transaction utilizing ${activeCard.name} VISA (*${activeCard.last4})`,
        refId: `TX-SIM-${Math.floor(100000 + Math.random() * 900000)}`,
        sender: `Card ending *${activeCard.last4}`,
        receiver: simMerchant
      };

      const finalTxList = [simulatedTx, ...transactions];
      setTransactions(finalTxList);
      localStorage.setItem("fintech_transactions", JSON.stringify(finalTxList));

      showToast(`Successfully simulated transaction of $${spendAmt.toFixed(2)} at ${simMerchant}!`, "success");
    });
  };

  // Card Design Classes
  const getDesignClasses = (design: "slate" | "lime" | "gold" | "cyber") => {
    switch(design) {
      case "lime":
        return "bg-gradient-to-br from-[#d6ff3f] to-[#bcd22e] text-bg-base border border-lime shadow-[0_0_20px_rgba(214,255,63,0.15)]";
      case "gold":
        return "bg-gradient-to-br from-[#f0b23e] to-[#c48e24] text-[#2c1a04] border border-[#f0b23e]/50 shadow-[0_0_20px_rgba(240,178,62,0.15)]";
      case "cyber":
        return "bg-gradient-to-br from-[#8a2387] via-[#e94057] to-[#f27121] text-white border border-[#e94057]/45 shadow-[0_0_20px_rgba(233,64,87,0.15)]";
      default:
        return "bg-gradient-to-br from-[#1c1d22] to-[#0d0e12] text-cream border border-zinc-800/80 shadow-2xl";
    }
  };

  // Filter transactions specifically for the current active card
  const filteredTransactions = transactions.filter((t: any) => {
    if (t.type !== "card" && !t.title.includes("Card")) return false;
    // Match either card ending or look inside general matches
    if (activeCard) {
      const formattedEnding = `*${activeCard.last4}`;
      const fullText = (t.details || t.sender || "").toLowerCase();
      return fullText.includes(formattedEnding) || fullText.includes(activeCard.last4) || t.title.includes("Card Issued");
    }
    return true;
  });

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto pb-24 lg:pb-0 text-left font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-rule/30 pb-4">
        <div>
          <h1 className="text-2xl font-display font-medium text-cream flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-lime" />
            Cards Dashboard
          </h1>
          <p className="text-bone text-sm mt-0.5">Configure your virtual and premium physical card allocations seamlessly.</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button 
            variant="secondary" 
            onClick={() => { setCreateType("virtual"); setCardDesign("lime"); setActiveModal("createCard"); }}
            className="flex-1 sm:flex-none flex items-center gap-1.5 h-10 text-xs text-lime border-lime/30 bg-lime/5"
          >
            <Plus className="w-4 h-4" />
            Create Virtual Card
          </Button>
          <Button 
            onClick={() => { setCreateType("physical"); setCardDesign("slate"); setActiveModal("createCard"); }}
            className="flex-1 sm:flex-none h-10 text-xs bg-lime hover:bg-lime-soft font-black text-bg-base"
          >
            Order Physical Card
          </Button>
        </div>
      </div>

      {!activeCard ? (
        <div className="p-12 text-center border border-rule/30 bg-bg-elev rounded-3">
          <AlertCircle className="w-8 h-8 text-bone mx-auto mb-3" />
          <p className="text-cream font-medium">No cards active or registered yet</p>
          <Button onClick={() => setActiveModal("createCard")} className="mt-4 text-xs font-bold bg-lime text-bg-base">
            Configure Initial Card Set
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Cards display & Actions column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Swappable Deck Container */}
            <div className={`relative w-full aspect-[1.586/1] rounded-3 overflow-hidden transition-all duration-300 ${activeCard.isFrozen ? "opacity-60 scale-[0.98]" : "hover:shadow-lime/5" } ${getDesignClasses(activeCard.design)}`}>
              <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.06),transparent)]"></div>
              
              {/* Active Chip Indicator */}
              <div className="absolute top-5 right-6 flex items-center gap-2 z-25">
                <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border ${
                  activeCard.type === "virtual" 
                  ? "bg-info/10 text-info border-info/25" 
                  : "bg-amber/15 text-amber border-amber/30"
                }`}>
                  {activeCard.type === "virtual" ? "Virtual" : "Physical"}
                </span>

                {activeCard.status === "ordered" && (
                  <span className="text-[9px] bg-warn/15 text-warn font-black border border-warn/30 px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                    ★ Ordered / Shipped
                  </span>
                )}
              </div>

              {activeCard.isFrozen && (
                <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-cream">
                  <Lock className="w-9 h-9 text-rust mb-1 animate-bounce" />
                  <span className="text-sm font-black uppercase tracking-widest text-[#FF5555]">Frozen & Locked</span>
                  <span className="text-[10px] text-bone">Instant unfreeze required to process transactions.</span>
                </div>
              )}

              <div className="relative z-10 w-full h-full p-6 sm:p-8 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-lg font-display font-black tracking-tight leading-none">
                      {activeCard.name}
                    </div>
                    {accounts.find(a => a.currency === activeCard.fiatAccount) && (
                      <div className="text-[10px] opacity-75 font-mono mt-1 uppercase tracking-widest font-semibold flex items-center gap-1">
                        <Landmark className="w-3 h-3" />
                        Spend Limit Ledger: {activeCard.fiatAccount} (Bal: {accounts.find(a => a.currency === activeCard.fiatAccount)?.symbol}{accounts.find(a => a.currency === activeCard.fiatAccount)?.balance.toLocaleString()})
                      </div>
                    )}
                  </div>
                  <div className="text-xl italic font-black">{activeCard.brand}</div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="text-[9px] uppercase tracking-widest opacity-60 font-semibold mb-0.5">Card Number</div>
                    <div className="flex items-center justify-between">
                      <div className="font-mono text-base sm:text-lg tracking-[0.25em] font-black">
                        {showDetails ? activeCard.number : `•••• •••• •••• ${activeCard.last4}`}
                      </div>
                      {showDetails && (
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(activeCard.number.replace(/\s/g, ""));
                            showToast("Card Number copied to clipboard!", "success");
                          }} 
                          className="hover:scale-110 active:scale-95 transition-transform"
                          title="Copy Full Number"
                        >
                          <Copy className="w-4 h-4 opacity-70 hover:opacity-100" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-12">
                    <div>
                      <div className="text-[9px] uppercase tracking-widest opacity-60 font-bold">Expiry Date</div>
                      <div className="font-mono text-xs sm:text-sm font-black">{showDetails ? activeCard.expiry : "••/••"}</div>
                    </div>
                    <div>
                      <div className="text-[9px] uppercase tracking-widest opacity-60 font-bold">CVV Secure</div>
                      <div className="font-mono text-xs sm:text-sm font-black">{showDetails ? activeCard.cvv : "•••"}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="grid grid-cols-4 gap-3">
              <button 
                onClick={() => setShowDetails(!showDetails)}
                className={`flex flex-col items-center justify-center p-3 rounded-2 border transition-all h-16 ${
                  showDetails 
                  ? "bg-lime/10 border-lime text-lime hover:bg-lime/20" 
                  : "bg-bg-elev border-rule text-bone hover:bg-rule-soft hover:text-cream"
                }`}
              >
                {showDetails ? <EyeOff className="w-4 h-4 mb-1" /> : <Eye className="w-4 h-4 mb-1" />}
                <span className="text-[10px] font-bold">{showDetails ? "Hide Set" : "Reveal Credentials"}</span>
              </button>

              <button 
                onClick={handleToggleFreeze}
                className={`flex flex-col items-center justify-center p-3 rounded-2 border transition-all h-16 ${
                  activeCard.isFrozen 
                  ? "bg-rust/20 border-[#FF5555] text-[#FF5555] hover:bg-rust/35" 
                  : "bg-bg-elev border-rule text-bone hover:bg-rule-soft hover:text-cream"
                }`}
              >
                {activeCard.isFrozen ? <Unlock className="w-4 h-4 mb-1" /> : <Lock className="w-4 h-4 mb-1" />}
                <span className="text-[10px] font-bold">{activeCard.isFrozen ? "Unfreeze" : "Freeze Security"}</span>
              </button>

              <button 
                onClick={() => { setLimitInput(activeCard.spendingLimit.toString()); setActiveModal("manageLimit"); }}
                className={`flex flex-col items-center justify-center p-3 rounded-2 border transition-all h-16 bg-bg-elev border-rule text-bone hover:bg-rule-soft hover:text-cream`}
              >
                <Settings className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-bold">Manage Limits</span>
              </button>

              <button 
                onClick={handleAddToApplePay}
                className="flex flex-col items-center justify-center p-3 rounded-2 border border-rule/65 bg-black hover:bg-zinc-900 text-white transition-all h-16"
              >
                <SmartphoneNfc className="w-4 h-4 mb-1 text-lime" />
                <span className="text-[10px] font-bold">Apple Wallet</span>
              </button>
            </div>

            {/* Deck Carousels / Select Deck Sidebar list */}
            <div className="bg-bg-elev/40 border border-rule p-4 rounded-3 text-left">
              <h3 className="text-xs font-black text-bone uppercase tracking-widest mb-3 select-none">
                My Wallet Cards ({cards.length})
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {cards.map((c, i) => (
                  <div 
                    key={c.id}
                    onClick={() => { setSelectedIdx(i); setShowDetails(false); }}
                    className={`flex items-center justify-between p-3 rounded-2 border transition-all cursor-pointer ${
                      i === selectedIdx 
                      ? "bg-bg-base/80 border-lime ring-1 ring-lime/20" 
                      : "bg-bg-elev/80 border-rule/50 hover:border-rule hover:bg-bg-elev/80"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-5.5 rounded-1 flex items-center justify-center font-black text-[7px] ${
                        c.design === "lime" ? "bg-lime text-bg-base" : 
                        c.design === "gold" ? "bg-amber-400 text-black" : 
                        c.design === "cyber" ? "bg-gradient-to-tr from-[#8a2387] to-[#f27121] text-white" : "bg-zinc-800 text-cream"
                      }`}>
                        {c.brand === "VISA" ? "Visa" : "MCard"}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-cream truncate">{c.name}</div>
                        <div className="text-[10px] text-bone font-mono flex items-center gap-1 mt-0.5">
                          <span className="uppercase">{c.type}</span> · *{c.last4}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {c.isFrozen ? (
                        <span className="text-[8px] bg-rust/10 text-rust border border-rust/40 px-1 rounded-1 uppercase font-black tracking-wider">Locked</span>
                      ) : (
                        <span className="text-[9px] text-lime font-mono font-bold">${c.spendingLimit - c.spendingUsed} avail</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated Live Swipe Module - VERY interactive for functional evaluation! */}
            <div className="bg-gradient-to-br from-[#12141C] to-[#151D18] border border-lime/20 p-5 rounded-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-black text-lime uppercase tracking-widest font-mono">Real-Time Testing sandbox</span>
                <span className="text-[10px] bg-lime/10 text-lime px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-lime/30">Live Simulator</span>
              </div>
              <h3 className="text-sm font-bold text-cream uppercase mb-2">Simulate Card Purchases & Debit</h3>
              <p className="text-xs text-bone leading-relaxed mb-4">
                Instantly simulate a checkout swipe on <span className="font-bold text-lime font-mono">*{activeCard.last4}</span>. This will dynamically validate physical/virtual parameters and deduct checking ledgers in real-time.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] text-bone uppercase block mb-1">Select Store</label>
                  <select 
                    value={simMerchant} 
                    onChange={(e) => {
                      setSimMerchant(e.target.value);
                      if (e.target.value === "Netflix") setSimAmount("15.49");
                      else if (e.target.value === "Amazon") setSimAmount("124.90");
                      else if (e.target.value === "Uber") setSimAmount("18.25");
                      else if (e.target.value === "ChatGPT Plus") setSimAmount("20.00");
                      else setSimAmount("5.45");
                    }} 
                    className="w-full h-10 bg-bg-base border border-rule rounded-2 text-xs font-bold px-3 text-cream focus:outline-none focus:border-lime"
                  >
                    <option value="Starbucks">Starbucks Cafe</option>
                    <option value="Netflix">Netflix Premium</option>
                    <option value="Amazon">Amazon Grocery</option>
                    <option value="Uber">Uber Ride</option>
                    <option value="ChatGPT Plus">OpenAI Subscription</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-bone uppercase block mb-1">Enter Amount (USD)</label>
                  <div className="relative">
                    <Input 
                      type="number"
                      value={simAmount}
                      onChange={(e) => setSimAmount(e.target.value)}
                      placeholder="0.00"
                      className="h-10 text-xs text-cream font-mono font-bold pr-10"
                    />
                    <span className="absolute right-3 text-[10px] font-bold text-bone top-1/2 -translate-y-1/2 font-mono">USD</span>
                  </div>
                </div>

                <div className="flex items-end">
                  <Button 
                    onClick={handleSimulateSwipe}
                    className="w-full h-10 bg-lime hover:bg-lime-soft text-bg-base text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4" /> Trigger Swipe
                  </Button>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT: Configurations, Linked accounts, & Live statement history */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Card Settings Panel */}
            <Card className="p-5">
              <h3 className="font-display font-black text-cream text-sm uppercase tracking-wider mb-5">Card Parameters</h3>
              
              <div className="space-y-5">
                
                {/* 1. Account spend linked selector */}
                <div className="flex items-center justify-between p-3 rounded-2 bg-bg-base/30 border border-rule/50">
                  <div>
                    <div className="text-xs font-black uppercase text-bone tracking-wider">Linked Funding Account</div>
                    <div className="text-sm font-black text-cream mt-1 flex items-center gap-1.5">
                      <span className="font-mono bg-lime/10 px-1.5 py-0.5 rounded text-lime text-xs">
                        {activeCard.fiatAccount} Account
                      </span>
                      {accounts.find(a => a.currency === activeCard.fiatAccount) && (
                        <span className="text-xs text-bone">
                          ({accounts.find(a => a.currency === activeCard.fiatAccount)?.symbol}{accounts.find(a => a.currency === activeCard.fiatAccount)?.balance.toLocaleString()})
                        </span>
                      )}
                    </div>
                  </div>
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    onClick={() => setActiveModal("linkedAccount")}
                    className="h-8 text-[11px] font-bold hover:text-lime hover:border-lime"
                  >
                    Change
                  </Button>
                </div>

                {/* 2. Spending Limit Progress Indicator */}
                <div className="p-3.5 rounded-2 bg-bg-base/35 border border-rule/45 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-[10px] font-bold text-bone uppercase tracking-wider">Daily Spending Limit</div>
                      <div className="text-xs text-lime mt-1 font-mono font-bold">
                        ${activeCard.spendingUsed.toLocaleString()} / ${activeCard.spendingLimit.toLocaleString()} used
                      </div>
                    </div>
                    <Button 
                      variant="secondary" 
                      onClick={() => { setLimitInput(activeCard.spendingLimit.toString()); setActiveModal("manageLimit"); }}
                      className="px-3 h-8 text-[11px] font-bold hover:text-lime hover:border-lime"
                    >
                      Manage Limit
                    </Button>
                  </div>
                  <div className="w-full bg-rule h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-lime h-full rounded-full transition-all duration-300" 
                      style={{ width: `${Math.min(100, (activeCard.spendingUsed / activeCard.spendingLimit) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Dynamic Features Toggles */}
                <div className="space-y-4 pt-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-cream">Online Purchase Support</div>
                      <div className="text-[10px] text-bone mt-0.5">Authorize payments on digital card rails</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={activeCard.isOnlineEnabled} 
                        onChange={() => handleToggleFeature("isOnlineEnabled")}
                      />
                      <div className="w-9 h-5 bg-rule rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-lime"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-cream">International Zero-Fee Usage</div>
                      <div className="text-[10px] text-bone mt-0.5">Engage global balance routing without premium FX charges</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={activeCard.isInternationalEnabled} 
                        onChange={() => handleToggleFeature("isInternationalEnabled")}
                      />
                      <div className="w-9 h-5 bg-rule rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-lime"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-cream">ATM Terminal Withdrawals</div>
                      <div className="text-[10px] text-bone mt-0.5">Allow physical hardware cash disbursements</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={activeCard.isAtmEnabled} 
                        onChange={() => handleToggleFeature("isAtmEnabled")}
                      />
                      <div className="w-9 h-5 bg-rule rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-lime"></div>
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t border-rule space-y-2">
                  <button 
                    onClick={handleReplaceCard} 
                    className="text-xs text-rust font-bold flex items-center gap-1.5 hover:opacity-85 transition-opacity"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Reissue Card / Replace credentials
                  </button>
                  
                  {activeCard.type === "virtual" && (
                    <button 
                      onClick={handleDeleteCard}
                      className="text-xs text-[#FF5555] font-bold flex items-center gap-1.5 hover:opacity-85 transition-opacity mt-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Terminate and Destroy Virtual Card
                    </button>
                  )}
                </div>

              </div>
            </Card>

            {/* Card Statement Ledger History */}
            <Card className="p-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display font-black text-cream text-xs uppercase tracking-wider">
                  Ledger Statement
                </h3>
                <span className="text-[10px] bg-bg-base text-bone px-2 py-0.5 border border-rule font-mono rounded">
                  Ending *{activeCard.last4}
                </span>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {filteredTransactions.length === 0 ? (
                  <div className="py-8 text-center text-bone text-xs">
                    No transactions associated with this card. Simulate a swipe to test balance deductions!
                  </div>
                ) : (
                  filteredTransactions.map((tx: any) => (
                    <div key={tx.id} className="flex justify-between items-center p-2.5 rounded-2 bg-bg-base/20 border border-rule/30 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-rule/55 flex items-center justify-center text-cream font-bold">
                          <ShoppingBag className="w-4 h-4 text-lime" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-cream font-bold truncate">{tx.title}</div>
                          <div className="text-[10px] text-bone font-mono mt-0.5">{tx.date || "Just now"}</div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-rust">{tx.amount}</span>
                        <div className="text-[9px] text-lime/90 font-bold uppercase tracking-wider mt-0.5">{tx.status}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

          </div>
        </div>
      )}

      {/* --- ALL FLOW PROCESS MODALS --- */}
      
      {/* 1. Modal: Card Creation */}
      <AnimatePresence>
        {activeModal === "createCard" && (
          <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-elev border border-rule rounded-3 max-w-lg w-full p-6 text-cream relative space-y-4"
            >
              <button 
                onClick={() => setActiveModal("none")} 
                className="absolute right-4 top-4 hover:scale-110 text-bone hover:text-cream transition-transform text-lg"
              >
                ✕
              </button>

              <div className="flex items-center gap-2 border-b border-rule/30 pb-3">
                <CreditCard className="w-5 h-5 text-lime" />
                <h3 className="text-base font-black uppercase tracking-tight">
                  {createType === "virtual" ? "Instant Virtual Card Request" : "Premium Physical Card Request"}
                </h3>
              </div>

              {/* Segmented top type selector */}
              <div className="grid grid-cols-2 p-1 bg-bg-base rounded-pill border border-rule/50">
                <button
                  type="button"
                  onClick={() => { setCreateType("virtual"); setCardDesign("lime"); }}
                  className={`py-2 rounded-pill text-xs font-bold transition-all ${createType === "virtual" ? "bg-lime text-bg-base" : "text-bone hover:text-cream"}`}
                >
                  Virtual Card
                </button>
                <button
                  type="button"
                  onClick={() => { setCreateType("physical"); setCardDesign("slate"); }}
                  className={`py-2 rounded-pill text-xs font-bold transition-all ${createType === "physical" ? "bg-lime text-bg-base" : "text-bone hover:text-cream"}`}
                >
                  Physical Card
                </button>
              </div>

              <div className="space-y-4">
                
                {/* Name Label */}
                <div>
                  <label className="text-[10px] text-bone uppercase block mb-1.5 font-bold">Custom Card Label / Name</label>
                  <Input 
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="e.g. Daily Coffee, Ad Spend, Travel Metallic"
                    className="h-10 text-xs border-rule focus:border-lime text-cream placeholder:text-zinc-600 font-bold"
                  />
                </div>

                {/* Grid Network and Funding Account */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-bone uppercase block mb-1.5 font-bold">Card Brand network</label>
                    <select
                      value={cardBrand}
                      onChange={(e: any) => setCardBrand(e.target.value)}
                      className="w-full h-10 bg-bg-base border border-rule rounded-2 text-xs font-bold px-3 text-cream focus:outline-none focus:border-lime cursor-pointer"
                    >
                      <option value="VISA">VISA (Worldwide)</option>
                      <option value="Mastercard">Mastercard (Verified)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-bone uppercase block mb-1.5 font-bold">Linked Balance source</label>
                    <select
                      value={cardAccount}
                      onChange={(e) => setCardAccount(e.target.value)}
                      className="w-full h-10 bg-bg-base border border-rule rounded-2 text-xs font-bold px-3 text-cream focus:outline-none focus:border-lime cursor-pointer"
                    >
                      {accounts.map(a => (
                        <option key={a.currency} value={a.currency}>
                          {a.symbol} {a.currency} ({a.balance.toLocaleString()} avail)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Spending Limit Parameter */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] text-bone uppercase block font-bold">Daily Spending Authorization Limit</label>
                    <span className="text-xs text-lime font-mono font-bold">${cardLimit.toLocaleString()} USD</span>
                  </div>
                  <input 
                    type="range"
                    min="100"
                    max="15000"
                    step="100"
                    value={cardLimit}
                    onChange={(e) => setCardLimit(parseInt(e.target.value))}
                    className="w-full accent-lime h-1 bg-rule rounded-3 cursor-pointer"
                  />
                  <div className="flex justify-between text-[8px] text-bone mt-1 font-semibold uppercase">
                    <span>Min: $100</span>
                    <span>Max: $15,000</span>
                  </div>
                </div>

                {/* Aesthetic Theme Design select */}
                <div>
                  <label className="text-[10px] text-bone uppercase block mb-2 font-bold">Select Visual Design Theme</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: "slate", label: "Midnight Slate", color: "bg-zinc-800" },
                      { id: "lime", label: "Lime Aurora", color: "bg-lime" },
                      { id: "gold", label: "Sunset Gold", color: "bg-amber-400" },
                      { id: "cyber", label: "Cyber Punk", color: "bg-gradient-to-tr from-[#8a2387] to-[#f27121]" }
                    ].map(d => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setCardDesign(d.id as any)}
                        className={`p-2 rounded-2 border text-center transition-all ${
                          cardDesign === d.id 
                          ? "border-lime bg-lime/10" 
                          : "border-rule/50 hover:border-rule hover:bg-white/5"
                        }`}
                      >
                        <div className={`w-6 h-4 mx-auto rounded-1 mb-1 ${d.color}`}></div>
                        <span className="text-[9px] font-bold block truncate leading-none mt-1">{d.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Shipping & Delivery inputs (PHYSICAL ONLY) */}
                {createType === "physical" && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-3.5 border-t border-rule/30 pt-3 text-left"
                  >
                    <div className="flex items-center gap-1.5 text-lime block text-xs font-black uppercase tracking-wider mb-2">
                      <Truck className="w-3.5 h-3.5" />
                      Premium physical routing Address
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="text-[9px] text-bone uppercase block mb-1">Street address</label>
                        <Input 
                          type="text"
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          placeholder="100 Pine Street Ste 50"
                          className="h-9 text-xs border-rule"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-bone uppercase block mb-1">Zip Code</label>
                        <Input 
                          type="text"
                          value={shippingZip}
                          onChange={(e) => setShippingZip(e.target.value)}
                          placeholder="94111"
                          className="h-9 text-xs border-rule font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] text-bone uppercase block mb-1">City / Region</label>
                        <Input 
                          type="text"
                          value={shippingCity}
                          onChange={(e) => setShippingCity(e.target.value)}
                          placeholder="San Francisco"
                          className="h-9 text-xs border-rule"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] text-bone uppercase block mb-1">Delivery Speed / Option</label>
                        <select
                          value={shippingSpeed}
                          onChange={(e) => setShippingSpeed(e.target.value)}
                          className="w-full h-9 bg-bg-base border border-rule rounded-2 text-xs font-bold px-3 text-cream focus:outline-none focus:border-lime cursor-pointer"
                        >
                          <option value="standard">Standard Priority (Free · 3-5 business days)</option>
                          <option value="express">Express Overnight (+$15.00 USD · Delivered morning)</option>
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}

              </div>

              <div className="pt-4 border-t border-rule/40">
                <Button 
                  onClick={handleCreateCardSubmit}
                  disabled={!cardName.trim() || (createType === "physical" && (!shippingAddress || !shippingCity || !shippingZip))}
                  className="w-full h-11 text-xs text-bg-base font-black uppercase tracking-widest bg-lime hover:bg-lime-soft flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4 font-black" />
                  {createType === "virtual" ? "Approve Instantly Active Virtual" : "Authorize Order Physical Dispatch"}
                </Button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Modal: Manage limits */}
      <AnimatePresence>
        {activeModal === "manageLimit" && (
          <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-elev border border-rule rounded-3 max-w-sm w-full p-6 text-cream relative' text-left space-y-4"
            >
              <button 
                onClick={() => setActiveModal("none")} 
                className="absolute right-4 top-4 text-bone hover:text-cream text-lg"
              >
                ✕
              </button>

              <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-lime" />
                Manage Card Spending Limit
              </h3>
              <p className="text-xs text-bone leading-relaxed">
                Configure maximum cumulative daily spending bounds for card <span className="font-mono text-lime font-bold">*{activeCard?.last4}</span>. Holds on transactions higher than this limit will fail automatically.
              </p>

              <div>
                <label className="text-[10px] text-bone uppercase block mb-1">Enter Daily Spending Limit (USD)</label>
                <div className="relative">
                  <Input 
                    type="number"
                    value={limitInput}
                    onChange={(e) => setLimitInput(e.target.value)}
                    placeholder="1000"
                    className="h-10 text-xs text-cream font-mono font-black border-rule text-left"
                  />
                  <span className="absolute right-3 text-xs text-bone top-1/2 -translate-y-1/2 font-mono font-bold">USD</span>
                </div>
              </div>

              <Button 
                onClick={handleUpdateLimitSubmit}
                disabled={!limitInput}
                className="w-full text-xs text-bg-base font-black bg-lime hover:bg-lime-soft py-2 flex items-center justify-center gap-1 mt-2 uppercase tracking-wider"
              >
                Confirm limit reconfiguration
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Modal: Select linked balance Account */}
      <AnimatePresence>
        {activeModal === "linkedAccount" && (
          <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-elev border border-rule rounded-3 max-w-sm w-full p-6 text-cream relative text-left space-y-4"
            >
              <button 
                onClick={() => setActiveModal("none")} 
                className="absolute right-4 top-4 text-bone hover:text-cream text-lg"
              >
                ✕
              </button>

              <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-lime" />
                Choose Spend funding source
              </h3>
              <p className="text-xs text-bone leading-relaxed">
                Connect card <span className="font-mono text-lime font-bold">*{activeCard?.last4}</span> directly to any cash checker balance. Card authorizations automatically debit this exact base currency ledger.
              </p>

              <div className="space-y-1.5">
                {accounts.map(a => (
                  <button
                    key={a.currency}
                    onClick={() => handleUpdateSpendAccount(a.currency)}
                    className={`w-full flex items-center justify-between p-3 rounded-2 border text-left transition-all ${
                      activeCard?.fiatAccount === a.currency 
                      ? "bg-lime/10 border-lime text-lime" 
                      : "bg-bg-base/60 border-rule/50 text-bone hover:border-rule hover:bg-bg-elev"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-mono font-black uppercase text-cream">{a.name} ({a.currency})</div>
                      <div className="text-[10px] text-bone font-medium mt-0.5">Primary checker balance</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black text-cream">{a.symbol}{a.balance.toLocaleString()}</span>
                      {activeCard?.fiatAccount === a.currency && <Check className="w-3.5 h-3.5 text-lime" />}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <BiometricModal isOpen={showBio} onClose={() => setShowBio(false)} onSuccess={bioCallback} actionText={bioActionText} />
    </div>
  );
}
