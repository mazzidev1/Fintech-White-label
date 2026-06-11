import React, { useState, useEffect } from "react";
import { Card, Button, Input } from "../components/ui";
import { Plus, Trash2, Landmark, CreditCard, ChevronLeft, Check, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";

interface PaymentSource {
  id: string;
  type: "bank" | "card";
  name: string; // e.g., "Bank of America", "Chase Bank", "Visa Card"
  details: string; // e.g., "****4920", "Routing: 098765432"
  holder: string;
}

const DEFAULT_SOURCES: PaymentSource[] = [
  { id: "src-1", type: "bank", name: "Bank of America", details: "****4920", holder: "John Doe" },
  { id: "src-2", type: "bank", name: "Chase Bank", details: "****1142", holder: "John Doe" },
  { id: "src-3", type: "card", name: "Debit Card (Visa)", details: "****5521", holder: "John Doe" },
];

export default function Sources() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sources, setSources] = useState<PaymentSource[]>([]);
  const [activeTab, setActiveTab] = useState<"bank" | "card">("bank");
  
  // Bank Form State
  const [bankName, setBankName] = useState("");
  const [routingNumber, setRoutingNumber] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [holderName, setHolderName] = useState("John Doe");

  // Card Form State
  const [cardName, setCardName] = useState(""); // e.g. Visa, Mastercard
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardHolder, setCardHolder] = useState("John Doe");

  useEffect(() => {
    const stored = localStorage.getItem("fintech_payment_sources");
    if (stored) {
      setSources(JSON.parse(stored));
    } else {
      localStorage.setItem("fintech_payment_sources", JSON.stringify(DEFAULT_SOURCES));
      setSources(DEFAULT_SOURCES);
    }
  }, []);

  const saveSources = (newSources: PaymentSource[]) => {
    localStorage.setItem("fintech_payment_sources", JSON.stringify(newSources));
    setSources(newSources);
  };

  const handleAddBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName || !routingNumber || !accountNumber) {
      showToast("Please fill in all banking fields.", "error");
      return;
    }
    
    // Simple mock validation
    if (routingNumber.length < 9) {
      showToast("Routing number must be exactly 9 digits.", "error");
      return;
    }

    const last4 = accountNumber.slice(-4) || "8888";
    const newSource: PaymentSource = {
      id: `src-${Date.now()}`,
      type: "bank",
      name: bankName,
      details: `****${last4}`,
      holder: holderName
    };

    const updated = [...sources, newSource];
    saveSources(updated);
    showToast(`Successfully linked ${bankName} account.`, "success");
    
    // Clear form
    setBankName("");
    setRoutingNumber("");
    setAccountNumber("");
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardName || !cardNumber || !cardExpiry || !cardCvc) {
      showToast("Please fill in all card details.", "error");
      return;
    }

    const cleanNum = cardNumber.replace(/\s+/g, "");
    if (cleanNum.length < 16) {
      showToast("Invalid card number. Must be 16 digits.", "error");
      return;
    }

    const last4 = cleanNum.slice(-4);
    const newSource: PaymentSource = {
      id: `src-${Date.now()}`,
      type: "card",
      name: `${cardName} Card`,
      details: `****${last4}`,
      holder: cardHolder
    };

    const updated = [...sources, newSource];
    saveSources(updated);
    showToast(`Successfully linked card ending in ${last4}.`, "success");

    // Clear form
    setCardName("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvc("");
  };

  const handleDeleteSource = (id: string, name: string) => {
    const updated = sources.filter(s => s.id !== id);
    saveSources(updated);
    showToast(`Removed payment source: ${name}`, "success");
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto pb-24 lg:pb-0">
      {/* Header with back button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-bone hover:text-cream text-sm font-medium mb-2 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Accounts
          </button>
          <h1 className="text-2xl font-display font-bold text-cream">Add Payment Source</h1>
          <p className="text-bone text-sm mt-1">Manage external cards and bank accounts used for deposits.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-8">
        {/* Form Column */}
        <div className="md:col-span-7 space-y-6">
          <Card className="p-6">
            {/* Tabs selector */}
            <div className="flex bg-bg-base border border-rule rounded-pill p-1 mb-6">
              <button 
                onClick={() => setActiveTab("bank")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-bold rounded-pill transition-all ${activeTab === "bank" ? "bg-rule text-lime" : "text-bone hover:text-cream"}`}
              >
                <Landmark className="w-4 h-4" /> Bank Account
              </button>
              <button 
                onClick={() => setActiveTab("card")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-bold rounded-pill transition-all ${activeTab === "card" ? "bg-rule text-lime" : "text-bone hover:text-cream"}`}
              >
                <CreditCard className="w-4 h-4" /> Debit / Credit Card
              </button>
            </div>

            {activeTab === "bank" ? (
              <form onSubmit={handleAddBank} className="space-y-4">
                <div>
                  <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">Bank Name</label>
                  <Input 
                    type="text" 
                    placeholder="e.g. Bank of America, Wells Fargo" 
                    value={bankName}
                    onChange={e => setBankName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">Routing Number</label>
                    <Input 
                      type="text" 
                      maxLength={9} 
                      placeholder="9 Digit number" 
                      value={routingNumber}
                      onChange={e => setRoutingNumber(e.target.value.replace(/\D/g, ""))}
                      required
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">Account Number</label>
                    <Input 
                      type="password" 
                      placeholder="Enter account num" 
                      value={accountNumber}
                      onChange={e => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                      required
                      className="font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">Account Holder Name</label>
                  <Input 
                    type="text" 
                    value={holderName}
                    onChange={e => setHolderName(e.target.value)}
                    required
                  />
                </div>

                <div className="pt-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-lime shrink-0" />
                  <span className="text-xs text-bone">Bank credentials are secured with end-to-end 256-bit encryption.</span>
                </div>

                <Button type="submit" className="w-full gap-2 mt-2 h-11">
                  <Plus className="w-4 h-4" /> Link Bank Account
                </Button>
              </form>
            ) : (
              <form onSubmit={handleAddCard} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">Card Issuer</label>
                    <Input 
                      type="text" 
                      placeholder="e.g. Visa, Mastercard, AMEX" 
                      value={cardName}
                      onChange={e => setCardName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">Cardholder Name</label>
                    <Input 
                      type="text" 
                      value={cardHolder}
                      onChange={e => setCardHolder(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">Card Number</label>
                  <Input 
                    type="text" 
                    maxLength={19} 
                    placeholder="0000 0000 0000 0000" 
                    value={cardNumber}
                    onChange={e => {
                      // format card number with spaces
                      const val = e.target.value.replace(/\D/g, "");
                      const formatted = val.match(/.{1,4}/g)?.join(" ") || val;
                      setCardNumber(formatted);
                    }}
                    required
                    className="font-mono text-lg tracking-wider"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">Expiry Date</label>
                    <Input 
                      type="text" 
                      maxLength={5} 
                      placeholder="MM/YY" 
                      value={cardExpiry}
                      onChange={e => {
                        let val = e.target.value.replace(/\D/g, "");
                        if (val.length > 2) {
                          val = val.substring(0, 2) + "/" + val.substring(2);
                        }
                        setCardExpiry(val);
                      }}
                      required
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-bone uppercase tracking-wider mb-1.5 block">CVV / CVC</label>
                    <Input 
                      type="password" 
                      maxLength={4} 
                      placeholder="•••" 
                      value={cardCvc}
                      onChange={e => setCardCvc(e.target.value.replace(/\D/g, ""))}
                      required
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-lime shrink-0" />
                  <span className="text-xs text-bone">PCI-DSS compliant vaulted card tokens. We never store raw details.</span>
                </div>

                <Button type="submit" className="w-full gap-2 mt-2 h-11">
                  <Plus className="w-4 h-4" /> Link Credit / Debit Card
                </Button>
              </form>
            )}
          </Card>
        </div>

        {/* Existing Sources Column */}
        <div className="md:col-span-5 space-y-6">
          <h2 className="text-sm font-bold text-bone tracking-wider uppercase">Active Linked Sources</h2>
          <div className="space-y-4">
            {sources.map(s => (
              <Card key={s.id} className="p-4 flex items-center justify-between border-rule hover:border-rule-strong transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-pill bg-bg-base flex items-center justify-center text-bone border border-rule">
                    {s.type === "bank" ? <Landmark className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-bold text-cream text-sm">{s.name}</p>
                    <p className="font-mono text-xs text-bone mt-0.5">{s.details} · {s.holder}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleDeleteSource(s.id, s.name)}
                  className="w-8 h-8 rounded-pill hover:bg-rust-soft text-bone hover:text-rust flex items-center justify-center transition-colors"
                  title="Remove Source"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </Card>
            ))}

            {sources.length === 0 && (
              <div className="p-8 border border-dashed border-rule rounded-3 text-center text-bone text-sm">
                No active linked payment sources. Link a source using the form to deposit any funds.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
