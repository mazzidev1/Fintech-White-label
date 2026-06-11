import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Calendar, AlertCircle, CheckCircle, ChevronLeft, HandCoins, ArrowRight } from 'lucide-react';
import { Button } from './ui';
import { cn } from '../lib/utils';

interface Repayment {
  id: string;
  date: string;
  amount: number;
  status: 'pending' | 'paid';
}

interface Loan {
  id: string;
  principal: number;
  tenure: string;
  totalRepayment: number;
  repayments: Repayment[];
  status: 'active' | 'completed';
  dateApplied: string;
}

export default function LoansModule({ fiatAccounts, onTransact, showToast }: any) {
  const [view, setView] = useState<"dashboard" | "apply" | "schedule" | "details">("dashboard");
  const [activeLoans, setActiveLoans] = useState<Loan[]>(() => {
    const saved = localStorage.getItem("fintech_loans");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("fintech_loans", JSON.stringify(activeLoans));
  }, [activeLoans]);

  const maxEligibleAmount = 500000;
  const ngnAccount = fiatAccounts?.find((a: any) => a.currency === "NGN") || { balance: 0 };
  const ngnBalance = Number(ngnAccount.balance || 0);

  const [amountStr, setAmountStr] = useState<string>('');
  const [tenure, setTenure] = useState<string>('1 month');
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  const tenures = [
    { label: "2 Weeks", value: "2 weeks", months: 0.5, rate: 0.03 },
    { label: "1 Month", value: "1 month", months: 1, rate: 0.05 },
    { label: "3 Months", value: "3 months", months: 3, rate: 0.12 },
    { label: "6 Months", value: "6 months", months: 6, rate: 0.20 },
    { label: "1 Year", value: "1 year", months: 12, rate: 0.35 }
  ];

  const handleApplyParams = () => {
    const amt = Number(amountStr);
    if (isNaN(amt) || amt < 1000) {
      if (showToast) showToast('Minimum loan amount is ₦1,000', 'error');
      return;
    }
    if (amt > maxEligibleAmount) {
      if (showToast) showToast(`Maximum eligible amount is ₦${maxEligibleAmount.toLocaleString()}`, 'error');
      return;
    }
    setView("schedule");
  };

  const getProposedSchedule = () => {
    const amt = Number(amountStr) || 0;
    const selected = tenures.find(t => t.value === tenure);
    if (!selected) return { repayments: [], totalRepayment: 0, selected: null };
    
    const totalRepayment = amt * (1 + selected.rate);
    const repayments: Repayment[] = [];
    
    const now = new Date();
    if (tenure === '2 weeks') {
      repayments.push({
        id: Date.now() + "-1",
        date: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        amount: totalRepayment,
        status: 'pending'
      });
    } else if (tenure === '1 month') {
      repayments.push({
        id: Date.now() + "-1",
        date: new Date(now.setMonth(now.getMonth() + 1)).toISOString(),
        amount: totalRepayment,
        status: 'pending'
      });
    } else {
      const numPayments = selected.months;
      const amountPerPayment = totalRepayment / numPayments;
      for (let i = 1; i <= numPayments; i++) {
        const paymentDate = new Date();
        paymentDate.setMonth(paymentDate.getMonth() + i);
        repayments.push({
          id: Date.now() + "-" + i,
          date: paymentDate.toISOString(),
          amount: amountPerPayment,
          status: 'pending'
        });
      }
    }
    return { repayments, totalRepayment, selected };
  };

  const acceptLoan = () => {
    const amt = Number(amountStr);
    const { repayments, totalRepayment, selected } = getProposedSchedule();
    
    const newLoan: Loan = {
      id: "LN-" + Date.now().toString().slice(-6),
      principal: amt,
      tenure: tenure,
      totalRepayment,
      repayments,
      status: 'active',
      dateApplied: new Date().toISOString()
    };

    setActiveLoans([newLoan, ...activeLoans]);
    
    if (onTransact) {
      const updatedAccounts = fiatAccounts.map((a: any) => 
        a.currency === "NGN" ? { ...a, balance: a.balance + amt } : a
      );
      onTransact(
        updatedAccounts,
        "Loan Disbursal",
        `+${amt}`,
        `Approved ${selected?.label} term loan`,
        { network: "Credit Platform" }
      );
    }

    if (showToast) showToast('Loan approved & disbursed!', 'success');
    
    setAmountStr('');
    setTenure('1 month');
    setView('dashboard');
  };

  const payInstallment = (loanId: string, repaymentId: string, amount: number) => {
    if (ngnBalance < amount) {
      if (showToast) showToast("Insufficient NGN balance to make payment", "error");
      return;
    }

    const updatedLoans = activeLoans.map(loan => {
      if (loan.id === loanId) {
        let hasPending = false;
        const updatedRepayments = loan.repayments.map(rp => {
          if (rp.id === repaymentId) {
            return { ...rp, status: 'paid' as 'paid' };
          }
          if (rp.status === 'pending') hasPending = true;
          return rp;
        });

        const stillPending = updatedRepayments.some(r => r.status === 'pending');
        
        return {
          ...loan,
          repayments: updatedRepayments,
          status: stillPending ? 'active' : 'completed'
        };
      }
      return loan;
    });

    setActiveLoans(updatedLoans as Loan[]);

    if (selectedLoan && selectedLoan.id === loanId) {
      const updatedSelection = updatedLoans.find(l => l.id === loanId);
      if (updatedSelection) setSelectedLoan(updatedSelection as Loan);
    }

    if (onTransact) {
      const updatedAccounts = fiatAccounts.map((a: any) => 
        a.currency === "NGN" ? { ...a, balance: a.balance - amount } : a
      );
      onTransact(
        updatedAccounts,
        "Loan Repayment",
        `-${amount}`,
        `Repayment for ${loanId}`,
        { network: "Credit Platform" }
      );
    }

    if (showToast) showToast("Repayment successful", "success");
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {view === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Eligibility Banner */}
            <div className="bg-lime/10 border border-lime/30 rounded-3 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-lime/20 flex items-center justify-center shrink-0">
                  <HandCoins className="w-6 h-6 text-lime" />
                </div>
                <div>
                  <h3 className="font-bold text-lime">You are eligible for a loan</h3>
                  <p className="text-sm text-lime/80 mt-1">
                    Up to ₦{maxEligibleAmount.toLocaleString()} available at low interest rates.
                  </p>
                </div>
              </div>
              <Button onClick={() => setView("apply")} className="bg-lime hover:bg-lime/90 text-bg-base font-bold whitespace-nowrap">
                Apply Now
              </Button>
            </div>

            {/* Active & Past Loans */}
            <div>
              <h3 className="font-bold text-cream mb-4 font-display">Your Loans</h3>
              {activeLoans.length === 0 ? (
                <div className="text-center py-10 border border-rule border-dashed rounded-3">
                  <p className="text-bone text-sm">No active or past loans.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeLoans.map(loan => {
                    const paidAmount = loan.repayments.filter(r => r.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
                    const progress = (paidAmount / loan.totalRepayment) * 100;

                    return (
                      <div 
                        key={loan.id}
                        onClick={() => { setSelectedLoan(loan); setView("details"); }}
                        className="bg-bg-elev border border-rule hover:border-lime/50 rounded-3 p-5 cursor-pointer transition-colors group flex items-center justify-between"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-mono text-cream font-bold">{loan.id}</span>
                            <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider", loan.status === 'active' ? "bg-amber-500/20 text-amber-500" : "bg-emerald-500/20 text-emerald-500")}>
                              {loan.status}
                            </span>
                          </div>
                          <div className="text-sm text-bone">
                            Principal: ₦{loan.principal.toLocaleString(undefined, {minimumFractionDigits: 2})} • Tenure: {loan.tenure}
                          </div>
                          
                          <div className="mt-4 flex items-center gap-3">
                            <div className="flex-1 h-1.5 bg-bg-base rounded-full overflow-hidden">
                              <div className="h-full bg-lime transition-all" style={{ width: `${progress}%` }} />
                            </div>
                            <div className="text-xs text-bone font-mono">{progress.toFixed(0)}% Paid</div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-bone group-hover:text-lime transition-colors ml-4" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {view === "apply" && (
          <motion.div
            key="apply"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6 max-w-lg mx-auto"
          >
            <div className="flex items-center gap-3 cursor-pointer text-bone hover:text-cream transition-colors" onClick={() => setView("dashboard")}>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back</span>
            </div>

            <div>
              <h2 className="text-2xl font-black text-cream font-display mb-2">Loan Application</h2>
              <p className="text-sm text-bone">Configure your loan amount and repayment tenure.</p>
            </div>

            <div className="bg-bg-elev rounded-3 p-5 border border-rule space-y-6">
              <div>
                <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-3">Amount Needed (₦)</label>
                <input 
                  type="number" 
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  placeholder={`Max ₦${maxEligibleAmount.toLocaleString()}`}
                  className="w-full bg-transparent border-b border-rule focus:border-lime text-3xl font-black font-mono text-cream outline-none py-2 transition-colors placeholder:text-bone/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-bone uppercase tracking-wider mb-3">Repayment Tenure</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {tenures.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setTenure(t.value)}
                      className={cn(
                        "py-3 px-4 rounded-2 border text-sm font-medium transition-colors text-center",
                        tenure === t.value 
                          ? "bg-lime/10 border-lime text-lime" 
                          : "bg-transparent border-rule text-bone hover:border-bone/50"
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button onClick={handleApplyParams} className="w-full" disabled={!amountStr || Number(amountStr) <= 0}>
              Calculate Schedule
            </Button>
          </motion.div>
        )}

        {view === "schedule" && (() => {
          const { repayments, totalRepayment, selected } = getProposedSchedule();
          return (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 max-w-lg mx-auto"
            >
              <div className="flex items-center gap-3 cursor-pointer text-bone hover:text-cream transition-colors" onClick={() => setView("apply")}>
                <ChevronLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back to Configuration</span>
              </div>

              <div>
                <h2 className="text-2xl font-black text-cream font-display mb-2">Repayment Schedule</h2>
                <p className="text-sm text-bone">Review your repayment details before accepting the loan.</p>
              </div>

              <div className="bg-bg-elev rounded-3 p-5 border border-rule space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-rule/50">
                  <span className="text-bone">Principal</span>
                  <span className="text-cream font-mono">₦{Number(amountStr).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-rule/50">
                  <span className="text-bone">Interest ({selected?.rate ? (selected.rate * 100).toFixed(0) : 0}%)</span>
                  <span className="text-cream font-mono">₦{(totalRepayment - Number(amountStr)).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-cream font-bold">Total Repayment</span>
                  <span className="text-lime font-mono font-black text-lg">₦{totalRepayment.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-bone uppercase tracking-wider mb-3">Installments</h3>
                <div className="space-y-3">
                  {repayments.map((rp, i) => (
                    <div key={rp.id} className="bg-bg-elev border border-rule rounded-3 p-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-bg-base flex items-center justify-center text-xs font-bold text-bone">
                          {i + 1}
                        </div>
                        <div>
                          <div className="text-sm text-cream font-medium">{formatDate(rp.date)}</div>
                        </div>
                      </div>
                      <div className="font-mono text-lime font-bold">
                        ₦{rp.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-3 p-4 flex gap-3 text-sm text-amber-500 mt-6">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>By accepting, the funds will be credited to your NGN balance immediately. Late payments may attract penalties.</p>
              </div>

              <Button onClick={acceptLoan} className="w-full bg-lime hover:bg-lime/90 text-bg-base">
                Accept Term Loan & Receive Funds
              </Button>
            </motion.div>
          );
        })()}

        {view === "details" && selectedLoan && (
          <motion.div
            key="details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6 max-w-lg mx-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 cursor-pointer text-bone hover:text-cream transition-colors" onClick={() => setView("dashboard")}>
                <ChevronLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back to Loans</span>
              </div>
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider", selectedLoan.status === 'active' ? "bg-amber-500/20 text-amber-500" : "bg-emerald-500/20 text-emerald-500")}>
                {selectedLoan.status}
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-black text-cream font-display mb-2">{selectedLoan.id}</h2>
              <p className="text-sm text-bone">Applied on {formatDate(selectedLoan.dateApplied)}</p>
            </div>

            <div className="bg-bg-elev border border-rule rounded-3 p-5">
              {(() => {
                const paidAmount = selectedLoan.repayments.filter(r => r.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
                const progress = (paidAmount / selectedLoan.totalRepayment) * 100;
                return (
                  <div>
                    <div className="flex justify-between items-end mb-4">
                      <div>
                        <div className="text-xs text-bone mb-1 uppercase tracking-wider">Amount Paid</div>
                        <div className="text-xl font-mono text-lime font-bold">₦{paidAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-bone mb-1 uppercase tracking-wider">Total Repayment</div>
                        <div className="text-sm font-mono text-cream">₦{selectedLoan.totalRepayment.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                      </div>
                    </div>
                    <div className="h-2 bg-bg-base rounded-full overflow-hidden">
                      <div className="h-full bg-lime transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                );
              })()}
            </div>

            <div>
              <h3 className="text-sm font-bold text-bone uppercase tracking-wider mb-3">Installments Schedule</h3>
              <div className="space-y-3">
                {selectedLoan.repayments.map((rp, i) => {
                  const isPaid = rp.status === 'paid';
                  // Allow payment only if it's the first pending one
                  const isNextPayment = !isPaid && selectedLoan.repayments.findIndex(r => r.status === 'pending') === i;

                  return (
                    <div 
                      key={rp.id} 
                      className={cn(
                        "bg-bg-elev border rounded-3 p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-colors",
                        isPaid ? "border-emerald-500/30 opacity-70" : isNextPayment ? "border-lime shadow-lg shadow-lime/5" : "border-rule"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                          isPaid ? "bg-emerald-500/20 text-emerald-500" : "bg-bg-base text-bone"
                        )}>
                          {isPaid ? <CheckCircle className="w-5 h-5" /> : i + 1}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-cream">{formatDate(rp.date)}</div>
                          <div className="font-mono font-bold mt-1 text-cream">₦{rp.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                        </div>
                      </div>
                      
                      {!isPaid && isNextPayment && (
                        <Button 
                          size="sm" 
                          onClick={() => payInstallment(selectedLoan.id, rp.id, rp.amount)}
                          className="bg-lime hover:bg-lime/90 text-bg-base text-xs py-1.5 h-auto w-full sm:w-auto"
                        >
                          Pay NGN {rp.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </Button>
                      )}

                      {!isPaid && !isNextPayment && (
                        <div className="text-xs font-bold text-bone uppercase tracking-wider px-3 py-1.5 bg-bg-base rounded-2 w-max sm:w-auto">Pending</div>
                      )}
                      
                      {isPaid && (
                        <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Paid</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
