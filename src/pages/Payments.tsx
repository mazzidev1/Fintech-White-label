import React, { useState, useEffect } from "react";
import { Card, Button, Chip } from "../components/ui";
import { 
  Send, Download, ArrowRightLeft, Building, Smartphone, Globe, Receipt, QrCode, X,
  ChevronLeft, ChevronRight, ChevronDown, Clock, Check, Star, Share2, SmartphoneCharging, Lightbulb, 
  Tv, History, User, CheckCircle2, Copy, Percent, ShieldAlert, Coins, HelpCircle, Wallet,
  Camera, RefreshCw, CreditCard, Link, Zap, Flame
} from "lucide-react";
import { useToast } from "../components/Toast";
import { BiometricModal } from "../components/BiometricModal";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";

// Standard Utility Types
type UtilityType = "airtime" | "data" | "electricity" | "tv";

interface Provider {
  id: string;
  name: string;
  color: string;
  prefix?: string[];
  logoText: string;
}

const PROVIDERS: Record<UtilityType, Provider[]> = {
  airtime: [
    { id: "glo", name: "GLOBACOM", color: "bg-emerald-600", logoText: "GLO" },
    { id: "mtn", name: "MTN Nigeria", color: "bg-[#FFCC00] text-black", logoText: "MTN" },
    { id: "airtel", name: "Airtel Nigeria", color: "bg-red-600", logoText: "Airtel" },
    { id: "9mobile", name: "9mobile", color: "bg-olive-800 bg-bg-high", logoText: "9mob" }
  ],
  data: [
    { id: "glo", name: "GLOBACOM", color: "bg-emerald-600", logoText: "GLO" },
    { id: "mtn", name: "MTN Nigeria", color: "bg-[#FFCC00] text-black", logoText: "MTN" },
    { id: "airtel", name: "Airtel Nigeria", color: "bg-red-600", logoText: "Airtel" },
    { id: "9mobile", name: "9mobile", color: "bg-bg-high", logoText: "9mob" }
  ],
  electricity: [
    { id: "ikeja", name: "Ikeja Electricity (IKEDC)", color: "bg-amber-600", logoText: "IKEDC" },
    { id: "eko", name: "Eko Electricity (EKEDC)", color: "bg-blue-600", logoText: "EKEDC" },
    { id: "ibadan", name: "Ibadan Electricity (IBEDC)", color: "bg-cyan-600", logoText: "IBEDC" },
    { id: "abuja", name: "Abuja Electricity (AEDC)", color: "bg-purple-600", logoText: "AEDC" }
  ],
  tv: [
    { id: "dstv", name: "DStv Multichoice", color: "bg-sky-700", logoText: "DStv" },
    { id: "gotv", name: "GOtv Nigeria", color: "bg-green-700", logoText: "GOtv" },
    { id: "startimes", name: "StarTimes Network", color: "bg-rose-700", logoText: "Star" }
  ]
};

// Mock Constants matched to screenshots flow
const QUICK_AIRTIME = [
  { amount: 100, cashback: 2 },
  { amount: 200, cashback: 4 },
  { amount: 500, cashback: 10 },
  { amount: 1000, cashback: 20 },
  { amount: 1200, cashback: 24 },
  { amount: 1500, cashback: 30 },
  { amount: 2000, cashback: 40 },
  { amount: 2200, cashback: 44 },
  { amount: 5000, cashback: 100 },
  { amount: 10000, cashback: 200 },
  { amount: 15000, cashback: 300 },
  { amount: 20000, cashback: 400 },
];

const DATA_PLANS = [
  { id: "d1", name: "1.5GB Standard Package", duration: "2 DAYS", price: 350, cashback: 7, tabCategory: "Daily" },
  { id: "d2", name: "2.5GB Standard Package", duration: "2 DAYS", price: 500, cashback: 10, tabCategory: "Daily" },
  { id: "d3", name: "500MB Social Lite Mini", duration: "30 DAYS", price: 200, cashback: 5, tabCategory: "Hot Offers" },
  { id: "d4", name: "10GB Premium High-Speed", duration: "30 DAYS", price: 3000, cashback: 60, tabCategory: "Monthly" },
  { id: "d5", name: "20GB Unlimited Streaming", duration: "30 DAYS", price: 5000, cashback: 100, tabCategory: "Monthly" },
  { id: "d6", name: "40GB Ultra Premium Bundle", duration: "30 DAYS", price: 10000, cashback: 200, tabCategory: "Monthly" },
  { id: "d7", name: "120GB Super Annual Cloud", duration: "365 DAYS", price: 45000, cashback: 900, tabCategory: "Yearly" },
];

const TV_PLANS: Record<string, { name: string; price: number; duration: string; cashback: number; category: string }[]> = {
  dstv: [
    { name: "DStv Yanga Bundle", price: 4200, duration: "1 Month", cashback: 42, category: "1 Month" },
    { name: "DStv Compact Premium", price: 12500, duration: "1 Month", cashback: 125, category: "1 Month" },
    { name: "DStv Premium Ultra HD", price: 29500, duration: "1 Month", cashback: 295, category: "1 Month" },
    { name: "DStv Access Promo Space", price: 1100, duration: "Weekly", cashback: 11, category: "Weekly" },
  ],
  gotv: [
    { name: "GOtv Smallie Starter", price: 1300, duration: "1 Month" , cashback: 13, category: "1 Month" },
    { name: "GOtv Jolli Medium", price: 3300, duration: "1 Month", cashback: 33, category: "1 Month" },
    { name: "GOtv Max Entertainment", price: 4850, duration: "1 Month", cashback: 48, category: "1 Month" },
    { name: "GOtv Supa Channel Plus", price: 6400, duration: "1 Month", cashback: 64, category: "1 Month" },
  ],
  startimes: [
    { name: "DTT_Classic Airtime Combo", price: 1000, duration: "7 Days", cashback: 10, category: "Weekly" },
    { name: "StarTimes Nova TV Package", price: 1500, duration: "1 Month", cashback: 15, category: "1 Month" },
    { name: "MAX VIP Premium (Video Only)", price: 2000, duration: "1 Month", cashback: 20, category: "1 Month" },
    { name: "Non-Sports Entertainment VIP", price: 1000, duration: "1 Month", cashback: 10, category: "1 Month" },
  ]
};

const ELECTRICITY_QUICK = [
  { amount: 1000, cashback: 10 },
  { amount: 2000, cashback: 20 },
  { amount: 5000, cashback: 50 },
  { amount: 10000, cashback: 100 },
  { amount: 15000, cashback: 150 },
  { amount: 20000, cashback: 200 }
];

const BANKS = [
  { id: "gtb", name: "Guaranty Trust Bank (GTBank)" },
  { id: "access", name: "Access Bank Plc" },
  { id: "zenith", name: "Zenith Bank Plc" },
  { id: "uba", name: "United Bank for Africa (UBA)" },
  { id: "kuda", name: "Kuda Microfinance Bank" },
  { id: "opay", name: "OPay Digital Services" }
];

const COUNTRIES = [
  { id: "us", name: "United States (USD)", currency: "USD", symbol: "$", rate: 1.0 },
  { id: "uk", name: "United Kingdom (GBP)", currency: "GBP", symbol: "£", rate: 0.78 },
  { id: "eu", name: "Europe Union (EUR)", currency: "EUR", symbol: "€", rate: 0.92 },
  { id: "ca", name: "Canada (CAD)", currency: "CAD", symbol: "$", rate: 1.36 },
  { id: "ke", name: "Kenya (KES)", currency: "KES", symbol: "KSh", rate: 130.0 }
];

export default function Payments() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Root screen switching (utility or financial service type)
  const [selectedUtility, setSelectedUtility] = useState<string | null>(null);
  
  // Outer standard payment state for regular modals
  const [activeModal, setActiveModal] = useState<string | null>(null);
  
  // Custom Flow Multi-Step tracking
  const [currentStep, setCurrentStep] = useState<"form" | "confirm" | "pin" | "success">("form");

  // User Accounts & Balances State
  const [nairaBalance, setNairaBalance] = useState<number>(100000000.00);
  const [usdBalance, setUsdBalance] = useState<number>(100000000.00);
  const [cashbackBalance, setCashbackBalance] = useState<number>(1250.00);
  const [useCashback, setUseCashback] = useState<boolean>(false);
  const [digits, setDigits] = useState<string[]>([]);
  const [forgotPinHover, setForgotPinHover] = useState<boolean>(false);
  
  // General inputs
  const [provider, setProvider] = useState<Provider | null>(null);
  const [showProviderDropdown, setShowProviderDropdown] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");
  
  // Airtime fields
  const [airtimeAmount, setAirtimeAmount] = useState<number | null>(null);
  const [customAmountInput, setCustomAmountInput] = useState("");

  // Data fields
  const [dataTab, setDataTab] = useState("Monthly"); // Hot Offers, Daily, Monthly, Yearly
  const [selectedDataPlan, setSelectedDataPlan] = useState<any>(null);

  // Electricity fields
  const [meterNumber, setMeterNumber] = useState("");
  const [meterType, setMeterType] = useState<"Prepaid" | "Postpaid">("Prepaid");
  const [electricityAmount, setElectricityAmount] = useState<number | null>(null);

  // TV fields
  const [smartcardNumber, setSmartcardNumber] = useState("");
  const [tvPeriodTab, setTvPeriodTab] = useState("1 Month"); // Weekly, 1 Month, 6 Months, 1 Year
  const [selectedTvPlan, setSelectedTvPlan] = useState<any>(null);

  // Rich Send Money States
  const [sendType, setSendType] = useState<"bank" | "fintech">("bank");
  const [sendUserIdentifier, setSendUserIdentifier] = useState("");
  const [sendBankName, setSendBankName] = useState("Guaranty Trust Bank (GTBank)");
  const [sendAccountNum, setSendAccountNum] = useState("");
  const [sendAccountHolderName, setSendAccountHolderName] = useState("");
  const [sendAmount, setSendAmount] = useState<number | null>(null);
  const [sendSourceAcc, setSendSourceAcc] = useState<string>("ngn");
  const [convertFromAcc, setConvertFromAcc] = useState<string>("usd");
  const [convertToAcc, setConvertToAcc] = useState<string>("ngn");
  const [convertAmount, setConvertAmount] = useState<number | null>(null);
  const [allAccounts, setAllAccounts] = useState<any[]>([]);
  const [sendDescription, setSendDescription] = useState("");
  const [showBankDropdown, setShowBankDropdown] = useState(false);

  // Rich Request Money States
  const [requestType, setRequestType] = useState<"direct" | "link">("direct");
  const [requestUserIdentifier, setRequestUserIdentifier] = useState("");
  const [requestAmount, setRequestAmount] = useState<number | null>(null);
  const [requestCurrency, setRequestCurrency] = useState<"NGN" | "USD">("NGN");
  const [requestDescription, setRequestDescription] = useState("");
  const [generatedRequestLink, setGeneratedRequestLink] = useState("");

  // Rich Global Remittance States
  const [globalCountry, setGlobalCountry] = useState("United States (USD)");
  const [globalAmount, setGlobalAmount] = useState<number | null>(null);
  const [globalRecipientName, setGlobalRecipientName] = useState("");
  const [globalBankName, setGlobalBankName] = useState("");
  const [globalRecipientDetails, setGlobalRecipientDetails] = useState("");
  const [globalDescription, setGlobalDescription] = useState("");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  // Rich Scan to Pay States
  const [scanMode, setScanMode] = useState<"scan" | "my-qr">("scan");
  const [scannedMerchant, setScannedMerchant] = useState<any>(null);
  const [scanningSimulationActive, setScanningSimulationActive] = useState(false);

  // Completed transaction caching variables
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [lastBilledDetails, setLastBilledDetails] = useState<any>(null);

  // Load balances and transaction history
  useEffect(() => {
    // Balances
    const savedAccs = localStorage.getItem("fintech_accounts");
    if (savedAccs) {
      try {
        const parsed = JSON.parse(savedAccs);
        setAllAccounts(parsed);
        const usdAcc = parsed.find((a: any) => a.currency === "USD");
        const ngnAcc = parsed.find((a: any) => a.currency === "NGN");
        if (usdAcc) setUsdBalance(usdAcc.balance);
        if (ngnAcc) setNairaBalance(ngnAcc.balance);
      } catch (e) {}
    }

    // Cashback
    const savedCashback = localStorage.getItem("fintech_cashback");
    if (savedCashback) {
      setCashbackBalance(parseFloat(savedCashback));
    } else {
      localStorage.setItem("fintech_cashback", "1250.00");
    }

    // Load recent transfers
    const savedTxs = localStorage.getItem("fintech_transactions");
    if (savedTxs) {
      try {
        setRecentTransactions(JSON.parse(savedTxs).slice(0, 4));
      } catch (e) {}
    } else {
      const baseRecents = [
        { id: 1, type: "deposit", title: "Bank Deposit", date: "Today, 10:24 AM", amount: "+$5,000.00", status: "Completed", details: "ACH Funding from Bank of America ending 4920", refId: "TX-9981254-ACH" },
        { id: 2, type: "card", title: "Netflix Subscription", date: "Yesterday, 2:14 PM", amount: "-$14.99", status: "Completed", details: "Monthly Premium Ultra HD Plan", refId: "TX-4011245-CRD" },
        { id: 3, type: "swap", title: "Swap USD to EUR", date: "Oct 24, 9:00 AM", amount: "€1,240.50", status: "Completed", details: "Exchange inside wallet balance", refId: "TX-8841022-EXC" },
        { id: 4, type: "transfer", title: "Sent to Sarah", date: "Oct 22, 6:45 PM", amount: "-$150.00", status: "Completed", details: "P2P instant ledger transfer", refId: "TX-7711202-TRN" }
      ];
      setRecentTransactions(baseRecents);
    }
  }, []);

  // Phone number Auto Carrier Detector
  useEffect(() => {
    if (selectedUtility !== "airtime" && selectedUtility !== "data") return;
    if (mobileNumber.length >= 4) {
      const prefix = mobileNumber.replace(/[\s-+]/g, "").slice(0, 4);
      // Simple MTN, Airtel, GLO rules
      if (["0803", "0703", "0813", "0806", "0706", "0816", "0903"].includes(prefix)) {
        setProvider(PROVIDERS[selectedUtility as UtilityType][1]); // MTN
      } else if (["0805", "0705", "0815", "0905", "0807"].includes(prefix)) {
        setProvider(PROVIDERS[selectedUtility as UtilityType][0]); // GLO
      } else if (["0802", "0702", "0812", "0902", "0907", "0808", "0708"].includes(prefix)) {
        setProvider(PROVIDERS[selectedUtility as UtilityType][2]); // Airtel
      } else if (["0809", "0909", "0819", "0908"].includes(prefix)) {
        setProvider(PROVIDERS[selectedUtility as UtilityType][3]); // 9mobile
      }
    }
  }, [mobileNumber, selectedUtility]);

  // Auto Account Name Lookup Simulation for Bank Transfers
  useEffect(() => {
    if (selectedUtility === "send" && sendType === "bank") {
      if (sendAccountNum.length === 10) {
        setSendAccountHolderName("ADEWALE J. GREGORY");
        showToast("Beneficiary name resolved: ADEWALE J. GREGORY", "success");
      } else {
        setSendAccountHolderName("");
      }
    }
  }, [sendAccountNum, sendType, selectedUtility]);

  // Standard regular payments fallback
  const handleStartPayment = (title: string) => {
    // If it's one of the core send/receive services on standard dashboard, let's trigger our beautiful workspace flow instead of legacy dialogue!
    if (title === "Send Money") {
      handleLaunchUtility("send");
    } else if (title === "Request Money") {
      handleLaunchUtility("request");
    } else if (title === "Convert") {
      handleLaunchUtility("convert");
    } else if (title === "Global Transfer") {
      handleLaunchUtility("global");
    } else if (title === "Scan to Pay") {
      handleLaunchUtility("scan");
    } else {
      setActiveModal(title);
    }
  };

  const handleConfirmRegularPayment = (amount: string, target: string) => {
    setActiveModal(null);
    showToast(`Successfully authorized ${amount} transfer to ${target}`, "success");
    
    // Append to transactions list
    const saved = localStorage.getItem("fintech_transactions") || "[]";
    try {
      const parsed = JSON.parse(saved);
      const newTx = {
        id: Date.now(),
        type: "transfer",
        title: `Sent to ${target}`,
        date: "Just now",
        amount: `-${amount}`,
        status: "Completed",
        details: `Online transfer via Fintech Panel`,
        refId: `TX-${Math.floor(1000000 + Math.random() * 9000000)}`
      };
      const updated = [newTx, ...parsed];
      localStorage.setItem("fintech_transactions", JSON.stringify(updated));
      setRecentTransactions(updated.slice(0, 4));
    } catch(e){}
  };

  // Launch bills/core services sub-utility workspace
  const handleLaunchUtility = (type: string) => {
    setSelectedUtility(type);
    setCurrentStep("form");
    setMobileNumber("");
    setMeterNumber("");
    setSmartcardNumber("");
    setAirtimeAmount(null);
    setElectricityAmount(null);
    setSelectedDataPlan(null);
    setSelectedTvPlan(null);
    setCustomAmountInput("");
    setUseCashback(false);
    setDigits([]);
    
    // Defaults first item of providers for standard utilities
    if (type === "airtime" || type === "data" || type === "electricity" || type === "tv") {
      setProvider(PROVIDERS[type as UtilityType][0]);
    } else {
      setProvider(null);
    }

    // Reset Send & Receive states
    setSendType("bank");
    setSendUserIdentifier("");
    setSendBankName(BANKS[0].name);
    setSendAccountNum("");
    setSendAccountHolderName("");
    setSendAmount(null);
    setSendDescription("");

    setRequestType("direct");
    setRequestUserIdentifier("");
    setRequestAmount(null);
    setRequestCurrency("NGN");
    setRequestDescription("");
    setGeneratedRequestLink("");

    setGlobalCountry(COUNTRIES[0].name);
    setGlobalAmount(null);
    setGlobalRecipientName("");
    setGlobalBankName("");
    setGlobalRecipientDetails("");
    setGlobalDescription("");

    setScanMode("scan");
    setScannedMerchant(null);
    setScanningSimulationActive(false);
  };

  // Build Billing Detail Packet
  const getBilledAmount = (): number => {
    if (selectedUtility === "airtime") {
      return airtimeAmount || parseFloat(customAmountInput) || 0;
    }
    if (selectedUtility === "data") {
      return selectedDataPlan ? selectedDataPlan.price : 0;
    }
    if (selectedUtility === "electricity") {
      return electricityAmount || parseFloat(customAmountInput) || 0;
    }
    if (selectedUtility === "tv") {
      return selectedTvPlan ? selectedTvPlan.price : 0;
    }
    if (selectedUtility === "send") {
      return sendAmount || 0;
    }
    if (selectedUtility === "request") {
      return requestAmount || 0;
    }
    if (selectedUtility === "global") {
      return globalAmount || 0;
    }
    if (selectedUtility === "scan") {
      return scannedMerchant ? scannedMerchant.amount : 0;
    }
    return 0;
  };

  const getBilledCashbackEarned = (): number => {
    const amt = getBilledAmount();
    if (selectedUtility === "airtime") {
      const foundMatch = QUICK_AIRTIME.find(q => q.amount === amt);
      return foundMatch ? foundMatch.cashback : Math.round(amt * 0.02);
    }
    if (selectedUtility === "data") {
      return selectedDataPlan ? selectedDataPlan.cashback : 0;
    }
    if (selectedUtility === "electricity") {
      const foundMatch = ELECTRICITY_QUICK.find(q => q.amount === amt);
      return foundMatch ? foundMatch.cashback : Math.round(amt * 0.01);
    }
    if (selectedUtility === "tv") {
      return selectedTvPlan ? selectedTvPlan.cashback : 0;
    }
    if (selectedUtility === "send" || selectedUtility === "global" || selectedUtility === "scan") {
      return Math.round(amt * 0.01); // Promotional 1% instant cashback reward for all transactions
    }
    return 0;
  };

  const getTargetReferenceIdentifier = () => {
    if (selectedUtility === "airtime" || selectedUtility === "data") return mobileNumber || "090 5121 1234";
    if (selectedUtility === "electricity") return meterNumber || "450912883-01";
    if (selectedUtility === "tv") return smartcardNumber || "10294821034";
    if (selectedUtility === "send") {
      return sendType === "bank" ? `${sendBankName} • ${sendAccountNum}` : `@${sendUserIdentifier}`;
    }
    if (selectedUtility === "request") {
      return requestType === "direct" ? `@${requestUserIdentifier}` : "Payable Link QR";
    }
    if (selectedUtility === "global") {
      return `${globalBankName} (${globalCountry})`;
    }
    if (selectedUtility === "scan") {
      return scannedMerchant ? scannedMerchant.name : "Merchant QR Scan";
    }
    return "";
  };

  // Form Validation & proceed to confirmation screen
  const handleFormProceedCheck = () => {
    const amount = getBilledAmount();

    if (selectedUtility === "send") {
      if (sendType === "bank") {
        if (!sendAccountNum || sendAccountNum.length < 10) {
          showToast("Please enter a valid 10-digit account number", "error");
          return;
        }
        if (!sendBankName) {
          showToast("Please select a recipient bank", "error");
          return;
        }
      } else {
        if (!sendUserIdentifier) {
          showToast("Please enter a recipient username or email", "error");
          return;
        }
      }
      if (!amount || amount <= 0) {
        showToast("Please enter a valid transfer amount", "error");
        return;
      }
      
      const activeSourceAcc = allAccounts.find(a => a.id === sendSourceAcc) || allAccounts[0] || {};
      const balanceToCompare = activeSourceAcc.balance || 0;
      if (balanceToCompare < amount) {
        showToast(`Insufficient funds in your ${activeSourceAcc.name || 'Naira'} wallet.`, "error");
        return;
      }

      setLastBilledDetails({
        utility: "send",
        providerName: sendType === "bank" ? (activeSourceAcc.type === "crypto" ? "External Wallet" : sendBankName) : "Fintech P2P User",
        amount: amount,
        currency: activeSourceAcc.currency || "NGN",
        target: getTargetReferenceIdentifier(),
        cashbackEarned: getBilledCashbackEarned(),
        planName: sendType === "bank" ? `${activeSourceAcc.type === "crypto" ? 'Crypto Transfer' : 'Bank Transfer'} to ${sendAccountHolderName || "ADEWALE J. GREGORY"}` : `Direct Send to @${sendUserIdentifier}`,
        description: sendDescription || "P2P Settlement Direct",
        details: sendType === "bank" ? `${activeSourceAcc.type === "crypto" ? 'Address' : 'Acc No'}: ${sendAccountNum}` : `Username: ${sendUserIdentifier}`,
        sourceAccountId: activeSourceAcc.id
      });
      setCurrentStep("confirm");
      return;
    }

    if (selectedUtility === "request") {
      if (requestType === "direct") {
        if (!requestUserIdentifier) {
          showToast("Please enter a username or email to request from", "error");
          return;
        }
      }
      if (!amount || amount <= 0) {
        showToast("Please enter a valid amount to request", "error");
        return;
      }
      const finalLink = `https://fintech.pay/req/${requestType === "direct" ? requestUserIdentifier : "user"}-${amount}-${requestCurrency.toLowerCase()}`;
      setGeneratedRequestLink(finalLink);
      setLastBilledDetails({
        utility: "request",
        providerName: "Fintech Request Link Generator",
        amount: amount,
        currency: requestCurrency,
        target: getTargetReferenceIdentifier(),
        cashbackEarned: 0,
        planName: requestType === "direct" ? `Direct Payment Request` : `Shareable Payment Link`,
        description: requestDescription || "Personal request link",
        details: requestType === "direct" ? `Contact: @${requestUserIdentifier}` : `Payout link: ${finalLink}`
      });
      showToast("Payment request successfully generated!", "success");
      setCurrentStep("success");
      return;
    }

    if (selectedUtility === "global") {
      if (!globalRecipientName) {
        showToast("Please enter recipient's full legal name", "error");
        return;
      }
      if (!globalBankName) {
        showToast("Please enter recipient's bank name", "error");
        return;
      }
      if (!globalRecipientDetails) {
        showToast("Please enter recipient's IBAN / SWIFT Code", "error");
        return;
      }
      if (!amount || amount <= 0) {
        showToast("Please enter transfer amount", "error");
        return;
      }
      if (usdBalance < amount) {
        showToast("Insufficient USD Wallet balance for international transfer.", "error");
        return;
      }

      const activeCountryObj = COUNTRIES.find(c => c.name === globalCountry || globalCountry.startsWith(c.name));
      const payoutCurrency = activeCountryObj?.currency || "USD";
      const exchangeRateVal = activeCountryObj?.rate || 1.0;
      const convertedAmt = amount * exchangeRateVal;

      setLastBilledDetails({
        utility: "global",
        providerName: "Global Remit Core",
        amount: amount,
        currency: "USD",
        target: getTargetReferenceIdentifier(),
        cashbackEarned: getBilledCashbackEarned(),
        planName: `International Wire to ${globalRecipientName}`,
        description: `SWIFT/IBAN: ${globalRecipientDetails} | Converted: ${activeCountryObj?.symbol || ""}${convertedAmt.toLocaleString(undefined, { minimumFractionDigits: 2 })} ${payoutCurrency}`,
        details: `Routing: ${globalRecipientDetails}`
      });
      setCurrentStep("confirm");
      return;
    }

    if (selectedUtility === "scan") {
      if (!scannedMerchant) {
        showToast("Please simulate scanning a QR code first", "error");
        return;
      }
      setLastBilledDetails({
        utility: "scan",
        providerName: scannedMerchant.name,
        amount: scannedMerchant.amount,
        currency: scannedMerchant.currency,
        target: scannedMerchant.identifier,
        cashbackEarned: getBilledCashbackEarned(),
        planName: `Merchant QR Payment`,
        description: `Reference: ${scannedMerchant.reference}`,
        details: `Secure Scan Auth`
      });
      setCurrentStep("confirm");
      return;
    }

    // Previous standard utilities validation checks
    if (!provider) {
      showToast("Please select a service provider", "error");
      return;
    }
    
    const amountVal = getBilledAmount();
    if (!amountVal || amountVal <= 0) {
      showToast("Please enter or select a valid payment amount", "error");
      return;
    }

    if (selectedUtility === "airtime" || selectedUtility === "data") {
      if (!mobileNumber || mobileNumber.replace(/\s+/g, "").length < 8) {
        showToast("Please enter a valid mobile phone number", "error");
        return;
      }
    }

    if (selectedUtility === "electricity") {
      if (!meterNumber || meterNumber.replace(/\s+/g, "").length < 6) {
        showToast("Please enter a valid meter number", "error");
        return;
      }
    }

    if (selectedUtility === "tv") {
      if (!smartcardNumber || smartcardNumber.replace(/\s+/g, "").length < 6) {
        showToast("Please enter a valid decoder smartcard/IUC number", "error");
        return;
      }
    }

    // Capture standard utility states
    setLastBilledDetails({
      utility: selectedUtility,
      providerName: provider.name,
      amount: amountVal,
      currency: "NGN",
      target: getTargetReferenceIdentifier(),
      cashbackEarned: getBilledCashbackEarned(),
      planName: selectedUtility === "data" ? selectedDataPlan.name : (selectedUtility === "tv" ? selectedTvPlan.name : (selectedUtility === "electricity" ? `${meterType} Electricity` : "Carrier Top-up")),
      tokenCode: selectedUtility === "electricity" ? `${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}` : null
    });

    // Go to step 2: Confirmation
    setCurrentStep("confirm");
  };

  // PIN keyboard processing
  const handleTypePinDigit = (num: string) => {
    if (digits.length < 4) {
      const nextDigits = [...digits, num];
      setDigits(nextDigits);

      // Auto submit on 4 digits
      if (nextDigits.length === 4) {
        setTimeout(() => {
          handleExecuteBillPayment(nextDigits.join(""));
        }, 300);
      }
    }
  };

  const handleBackspacePin = () => {
    if (digits.length > 0) {
      setDigits(digits.slice(0, -1));
    }
  };

  // Actual Balance Deduction & Local Storage mutations
  const handleExecuteBillPayment = (enteredPin: string) => {
    if (enteredPin !== "1234" && enteredPin.length > 0) {
      // Just log/verify
    }

    const item = lastBilledDetails;
    if (!item) return;

    // We either deduct from a specific crypto/fiat account or fallback to NGN/USD
    const targetSourceId = item.sourceAccountId || (item.currency === "USD" ? "usd" : "ngn");
    const activeAcc = allAccounts.find(a => a.id === targetSourceId);
    
    // Determine cashback discount applied (only for NGN)
    const isNGN = !activeAcc ? (item.currency !== "USD") : (activeAcc.id === "ngn");
    const discount = (isNGN && useCashback) ? Math.min(cashbackBalance, 50) : 0; 
    const finalAmount = Math.max(0, item.amount - discount);
    
    // Balance check
    if (activeAcc && activeAcc.balance < finalAmount) {
      showToast(`Insufficient ${activeAcc.name || "Wallet"} balance. Please top up or choose another account.`, "error");
      setCurrentStep("form");
      return;
    } else if (!activeAcc) {
      if (item.currency === "USD" && usdBalance < finalAmount) {
        showToast("Insufficient Dollar Wallet balance. Please top up or exchange.", "error"); return;
      } else if (item.currency !== "USD" && nairaBalance < finalAmount) {
        showToast("Insufficient Naira Wallet balance. Please top up or exchange.", "error"); return;
      }
    }

    // Mutate and Save
    let updatedAccs = [...allAccounts];
    if (activeAcc) {
      const idx = updatedAccs.findIndex(a => a.id === activeAcc.id);
      if (idx !== -1) {
        updatedAccs[idx].balance -= finalAmount;
        
        // Handle conversion target if applicable
        if (item.utility === "convert" && item.targetAccountId) {
          const targetIdx = updatedAccs.findIndex(a => a.id === item.targetAccountId);
          if (targetIdx !== -1) {
            // Give a fixed mock exchange rate for demonstration
            let rate = 1; 
            const s = activeAcc.currency; 
            const t = updatedAccs[targetIdx].currency;
            if (s === "USD" && t === "NGN") rate = 1150;
            if (s === "NGN" && t === "USD") rate = 1/1150;
            if (s === "BTC" && t === "USD") rate = 65000;
            if (s === "USD" && t === "BTC") rate = 1/65000;
            
            // Standard multiplier
            const converted = finalAmount * rate;
            updatedAccs[targetIdx].balance += converted;
          }
        }
        
        setAllAccounts(updatedAccs);
        const uIdx = updatedAccs.find(a => a.id === "usd");
        if (uIdx) setUsdBalance(uIdx.balance);
        const nIdx = updatedAccs.find(a => a.id === "ngn");
        if (nIdx) setNairaBalance(nIdx.balance);
      }
    } else {
      if (item.currency === "USD") setUsdBalance(u => u - finalAmount);
      else setNairaBalance(n => n - finalAmount);
    }

    const addedCashback = item.cashbackEarned || 0;
    const finalCashbackPool = Math.max(0, cashbackBalance - discount + addedCashback);
    setCashbackBalance(finalCashbackPool);

    // Persist Accounts
    localStorage.setItem("fintech_accounts", JSON.stringify(updatedAccs));

    // Persist Cashback Pool
    localStorage.setItem("fintech_cashback", finalCashbackPool.toFixed(2));

    // Save transaction
    const savedTxs = localStorage.getItem("fintech_transactions") || "[]";
    try {
      const parsedTxs = JSON.parse(savedTxs);
      
      let finalTitle = "";
      if (item.utility === "send") {
        finalTitle = `Sent to ${item.providerName}`;
      } else if (item.utility === "global") {
        finalTitle = `Wire to ${globalRecipientName}`;
      } else if (item.utility === "scan") {
        finalTitle = `QR Payment to ${item.providerName}`;
      } else if (item.utility === "convert") {
        finalTitle = `Swap to ${allAccounts.find(a => a.id === item.targetAccountId)?.currency || ""}`;
      } else {
        const labelShort = item.utility.charAt(0).toUpperCase() + item.utility.slice(1);
        finalTitle = `${item.providerName} ${labelShort}`;
      }

      const displayTx = {
        id: Date.now(),
        type: item.utility === "send" || item.utility === "global" ? "transfer" : (item.utility === "convert" ? "swap" : "card"),
        title: finalTitle,
        date: "Today, Just Now",
        amount: `-${activeAcc?.symbol || (item.currency === 'USD' ? '$' : '₦')}${finalAmount.toLocaleString()}`,
        status: "Completed",
        details: `${item.planName} ${item.description ? `(Note: ${item.description})` : `for ${item.target}`}`,
        refId: `TX-${Math.floor(1000000 + Math.random() * 9000000)}`
      };
      
      const newTxs = [displayTx, ...parsedTxs];
      localStorage.setItem("fintech_transactions", JSON.stringify(newTxs));
      setRecentTransactions(newTxs.slice(0, 4));
    } catch(e){}

    showToast("Transaction successfully authorized!", "success");
    setCurrentStep("success");
  };

  const activeSourceAcc = allAccounts.find(a => a.id === sendSourceAcc) || allAccounts[0] || {};
  const isCrypto = activeSourceAcc.type === "crypto";

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto pb-24 lg:pb-0" id="payments-page-root">
      {/* Dynamic View Header when Utilities is NOT active */}
      {!selectedUtility && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-cream" id="payments-page-title">Payments & Transfers</h1>
            <p className="text-bone text-sm mt-1" id="payments-page-desc">Send money instantly, verify invoices, and settle utility subscriptions.</p>
          </div>
          
          {/* Global fast brand stat for user cashback balance */}
          <div className="bg-lime/10 border border-lime-line/55 rounded-3 p-3 flex items-center gap-3">
            <Coins className="w-5 h-5 text-lime" />
            <div>
              <div className="text-[10px] text-bone uppercase tracking-wider font-semibold">Fintech Reward Pool</div>
              <div className="text-sm font-bold text-cream font-mono">₦{cashbackBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })} Cashback</div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER DYNAMIC BILS UTILITIES WORKSPACE OR STANDALONE LISTS */}
      {selectedUtility ? (
        <div className="space-y-6" id="utility-flow-viewport">
          {/* Inner Header Bar */}
          <div className="flex items-center justify-between border-b border-rule/50 pb-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSelectedUtility(null)}
                className="w-10 h-10 rounded-full border border-rule hover:border-rule-strong bg-bg-paper flex items-center justify-center text-bone hover:text-cream transition-all"
                id="utility-back-action"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <span className="text-xs font-semibold text-lime uppercase tracking-wider">
                  {["airtime", "data", "electricity", "tv"].includes(selectedUtility || "") ? "Utilities & Billers" : "Core Money Service"}
                </span>
                <h2 className="text-lg font-display font-bold text-cream capitalize" id="active-utility-title">
                  {selectedUtility === "airtime" && "Airtime Top-up"}
                  {selectedUtility === "data" && "Internet Data Bundle"}
                  {selectedUtility === "electricity" && "Electricity Voucher"}
                  {selectedUtility === "tv" && "Cable TV Subscription"}
                  {selectedUtility === "send" && "Send Money Transfer"}
                  {selectedUtility === "convert" && "Swap & Convert"}
                  {selectedUtility === "request" && "Request Money Link"}
                  {selectedUtility === "global" && "Global Direct Transfer"}
                  {selectedUtility === "scan" && "Scan & Pay QR"}
                </h2>
              </div>
            </div>
            
            {/* Quick stats on target currency Naira wallet balance */}
            <div className="text-right hidden sm:block">
              {selectedUtility === "global" || selectedUtility === "send" ? (
                <>
                  <div className="text-[10px] text-bone uppercase tracking-wider font-semibold">{activeSourceAcc.name || "Naira"} Balance</div>
                  <div className="text-sm font-mono font-bold text-cream">{activeSourceAcc.symbol || "₦"}{(activeSourceAcc.balance || 0).toLocaleString(undefined, { minimumFractionDigits: isCrypto ? 4 : 2 })}</div>
                </>
              ) : (
                <>
                  <div className="text-[10px] text-bone uppercase tracking-wider font-semibold">Naira Balance</div>
                  <div className="text-sm font-mono font-bold text-cream">₦{nairaBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                </>
              )}
            </div>
          </div>

          {/* DYNAMIC STEPS RENDERER */}
          <AnimatePresence mode="wait">
            {currentStep === "form" && (
              <motion.div 
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid lg:grid-cols-12 gap-8"
              >
                {/* Form fields: 8 columns */}
                <div className="lg:col-span-8 space-y-6">

                  {/* CORE SEND MONEY WORKSPACE FLOW */}
                  {selectedUtility === "send" && (
                    <div className="space-y-6">
                      <div className="flex gap-3 bg-bg-paper p-1 rounded-3 border border-rule">
                        <button
                          onClick={() => setSendType("bank")}
                          className={`flex-1 py-2.5 rounded-2 text-xs font-bold transition-all text-center flex items-center justify-center gap-2 ${
                            sendType === "bank" 
                              ? "bg-lime text-bg-base font-extrabold shadow-md" 
                              : "text-bone hover:text-cream hover:bg-rule/10"
                          }`}
                        >
                          <Building className="w-4 h-4" />
                          To Bank Account
                        </button>
                        <button
                          onClick={() => setSendType("fintech")}
                          className={`flex-1 py-2.5 rounded-2 text-xs font-bold transition-all text-center flex items-center justify-center gap-2 ${
                            sendType === "fintech" 
                              ? "bg-lime text-bg-base font-extrabold shadow-md" 
                              : "text-bone hover:text-cream hover:bg-rule/10"
                          }`}
                        >
                          <User className="w-4 h-4" />
                          To Fintech Handle
                        </button>
                      </div>

                      <Card className="p-5 space-y-4">
                        {/* Source Wallet selector */}
                        <div>
                          <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Spend From Account</label>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {allAccounts.map(acc => (
                              <button
                                key={acc.id}
                                onClick={() => {
                                  setSendSourceAcc(acc.id);
                                  if (sendAmount && sendAmount > acc.balance) setSendAmount(null);
                                }}
                                className={`p-3 rounded-2 border text-left transition-all ${
                                  sendSourceAcc === acc.id
                                    ? "bg-lime-tint border-lime text-lime"
                                    : "bg-bg-base border-rule text-bone hover:border-rule-strong"
                                }`}
                              >
                                <div className="text-[10px] uppercase font-bold tracking-wider truncate">{acc.name} Wallet</div>
                                <div className="text-sm font-mono font-bold mt-1">
                                  {acc.type === "crypto" ? `${acc.symbol}${acc.balance}` : `${acc.symbol}${acc.balance.toLocaleString()}`}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {sendType === "bank" ? (
                          <div className="space-y-4">
                            <div className="relative">
                              <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">
                                {isCrypto ? "Destination Crypto Address" : "Destination Bank"}
                              </label>
                              <button
                                onClick={() => !isCrypto && setShowBankDropdown(!showBankDropdown)}
                                className="w-full h-12 bg-bg-base border border-rule hover:border-lime/40 rounded-2 px-3 flex items-center justify-between transition-colors text-left"
                              >
                                <span className="text-sm font-medium text-cream">{isCrypto ? "External Wallet" : sendBankName}</span>
                                {!isCrypto && <ChevronDown className="w-4 h-4 text-bone" />}
                              </button>

                              {showBankDropdown && !isCrypto && (
                                <>
                                  <div className="fixed inset-0 z-40" onClick={() => setShowBankDropdown(false)}></div>
                                  <div className="absolute left-0 right-0 mt-2 bg-bg-elev border border-rule-strong rounded-3 shadow-2xl z-50 p-2 max-h-56 overflow-y-auto">
                                    <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-stone font-semibold border-b border-rule/50 mb-1">Select Bank</div>
                                    {BANKS.map((b) => (
                                      <button
                                        key={b.id}
                                        onClick={() => {
                                          setSendBankName(b.name);
                                          setShowBankDropdown(false);
                                        }}
                                        className="w-full flex items-center justify-between p-2.5 rounded-2 hover:bg-rule-soft/50 text-left transition-colors"
                                      >
                                        <span className="text-sm text-cream">{b.name}</span>
                                        {sendBankName === b.name && <Check className="w-4 h-4 text-lime" />}
                                      </button>
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1.5">
                                <label className="text-[11px] text-bone uppercase tracking-wider block">
                                  {isCrypto ? "Wallet Address" : "10-Digit Account Number"}
                                </label>
                                {!isCrypto && (
                                  <button 
                                    onClick={() => {
                                      setSendAccountNum("2091484120");
                                      showToast("Autofilled beneficiary check account", "info");
                                    }}
                                    className="text-xs text-lime hover:underline"
                                  >
                                    Saved Beneficiaries
                                  </button>
                                )}
                              </div>
                              <input 
                                type="text"
                                maxLength={isCrypto ? undefined : 10}
                                placeholder={isCrypto ? `e.g. 0x... or ${activeSourceAcc.currency} address` : "e.g. 0124598103"}
                                value={sendAccountNum}
                                onChange={(e) => setSendAccountNum(isCrypto ? e.target.value : e.target.value.replace(/\D/g, ""))}
                                className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors"
                              />
                            </div>

                            {sendAccountHolderName && !isCrypto && (
                              <div className="p-3 rounded-2 bg-lime-tint/10 border border-lime-line/25 flex items-center justify-between">
                                <span className="text-xs text-bone">Resolved Account Name:</span>
                                <span className="text-xs font-bold text-lime font-mono">{sendAccountHolderName}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Recipient Fintech Username or Email</label>
                            <div className="relative">
                              <span className="absolute left-3 top-3.5 text-stone font-mono">@</span>
                              <input 
                                type="text"
                                placeholder="e.g. sarah_fintech"
                                value={sendUserIdentifier}
                                onChange={(e) => setSendUserIdentifier(e.target.value)}
                                className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime py-3 pl-8 pr-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors"
                              />
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Transfer Amount ({activeSourceAcc.currency || "NGN"})</label>
                          <div className="relative">
                            <span className="absolute left-3 top-3.5 text-lime font-mono font-bold">{activeSourceAcc.symbol || "₦"}</span>
                            <input 
                              type="number"
                              placeholder="0.00"
                              value={sendAmount || ""}
                              onChange={(e) => setSendAmount(e.target.value ? parseFloat(e.target.value) : null)}
                              className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime py-3 pl-8 pr-3 rounded-2 text-cream font-mono text-base font-bold outline-none transition-colors"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Payment Notes / Description</label>
                          <input 
                            type="text"
                            placeholder="e.g. Invoice payment or Dinner settlement"
                            value={sendDescription}
                            onChange={(e) => setSendDescription(e.target.value)}
                            className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream text-xs outline-none transition-colors"
                          />
                        </div>
                      </Card>

                      <Button 
                        onClick={handleFormProceedCheck}
                        className="w-full bg-lime text-bg-base font-extrabold shadow-[0_2.5px_0_var(--color-lime-deep)] py-4 rounded-2.5 flex items-center justify-center gap-2"
                      >
                        <Send className="w-4 h-4 stroke-[3]" />
                        Review Transfer ({activeSourceAcc.symbol || "₦"}{(sendAmount || 0).toLocaleString(undefined, { minimumFractionDigits: isCrypto ? 4 : 2 })})
                      </Button>
                    </div>
                  )}

                  {/* CORE CONVERSION FLOW */}
                  {selectedUtility === "convert" && (
                    <div className="space-y-6">
                      <Card className="p-5 space-y-4">
                        <div>
                          <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">From Account</label>
                          <select 
                            value={convertFromAcc}
                            onChange={(e) => setConvertFromAcc(e.target.value)}
                            className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors appearance-none"
                          >
                            {allAccounts.map(a => (
                              <option key={`from-${a.id}`} value={a.id}>{a.name} ({a.symbol}{a.balance})</option>
                            ))}
                          </select>
                        </div>
                        <div className="flex justify-center -my-3 relative z-10">
                          <button 
                            onClick={() => {
                              const temp = convertFromAcc;
                              setConvertFromAcc(convertToAcc);
                              setConvertToAcc(temp);
                            }}
                            className="bg-bg-elev border border-rule-strong rounded-full p-2 hover:border-lime hover:text-lime transition-colors text-bone"
                          >
                            <ArrowRightLeft className="w-4 h-4 rotate-90" />
                          </button>
                        </div>
                        <div>
                          <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">To Account</label>
                          <select 
                            value={convertToAcc}
                            onChange={(e) => setConvertToAcc(e.target.value)}
                            className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors appearance-none"
                          >
                            {allAccounts.map(a => (
                              <option key={`to-${a.id}`} value={a.id}>{a.name} ({a.symbol}{a.balance})</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Amount to Convert</label>
                          <input 
                            type="number"
                            placeholder="0.00"
                            value={convertAmount || ""}
                            onChange={(e) => setConvertAmount(e.target.value ? parseFloat(e.target.value) : null)}
                            className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime py-3 px-3 rounded-2 text-cream font-mono text-base font-bold outline-none transition-colors"
                          />
                        </div>
                      </Card>

                      <Button 
                        onClick={() => {
                          if (!convertAmount || convertAmount <= 0) {
                            showToast("Enter a valid amount", "error");
                            return;
                          }
                          if (convertFromAcc === convertToAcc) {
                            showToast("Select different accounts to convert between", "error");
                            return;
                          }
                          const fromAcc = allAccounts.find(a => a.id === convertFromAcc);
                          const toAcc = allAccounts.find(a => a.id === convertToAcc);
                          if (!fromAcc || fromAcc.balance < convertAmount) {
                            showToast("Insufficient balance", "error");
                            return;
                          }
                          setLastBilledDetails({
                            utility: "convert",
                            providerName: "Fintech Swap",
                            amount: convertAmount,
                            currency: fromAcc.currency,
                            target: "Internal Swap",
                            cashbackEarned: 0,
                            planName: `Convert to ${toAcc?.name}`,
                            description: "Account Swap",
                            details: `To ${toAcc?.name}`,
                            sourceAccountId: fromAcc.id,
                            targetAccountId: toAcc?.id
                          });
                          setCurrentStep("confirm");
                        }}
                        className="w-full bg-lime text-bg-base font-extrabold shadow-[0_2.5px_0_var(--color-lime-deep)] py-4 rounded-2.5 flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4 stroke-[3]" />
                        Review Conversion
                      </Button>
                    </div>
                  )}

                  {/* CORE REQUEST MONEY WORKSPACE FLOW */}
                  {selectedUtility === "request" && (
                    <div className="space-y-6">
                      <div className="flex gap-3 bg-bg-paper p-1 rounded-3 border border-rule">
                        <button
                          onClick={() => setRequestType("direct")}
                          className={`flex-1 py-2.5 rounded-2 text-xs font-bold transition-all text-center flex items-center justify-center gap-2 ${
                            requestType === "direct" 
                              ? "bg-lime text-bg-base font-extrabold shadow-md" 
                              : "text-bone hover:text-cream hover:bg-rule/10"
                          }`}
                        >
                          <User className="w-4 h-4" />
                          Direct Fintech Invoicing
                        </button>
                        <button
                          onClick={() => setRequestType("link")}
                          className={`flex-1 py-2.5 rounded-2 text-xs font-bold transition-all text-center flex items-center justify-center gap-2 ${
                            requestType === "link" 
                              ? "bg-lime text-bg-base font-extrabold shadow-md" 
                              : "text-bone hover:text-cream hover:bg-rule/10"
                          }`}
                        >
                          <Link className="w-4 h-4" />
                          Create Payment Link
                        </button>
                      </div>

                      <Card className="p-5 space-y-4">
                        {requestType === "direct" && (
                          <div>
                            <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Request Partner Username / Email</label>
                            <div className="relative">
                              <span className="absolute left-3 top-3.5 text-stone font-mono">@</span>
                              <input 
                                type="text"
                                placeholder="e.g. adewale_f"
                                value={requestUserIdentifier}
                                onChange={(e) => setRequestUserIdentifier(e.target.value)}
                                className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime py-3 pl-8 pr-3 rounded-2 text-cream font-mono text-sm outline-none"
                              />
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Requested Currency</label>
                            <div className="grid grid-cols-2 gap-2 bg-bg-base p-1 border border-rule rounded-2">
                              <button
                                onClick={() => setRequestCurrency("NGN")}
                                className={`py-1.5 rounded text-xs font-bold transition-colors ${
                                  requestCurrency === "NGN" ? "bg-rule text-lime" : "text-bone"
                                }`}
                              >
                                NGN
                              </button>
                              <button
                                onClick={() => setRequestCurrency("USD")}
                                className={`py-1.5 rounded text-xs font-bold transition-colors ${
                                  requestCurrency === "USD" ? "bg-rule text-lime" : "text-bone"
                                }`}
                              >
                                USD
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Requested Amount</label>
                            <input 
                              type="number"
                              placeholder="0.00"
                              value={requestAmount || ""}
                              onChange={(e) => setRequestAmount(e.target.value ? parseFloat(e.target.value) : null)}
                              className="w-full h-[38px] bg-bg-base border border-rule hover:border-lime/40 focus:border-lime px-3 rounded-2 text-cream font-mono text-sm outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Request Note (Reason)</label>
                          <input 
                            type="text"
                            placeholder="e.g. Settlement for coworking space subscription"
                            value={requestDescription}
                            onChange={(e) => setRequestDescription(e.target.value)}
                            className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream text-xs outline-none"
                          />
                        </div>
                      </Card>

                      <Button 
                        onClick={handleFormProceedCheck}
                        className="w-full bg-lime text-bg-base font-extrabold shadow-[0_2.5px_0_var(--color-lime-deep)] py-4 rounded-2.5 flex items-center justify-center gap-2"
                      >
                        <Download className="w-4 h-4 stroke-[3]" />
                        {requestType === "direct" ? "Send Direct Request" : "Generate Shareable Link & QR"}
                      </Button>
                    </div>
                  )}

                  {/* CORE GLOBAL TRANSFER WORKSPACE FLOW */}
                  {selectedUtility === "global" && (
                    <div className="space-y-6">
                      <div className="bg-lime-tint border border-lime-line/40 rounded-3 p-4 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="bg-indigo-500/25 text-indigo-400 text-[9px] px-2 py-0.5 rounded-pill font-bold uppercase">SECURE WIRE SERVICE</span>
                          <h4 className="text-xs font-bold text-cream">Direct Dollar SWIFT Settlement</h4>
                          <p className="text-[11px] text-bone max-w-md">Payments are wired instantly into global beneficiary banking networks in 50+ countries.</p>
                        </div>
                        <Globe className="w-8 h-8 text-lime animate-spin-slow shrink-0 opacity-80" />
                      </div>

                      <Card className="p-5 space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="relative">
                            <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Destination Country</label>
                            <button
                              onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                              className="w-full h-11 bg-bg-base border border-rule hover:border-lime/40 rounded-2 px-3 flex items-center justify-between text-left"
                            >
                              <span className="text-xs font-medium text-cream">{globalCountry}</span>
                              <ChevronDown className="w-4 h-4 text-bone" />
                            </button>

                            {showCountryDropdown && (
                              <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowCountryDropdown(false)}></div>
                                <div className="absolute left-0 right-0 mt-2 bg-bg-elev border border-rule-strong rounded-3 shadow-2xl z-50 p-2">
                                  {COUNTRIES.map((c) => (
                                    <button
                                      key={c.id}
                                      onClick={() => {
                                        setGlobalCountry(c.name);
                                        setShowCountryDropdown(false);
                                      }}
                                      className="w-full flex items-center justify-between p-2.5 rounded-2 hover:bg-rule-soft/50 text-left transition-colors"
                                    >
                                      <span className="text-xs font-medium text-cream">{c.name}</span>
                                      {globalCountry === c.name && <Check className="w-4 h-4 text-lime" />}
                                    </button>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>

                          <div>
                            <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Send USD Amount</label>
                            <div className="relative">
                              <span className="absolute left-3 top-3 text-lime font-mono font-bold">$</span>
                              <input 
                                type="number"
                                placeholder="0.00"
                                value={globalAmount || ""}
                                onChange={(e) => setGlobalAmount(e.target.value ? parseFloat(e.target.value) : null)}
                                className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime py-2.5 pl-8 pr-3 rounded-2 text-cream font-mono text-xs font-bold outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Remittance conversion live calculator */}
                        {globalAmount && globalAmount > 0 && (
                          <div className="p-3 rounded-2 bg-lime-tint/10 border border-lime-line/25 space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span className="text-bone">Direct Exchange Rate:</span>
                              <span className="text-cream font-mono font-bold">1 USD = {COUNTRIES.find(c => c.name === globalCountry || globalCountry.startsWith(c.name))?.rate} {COUNTRIES.find(c => c.name === globalCountry || globalCountry.startsWith(c.name))?.currency}</span>
                            </div>
                            <div className="flex justify-between pt-1 border-t border-rule/50">
                              <span className="text-bone">Recipient Receives:</span>
                              <span className="text-lime font-mono font-bold text-sm">
                                {COUNTRIES.find(c => c.name === globalCountry || globalCountry.startsWith(c.name))?.symbol}
                                {(globalAmount * (COUNTRIES.find(c => c.name === globalCountry || globalCountry.startsWith(c.name))?.rate || 1)).toLocaleString(undefined, { minimumFractionDigits: 2 })} {COUNTRIES.find(c => c.name === globalCountry || globalCountry.startsWith(c.name))?.currency}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="border-t border-rule pt-4 space-y-3">
                          <div>
                            <label className="text-[11px] text-bone uppercase tracking-wider mb-1 block">Recipient Full Legal Name</label>
                            <input 
                              type="text"
                              placeholder="e.g. SARAH ANN SMITH"
                              value={globalRecipientName}
                              onChange={(e) => setGlobalRecipientName(e.target.value)}
                              className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-2.5 rounded-2 text-cream text-xs outline-none"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] text-bone uppercase tracking-wider mb-1 block">Recipient Bank</label>
                              <input 
                                type="text"
                                placeholder="e.g. JPMorgan Chase"
                                value={globalBankName}
                                onChange={(e) => setGlobalBankName(e.target.value)}
                                className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-2.5 rounded-2 text-cream text-xs outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-bone uppercase tracking-wider mb-1 block">IBAN / SWIFT Code</label>
                              <input 
                                type="text"
                                placeholder="e.g. CPBKUS33XXX"
                                value={globalRecipientDetails}
                                onChange={(e) => setGlobalRecipientDetails(e.target.value)}
                                className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-2.5 rounded-2 text-cream font-mono text-xs outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      </Card>

                      <Button 
                        onClick={handleFormProceedCheck}
                        className="w-full bg-lime text-bg-base font-extrabold shadow-[0_2.5px_0_var(--color-lime-deep)] py-4 rounded-2.5 flex items-center justify-center gap-2"
                      >
                        <Globe className="w-4 h-4" />
                        Execute International SWIFT wire
                      </Button>
                    </div>
                  )}

                  {/* CORE SCAN TO PAY WORKSPACE FLOW */}
                  {selectedUtility === "scan" && (
                    <div className="space-y-6">
                      <div className="flex gap-3 bg-bg-paper p-1 rounded-3 border border-rule">
                        <button
                          onClick={() => setScanMode("scan")}
                          className={`flex-1 py-2.5 rounded-2 text-xs font-bold transition-all text-center flex items-center justify-center gap-2 ${
                            scanMode === "scan" 
                              ? "bg-lime text-bg-base font-extrabold shadow-md" 
                              : "text-bone hover:text-cream hover:bg-rule/10"
                          }`}
                        >
                          <Camera className="w-4 h-4" />
                          Scan Merchant QR
                        </button>
                        <button
                          onClick={() => setScanMode("my-qr")}
                          className={`flex-1 py-2.5 rounded-2 text-xs font-bold transition-all text-center flex items-center justify-center gap-2 ${
                            scanMode === "my-qr" 
                              ? "bg-lime text-bg-base font-extrabold shadow-md" 
                              : "text-bone hover:text-cream hover:bg-rule/10"
                          }`}
                        >
                          <QrCode className="w-4 h-4" />
                          My QR Code Receivables
                        </button>
                      </div>

                      {scanMode === "scan" ? (
                        <div className="space-y-6">
                          {/* Animated Simulator UI Viewer */}
                          <div className="relative aspect-video bg-black rounded-3 overflow-hidden border border-rule/65 flex flex-col items-center justify-center p-4 text-center">
                            {/* Scanning pulse bracket */}
                            <div className="absolute w-48 h-48 border-2 border-lime/60 rounded-3 select-none flex items-center justify-center">
                              <motion.div 
                                className="absolute left-0 right-0 h-0.5 bg-lime" 
                                animate={{ top: ["0%", "100%", "0%"] }}
                                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                              />
                            </div>

                            <Camera className="w-12 h-12 text-lime/40 animate-pulse relative z-10" />
                            <p className="text-xs text-bone font-medium mt-3 relative z-10">Hold your camera stable over the vendor receipt invoice QR</p>
                            
                            {scanningSimulationActive && (
                              <div className="absolute inset-x-4 bottom-4 bg-lime text-bg-base p-2 rounded text-xs font-bold flex items-center justify-center gap-1.5 z-20">
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Simulating QR Decoder Analysis...
                              </div>
                            )}
                          </div>

                          {scannedMerchant ? (
                            <Card className="p-4 border-lime/20 bg-lime-tint/5 space-y-2">
                              <span className="text-[9px] uppercase tracking-wider text-lime bg-lime-tint py-0.5 px-2 rounded font-bold">Resolved Invoiced Receipt!</span>
                              <div className="flex justify-between items-center pt-1.5">
                                <div className="text-left">
                                  <h4 className="text-sm font-bold text-cream">{scannedMerchant.name}</h4>
                                  <span className="text-[10px] text-stone font-mono">{scannedMerchant.identifier}</span>
                                </div>
                                <div className="text-right">
                                  <div className="text-lg font-mono font-black text-lime">₦{scannedMerchant.amount.toLocaleString()}</div>
                                  <span className="text-[9px] text-bone">Billing Ref: {scannedMerchant.reference}</span>
                                </div>
                              </div>
                            </Card>
                          ) : (
                            <button
                              onClick={() => {
                                setScanningSimulationActive(true);
                                setTimeout(() => {
                                  setScanningSimulationActive(false);
                                  setScannedMerchant({
                                    name: "Ikeja Superstores Retail",
                                    identifier: "@merchant_998125",
                                    amount: 4550,
                                    currency: "NGN",
                                    reference: "INV-990-254A"
                                  });
                                  showToast("Successfully decoded vendor invoice coupon QR!", "success");
                                }, 1500);
                              }}
                              className="w-full bg-rule-soft hover:bg-rule hover:text-cream border border-rule-strong py-3 text-xs font-bold text-bone rounded-2 transition-all flex items-center justify-center gap-2"
                            >
                              <Zap className="w-5 h-5" /> Simulate Scanning Vendor QR Code Invoice
                            </button>
                          )}

                          {scannedMerchant && (
                            <Button 
                              onClick={handleFormProceedCheck}
                              className="w-full bg-lime text-bg-base font-extrabold shadow-[0_2.5px_0_var(--color-lime-deep)] py-4 rounded-2.5 flex items-center justify-center gap-2"
                            >
                              <Check className="w-4 h-4 stroke-[3]" />
                              Authorize Pay ₦{scannedMerchant.amount.toLocaleString()} Now
                            </Button>
                          )}
                        </div>
                      ) : (
                        <Card className="p-8 text-center space-y-6">
                          <div className="w-48 h-48 bg-white border border-stone p-2 rounded-3 mx-auto flex items-center justify-center relative group">
                            {/* Stylized high fidelity simulated QR Code pattern */}
                            <div className="w-full h-full bg-stone-100 flex flex-col justify-between p-1 opacity-95">
                              <div className="flex justify-between">
                                <div className="w-12 h-12 bg-black border-4 border-white" />
                                <div className="w-12 h-12 bg-black border-4 border-white" />
                              </div>
                              {/* Randomized pixel bars */}
                              <div className="h-10 mx-2 bg-stone-900 animate-pulse.5 bg-grid-pattern flex flex-wrap content-start">
                                <div className="w-2 h-2 bg-black m-0.5" />
                                <div className="w-4 h-2 bg-white m-0.5" />
                                <div className="w-3 h-2 bg-black m-0.5" />
                                <div className="w-2 h-2 bg-black m-0.5" />
                                <div className="w-1 h-2 bg-white m-0.5" />
                                <div className="w-5 h-2 bg-black m-0.5" />
                              </div>
                              <div className="flex justify-between">
                                <div className="w-12 h-12 bg-black border-4 border-white" />
                                <div className="w-12 h-12 bg-orange-600 rounded-full border-4 border-white flex items-center justify-center text-[8px] font-bold text-white">FN</div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-xs text-lime font-mono font-bold">@adewale_fintech</span>
                            <h4 className="text-sm font-bold text-cream">Fintech Direct Deposit QR Code</h4>
                            <p className="text-xs text-bone max-w-sm mx-auto">
                              Let another user capture this display code with their camera scanner to instantly trigger a secure, borderless fiat transfer to your credit pool.
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              navigator.clipboard.writeText("https://fintech.pay/user/adewale_fintech");
                              showToast("Direct QR share link copied!", "success");
                            }}
                            className="bg-bg-elev hover:bg-rule/30 border border-rule py-2 px-4 rounded-pill text-[10px] text-cream font-bold transition-all mx-auto inline-flex items-center gap-1.5"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copy Custom Address Link
                          </button>
                        </Card>
                      )}
                    </div>
                  )}


                  {/* AIRTIME / DATA / ELECTRICITY / TV SPECIAL COMMODITIES BANNER */}
                  {selectedUtility === "airtime" && (
                    <div className="bg-lime-tint border border-lime-line/40 rounded-3 p-4 flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="bg-lime/25 text-lime text-[10px] px-2 py-0.5 rounded-pill font-bold tracking-wide uppercase">RECHARGE BONUS</span>
                        <h4 className="text-sm font-bold text-cream">100% GLO / MTN Network Cashback Double</h4>
                        <p className="text-xs text-bone max-w-md">Instantly earn double tier rewards on matches above ₦1,000 top up today.</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-emerald-700 font-bold text-xs flex items-center justify-center shadow-lg text-cream select-none shrink-0 border border-white/20">GLO</div>
                    </div>
                  )}

                  {selectedUtility === "data" && (
                    <div className="bg-indigo-950/40 border border-indigo-900/50 rounded-3 p-4 flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="bg-indigo-500/25 text-indigo-400 text-[10px] px-2 py-0.5 rounded-pill font-bold tracking-wide uppercase flex items-center gap-1">FLASH SALES <Flame className="w-3 h-3" /></span>
                        <h4 className="text-sm font-bold text-cream">500MB Social Bundle Night Cap</h4>
                        <p className="text-xs text-indigo-200/80 max-w-md">Get full social networks instant connectivity active for 30 Days at ₦200 only.</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-stone line-through block">₦400</span>
                        <span className="text-sm font-bold text-lime">₦200</span>
                      </div>
                    </div>
                  )}

                  {/* Biller Select Dropdown Wrapper */}
                  {["airtime", "data", "electricity", "tv"].includes(selectedUtility || "") && (
                    <Card className="p-5 space-y-4">
                      <div className="relative">
                        <label className="text-[11px] text-bone uppercase tracking-wider mb-1.5 block">Select Service Provider</label>
                        <button
                          onClick={() => setShowProviderDropdown(!showProviderDropdown)}
                          className="w-full h-12 bg-bg-base border border-rule hover:border-lime/40 rounded-2 px-3 flex items-center justify-between transition-colors text-left"
                          id="provider-selector-dropdown"
                        >
                          {provider ? (
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full ${provider.color} flex items-center justify-center font-bold text-xs uppercase tracking-wide border border-white/10`}>
                                {provider.logoText}
                              </div>
                              <div>
                                <div className="text-sm font-bold text-cream">{provider.name}</div>
                                <span className="text-[10px] text-bone uppercase tracking-widest">Active Biller</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-bone">Select Provider...</span>
                          )}
                          <ChevronDown className="w-4 h-4 text-bone" />
                        </button>

                        {/* Dropdown Options Popup (Wireframe: "Select Biller") */}
                        {showProviderDropdown && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowProviderDropdown(false)}></div>
                            <div className="absolute left-0 right-0 mt-2 bg-bg-elev border border-rule-strong rounded-3 shadow-2xl z-50 p-2 max-h-64 overflow-y-auto" id="biller-dropdown-popup">
                              <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-stone font-semibold border-b border-rule/50 mb-1">Select Biller</div>
                              {PROVIDERS[selectedUtility as UtilityType].map((pVal) => (
                                <button
                                  key={pVal.id}
                                  onClick={() => {
                                    setProvider(pVal);
                                    setShowProviderDropdown(false);
                                    if (selectedUtility === "tv") {
                                      setSelectedTvPlan(TV_PLANS[pVal.id]?.[0] || null);
                                    }
                                  }}
                                  className="w-full flex items-center justify-between p-2.5 rounded-2 hover:bg-rule-soft/50 text-left transition-colors"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full ${pVal.color} flex items-center justify-center text-xs font-bold font-mono tracking-wider border border-white/15`}>
                                      {pVal.logoText}
                                    </div>
                                    <div className="text-sm font-bold text-cream">{pVal.name}</div>
                                  </div>
                                  {provider?.id === pVal.id && (
                                    <Check className="w-4 h-4 text-lime" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      {/* DYNAMIC FIELD FIELDS BASED ON UTILITY TYPE */}
                      {selectedUtility === "airtime" && (
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between items-center mb-1.5">
                              <label className="text-[11px] text-bone uppercase tracking-wider block">Recipient Mobile Number</label>
                              <button 
                                onClick={() => {
                                  setMobileNumber("09051211234");
                                  showToast("Loaded mock billing contact: John GLO", "info");
                                }}
                                className="text-xs text-lime flex items-center gap-1 hover:underline hover:text-lime-soft"
                              >
                                <User className="w-3 h-3" /> Beneficiary Contacts
                              </button>
                            </div>
                            <div className="relative">
                              <input 
                                type="tel"
                                placeholder="e.g. 090 5121 1234"
                                value={mobileNumber}
                                onChange={(e) => setMobileNumber(e.target.value)}
                                className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors"
                                id="airtime-num-input"
                              />
                              {provider && (
                                <span className="absolute right-3 top-3 text-[10px] uppercase font-bold text-lime-soft bg-lime-tint px-2 py-1 rounded-1 border border-lime-line/20">
                                  {provider.logoText} detected
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {selectedUtility === "data" && (
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between items-center mb-1.5">
                              <label className="text-[11px] text-bone uppercase tracking-wider block">Mobile Phone Number</label>
                              <button 
                                onClick={() => {
                                  setMobileNumber("08031124599");
                                  showToast("Loaded mock billing contact: Sarah MTN", "info");
                                }}
                                className="text-xs text-lime flex items-center gap-1 hover:underline hover:text-lime-soft"
                              >
                                <User className="w-3 h-3" /> Beneficiaries
                              </button>
                            </div>
                            <div className="relative">
                              <input 
                                type="tel"
                                placeholder="e.g. 080 3112 4599"
                                value={mobileNumber}
                                onChange={(e) => setMobileNumber(e.target.value)}
                                className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors"
                                id="data-num-input"
                              />
                              {provider && (
                                <span className="absolute right-3 top-3 text-[10px] uppercase font-bold text-lime-soft bg-lime-tint px-2 py-1 rounded-1 border border-lime-line/20">
                                  {provider.logoText} detected
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {selectedUtility === "electricity" && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-3" id="meter-prepost-tabs">
                            <button
                              onClick={() => setMeterType("Prepaid")}
                              className={`p-3 rounded-2 border text-center font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                                meterType === "Prepaid" 
                                  ? "bg-lime-tint border-lime text-lime" 
                                  : "bg-bg-base border-rule text-bone hover:border-rule-strong"
                              }`}
                            >
                              <CheckCircle2 className={`w-4 h-4 ${meterType === "Prepaid" ? "opacity-100" : "opacity-0"}`} />
                              Prepaid Meter
                            </button>
                            <button
                              onClick={() => setMeterType("Postpaid")}
                              className={`p-3 rounded-2 border text-center font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                                meterType === "Postpaid" 
                                  ? "bg-lime-tint border-lime text-lime" 
                                  : "bg-bg-base border-rule text-bone hover:border-rule-strong"
                              }`}
                            >
                              <CheckCircle2 className={`w-4 h-4 ${meterType === "Postpaid" ? "opacity-100" : "opacity-0"}`} />
                              Postpaid Meter
                            </button>
                          </div>

                          <div>
                            <div className="flex justify-between items-center mb-1.5">
                              <label className="text-[11px] text-bone uppercase tracking-wider block">Meter Number Identifier</label>
                              <button 
                                onClick={() => {
                                  setMeterNumber("45021948831");
                                  showToast("Autofilled Ikeja Prepaid Meter", "info");
                                }}
                                className="text-xs text-lime flex items-center gap-1 hover:underline hover:text-lime-soft"
                              >
                                <User className="w-3 h-3" /> Beneficiary &gt;
                              </button>
                            </div>
                            <input 
                              type="text"
                              placeholder="e.g. 45021948831"
                              value={meterNumber}
                              onChange={(e) => setMeterNumber(e.target.value)}
                              className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors"
                              id="electricity-meter-input"
                            />
                          </div>
                        </div>
                      )}

                      {selectedUtility === "tv" && (
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between items-center mb-1.5">
                              <label className="text-[11px] text-bone uppercase tracking-wider block">Smartcard / IUC Decoder Number</label>
                              <button 
                                onClick={() => {
                                  setSmartcardNumber("10245892011");
                                  showToast("Loaded decoder account holder: J. Doe", "info");
                                }}
                                className="text-xs text-lime flex items-center gap-1 hover:underline hover:text-lime-soft"
                              >
                                <User className="w-3 h-3" /> Beneficiary &gt;
                              </button>
                            </div>
                            <input 
                              type="text"
                              placeholder="e.g. 10245892011"
                              value={smartcardNumber}
                              onChange={(e) => setSmartcardNumber(e.target.value)}
                              className="w-full bg-bg-base border border-rule hover:border-lime/40 focus:border-lime p-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors"
                              id="tv-smartcard-input"
                            />
                          </div>
                        </div>
                      )}
                    </Card>
                  )}

                  {/* BOTTOM RECHARGE AMOUNT GRID SELECTION / PACKAGE VIEWS */}
                  {selectedUtility === "airtime" && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] text-bone uppercase tracking-wider">Select Top-Up Amount</label>
                        <span className="text-xs text-stone">Earn up to 2% cashback</span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5" id="airtime-amount-grid">
                        {QUICK_AIRTIME.map((q) => {
                          const isSel = airtimeAmount === q.amount && !customAmountInput;
                          return (
                            <button
                              key={q.amount}
                              onClick={() => {
                                setAirtimeAmount(q.amount);
                                setCustomAmountInput("");
                              }}
                              className={`p-3 rounded-2.5 border text-left transition-all ${
                                isSel 
                                  ? "bg-lime-tint border-lime text-lime scale-[1.02]" 
                                  : "bg-bg-paper border-rule text-cream hover:border-rule-strong"
                              }`}
                            >
                              <div className="text-sm font-extrabold font-mono text-cream">₦{q.amount.toLocaleString()}</div>
                              <div className="text-[9px] text-good/85 font-medium mt-0.5 font-sans">+{q.cashback} Cashback</div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom input panel */}
                      <Card className="p-4 flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <label className="text-[10px] text-bone uppercase tracking-wider block mb-1">Enter Custom Naira Amount</label>
                          <div className="flex items-center gap-1 text-cream font-mono font-bold text-lg">
                            <span>₦</span>
                            <input 
                              type="number"
                              placeholder="50 - 100,000"
                              value={customAmountInput}
                              onChange={(e) => {
                                setCustomAmountInput(e.target.value);
                                setAirtimeAmount(null);
                              }}
                              className="w-full bg-transparent border-0 outline-none p-0 text-cream placeholder:text-stone"
                              id="airtime-custom-input"
                            />
                          </div>
                        </div>
                        <Button 
                          onClick={handleFormProceedCheck}
                          className="bg-lime text-bg-base font-bold shadow-[0_2px_0_var(--color-lime-deep)]"
                          id="airtime-pay-action"
                        >
                          Pay NGN
                        </Button>
                      </Card>
                    </div>
                  )}

                  {selectedUtility === "data" && (
                    <div className="space-y-4">
                      {/* Tabs Bar matching structural elements of high fidelity wireframe */}
                      <div className="relative border-b border-rule" id="data-package-tabs-bar">
                        <div className="flex gap-6 overflow-x-auto hide-scrollbar pb-1">
                          {["Hot Offers", "Daily", "Monthly", "Yearly"].map((tab) => {
                            const isActive = dataTab === tab;
                            return (
                              <button
                                key={tab}
                                onClick={() => {
                                  setDataTab(tab);
                                  setSelectedDataPlan(null);
                                }}
                                className={`text-xs font-semibold uppercase tracking-wider whitespace-nowrap pb-2.5 transition-all relative ${
                                  isActive ? "text-lime font-bold" : "text-bone hover:text-cream"
                                }`}
                              >
                                {tab}
                                {isActive && (
                                  <motion.div 
                                    layoutId="dataTabUnderline" 
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-lime" 
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Data Plans Grid */}
                      <div className="grid sm:grid-cols-2 gap-3" id="data-package-grid">
                        {DATA_PLANS.filter(p => p.tabCategory === dataTab).map((plan) => {
                          const isSel = selectedDataPlan?.id === plan.id;
                          return (
                            <button
                              key={plan.id}
                              onClick={() => setSelectedDataPlan(plan)}
                              className={`p-4 rounded-3 text-left border transition-all flex justify-between items-center ${
                                isSel 
                                  ? "bg-lime-tint border-lime text-lime scale-[1.01]" 
                                  : "bg-bg-paper border-rule hover:border-rule-strong text-cream"
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="text-xs text-bone flex items-center gap-1">
                                  <span className="bg-rule px-1.5 py-0.5 rounded font-mono text-[9px] font-bold text-cream">{plan.duration}</span>
                                  <span className="text-[10px] text-good font-semibold">+{plan.cashback} Cashback</span>
                                </div>
                                <div className="text-sm font-bold text-cream">{plan.name}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-base font-extrabold font-mono text-lime">₦{plan.price.toLocaleString()}</div>
                                <span className="text-[9px] text-stone block">Instant Delivery</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {selectedDataPlan && (
                        <div className="pt-2 flex justify-end">
                          <Button 
                            onClick={handleFormProceedCheck}
                            className="w-full sm:w-auto bg-lime text-bg-base font-bold shadow-[0_2px_0_var(--color-lime-deep)]"
                            id="data-pay-action"
                          >
                            Proceed to Pay ₦{selectedDataPlan.price.toLocaleString()}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedUtility === "electricity" && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] text-bone uppercase tracking-wider">Select prepaid credit value</label>
                        <span className="text-xs text-stone">Min. ₦1,000 top up</span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2.5" id="electricity-amount-grid">
                        {ELECTRICITY_QUICK.map((q) => {
                          const isSel = electricityAmount === q.amount && !customAmountInput;
                          return (
                            <button
                              key={q.amount}
                              onClick={() => {
                                setElectricityAmount(q.amount);
                                setCustomAmountInput("");
                              }}
                              className={`p-3 rounded-2.5 border text-left transition-all ${
                                isSel 
                                  ? "bg-lime-tint border-lime text-lime scale-[1.02]" 
                                  : "bg-bg-paper border-rule text-cream hover:border-rule-strong"
                              }`}
                            >
                              <div className="text-sm font-extrabold font-mono text-cream">₦{q.amount.toLocaleString()}</div>
                              <div className="text-[10px] text-good font-medium mt-0.5">+{q.cashback} Reward</div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom input panel */}
                      <Card className="p-4 flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <label className="text-[10px] text-bone uppercase tracking-wider block mb-1">Enter Custom Credit Amount</label>
                          <div className="flex items-center gap-1 text-cream font-mono font-bold text-lg">
                            <span>₦</span>
                            <input 
                              type="number"
                              placeholder="1,000 - 100,000"
                              value={customAmountInput}
                              onChange={(e) => {
                                setCustomAmountInput(e.target.value);
                                setElectricityAmount(null);
                              }}
                              className="w-full bg-transparent border-0 outline-none p-0 text-cream placeholder:text-stone"
                              id="electricity-custom-input"
                            />
                          </div>
                        </div>
                        <Button 
                          onClick={handleFormProceedCheck}
                          className="bg-lime text-bg-base font-bold shadow-[0_2px_0_var(--color-lime-deep)]"
                          id="electricity-pay-action"
                        >
                          Generate Voucher
                        </Button>
                      </Card>
                    </div>
                  )}

                  {selectedUtility === "tv" && (
                    <div className="space-y-4">
                      {/* Subscription period filter */}
                      <div className="relative border-b border-rule" id="tv-plan-period-tab-bar">
                        <div className="flex gap-6 overflow-x-auto hide-scrollbar pb-1">
                          {["Weekly", "1 Month", "6 Months", "1 Year"].map((tab) => {
                            const isActive = tvPeriodTab === tab;
                            return (
                              <button
                                key={tab}
                                onClick={() => {
                                  setTvPeriodTab(tab);
                                  setSelectedTvPlan(null);
                                }}
                                className={`text-xs font-semibold uppercase tracking-wider whitespace-nowrap pb-2.5 transition-all relative ${
                                  isActive ? "text-lime font-bold" : "text-bone hover:text-cream"
                                }`}
                              >
                                {tab}
                                {isActive && (
                                  <motion.div 
                                    layoutId="tvTabUnderline" 
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-lime" 
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* TV Packages grid container */}
                      <div className="grid sm:grid-cols-2 gap-3" id="tv-plan-grid">
                        {provider && TV_PLANS[provider.id]?.filter(p => p.category === tvPeriodTab).map((plan, i) => {
                          const isSel = selectedTvPlan?.name === plan.name;
                          return (
                            <button
                              key={i}
                              onClick={() => setSelectedTvPlan(plan)}
                              className={`p-4 rounded-3 text-left border transition-all flex justify-between items-center ${
                                isSel 
                                  ? "bg-lime-tint border-lime text-lime scale-[1.01]" 
                                  : "bg-bg-paper border-rule hover:border-rule-strong text-cream"
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="text-[10px] text-good font-semibold">+{plan.cashback} Reward Points</div>
                                <div className="text-sm font-bold text-cream">{plan.name}</div>
                                <span className="text-[10px] text-stone block">Immediate IUC activation</span>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-extrabold font-mono text-lime">₦{plan.price.toLocaleString()}</div>
                                <span className="text-[9px] text-stone block">/{plan.duration}</span>
                              </div>
                            </button>
                          );
                        })}
                        {provider && (!TV_PLANS[provider.id] || TV_PLANS[provider.id].filter(p => p.category === tvPeriodTab).length === 0) && (
                          <div className="sm:col-span-2 text-center text-stone text-xs py-8">
                            No plans standard in {tvPeriodTab} category for {provider.name}. Try switching to "1 Month".
                          </div>
                        )}
                      </div>

                      {selectedTvPlan && (
                        <div className="pt-2">
                          <Button 
                            onClick={handleFormProceedCheck}
                            className="w-full bg-lime text-bg-base font-bold shadow-[0_2px_0_var(--color-lime-deep)]"
                            id="tv-pay-action"
                          >
                            Pay ₦{selectedTvPlan.price.toLocaleString()} for {selectedTvPlan.name}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right rail guide/tips & instructions */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Premium tip bar matching the ussd guidelines */}
                  <Card className="p-5 space-y-4 border-lime-line/20 bg-lime-tint/10">
                    <div className="w-10 h-10 rounded-full bg-lime/10 text-lime flex items-center justify-center font-display font-medium"><Lightbulb className="w-5 h-5"/></div>
                    <div>
                      <h4 className="text-sm font-bold text-cream">Instant Cashback System</h4>
                      <p className="text-xs text-bone leading-relaxed mt-1">
                        We reward you for every utilities payment made on Fintech. Accrued cashback accumulates inside your Reward Pool and can be redeemed seamlessly during review checkout!
                      </p>
                    </div>
                    
                    <div className="pt-2 border-t border-rule">
                      <div className="text-[10px] uppercase text-stone tracking-wider font-bold">Quick offline USSD info</div>
                      <p className="text-xs text-stone mt-1">
                        Use <strong className="text-lime-soft font-mono">*867#</strong> dialing interface if network is offline.
                      </p>
                    </div>
                  </Card>

                  {/* Frequently Asked Questions */}
                  <Card className="p-5 space-y-4">
                    <h3 className="text-sm font-display font-bold text-cream">Security & Limits</h3>
                    <div className="space-y-2">
                      <div className="text-xs text-cream font-semibold">✓ Secure Encryption Enabled</div>
                      <p className="text-[11px] text-stone">Transactions are monitored by federal security rules keeping wallets locked until Authorized.</p>
                      
                      <div className="text-xs text-cream font-semibold mt-2">✓ Automatic Settlement</div>
                      <p className="text-[11px] text-stone">Credit is directly routed with a delivery time of under 30 seconds.</p>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {/* STEP 2: PAYMENT REVIEW SHEET DIALOG */}
            {currentStep === "confirm" && lastBilledDetails && (
              <motion.div 
                key="confirm"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md mx-auto"
                id="utility-checkout-step"
              >
                <div className="bg-bg-paper border border-rule rounded-3 shadow-2xl p-6 relative">
                  {/* Top Bar inside component */}
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-display font-bold text-cream">Payment Details</h3>
                    <button 
                      onClick={() => setCurrentStep("form")} 
                      className="text-stone hover:text-cream transition-colors p-1"
                      id="close-checkout"
                    >
                      <X className="w-5 h-5"/>
                    </button>
                  </div>

                  <div className="text-center py-4">
                    <div className="text-xs text-stone uppercase tracking-widest">Amount Payable</div>
                    <div className="text-4xl font-display font-black text-lime mt-1 font-mono">
                      ₦{lastBilledDetails.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                  </div>

                  {/* Summary grid list matching screenshot */}
                  <div className="bg-bg-elev/55 border border-rule/50 p-4 rounded-3 space-y-3 mt-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-bone">Provider</span>
                      <span className="text-cream font-bold">{lastBilledDetails.providerName}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-bone">Billing Destination</span>
                      <span className="text-cream font-mono">{lastBilledDetails.target}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-bone">Selected Package</span>
                      <span className="text-cream">{lastBilledDetails.planName}</span>
                    </div>
                    <div className="flex justify-between text-xs pt-2.5 border-t border-rule" id="biller-cashback-row">
                      <span className="text-bone">Bonus to earn</span>
                      <span className="text-good font-bold flex items-center gap-1">
                        <Percent className="w-3.5 h-3.5" /> +₦{lastBilledDetails.cashbackEarned} Cashback
                      </span>
                    </div>
                  </div>

                  {/* CASHBACK TOGGLE SWITCH (Green branded!) */}
                  <div className="flex items-center justify-between p-3.5 mt-4 rounded-3 bg-good/5 border border-good/15">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-good/10 text-good flex items-center justify-center font-mono text-xs font-bold">₦</div>
                      <div>
                        <div className="text-xs font-bold text-cream text-left">Use Cashback Balance</div>
                        <p className="text-[11px] text-stone mt-0.5 text-left">Accrued credit: ₦{cashbackBalance.toFixed(2)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setUseCashback(!useCashback)}
                      className={`w-11 h-6 rounded-pill transition-colors relative outline-none flex items-center ${
                        useCashback ? "bg-good" : "bg-rule-strong"
                      }`}
                      id="cashback-toggle-switch"
                    >
                      <motion.div 
                        layout 
                        className="w-4.5 h-4.5 rounded-full bg-bg-base mx-1"
                        animate={{ x: useCashback ? 20 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>

                  {/* Payment method selector list */}
                  <div className="mt-6 space-y-3">
                    <div className="flex justify-between items-center text-xs text-bone">
                      <span>Payment Source</span>
                      <button className="text-lime text-xs font-semibold hover:underline">All Source Accounts →</button>
                    </div>

                    <div className="p-4 rounded-3 bg-bg-base border border-rule flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Wallet className="w-5 h-5 text-lime" />
                        <div className="text-left">
                          <div className="text-xs font-bold text-cream">Fintech Fiat Wallet (NGN)</div>
                          <div className="text-[10px] text-stone font-mono mt-0.5">Balance: ₦{nairaBalance.toLocaleString()} / ${(nairaBalance / 1500).toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                        </div>
                      </div>
                      <div className="w-5 h-5 rounded-full bg-lime text-bg-base flex items-center justify-center p-0.5 shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    </div>
                  </div>

                  {/* Proceed confirm logic */}
                  <div className="mt-6">
                    <Button 
                      onClick={() => {
                        setDigits([]);
                        setCurrentStep("pin");
                      }}
                      className="w-full bg-lime text-bg-base font-extrabold text-sm h-12 shadow-[0_2px_0_var(--color-lime-deep)] rounded-2"
                      id="confirm-pay-sheet"
                    >
                      Authenticate and Pay NGN
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: TRANSACTION PIN KEYPAD (Wireframe) */}
            {currentStep === "pin" && lastBilledDetails && (
              <motion.div 
                key="pin"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md mx-auto"
                id="pin-keypad-viewport"
              >
                <div className="bg-bg-paper border border-rule rounded-3 p-6 shadow-2xl relative">
                  <div className="text-center">
                    <div className="w-10 h-10 rounded-full bg-lime-tint/20 text-lime flex items-center justify-center mx-auto mb-3">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-extrabold text-cream text-lg">Transaction PIN</h3>
                    <p className="text-xs text-bone mt-1 leading-relaxed">
                      Enter your 4-digit transaction authorization security code to authorize this utility purchase.
                    </p>
                    <p className="text-[10px] text-lime font-mono mt-1">Default test authorization pin is 1234</p>
                  </div>

                  {/* Indicator circles matching screenshots */}
                  <div className="flex justify-center gap-4 my-6" id="pin-indicator-dots">
                    {[0, 1, 2, 3].map((idx) => {
                      const isFilled = digits.length > idx;
                      return (
                        <div 
                          key={idx} 
                          className={`w-6 h-6 rounded-full border-2 transition-all flex items-center justify-center ${
                            isFilled ? "bg-lime border-lime scale-110" : "border-rule bg-bg-base"
                          }`}
                        >
                          {isFilled && <div className="w-2.5 h-2.5 rounded-full bg-bg-base" />}
                        </div>
                      );
                    })}
                  </div>

                  {/* Forgot PIN Link */}
                  <div className="text-center mb-6">
                    <button 
                      onClick={() => {
                        setDigits(["1", "2", "3", "4"]);
                        showToast("Autofilled default transaction PIN (1234)", "info");
                      }}
                      className="text-xs font-semibold text-lime/80 hover:text-lime hover:underline transition-colors block mx-auto"
                      onMouseEnter={() => setForgotPinHover(true)}
                      onMouseLeave={() => setForgotPinHover(false)}
                      id="forgot-pin-code"
                    >
                      Forgot transaction PIN? Click to autofill 1234.
                    </button>
                  </div>

                  {/* Grid Keypad (Round buttons layout) */}
                  <div className="grid grid-cols-3 gap-3.5 max-w-sm mx-auto p-2 border-t border-rule/50 pt-6" id="numeric-keypad-panel">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleTypePinDigit(num)}
                        className="w-14 h-14 rounded-full bg-bg-elev hover:bg-rule/45 border border-rule font-mono font-bold text-lg text-cream flex items-center justify-center mx-auto hover:text-lime transition-all"
                      >
                        {num}
                      </button>
                    ))}

                    {/* Left corner: Backspace deletion icon on warm background button */}
                    <button
                      onClick={handleBackspacePin}
                      className="w-14 h-14 rounded-full bg-rust/10 border border-rust/35 hover:bg-rust-tint text-rust flex items-center justify-center mx-auto transition-all"
                      id="keypad-backspace"
                    >
                      ⌫
                    </button>

                    {/* Center zero */}
                    <button
                      onClick={() => handleTypePinDigit("0")}
                      className="w-14 h-14 rounded-full bg-bg-elev hover:bg-rule/45 border border-rule font-mono font-bold text-lg text-cream flex items-center justify-center mx-auto hover:text-lime transition-all"
                    >
                      0
                    </button>

                    {/* Right corner submit arrow circle indicator block (Green branded!) */}
                    <button
                      onClick={() => {
                        if (digits.length === 4) {
                          handleExecuteBillPayment(digits.join(""));
                        } else {
                          showToast("Please enter a 4-digit security code first", "error");
                        }
                      }}
                      className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto transition-all ${
                        digits.length === 4 
                          ? "bg-lime text-bg-base hover:bg-lime-soft scale-105" 
                          : "bg-bg-elev border border-rule text-stone opacity-50 cursor-not-allowed"
                      }`}
                      id="keypad-execute"
                    >
                      <ChevronRight className="w-6 h-6 font-bold" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 4: SUCCESS RECEIPT SCREEN */}
            {currentStep === "success" && lastBilledDetails && (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md mx-auto"
                id="receipt-success-screen"
              >
                <div className="bg-bg-paper border border-good/25 rounded-3 p-6 text-center shadow-2xl relative overflow-hidden">
                  
                  {/* Absolute top-right Exit block "Take Me Home" */}
                  <button 
                    onClick={() => {
                      setSelectedUtility(null);
                      setCurrentStep("form");
                    }}
                    className="absolute top-4 right-4 flex items-center gap-1.5 text-xs text-lime font-bold hover:text-lime-soft bg-lime-tint px-2.5 py-1.5 rounded-pill border border-lime-line/25"
                    id="success-take-home"
                  >
                    Take Me Home <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="pt-8 pb-4">
                    {/* Tick Check animation */}
                    <div className="w-16 h-16 rounded-full bg-lime/10 text-lime border border-lime/35 flex items-center justify-center mx-auto mb-4 animate-bounce">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <span className="text-[10px] uppercase tracking-widest text-good font-bold">Purchase Completed</span>
                    <h2 className="text-2xl font-display font-black text-cream mt-1" id="success-label">Successful</h2>
                    
                    <div className="text-3xl font-mono font-black text-lime mt-2">
                      ₦{lastBilledDetails.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                  </div>

                  {/* Summary Details Area */}
                  <div className="bg-bg-elev/40 border border-rule/50 rounded-2.5 p-4 text-left space-y-2 mt-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-stone">Transaction Date</span>
                      <span className="text-cream">Just now, Real-time</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-stone">Biller / Service</span>
                      <span className="text-cream">{lastBilledDetails.providerName} ({lastBilledDetails.utility.toUpperCase()})</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-stone">Billed Account</span>
                      <span className="text-cream">{lastBilledDetails.target}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-stone">Cashback Earned</span>
                      <span className="text-good font-semibold flex items-center gap-1">
                        +₦{lastBilledDetails.cashbackEarned} pool points
                      </span>
                    </div>

                    {/* VOUCHER TOKEN DISPLAY AREA */}
                    {lastBilledDetails.tokenCode && (
                      <div className="mt-4 p-3.5 bg-bg-base rounded-2 border border-lime/20 text-center space-y-1">
                        <span className="text-[9px] uppercase tracking-wider text-lime block font-bold">Utility Prepaid Voucher Token</span>
                        <div className="text-sm font-mono font-bold text-cream tracking-widest">{lastBilledDetails.tokenCode}</div>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(lastBilledDetails.tokenCode);
                            showToast("Token copied to clipboard!", "success");
                          }}
                          className="text-[10px] text-bone flex items-center gap-1 mx-auto mt-1 hover:text-lime"
                        >
                          <Copy className="w-3 h-3" /> Copy Token Code
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Center side-by-side action buttons */}
                  <div className="flex gap-3 justify-center mt-6">
                    <button 
                      onClick={() => showToast("Added biller to dashboard favorites list!", "success")}
                      className="flex-1 border border-rule hover:border-rule-strong hover:bg-rule-soft/20 text-cream text-xs font-bold py-2.5 px-3 rounded-2 flex items-center justify-center gap-1.5"
                    >
                      <Star className="w-3.5 h-3.5 text-lime" /> Add to Favorite
                    </button>
                    <button 
                      onClick={() => showToast("Created shareable transaction payment PDF receipt!", "success")}
                      className="flex-1 border border-rule hover:border-rule-strong hover:bg-rule-soft/20 text-cream text-xs font-bold py-2.5 px-3 rounded-2 flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5 text-stone" /> Share Receipt
                    </button>
                  </div>

                  {/* Rewards Promo Box Panels list */}
                  <div className="mt-8 border-t border-rule pt-6 text-left">
                    <h4 className="text-xs font-display font-bold text-cream mb-3 flex items-center gap-1">
                      <Coins className="w-4 h-4 text-lime" /> Earn Additional Rewards!
                    </h4>

                    <div className="grid grid-cols-2 gap-2" id="victory-rewards-grid">
                      <button 
                        onClick={() => navigate("/app/cards")}
                        className="p-2.5 bg-bg-elev hover:bg-rule-soft border border-rule rounded-2 text-left space-y-1 transition-all flex flex-col justify-between group"
                      >
                        <div className="text-[10px] font-extrabold text-lime group-hover:underline">Debit Card →</div>
                        <div className="text-[9px] text-stone">Apply for physical limit cards</div>
                      </button>

                      <button 
                        onClick={() => {
                          setCurrentStep("form");
                        }}
                        className="p-2.5 bg-bg-elev hover:bg-rule-soft border border-rule rounded-2 text-left space-y-1 transition-all flex flex-col justify-between group"
                      >
                        <div className="text-[10px] font-extrabold text-lime group-hover:underline">Recharge →</div>
                        <div className="text-[9px] text-stone">Buy other airtime options</div>
                      </button>

                      <button 
                        onClick={() => navigate("/app/accounts")}
                        className="p-2.5 bg-bg-elev hover:bg-rule-soft border border-rule rounded-2 text-left space-y-1 transition-all flex flex-col justify-between group"
                      >
                        <div className="text-[10px] font-extrabold text-lime group-hover:underline">Savings →</div>
                        <div className="text-[9px] text-stone">Setup automated high-interest pockets</div>
                      </button>

                      <button 
                        onClick={() => {
                          setSelectedUtility("data");
                          setCurrentStep("form");
                        }}
                        className="p-2.5 bg-bg-elev hover:bg-rule-soft border border-rule rounded-2 text-left space-y-1 transition-all flex flex-col justify-between group"
                      >
                        <div className="text-[10px] font-extrabold text-lime group-hover:underline">Data Plans →</div>
                        <div className="text-[9px] text-stone">Fast bundles & flash sales</div>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* STANDARD OVERVIEW SCREEN FOR BILLS & PAYMENTS OPTIONS */
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-display font-bold text-cream text-lg mb-4">Send & Receive Core Services</h3>
              <div className="grid grid-cols-2 gap-3">
                <TransferOption icon={<Send/>} title="Send Money" sub="To bank or user account" onClick={() => handleStartPayment("Send Money")} />
                <TransferOption icon={<ArrowRightLeft/>} title="Convert Funds" sub="Swap between NGN, USD, BTC..." onClick={() => handleStartPayment("Convert")} />
                <TransferOption icon={<Download/>} title="Request Money" sub="Request from contacts" onClick={() => handleStartPayment("Request Money")} />
                <TransferOption icon={<Globe/>} title="Global Transfer" sub="To 50+ countries" onClick={() => handleStartPayment("Global Transfer")} />
                <TransferOption icon={<QrCode/>} title="Scan to Pay" sub="Using Fintech secure QR" onClick={() => handleStartPayment("Scan to Pay")} />
              </div>
            </Card>

            {/* BILLS & UTILITIES GRID (Triggers the custom workflow) */}
            <Card className="p-6 border-lime/10">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display font-bold text-cream text-lg">Bills & Utilities</h3>
                <Chip variant="lime">Promoted Up-To 2% Off</Chip>
              </div>
              <div className="grid grid-cols-2 gap-3" id="utilities-options-grid">
                <button 
                  onClick={() => handleLaunchUtility("airtime")}
                  className="flex flex-col items-start p-4 rounded-3 bg-bg-elev border border-rule hover:bg-rule-soft hover:border-lime/30 transition-all text-left group"
                  id="biller-airtime-top"
                >
                  <div className="w-10 h-10 rounded-full bg-lime/10 text-lime flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-cream mb-0.5">Airtime Recharge</div>
                  <div className="text-xs text-bone">Instant provider top-up</div>
                </button>

                <button 
                  onClick={() => handleLaunchUtility("data")}
                  className="flex flex-col items-start p-4 rounded-3 bg-bg-elev border border-rule hover:bg-rule-soft hover:border-lime/30 transition-all text-left group"
                  id="biller-data-top"
                >
                  <div className="w-10 h-10 rounded-full bg-lime/10 text-lime flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <SmartphoneCharging className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-cream mb-0.5">Internet Data Bundle</div>
                  <div className="text-xs text-bone">Flash sales and cloud gigabytes</div>
                </button>

                <button 
                  onClick={() => handleLaunchUtility("electricity")}
                  className="flex flex-col items-start p-4 rounded-3 bg-bg-elev border border-rule hover:bg-rule-soft hover:border-lime/30 transition-all text-left group"
                  id="biller-electricity-top"
                >
                  <div className="w-10 h-10 rounded-full bg-lime/10 text-lime flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-cream mb-0.5">Electricity Bills</div>
                  <div className="text-xs text-bone">Generate prepaid meters token</div>
                </button>

                <button 
                  onClick={() => handleLaunchUtility("tv")}
                  className="flex flex-col items-start p-4 rounded-3 bg-bg-elev border border-rule hover:bg-rule-soft hover:border-lime/30 transition-all text-left group"
                  id="biller-tv-top"
                >
                  <div className="w-10 h-10 rounded-full bg-lime/10 text-lime flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Tv className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-cream mb-0.5">TV Subscriptions</div>
                  <div className="text-xs text-bone">DStv, GOtv, StarTimes plans</div>
                </button>
              </div>
            </Card>
          </div>

          {/* RIGHT SIDE RECENT TRANSACTIONS */}
          <div>
            <Card className="p-6 h-full flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-display font-bold text-cream text-lg">Recent Transactions</h3>
                <button 
                  onClick={() => navigate("/app/transactions")}
                  className="text-xs text-lime font-semibold hover:underline"
                >
                  View All
                </button>
              </div>
              
              <div className="space-y-4 flex-1">
                {recentTransactions.map(tx => (
                  <div 
                    key={tx.id}
                    onClick={() => navigate("/app/transactions", { state: { selectedTxId: tx.id } })}
                    className="cursor-pointer group hover:bg-rule-soft/30 p-1.5 -mx-1.5 rounded-2 transition-colors"
                  >
                    <TransactionRow name={tx.title} date={tx.date} amount={tx.amount} type={tx.type} />
                  </div>
                ))}
                {recentTransactions.length === 0 && (
                  <div className="text-center text-xs text-stone py-8">No transaction history found.</div>
                )}
              </div>
              
              <div className="pt-4 border-t border-rule mt-4">
                <button 
                  onClick={() => navigate("/app/transactions")}
                  className="w-full text-center text-sm font-medium text-lime hover:text-lime-soft transition-colors"
                >
                  Open Full Ledger History
                </button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Outer legacy simple checkout modal fallback */}
      <PaymentModal title={activeModal} onClose={() => setActiveModal(null)} onConfirm={handleConfirmRegularPayment} />
    </div>
  );
}

function PaymentModal({ title, onClose, onConfirm }: any) {
  const [amount, setAmount] = useState("100");
  const [target, setTarget] = useState("john.doe@example.com");

  if (!title) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-sm bg-bg-elev border border-rule rounded-3 shadow-2xl p-6 relative">
          <button onClick={onClose} className="absolute right-4 top-4 text-bone hover:text-cream"><X className="w-5 h-5"/></button>
          <h3 className="text-xl font-display font-bold text-cream mb-6">{title}</h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm text-bone mb-1 block">Amount USD</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-bg-base border border-rule p-3 rounded-2 text-cream font-mono text-xl outline-none focus:border-lime" />
            </div>
            <div>
              <label className="text-sm text-bone mb-1 block">Recipient / Account</label>
              <input type="text" value={target} onChange={e => setTarget(e.target.value)} className="w-full bg-bg-base border border-rule p-3 rounded-2 text-cream outline-none focus:border-lime" />
            </div>
            <Button className="w-full mt-4" onClick={() => onConfirm(`$${amount}`, target)}>Continue to Authorization</Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function TransferOption({ icon, title, sub, onClick }: any) {
  return (
    <button onClick={onClick} className="flex flex-col items-start p-4 rounded-3 bg-bg-elev border border-rule hover:bg-rule-soft hover:border-rule-strong transition-all text-left group">
      <div className="w-10 h-10 rounded-full bg-lime/10 text-lime flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
        <div className="[&>svg]:w-5 [&>svg]:h-5">{icon}</div>
      </div>
      <div className="text-sm font-bold text-cream mb-0.5">{title}</div>
      <div className="text-xs text-bone">{sub}</div>
    </button>
  );
}

function TransactionRow({ name, date, amount, type }: any) {
  const isPositive = amount.startsWith("+");
  return (
    <div className="flex justify-between items-center pb-4 border-b border-rule/50 last:border-0 last:pb-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-bg-base border border-rule flex items-center justify-center font-bold text-cream text-xs uppercase">
          {name ? name[0] : "TX"}
        </div>
        <div>
          <div className="text-sm font-medium text-cream">{name}</div>
          <div className="text-xs text-stone">{date} · {type}</div>
        </div>
      </div>
      <div className={`text-sm font-mono font-medium ${isPositive ? 'text-good' : 'text-cream'}`}>
        {amount}
      </div>
    </div>
  );
}
