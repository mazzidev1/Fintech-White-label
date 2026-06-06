import React, { useState, useMemo, useRef, useEffect } from "react";
import { Calculator, ArrowRightLeft, X, RefreshCw, Smile } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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

export function CurrencyConverterIsland() {
  const [isOpen, setIsOpen] = useState(false);
  const [amountInput, setAmountInput] = useState("1");
  const [fromUnit, setFromUnit] = useState("USD");
  const [toUnit, setToUnit] = useState("EUR");
  const islandRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside the active popover
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (islandRef.current && !islandRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const calculatedOutput = useMemo(() => {
    const val = parseFloat(amountInput);
    if (isNaN(val) || val <= 0) return 0;
    
    const fromUnitRate = CORE_RATES[fromUnit] || 1.0;
    const toUnitRate = CORE_RATES[toUnit] || 1.0;

    // Convert from unit -> USD -> to unit
    const valUSD = val / fromUnitRate;
    const finalVal = valUSD * toUnitRate;
    return finalVal;
  }, [amountInput, fromUnit, toUnit]);

  const rateHelper = useMemo(() => {
    const fromUnitRate = CORE_RATES[fromUnit] || 1.0;
    const toUnitRate = CORE_RATES[toUnit] || 1.0;
    return (1 / fromUnitRate) * toUnitRate;
  }, [fromUnit, toUnit]);

  return (
    <div ref={islandRef} className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-50 font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="absolute bottom-14 right-0 w-80 sm:w-96 bg-[#121316] border border-rule-strong rounded-3 p-5 shadow-2xl space-y-4 text-cream cursor-default overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-rule-soft">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-lime animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-widest text-[#55F085] flex items-center gap-1.5 font-mono">
                  <Calculator className="w-3.5 h-3.5" /> FX Island Engine
                </span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-6 h-6 rounded-full hover:bg-rule/40 border border-transparent hover:border-rule flex items-center justify-center text-bone hover:text-cream transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Form */}
            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-bone uppercase tracking-wider block mb-1 font-semibold">Sell / Convert from</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={amountInput}
                    onChange={e => setAmountInput(e.target.value)}
                    placeholder="1.00"
                    className="flex-1 bg-bg-base border border-rule hover:border-rule-strong focus:border-lime focus:outline-none rounded px-3 py-1.5 text-cream font-mono font-bold text-sm h-10"
                  />
                  <select
                    value={fromUnit}
                    onChange={e => setFromUnit(e.target.value)}
                    className="bg-bg-elev border border-rule text-cream text-xs font-mono font-bold px-3 rounded focus:outline-none focus:border-lime h-10 w-24 shrink-0 cursor-pointer"
                  >
                    {Object.keys(CORE_RATES).map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Reverse Button */}
              <div className="flex justify-center -my-1">
                <button
                  type="button"
                  onClick={() => {
                    const tmp = fromUnit;
                    setFromUnit(toUnit);
                    setToUnit(tmp);
                  }}
                  className="w-8 h-8 rounded-full bg-[#1c1d22] border border-rule hover:border-lime text-bone hover:text-lime flex items-center justify-center transition active:scale-95 shadow-md"
                  title="Reverse Conversion Direction"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <label className="text-[10px] text-bone uppercase tracking-wider block mb-1 font-semibold">Buy / Receive value</label>
                <div className="flex gap-2">
                  <div className="flex-1 bg-bg-base border border-rule rounded px-3 py-1.5 text-cream font-mono font-bold text-sm h-10 flex items-center overflow-x-auto">
                    {calculatedOutput.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                  </div>
                  <select
                    value={toUnit}
                    onChange={e => setToUnit(e.target.value)}
                    className="bg-bg-elev border border-rule text-cream text-xs font-mono font-bold px-3 rounded focus:outline-none focus:border-lime h-10 w-24 shrink-0 cursor-pointer"
                  >
                    {Object.keys(CORE_RATES).map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dynamic Rates Helper */}
              <div className="p-2.5 rounded-2 bg-bg-base/60 border border-rule/50 text-[11px] font-mono flex items-center justify-between text-bone mt-2">
                <span className="flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 text-lime animate-spin-slow" /> Global Rate Index:
                </span>
                <span className="text-lime font-bold">
                  1 {fromUnit} = {rateHelper.toLocaleString(undefined, { maximumFractionDigits: 6 })} {toUnit}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Island trigger Pill */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`flex items-center gap-2.5 px-4 h-11 rounded-full cursor-pointer transition-all shadow-2xl border ${
          isOpen 
            ? "bg-[#55F085]/10 text-lime border-[#55F085]/40" 
            : "bg-[#0C0D0E]/90 hover:bg-[#121316] text-[#55F085] border-lime/30"
        }`}
      >
        <Calculator className="w-4 h-4 shrink-0 text-lime" />
        <span className="text-xs font-mono font-bold uppercase tracking-wider select-none shrink-0">
          FX convert
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#55F085] animate-pulse shrink-0" />
      </motion.button>
    </div>
  );
}
