import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Input } from '../components/ui';
import { 
  MessageSquare, Headset, BookOpen, Send, HelpCircle, 
  ChevronRight, FileQuestion, Mail, ShieldAlert, ArrowLeft, 
  Plus, Check, AlertCircle, Clock, Trash2, FileUp, Paperclip 
} from 'lucide-react';
import { useToast } from '../components/Toast';

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  time: string;
  attachment?: string;
}

interface DisputeMessage {
  sender: 'buyer' | 'seller' | 'mediator' | 'user';
  text: string;
  time: string;
}

interface Dispute {
  id: string;
  type: string;
  subject: string;
  transactionId: string;
  amount: string;
  status: 'Reviewing Evidence' | 'Awaiting Response' | 'Resolved' | 'Closed';
  date: string;
  messages: DisputeMessage[];
}

const DEFAULT_DISPUTES: Dispute[] = [
  {
    id: "disp-101",
    type: "P2P Dispute",
    subject: "Seller failed to release BTC after instant payment cleared",
    transactionId: "TX-940251",
    amount: "450.00 USD",
    status: "Reviewing Evidence",
    date: "2026-06-10",
    messages: [
      { sender: "user", text: "I already sent the 450 USD to the seller account. Here is my transaction receipt from my checking wallet.", time: "10:12 AM" },
      { sender: "seller", text: "Wait, the bank transfer is pending. My bank is notoriously slow for P2P clearing.", time: "11:20 AM" },
      { sender: "mediator", text: "Greetings parties. I have reviewed the ledger logs. User (Buyer) has uploaded a valid bank-authenticated payout. Seller, please check your ledger statement again, as the payout has been verified at the processing layer.", time: "11:25 AM" }
    ]
  },
  {
    id: "disp-102",
    type: "Gift Card Trade",
    subject: "Xbox 50,000 NGN voucher flagged as invalid",
    transactionId: "TX-105521",
    amount: "46.50 USD",
    status: "Awaiting Response",
    date: "2026-06-09",
    messages: [
      { sender: "user", text: "I bought this voucher code at physical retail store today. Why is the automatic verification saying code redeemed?", time: "05:00 PM" },
      { sender: "mediator", text: "Our provider desk has issued an inquiry to the Microsoft Gift Card ledger service to confirm the exact time this voucher was redeemed. Please expect a determination shortly.", time: "06:45 PM" }
    ]
  }
];

const PRE_LOADED_ARTICLES = [
  { q: "How long do withdrawals take?", a: "Naira and fiat transfers are processed on premium high-speed rails and usually land in under 2 minutes, but on congested networks can occasionally experience a 5-10 minute transit hold." },
  { q: "Why did my gift card trade fail?", a: "Most trade exceptions occur due to typographical entry errors, blurry upload artifacts, or trying to claim a card code that is restricted to specific regional borders." },
  { q: "Are there any hidden fees?", a: "Absolutely not. Flat spreads and clearing fees are displayed up front in the order validation page prior to ledger authorization." }
];

export default function Support() {
  const { showToast } = useToast();
  
  // Navigation & Screen View Controller
  const [activeView, setActiveView] = useState<'categories' | 'chat' | 'disputes'>('categories');
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(null);

  // Live Chat Local States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isAgentTyping, setIsAgentTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Resolution Center States
  const [disputesList, setDisputesList] = useState<Dispute[]>([]);
  const [isCreatingDispute, setIsCreatingDispute] = useState(false);
  const [disputeInputMessage, setDisputeInputMessage] = useState('');

  // New Dispute Form Fields
  const [newDispType, setNewDispType] = useState('P2P Dispute');
  const [newDispSubject, setNewDispSubject] = useState('');
  const [newDispTx, setNewDispTx] = useState('');
  const [newDispAmount, setNewDispAmount] = useState('');
  const [newDispInitialMsg, setNewDispInitialMsg] = useState('');

  // Load persistence logic
  useEffect(() => {
    // Sync disputes list
    const storedDisps = localStorage.getItem('fintech_disputes');
    if (storedDisps) {
      setDisputesList(JSON.parse(storedDisps));
    } else {
      localStorage.setItem('fintech_disputes', JSON.stringify(DEFAULT_DISPUTES));
      setDisputesList(DEFAULT_DISPUTES);
    }

    // Load initial chat messages if blank
    const storedChat = sessionStorage.getItem('fintech_support_chat');
    if (storedChat) {
      setChatMessages(JSON.parse(storedChat));
    } else {
      const intro: ChatMessage[] = [
        { id: '1', sender: 'agent', text: "Hello! My name is Chinedu. I'm your customer satisfaction agent today.", time: "Just Now" },
        { id: '2', sender: 'agent', text: "How can I help you resolve any card trades, withdrawals, or account holding inquiries?", time: "Just Now" }
      ];
      sessionStorage.setItem('fintech_support_chat', JSON.stringify(intro));
      setChatMessages(intro);
    }
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isAgentTyping]);

  // --- LIVE CHAT ENGINE ---
  const sendChatMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [...chatMessages, userMsg];
    setChatMessages(updated);
    sessionStorage.setItem('fintech_support_chat', JSON.stringify(updated));
    const query = chatInput.toLowerCase();
    setChatInput('');

    // Trigger Typing Response
    setIsAgentTyping(true);

    setTimeout(() => {
      setIsAgentTyping(false);
      let replyText = '';

      if (query.includes('card') || query.includes('gift') || query.includes('rejection') || query.includes('steam')) {
        replyText = "Gift card validations are processed through our primary terminal partners. Your card log is showing standard validation checks. If you believe there was a verification exception, please open a Dispute File in our Resolution Center and supply a clear snapshot of the gift card back.";
      } else if (query.includes('withdraw') || query.includes('deposit') || query.includes('payout') || query.includes('naira') || query.includes('bank')) {
        replyText = "I see. Most payout holds occur if your bank routing is undergoing maintenance, or your KYC balance is locked. Could you double check your Linked Source status under Settings? If details match, I'll expedite a priority ticket for our clearing desk.";
      } else if (query.includes('hi') || query.includes('hello') || query.includes('hey')) {
        replyText = "Hello again! It is an absolute pleasure assisting you. Tell me, do you have a pending transaction code, or are we configuring new bank limits?";
      } else if (query.includes('fee') || query.includes('charge') || query.includes('rate')) {
        replyText = "Our fees are strictly transparent: direct P2P swaps have zero percent platforms fees, while external bank withdrawals carry standard local transaction settlement rates. No hidden commissions are applied.";
      } else {
        replyText = "I have noted this. Let's make sure your funds are protected. I suggest we log an internal investigation. Meanwhile, feel free to submit a dispute form under our Resolution Center for immediate moderator support.";
      }

      const agentMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'agent',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const finalChat = [...updated, agentMsg];
      setChatMessages(finalChat);
      sessionStorage.setItem('fintech_support_chat', JSON.stringify(finalChat));
    }, 1500);
  };

  const handleSimulateAttachment = () => {
    const attachMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: "Uploaded supporting file: Receipt_TX9402.png",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: "Receipt_TX9402.png"
    };
    const updated = [...chatMessages, attachMsg];
    setChatMessages(updated);
    sessionStorage.setItem('fintech_support_chat', JSON.stringify(updated));
    showToast("Supporting receipt image uploaded to conversation session.", "success");
  };

  // --- RESOLUTION CENTER ENGINE ---
  const handleCreateDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDispSubject || !newDispTx || !newDispAmount) {
      showToast("Please fill in the required dispute description fields.", "error");
      return;
    }

    const newDisp: Dispute = {
      id: `disp-${Date.now()}`,
      type: newDispType,
      subject: newDispSubject,
      transactionId: newDispTx,
      amount: `${newDispAmount} USD`,
      status: 'Reviewing Evidence',
      date: new Date().toISOString().split('T')[0],
      messages: [
        { sender: 'user', text: newDispInitialMsg || "Dispute initialized due to settlement discrepancies.", time: "Just Now" },
        { sender: 'mediator', text: "Dispute opened. A platform moderator has been assigned to coordinate with the payment processing terminal and review validation hashes. Parties, prepare your documentation.", time: "Just Now" }
      ]
    };

    const updatedList = [newDisp, ...disputesList];
    setDisputesList(updatedList);
    localStorage.setItem('fintech_disputes', JSON.stringify(updatedList));

    // Reset Form
    setNewDispSubject('');
    setNewDispTx('');
    setNewDispAmount('');
    setNewDispInitialMsg('');
    setIsCreatingDispute(false);
    showToast("Dispute ticket filed and recorded in Resolution Center.", "success");
  };

  const handleDeleteDispute = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = disputesList.filter(d => d.id !== id);
    setDisputesList(updated);
    localStorage.setItem('fintech_disputes', JSON.stringify(updated));
    if (selectedDisputeId === id) setSelectedDisputeId(null);
    showToast("Dispute file securely archived and deleted.", "success");
  };

  const handleSendDisputeMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeInputMessage.trim() || !selectedDisputeId) return;

    const updated = disputesList.map(dispute => {
      if (dispute.id === selectedDisputeId) {
        return {
          ...dispute,
          messages: [
            ...dispute.messages,
            {
              sender: 'user',
              text: disputeInputMessage,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]
        };
      }
      return dispute;
    });

    setDisputesList(updated as Dispute[]);
    localStorage.setItem('fintech_disputes', JSON.stringify(updated));
    setDisputeInputMessage('');
    showToast("Reply posted inside active dispute record.", "success");
  };

  const activeDispute = disputesList.find(d => d.id === selectedDisputeId);

  return (
    <div className="max-w-5xl mx-auto pb-24 lg:pb-8 space-y-6">
      
      {/* -------------------- 1. CATEGORIES MAIN VIEW -------------------- */}
      {activeView === 'categories' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="text-center py-6">
             <h1 className="text-3xl font-display font-bold text-cream mb-3">How can we support you?</h1>
             <p className="text-bone text-sm max-w-lg mx-auto">Get interactive self-service support, launch continuous live sessions, or manage active transaction claims.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
             {/* Live Chat Card */}
             <Card className="p-6 flex flex-col items-start bg-gradient-to-br from-lime/10 to-bg-base border-lime/30 hover:border-lime/60 transition-all shadow-md group">
                <div className="w-12 h-12 rounded-2 bg-lime-tint text-lime flex items-center justify-center mb-4 border-2 border-lime shadow-[0_0_10px_rgba(214,255,63,0.1)] group-hover:scale-105 transition-transform">
                   <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-cream text-lg mb-2">Live Support Chat</h3>
                <p className="text-bone text-sm flex-1 mb-6 leading-relaxed">Engage in immediate client dialogue with our customer success desk. Average response time: 2 mins.</p>
                <Button className="w-full h-10 gap-2 bg-lime text-bg-base font-bold" onClick={() => setActiveView("chat")}>
                  Start Conversation <ChevronRight className="w-4 h-4 ml-auto" />
                </Button>
             </Card>

             {/* Phone Card */}
             <Card className="p-6 flex flex-col items-start hover:border-rule-strong transition-colors shadow-sm">
                <div className="w-12 h-12 rounded-2 bg-bg-elev text-cream flex items-center justify-center mb-4 border border-rule">
                   <Headset className="w-6 h-6 text-lime" />
                </div>
                <h3 className="font-bold text-cream text-lg mb-2">Direct Phone Support</h3>
                <p className="text-bone text-sm flex-1 mb-6 leading-relaxed">Direct voice routing for verified VIP account allocations and corporate inquiries. Mon-Fri 9am-6pm.</p>
                <Button variant="secondary" className="w-full h-10" onClick={() => showToast("Direct support callback programmed. Expect call at +234 800 ***", "success")}>
                  +234 800 000 0000
                </Button>
             </Card>

             {/* Direct Email Card */}
             <Card className="p-6 flex flex-col items-start hover:border-rule-strong transition-colors shadow-sm">
                <div className="w-12 h-12 rounded-2 bg-bg-elev text-cream flex items-center justify-center mb-4 border border-rule">
                   <Mail className="w-6 h-6 text-lime" />
                </div>
                <h3 className="font-bold text-cream text-lg mb-2">Submit a Ticket</h3>
                <p className="text-bone text-sm flex-1 mb-6 leading-relaxed">For non-settlement or administrative updates, send an email to our core desk with log files.</p>
                <Button variant="secondary" className="w-full h-10" onClick={() => {
                  window.location.href = "mailto:support@whitelabel.io?subject=Fintech Account Inquiry";
                  showToast("Opening device email agent...", "info");
                }}>
                  support@whitelabel.io
                </Button>
             </Card>
          </div>

          {/* Dispute Center Banner CTA */}
          <Card className="p-6 border-rust/30 bg-rust/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-[0_2px_15px_rgba(239,68,68,0.03)] rounded-3">
             <div className="flex gap-4 items-start sm:items-center">
                <div className="w-12 h-12 rounded-2 bg-rust/10 text-rust flex items-center justify-center shrink-0 border border-rust/20">
                   <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                   <h3 className="font-bold text-cream text-lg mb-1">Resolution Dispute Center</h3>
                   <p className="text-bone text-sm max-w-2xl leading-relaxed">Have a P2P currency trade error, double-settlement card debit, or coin validation dispute? Open formal arbitrated tickets directly and interface with mediators.</p>
                </div>
             </div>
             <Button 
                className="w-full md:w-auto shrink-0 bg-rust text-white border-rust hover:bg-rust-soft font-bold h-11 px-5 shadow-sm" 
                onClick={() => {
                  setActiveView("disputes");
                  setSelectedDisputeId(null);
                  setIsCreatingDispute(false);
                }}
             >
                Manage Active Disputes ({disputesList.length})
             </Button>
          </Card>

          {/* FAQs & Category Lists */}
          <div className="grid lg:grid-cols-2 gap-8 pt-4">
             <div>
                <h3 className="font-display font-bold text-cream text-xl mb-4 flex items-center gap-2">
                   <BookOpen className="w-5 h-5 text-lime" /> Help & Topic Channels
                </h3>
                <div className="space-y-2">
                   {['Account Limits & Tier Upgrades', 'Naira Instant Withdrawal Clearing', 'P2P Trading Safe escrow Rules', 'Gift Card Validation Hold Policies'].map((topic, i) => (
                      <button 
                        key={i} 
                        onClick={() => showToast(`Opening documentation category: "${topic}"`, "info")}
                        className="w-full p-4 rounded-2 bg-bg-elev border border-rule hover:border-rule-strong text-left flex justify-between items-center group transition-colors cursor-pointer"
                      >
                         <span className="font-medium text-cream text-sm">{topic}</span>
                         <ChevronRight className="w-4 h-4 text-bone group-hover:text-lime transition-colors" />
                      </button>
                   ))}
                </div>
             </div>

             <div>
                <h3 className="font-display font-bold text-cream text-xl mb-4 flex items-center gap-2">
                   <FileQuestion className="w-5 h-5 text-lime" /> Frequent Questions
                </h3>
                <div className="space-y-3">
                   {PRE_LOADED_ARTICLES.map((item, i) => (
                      <div key={i} className="p-4 rounded-2 bg-bg-base border border-rule">
                         <h4 className="font-bold text-cream text-sm mb-1">{item.q}</h4>
                         <p className="text-bone text-xs leading-relaxed">{item.a}</p>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      )}

      {/* -------------------- 2. LIVE CHAT SCREEN -------------------- */}
      {activeView === 'chat' && (
        <Card className="max-w-3xl mx-auto h-[600px] flex flex-col overflow-hidden border border-rule shadow-2xl animate-in fade-in duration-200">
          {/* Support Head Bar */}
          <div className="px-6 py-4 bg-bg-elev border-b border-rule flex items-center justify-between shrink-0">
            <button 
              onClick={() => setActiveView("categories")} 
              className="flex items-center gap-1.5 text-bone hover:text-cream text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Exit
            </button>
            <div className="text-center">
              <p className="font-bold text-cream text-sm">Chinedu · Concierge Desk</p>
              <div className="flex items-center gap-1 justification-center justify-center mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse"></span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-lime">Agent Online</span>
              </div>
            </div>
            <button 
              onClick={() => {
                sessionStorage.removeItem("fintech_support_chat");
                setChatMessages([
                  { id: '1', sender: 'agent', text: "Chat history has been reset. How can I help you today?", time: "Just Now" }
                ]);
                showToast("Chat session cleared.", "info");
              }}
              title="Clear transcript"
              className="text-xs text-bone hover:text-rust transition-colors underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-bg-base to-bg-elev">
            {chatMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div 
                  key={msg.id} 
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-150`}
                >
                  <div className={`max-w-[80%] rounded-3 p-3.5 space-y-1 shadow-sm ${
                    isUser 
                      ? 'bg-lime text-bg-base rounded-tr-none font-medium' 
                      : 'bg-bg-base border border-rule text-cream rounded-tl-none'
                  }`}>
                    <p className="text-xs leading-relaxed whitespace-pre-line">{msg.text}</p>
                    <p className={`text-[9px] text-right font-mono ${isUser ? 'text-bg-base/65' : 'text-bone/50'}`}>
                      {msg.time}
                    </p>
                  </div>
                </div>
              );
            })}

            {isAgentTyping && (
              <div className="flex justify-start">
                <div className="bg-bg-base border border-rule text-cream rounded-pill rounded-tl-none px-4 py-2 flex items-center gap-2">
                  <span className="text-xs text-bone font-medium">Chinedu is typing</span>
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-lime animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-lime animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-lime animate-bounce"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Quick Helper Prompts */}
          <div className="px-6 py-2 bg-bg-elev/50 border-t border-rule flex gap-2 overflow-x-auto whitespace-nowrap shrink-0 max-w-full">
            <button 
              onClick={() => { setChatInput("My withdrawal is delayed"); }}
              className="px-3 py-1 rounded-full bg-bg-base border border-rule text-xs text-bone hover:text-lime hover:border-lime transition-all cursor-pointer"
            >
              Withdrawal delay
            </button>
            <button 
              onClick={() => { setChatInput("Gift Card validation failed"); }}
              className="px-3 py-1 rounded-full bg-bg-base border border-rule text-xs text-bone hover:text-lime hover:border-lime transition-all cursor-pointer"
            >
              Voucher Code help
            </button>
            <button 
              onClick={() => { setChatInput("Let's coordinate a P2P release issue"); }}
              className="px-3 py-1 rounded-full bg-bg-base border border-rule text-xs text-bone hover:text-lime hover:border-lime transition-all cursor-pointer"
            >
              Seller won't release
            </button>
          </div>

          {/* Input Box Actions */}
          <form onSubmit={sendChatMessage} className="p-4 bg-bg-elev border-t border-rule flex items-center gap-2 shrink-0">
            <button 
              type="button" 
              onClick={handleSimulateAttachment}
              title="Attach simulation file"
              className="p-2.5 rounded-pill bg-bg-base border border-rule text-bone hover:text-lime hover:border-lime/40 transition-colors cursor-pointer"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <Input 
              type="text" 
              value={chatInput} 
              onChange={e => setChatInput(e.target.value)}
              placeholder="Ask about deposits, cards, tier settings, or trades..."
              className="flex-1 bg-bg-base text-sm"
            />
            <Button type="submit" size="sm" className="bg-lime text-bg-base font-bold shrink-0 h-10 px-4">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </Card>
      )}

      {/* -------------------- 3. RESOLUTION DISPUTES BOARD -------------------- */}
      {activeView === 'disputes' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-rule pb-4">
            <div>
              <button 
                onClick={() => {
                  setActiveView("categories");
                  setSelectedDisputeId(null);
                }} 
                className="flex items-center gap-1.5 text-bone hover:text-cream text-xs font-bold transition-colors mb-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4.5 h-4.5" /> Back to Channels
              </button>
              <h1 className="text-2xl font-display font-bold text-cream">Resolution Dispute Center</h1>
              <p className="text-bone text-xs mt-0.5">Manage trade claims, deposit inquiries, and transactions requiring administrative escrow decisions.</p>
            </div>
            
            <Button 
              className="gap-2 bg-rust hover:bg-rust-soft border-rust hover:border-rust-soft text-white font-bold text-xs" 
              onClick={() => setIsCreatingDispute(true)}
            >
              <Plus className="w-4 h-4" /> File New Dispute File
            </Button>
          </div>

          <div className="grid md:grid-cols-12 gap-6">
            
            {/* Disputes Registry List */}
            <div className={`md:col-span-4 space-y-3 ${selectedDisputeId ? 'hidden md:block' : 'block'}`}>
              <h3 className="text-[11px] uppercase tracking-wider font-bold text-bone font-mono pl-1">Claims Registry</h3>
              
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {disputesList.map((dispute) => {
                  const isSel = selectedDisputeId === dispute.id;
                  const isRes = dispute.status === 'Resolved';
                  return (
                    <div 
                      key={dispute.id}
                      onClick={() => {
                        setSelectedDisputeId(dispute.id);
                        setIsCreatingDispute(false);
                      }}
                      className={`p-4 rounded-3 border transition-all cursor-pointer relative group ${
                        isSel 
                          ? 'bg-rust/10 border-rust/60 shadow-md' 
                          : 'bg-bg-elev border-rule hover:border-rule-strong'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                          isRes 
                            ? 'bg-lime/10 text-lime border-lime/20' 
                            : 'bg-rust/10 text-rust border-rust/20'
                        }`}>
                          {dispute.status}
                        </span>
                        <span className="text-[10px] text-bone font-mono">{dispute.date}</span>
                      </div>
                      
                      <h4 className="font-bold text-cream text-xs line-clamp-1 mb-1">{dispute.subject}</h4>
                      <div className="flex justify-between items-center text-[11px] text-bone font-medium">
                        <span>{dispute.type} · {dispute.amount}</span>
                        <button 
                          onClick={(e) => handleDeleteDispute(dispute.id, e)}
                          className="w-6 h-6 rounded hover:bg-rust-soft text-bone hover:text-rust flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Archive Claim"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {disputesList.length === 0 && (
                  <div className="p-8 border border-dashed border-rule rounded-2 text-center text-bone text-xs">
                    No active dispute files. Link or create a dispute ticket.
                  </div>
                )}
              </div>
            </div>

            {/* Claim Content Feed Area */}
            <div className="md:col-span-8">
              
              {/* FILE NEW CLAIM WINDOW */}
              {isCreatingDispute ? (
                <Card className="p-6 border border-rule bg-bg-elev/40 rounded-3 space-y-4 animate-in zoom-in-95 duration-150">
                  <div className="flex justify-between items-center pb-2 border-b border-rule">
                    <h3 className="font-bold text-cream font-display text-lg">File Dispute Ticket</h3>
                    <button 
                      onClick={() => setIsCreatingDispute(false)} 
                      className="text-bone hover:text-cream text-xs underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={handleCreateDisputeSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-bone block">Claim Category</label>
                        <select 
                          value={newDispType} 
                          onChange={e => setNewDispType(e.target.value)}
                          className="w-full h-10 bg-bg-base text-cream text-xs border border-rule rounded-2 px-2.5 outline-none focus:border-rust"
                        >
                          <option value="P2P Dispute">P2P Escrow Hold</option>
                          <option value="Gift Card Trade">Instant Gift Card Hold</option>
                          <option value="Card Settlement">Debit Double Charges</option>
                          <option value="KYC Security Check">KYC Balance Lock</option>
                        </select>
                      </div>

                      <div className="space-y-1 font-mono">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-bone block">Associated Transaction ID</label>
                        <Input 
                          placeholder="e.g. TX-950241"
                          value={newDispTx}
                          onChange={e => setNewDispTx(e.target.value)}
                          className="placeholder-bone/35 text-xs text-cream h-10"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-bone block">Involved Amount (USD)</label>
                        <Input 
                          placeholder="e.g. 150.00"
                          type="number"
                          value={newDispAmount}
                          onChange={e => setNewDispAmount(e.target.value)}
                          className="placeholder-bone/35 text-xs text-cream h-10"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-bone block">Dispute Subject</label>
                        <Input 
                          placeholder="Short tagline (e.g. Seller offline, code rejected)"
                          value={newDispSubject}
                          onChange={e => setNewDispSubject(e.target.value)}
                          className="placeholder-bone/35 text-xs text-cream h-10 animate-in"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-bone block">Detailed Argument Statement</label>
                      <textarea 
                        placeholder="State your side clearly. Clarify payment timestamps, voucher values, or receipts."
                        rows={3}
                        value={newDispInitialMsg}
                        onChange={e => setNewDispInitialMsg(e.target.value)}
                        className="w-full bg-bg-base border border-rule hover:border-rust/40 focus:border-rust outline-none p-3 rounded-2 text-cream text-xs leading-relaxed transition-colors"
                        required
                      />
                    </div>

                    <div className="border border-dashed border-rule p-4 rounded-2 text-center text-xs space-y-2">
                      <p className="text-bone">Simulate File Upload (Drag and Drop PNG/PDF checks)</p>
                      <button 
                        type="button"
                        onClick={() => showToast("Dispute receipt simulation linked successfully.", "success")}
                        className="px-3 py-1.5 bg-bg-base border border-rule rounded hover:text-cream text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FileUp className="w-3.5 h-3.5" /> select transaction PNG file
                      </button>
                    </div>

                    <Button type="submit" className="w-full bg-rust border-rust hover:bg-rust-soft text-white font-bold h-11">
                      File formal dispute ticket & initiate arbitration
                    </Button>
                  </form>
                </Card>
              ) : activeDispute ? (
                /* LIVE CLAIM INTERACTIVE FEED CHANNEL */
                <Card className="border border-rule flex flex-col h-[520px] overflow-hidden rounded-3 shadow-lg animate-in duration-200">
                  {/* Claim Header Details */}
                  <div className="p-4 bg-bg-elev border-b border-rule flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 shrink-0">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-rust font-mono font-bold uppercase select-none bg-rust/10 border border-rust/10 px-2 py-0.5 rounded-full">
                          Reference: {activeDispute.id.toUpperCase()}
                        </span>
                        <span className="text-[11px] text-bone font-medium">Tx: {activeDispute.transactionId}</span>
                      </div>
                      <h4 className="font-bold text-cream text-sm mt-1.5 truncate">{activeDispute.subject}</h4>
                    </div>
                    
                    <div className="text-right flex items-center gap-3 shrink-0">
                      <div className="text-xs">
                        <p className="text-bone font-medium">Amount: <strong className="text-cream">{activeDispute.amount}</strong></p>
                        <p className="text-[10px] text-lime font-mono mt-0.5">{activeDispute.status}</p>
                      </div>
                    </div>
                  </div>

                  {/* Claims Chat Flow Container */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-bg-base to-bg-elev select-text">
                    
                    <div className="p-3 bg-rust/5 border border-rust/15 rounded-2 text-center text-xs text-bone mb-2">
                      ⚖️ <strong>Arbitration Portal Active</strong>: Communication here is monitored by senior mediators. Please remain polite.
                    </div>

                    {activeDispute.messages.map((item, i) => {
                      const isMediator = item.sender === 'mediator';
                      const isSeller = item.sender === 'seller';
                      const isUser = item.sender === 'user';
                      
                      return (
                        <div key={i} className={`flex flex-col space-y-1 ${isUser ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2`}>
                          <div className="flex items-center gap-1.5 px-1 font-mono text-[9px] uppercase tracking-wider font-extrabold text-bone">
                            <span className={
                              isMediator ? 'text-blue-400' :
                              isSeller ? 'text-amber-400' : 'text-lime'
                            }>
                              {isMediator ? '🛡️ MODERATOR' : isSeller ? '💼 COUNTERPARTY' : '👤 YOU'}
                            </span>
                            <span className="opacity-40">{item.time}</span>
                          </div>

                          <div className={`p-3.5 rounded-3 text-xs leading-relaxed max-w-[85%] ${
                            isMediator 
                              ? 'bg-blue-600/10 text-blue-200 border border-blue-500/20' 
                              : isUser 
                                ? 'bg-rust/10 text-cream border border-rust/20 rounded-tr-none' 
                                : 'bg-zinc-800/80 text-bone border border-rule rounded-tl-none'
                          }`}>
                            {item.text}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Fast settlement buttons (Moderator simulations) */}
                  <div className="px-5 py-2.5 bg-bg-elev border-t border-rule flex gap-2 overflow-x-auto shrink-0 max-w-full">
                    <button 
                      onClick={() => {
                        const updated = disputesList.map(d => {
                          if (d.id === activeDispute.id) {
                            return {
                              ...d,
                              status: 'Resolved' as const,
                              messages: [
                                ...d.messages,
                                { sender: 'mediator', text: "ADMIN DECISION: Transaction has been certified as settled. Assets released to checking account. This dispute file is officially RESOLVED.", time: "Just Now" } as DisputeMessage
                              ]
                            };
                          }
                          return d;
                        });
                        setDisputesList(updated);
                        localStorage.setItem('fintech_disputes', JSON.stringify(updated));
                        showToast("Simulated Moderator Ruling: Dispute RESOLVED", "success");
                      }}
                      className="px-2.5 py-1 rounded bg-lime/10 text-lime border border-lime/20 text-[10px] uppercase font-bold hover:bg-lime/20 transition-all cursor-pointer"
                    >
                      Simulate Moderator settlement (Resolve)
                    </button>
                    <button 
                      onClick={() => {
                        const updated = disputesList.map(d => {
                          if (d.id === activeDispute.id) {
                            return {
                              ...d,
                              status: 'Closed' as const,
                              messages: [
                                ...d.messages,
                                { sender: 'mediator', text: "ADMIN DECISION: Case closed due to settlement confirmed outside parameters.", time: "Just Now" } as DisputeMessage
                              ]
                            };
                          }
                          return d;
                        });
                        setDisputesList(updated);
                        localStorage.setItem('fintech_disputes', JSON.stringify(updated));
                        showToast("Simulated Moderator Ruling: Case CLOSED", "info");
                      }}
                      className="px-2.5 py-1 rounded bg-zinc-800 text-bone border border-rule text-[10px] uppercase font-bold hover:bg-zinc-700 transition-all cursor-pointer"
                    >
                      Close case
                    </button>
                  </div>

                  {/* Input Form for dispute reply */}
                  <form onSubmit={handleSendDisputeMessage} className="p-3 bg-bg-elev border-t border-rule flex items-center gap-2 shrink-0">
                    <Input 
                      placeholder="Address response parameters to the escrow mediator or counterparty..."
                      value={disputeInputMessage}
                      onChange={e => setDisputeInputMessage(e.target.value)}
                      className="flex-1 bg-bg-base text-xs font-medium h-10"
                    />
                    <Button type="submit" size="sm" className="bg-rust hover:bg-rust-soft border-rust hover:border-rust-soft text-white font-bold px-4 h-10">
                      Reply
                    </Button>
                  </form>
                </Card>
              ) : (
                /* SELECT DISPUTE DEFAULT LANDING PLACE */
                <div className="h-[520px] rounded-3 border border-dashed border-rule bg-bg-elev/10 flex flex-col items-center justify-center p-6 text-center text-bone">
                  <ShieldAlert className="w-12 h-12 text-rust/40 mb-3 animate-pulse" />
                  <h4 className="font-bold text-cream mb-1">Select Claim Record</h4>
                  <p className="text-xs max-w-sm leading-relaxed">Choose an ongoing claim from the Registry log on the left, or open a completely new claiming argument using the button above.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
