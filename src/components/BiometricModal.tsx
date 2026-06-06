import React, { useState, useEffect } from 'react';
import { Fingerprint, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function BiometricModal({ isOpen, onClose, onSuccess, actionText }: any) {
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success'>('idle');

  useEffect(() => {
    if (isOpen) setStatus('idle');
  }, [isOpen]);

  const handleScan = () => {
    setStatus('scanning');
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1000);
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-sm bg-bg-elev border border-rule rounded-3 shadow-2xl p-6 text-center relative"
          >
            <button onClick={onClose} className="absolute right-4 top-4 text-bone hover:text-cream">
               <X className="w-5 h-5"/>
            </button>
            <h3 className="text-xl font-bold text-cream mb-2">Security Verification</h3>
            <p className="text-sm text-bone mb-8">Confirm action: {actionText}</p>
            
            <div 
               className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                  status === 'idle' ? 'bg-bg-base border-2 border-rule hover:border-lime text-bone hover:text-lime' :
                  status === 'scanning' ? 'bg-lime/10 border-2 border-lime text-lime animate-pulse' :
                  'bg-good/10 border-2 border-good text-good'
               }`}
               onClick={status === 'idle' ? handleScan : undefined}
            >
               {status === 'success' ? (
                  <CheckCircle2 className="w-10 h-10" />
               ) : (
                  <Fingerprint className={`w-12 h-12 ${status === 'scanning' ? 'animate-bounce' : ''}`} />
               )}
            </div>
            
            <div className="mt-8 text-sm font-medium text-bone h-5">
               {status === 'idle' && "Tap fingerprint to confirm"}
               {status === 'scanning' && "Scanning biometric data..."}
               {status === 'success' && "Identity verified."}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
