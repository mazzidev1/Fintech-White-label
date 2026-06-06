import React, { useState, useEffect } from "react";
import { Card, Input, Button } from "../components/ui";
import { 
  Search, ArrowDownLeft, ArrowUpRight, ArrowRightLeft, CreditCard, 
  ChevronDown, Filter, X, Share2, AlertTriangle, CheckCircle2, Copy, FileText, Landmark, Clock, ShieldCheck,
  TrendingUp, Gem, PiggyBank, Users
} from "lucide-react";
import { useToast } from "../components/Toast";
import { useLocation } from "react-router-dom";

interface Transaction {
  id: number;
  type: string;
  title: string;
  date: string;
  amount: string;
  status: "Completed" | "Pending" | "Disputed" | "In Review";
  details: string; // e.g. "Sent to John's BTC Wallet", "Direct Bank Funding"
  refId: string; // reference ID for receipts
  fee?: string;
  network?: string;
  sender?: string;
  receiver?: string;
}

const DEFAULT_TRANSACTIONS: Transaction[] = [
  { id: 1, type: "deposit", title: "Bank Deposit", date: "Today, 10:24 AM", amount: "+$5,000.00", status: "Completed", details: "ACH Funding from Bank of America ending 4920", refId: "TX-9981254-ACH", fee: "$0.00" },
  { id: 2, type: "card", title: "Netflix Subscription", date: "Yesterday, 2:14 PM", amount: "-$14.99", status: "Completed", details: "Monthly Premium Ultra HD Plan", refId: "TX-4011245-CRD", sender: "Debit Card ****5521", receiver: "Netflix Inc." },
  { id: 3, type: "swap", title: "Swap USD to EUR", date: "Oct 24, 9:00 AM", amount: "€1,240.50", status: "Completed", details: "Vetted instant liquidity exchange inside wallet balance", refId: "TX-8841022-EXC", fee: "$1.50" },
  { id: 4, type: "transfer", title: "Sent to Sarah", date: "Oct 22, 6:45 PM", amount: "-$150.00", status: "Completed", details: "P2P instant ledger transfer", refId: "TX-7711202-TRN", receiver: "Sarah Connor (Verified User)" },
  { id: 5, type: "stock", title: "Bought Apple (AAPL)", date: "Oct 20, 11:30 AM", amount: "-$1,752.40", status: "Completed", details: "Market purchase of 10.0 shares of AAPL", refId: "TX-210452-STK", fee: "$0.00 commission", sender: "USD Checking Account", receiver: "NASDAQ Exchange" },
  { id: 6, type: "stock", title: "Sold Tesla (TSLA)", date: "Oct 19, 4:10 PM", amount: "+$420.90", status: "Completed", details: "Market sale of 2.0 shares of TSLA", refId: "TX-941120-STK", fee: "$0.00 commission", sender: "NYSE Desk", receiver: "USD Checking Account" },
  { id: 7, type: "crypto", title: "Swap ETH to USDC", date: "Oct 18, 9:15 AM", amount: "+$1,724.85", status: "Completed", details: "DEX Swap order routed through Finova Aggregator Node (0.5 ETH paid)", refId: "TX-00918-DEX", fee: "0.005 ETH ($17.25)", network: "Ethereum Mainnet" },
  { id: 8, type: "staking", title: "Staked in Ethereum 2.0", date: "Oct 17, 3:00 PM", amount: "-2.00 ETH", status: "Completed", details: "Locked 2.0 ETH inside verified Liquid Staking validator pool", refId: "TX-81102-STK", fee: "0.002 ETH", network: "Beacon Chain Staking" },
  { id: 9, type: "staking", title: "ETH Staking Reward Claim", date: "Oct 16, 12:00 PM", amount: "+0.045 ETH", status: "Completed", details: "APY reward distribution claimed into crypto checking wallet", refId: "TX-49221-STK", fee: "0.0001 ETH", network: "Beacon Chain" },
  { id: 10, type: "savings", title: "Interest Paid — High Yield", date: "Oct 15, 8:00 AM", amount: "+$45.20", status: "Completed", details: "Accrued monthly savings APY yield (5.20%) on Cash", refId: "TX-61245-SAV", fee: "$0.00" },
  { id: 11, type: "coop", title: "Co-op Vanguard Pledging", date: "Oct 12, 10:00 AM", amount: "-$2,500.00", status: "Completed", details: "Locked liquidity pool pledge in community cooperative reserve for 30 days @ 8.00% APY", refId: "TX-20211-COP", sender: "USD Checking Account", receiver: "Finova Cooperative Vanguard Fund" },
  { id: 12, type: "loan", title: "Instant Collateral Loan approved", date: "Oct 08, 2:30 PM", amount: "+$5,000.00", status: "Completed", details: "Collateralized debt disbursement against portfolio APY security", refId: "TX-19022-LN", fee: "$0.00 disbursement fee", receiver: "USD Checking Account" },
  { id: 13, type: "loan", title: "Loan installment repayment", date: "Oct 05, 9:00 AM", amount: "-$420.30", status: "In Review", details: "Monthly loan repayment on principal + 4.5% APR interest", refId: "TX-551100-LN", sender: "USD Checking Account", receiver: "Finova Lending Treasury" },
  { id: 14, type: "card", title: "Amazon Purchase", date: "Oct 12, 11:20 AM", amount: "-$124.90", status: "Pending", details: "Prime Next-Day Delivery Order #104-94821", refId: "TX-3311241-CRD", sender: "Debit Card ****5521", receiver: "Amazon.com Inc." },
  { id: 15, type: "card", title: "Uber Disputed Charge", date: "Sep 28, 10:45 PM", amount: "-$85.00", status: "Disputed", details: "Unrecognized airport surge charge under dispute investigation ticket IP-9921", refId: "TX-291124-CRD", sender: "Debit Card ****5521" }
];

export default function Transactions() {
  const location = useLocation();
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [detailMode, setDetailMode] = useState<"overview" | "dispute" | "receipt">("overview");

  // Filter Custom Dropdown State
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Dispute Form State
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeReasonOpen, setDisputeReasonOpen] = useState(false);
  const [disputeMessage, setDisputeMessage] = useState("");
  const [isDisputingLoading, setIsDisputingLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("finova_transactions");
    let txsList = DEFAULT_TRANSACTIONS;
    if (saved) {
      txsList = JSON.parse(saved);
      setTransactions(txsList);
    } else {
      localStorage.setItem("finova_transactions", JSON.stringify(DEFAULT_TRANSACTIONS));
      setTransactions(DEFAULT_TRANSACTIONS);
    }

    if (location.state && location.state.selectedTxId) {
      const match = txsList.find(t => t.id === location.state.selectedTxId);
      if (match) {
        setSelectedTx(match);
        setDetailMode("overview");
      }
    }
  }, [location]);

  const saveTxs = (list: Transaction[]) => {
    localStorage.setItem("finova_transactions", JSON.stringify(list));
    setTransactions(list);
  };

  const filtered = transactions.filter(t => {
    const term = searchTerm.toLowerCase();
    if (term && !t.title.toLowerCase().includes(term) && !t.details.toLowerCase().includes(term) && !t.refId.toLowerCase().includes(term)) return false;
    
    if (filterType === "All") return true;
    if (filterType === "Deposits" && t.type === "deposit") return true;
    if (filterType === "Cards" && t.type === "card") return true;
    if (filterType === "Transfers" && t.type === "transfer") return true;
    if (filterType === "Swaps" && t.type === "swap") return true;
    if (filterType === "Stocks" && t.type === "stock") return true;
    if (filterType === "Crypto" && t.type === "crypto") return true;
    if (filterType === "Staking" && t.type === "staking") return true;
    if (filterType === "Savings" && (t.type === "savings" || t.type === "coop")) return true;
    if (filterType === "Loans" && t.type === "loan") return true;
    return false;
  });

  const handleTxClick = (tx: Transaction) => {
    setSelectedTx(tx);
    setDetailMode("overview");
    setDisputeReason("");
    setDisputeMessage("");
  };

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeReason) {
      showToast("Please choose a reason for the dispute.", "error");
      return;
    }
    if (!disputeMessage || disputeMessage.length < 10) {
      showToast("Please elaborate with at least 10 characters.", "error");
      return;
    }

    setIsDisputingLoading(true);

    setTimeout(() => {
      if (selectedTx) {
        const updated = transactions.map(t => {
          if (t.id === selectedTx.id) {
            return { ...t, status: "Disputed" as const };
          }
          return t;
        });
        saveTxs(updated);
        
        // update selected ref
        setSelectedTx({ ...selectedTx, status: "Disputed" });
        setIsDisputingLoading(false);
        setDetailMode("overview");
        showToast("Dispute submitted successfully! Ticket registered under investigation.", "success");
      }
    }, 1200);
  };

  const handleCopyReceipt = () => {
    if (!selectedTx) return;
    const txt = `
FINOVA TRANSACTION RECEIPT
-----------------------------
Ref ID: ${selectedTx.refId}
Title: ${selectedTx.title}
Amount: ${selectedTx.amount}
Date: ${selectedTx.date}
Status: ${selectedTx.status}
Details: ${selectedTx.details}
-----------------------------
Verified secure on public ledger.
`;
    navigator.clipboard.writeText(txt);
    showToast("Receipt Text Copied", "success");
  };

  const handleNativeShare = () => {
    showToast("Opening operating system share portal with secure receipt URL...", "success");
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "deposit": return <ArrowDownLeft className="w-5 h-5 text-good" />;
      case "card": return <CreditCard className="w-5 h-5 text-amber-500" />;
      case "swap": return <ArrowRightLeft className="w-5 h-5 text-lime" />;
      case "transfer": return <ArrowUpRight className="w-5 h-5 text-blue-400" />;
      case "stock": return <TrendingUp className="w-5 h-5 text-emerald-400" />;
      case "crypto": return <Gem className="w-5 h-5 text-purple-400" />;
      case "staking": return <Gem className="w-5 h-5 text-[#627EEA]" />;
      case "savings": return <PiggyBank className="w-5 h-5 text-lime" />;
      case "coop": return <Users className="w-5 h-5 text-teal-400" />;
      case "loan": return <Landmark className="w-5 h-5 text-rose-400" />;
      default: return <FileText className="w-5 h-5 text-bone" />;
    }
  };

  const getStatusChip = (status: Transaction["status"]) => {
    switch (status) {
      case "Completed":
        return <span className="text-[10px] bg-good/10 text-good border border-good/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Completed</span>;
      case "Pending":
        return <span className="text-[10px] bg-rust/10 text-rust border border-rust/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Pending</span>;
      case "Disputed":
        return <span className="text-[10px] bg-[#E25C5C]/15 text-[#E25C5C] border border-[#E25C5C]/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Disputed</span>;
      default:
        return <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">In Review</span>;
    }
  };

  const selectFilter = (val: string) => {
    setFilterType(val);
    setDropdownOpen(false);
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto pb-24 lg:pb-0 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-cream">Transaction History</h1>
          <p className="text-bone text-sm mt-1">View, track, raise disputes, and share invoice receipts.</p>
        </div>
      </div>

      <Card className="p-4 sm:p-6 border-rule">
        {/* Search and CUSTOM Filter controls */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-bone" />
            <Input 
              placeholder="Search transactions..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="w-full pl-9 bg-bg-base border-rule" 
            />
          </div>
          
          {/* CUSTOM DROPDOWN FILTER (Replaces Native <select> with a beautiful, branded list) */}
          <div className="relative w-full sm:w-44 z-20">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full h-11 flex items-center justify-between bg-bg-base border border-rule hover:border-lime/40 rounded-2 px-3 text-sm text-cream transition-colors text-left font-medium"
            >
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-bone" />
                <span>Format: {filterType}</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-bone transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setDropdownOpen(false)} />
                <div className="absolute left-0 right-0 mt-1.5 bg-bg-elev border border-rule-strong rounded-2 shadow-xl z-40 py-1 divide-y divide-rule/40 animate-in fade-in slide-in-from-top-2 duration-150">
                  {["All", "Deposits", "Cards", "Transfers", "Swaps", "Stocks", "Crypto", "Staking", "Savings", "Loans"].map((val, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectFilter(val)}
                      className="w-full text-left px-3 py-2.5 text-xs text-bone hover:text-cream hover:bg-rule-soft transition-colors flex items-center justify-between font-medium"
                    >
                      <span>{val}</span>
                      {filterType === val && <span className="text-lime text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Transactions List */}
        <div className="space-y-1">
          {filtered.length > 0 ? filtered.map(t => (
            <div 
              key={t.id} 
              onClick={() => handleTxClick(t)}
              className="flex items-center justify-between p-3.5 rounded-3 hover:bg-rule-soft/50 transition-colors cursor-pointer group border-b border-rule/35 last:border-0"
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 rounded-full bg-bg-base border border-rule flex items-center justify-center text-bone group-hover:text-cream group-hover:border-rule-strong transition-all shrink-0">
                  {getIcon(t.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-cream text-sm">{t.title}</p>
                    {t.status === "Disputed" && <span className="bg-[#E25C5C]/15 text-[#E25C5C] text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase">Disputed</span>}
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs mt-0.5">
                    <p className="text-bone font-medium">{t.date}</p>
                    {t.status === "Pending" && <span className="text-rust font-bold">Pending</span>}
                    {t.status === "In Review" && <span className="text-amber-500 font-bold">Under Review</span>}
                  </div>
                </div>
              </div>
              <div className={`font-mono text-sm font-black text-right ${t.amount.startsWith("+") ? "text-good" : "text-cream"}`}>
                {t.amount}
              </div>
            </div>
          )) : (
            <div className="text-center py-12 text-bone text-sm">
              No transactions found matching your criteria.
            </div>
          )}
        </div>
      </Card>

      {/* OVERVIEW / DISPUTE / RECEIPT MODAL OVERLAY */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-bg-base/80 backdrop-blur-sm" onClick={() => setSelectedTx(null)}></div>
          
          <Card className="relative w-full max-w-md p-6 shadow-2xl border border-rule-strong z-50 animate-in zoom-in-95 duration-200">
            <button onClick={() => setSelectedTx(null)} className="absolute right-4 top-4 text-bone hover:text-cream transition-colors p-1">
              <X className="w-5 h-5" />
            </button>

            {/* MODE 1: OVERVIEW SCREEN */}
            {detailMode === "overview" && (
              <div className="space-y-6">
                <div className="text-center pt-2">
                  <div className="w-12 h-12 bg-bg-base rounded-full flex items-center justify-center text-lime mx-auto mb-3 border border-rule">
                    {getIcon(selectedTx.type)}
                  </div>
                  <h3 className="text-lg font-display font-bold text-cream">{selectedTx.title}</h3>
                  <p className="text-xs text-bone font-medium mt-1">{selectedTx.date}</p>
                  <div className="text-2xl font-mono font-black text-cream mt-2">{selectedTx.amount}</div>
                  <div className="mt-2 text-center">{getStatusChip(selectedTx.status)}</div>
                </div>

                <div className="border-t border-b border-rule/50 py-4 space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-bone">Reference ID:</span>
                    <span className="font-mono text-cream select-all">{selectedTx.refId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bone">Description:</span>
                    <span className="text-cream font-medium text-right max-w-[240px]">{selectedTx.details}</span>
                  </div>
                  {selectedTx.fee && (
                    <div className="flex justify-between">
                      <span className="text-bone">Network Fee:</span>
                      <span className="text-cream font-mono">{selectedTx.fee}</span>
                    </div>
                  )}
                  {selectedTx.network && (
                    <div className="flex justify-between">
                      <span className="text-bone">Network Blockchain:</span>
                      <span className="text-cream">{selectedTx.network}</span>
                    </div>
                  )}
                  {selectedTx.sender && (
                    <div className="flex justify-between">
                      <span className="text-bone">Source Details:</span>
                      <span className="text-cream">{selectedTx.sender}</span>
                    </div>
                  )}
                  {selectedTx.receiver && (
                    <div className="flex justify-between">
                      <span className="text-bone">Receiver:</span>
                      <span className="text-cream">{selectedTx.receiver}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Button 
                    variant="secondary" 
                    onClick={() => setDetailMode("receipt")}
                    className="gap-2 h-10 text-xs text-cream hover:text-lime"
                  >
                    <FileText className="w-4 h-4" /> Share Receipt
                  </Button>
                  
                  <Button 
                    variant={selectedTx.status === "Disputed" ? "secondary" : "primary"}
                    onClick={() => {
                      if (selectedTx.status !== "Disputed") {
                        setDetailMode("dispute");
                      } else {
                        showToast("A dispute case has already been registered for this transaction.", "error");
                      }
                    }}
                    disabled={selectedTx.status === "Disputed"}
                    className={`gap-2 h-10 text-xs ${selectedTx.status === "Disputed" ? 'bg-rule/45 opacity-50 cursor-not-allowed' : 'bg-[#E25C5C]/10 text-[#E25C5C] hover:bg-[#E25C5C] hover:text-white border border-[#E25C5C]/35'}`}
                  >
                    <AlertTriangle className="w-4 h-4" /> Raise Dispute
                  </Button>
                </div>
              </div>
            )}

            {/* MODE 2: DISPUTE FORM */}
            {detailMode === "dispute" && (
              <form onSubmit={handleDisputeSubmit} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-rust animate-pulse" />
                  <h3 className="text-lg font-bold font-display text-cream">Raise a Dispute</h3>
                </div>
                <p className="text-xs text-bone leading-relaxed">
                  Have a billing concern or issue with <span className="text-cream font-bold">{selectedTx.title}</span>? Please file coordinates below, our security operations team resolves cases under 4 hours.
                </p>

                {/* Secure custom dropdown reason selector */}
                <div className="relative">
                  <label className="text-[10px] text-bone uppercase tracking-wider mb-1 block">Dispute Incident Category</label>
                  <button
                    type="button"
                    onClick={() => setDisputeReasonOpen(!disputeReasonOpen)}
                    className="w-full h-11 flex items-center justify-between bg-bg-base border border-rule hover:border-lime/30 rounded-2 px-3 text-xs text-cream text-left font-semibold"
                  >
                    <span>{disputeReason || "Select Reason..."}</span>
                    <ChevronDown className={`w-4 h-4 text-bone transition-transform ${disputeReasonOpen ? "rotate-180" : ""}`} />
                  </button>

                  {disputeReasonOpen && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setDisputeReasonOpen(false)} />
                      <div className="absolute left-0 right-0 mt-1 bg-bg-elev border border-rule-strong rounded-2 shadow-xl z-40 py-1 max-h-48 overflow-y-auto divide-y divide-rule/30 text-xs text-bone">
                        {["Incorrect Bill Charged", "Double/Repetitive charges", "Unauthorized activity in ledger", "Paid but did not receive merchandise", "Other discrepancy"].map((r, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setDisputeReason(r);
                              setDisputeReasonOpen(false);
                            }}
                            className="w-full text-left px-3 py-2.5 hover:bg-rule-soft hover:text-cream transition-colors"
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div>
                  <label className="text-[10px] text-bone uppercase tracking-wider mb-1 block">Elaborated details & context</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide critical explanation describing what went wrong..."
                    value={disputeMessage}
                    onChange={e => setDisputeMessage(e.target.value)}
                    className="w-full bg-bg-base border border-rule rounded-2 p-3 text-xs text-cream outline-none focus:border-lime transition-all resize-none placeholder-bone/60"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <Button 
                    variant="secondary" 
                    type="button"
                    onClick={() => setDetailMode("overview")}
                    className="flex-1 h-10 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    disabled={isDisputingLoading || !disputeReason || disputeMessage.length < 10}
                    className="flex-1 h-10 text-xs bg-rust hover:bg-rust/90 border border-rust/40 gap-1.5 flex items-center justify-center font-bold"
                  >
                    {isDisputingLoading ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : "Submit Dispute"}
                  </Button>
                </div>
              </form>
            )}

            {/* MODE 3: SHARE RECEIPT SLIP GRAPHIC */}
            {detailMode === "receipt" && (
              <div className="space-y-5">
                <h3 className="text-lg font-bold font-display text-cream flex items-center gap-1.5"><FileText className="w-5 h-5 text-lime"/> Cash Slip Receipts</h3>
                
                {/* Beautiful receipt paper mockup */}
                <div className="bg-white text-gray-900 rounded-3 p-5 font-mono text-xs shadow-inner relative overflow-hidden border-2 border-rule">
                  {/* Decorative receipt cuts */}
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent flex justify-around"></div>

                  <div className="text-center pb-4 border-b border-dashed border-gray-400">
                    <span className="text-emerald-700 font-bold block mb-1">FINOVA PLATFORM RECEIPT</span>
                    <span className="text-[9px] text-gray-500 uppercase">Secure Ledger Verified</span>
                  </div>

                  <div className="py-4 space-y-2.5 text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-gray-500">REF ID:</span>
                      <span className="font-bold text-black select-all">{selectedTx.refId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">DATE:</span>
                      <span className="text-black">{selectedTx.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">TITLE:</span>
                      <span className="text-black font-bold uppercase">{selectedTx.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">MEMBER:</span>
                      <span className="text-black font-bold">John Doe (Core)</span>
                    </div>
                    {selectedTx.fee && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">HANDLING FEE:</span>
                        <span className="text-black">{selectedTx.fee}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-dashed border-gray-300 text-xs">
                      <span className="font-bold text-gray-700">TOTAL AMOUNT:</span>
                      <span className="font-black text-black">{selectedTx.amount}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-dashed border-gray-400 text-center text-[8px] text-gray-400 leading-relaxed uppercase">
                    System Autographed Verification Code:<br/>
                    <span className="font-mono text-gray-500 font-extrabold px-1">HM-AX2-9Z921-X9A</span>
                    <div className="mt-2 flex items-center justify-center gap-1 text-emerald-800">
                      <ShieldCheck className="w-3.5 h-3.5" /> SECURED BY FINOVA CORE CRYPTONET
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="secondary" 
                    onClick={handleCopyReceipt}
                    className="gap-2 h-10 text-xs"
                  >
                    <Copy className="w-4 h-4" /> Copy Text Receipt
                  </Button>
                  <Button 
                    onClick={handleNativeShare}
                    className="gap-2 h-10 text-xs bg-lime text-bg-base font-bold"
                  >
                    <Share2 className="w-4 h-4" /> Native Share Slip
                  </Button>
                </div>

                <div className="text-center">
                  <button 
                    type="button" 
                    onClick={() => setDetailMode("overview")}
                    className="text-xs text-bone hover:text-cream text-center underline font-medium"
                  >
                    Back to detail overview
                  </button>
                </div>
              </div>
            )}

          </Card>
        </div>
      )}

    </div>
  );
}
