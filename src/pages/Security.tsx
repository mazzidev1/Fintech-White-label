import React, { useState } from "react";
import { Card, Button } from "../components/ui";
import { Shield, Key, Smartphone, Lock, Eye, AlertTriangle, Check, Mail } from "lucide-react";
import { useToast } from "../components/Toast";

export default function Security() {
  const { showToast } = useToast();

  const [recoveryEmail, setRecoveryEmail] = useState(() => {
    return localStorage.getItem("fintech_recovery_email") || "";
  });
  const [isEditingRecovery, setIsEditingRecovery] = useState(false);
  const [emailInput, setEmailInput] = useState(recoveryEmail);

  const handleSaveRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    if (!emailInput.includes("@") || !emailInput.includes(".")) {
      showToast("Please enter a valid email address (e.g. name@domain.com).", "error");
      return;
    }

    localStorage.setItem("fintech_recovery_email", emailInput);
    setRecoveryEmail(emailInput);
    setIsEditingRecovery(false);
    showToast("Recovery email has been linked and validated successfully!", "success");
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto pb-24 lg:pb-0">
      <div>
        <h1 className="text-2xl font-display font-bold text-cream">Security Center</h1>
        <p className="text-bone text-sm mt-1">Manage your account security and authentication.</p>
      </div>
      
      <div className="grid lg:grid-cols-2 gap-6">
         <Card className="p-6 space-y-6">
            <h3 className="font-display font-bold text-cream text-lg">Authentication</h3>
            
            <div className="space-y-4">
               <SecurityConfig 
                 icon={<Key />} 
                 title="Password" 
                 sub="Last changed 3 months ago" 
                 action="Update" 
                 onClick={() => showToast("Check your email for a password reset link.", "info")}
               />
               <SecurityConfig 
                 icon={<Smartphone />} 
                 title="Two-Factor Auth (2FA)" 
                 sub="Enabled via Authenticator App" 
                 action="Manage"
                 color="text-good" 
                 onClick={() => showToast("Opening 2FA settings...", "info")}
               />
               <SecurityConfig 
                 icon={<Shield />} 
                 title="Biometric Login" 
                 sub="FaceID / TouchID" 
                 action="Setup" 
                 onClick={() => showToast("Biometrics setup initiated. Authenticate on your device.", "info")}
               />
            </div>
         </Card>

         <div className="space-y-6 flex flex-col">
            <Card className="p-6 bg-rust/5 border-rust/20">
               <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-rust/10 flex items-center justify-center shrink-0">
                     <AlertTriangle className="w-5 h-5 text-rust" />
                  </div>
                  <div className="flex-1 w-full">
                     <h3 className={`font-bold mb-1 ${recoveryEmail ? 'text-lime' : 'text-rust'}`}>Account Recovery</h3>
                     
                     {isEditingRecovery ? (
                        <form onSubmit={handleSaveRecovery} className="space-y-3 mt-2">
                           <p className="text-xs text-bone">Please supply a secure personal email address that is different from your login email.</p>
                           <div className="flex flex-col sm:flex-row gap-2 max-w-sm">
                              <input 
                                 type="email" 
                                 placeholder="e.g. secure@example.com"
                                 value={emailInput}
                                 onChange={(e) => setEmailInput(e.target.value)}
                                 className="flex-1 bg-bg-base border border-rule hover:border-lime/40 focus:border-lime py-1.5 px-3 rounded-2 text-cream font-mono text-sm outline-none transition-colors"
                                 required
                              />
                              <div className="flex gap-2">
                                 <Button type="submit" size="sm" className="bg-lime text-bg-base font-bold">Save</Button>
                                 <Button variant="secondary" size="sm" type="button" onClick={() => setIsEditingRecovery(false)}>Cancel</Button>
                              </div>
                           </div>
                        </form>
                     ) : recoveryEmail ? (
                        <div className="space-y-2">
                           <p className="text-sm text-bone">
                              Your recovery email is set to <strong className="text-cream font-mono">{recoveryEmail}</strong>. 
                              This address is used for secure wallet resets and verification keys.
                           </p>
                           <div className="flex items-center gap-3">
                              <span className="inline-flex items-center gap-1 text-xs text-lime font-bold bg-lime/10 px-2 py-0.5 rounded-full border border-lime/20">
                                 <Check className="w-3 h-3" /> Fully Secured
                              </span>
                              <button 
                                 onClick={() => {
                                    setEmailInput(recoveryEmail);
                                    setIsEditingRecovery(true);
                                 }}
                                 className="text-xs text-bone hover:text-cream underline font-medium cursor-pointer"
                               >
                                 Change email
                              </button>
                           </div>
                        </div>
                     ) : (
                        <div>
                           <p className="text-sm text-bone mb-4">You haven't set up a recovery email. Add one now to ensure you can always access your funds.</p>
                           <Button 
                              variant="secondary" 
                              size="sm" 
                              className="bg-bg-elev" 
                              onClick={() => {
                                 setEmailInput("");
                                 setIsEditingRecovery(true);
                              }}
                           >
                              Add Recovery Email
                           </Button>
                        </div>
                     )}
                  </div>
               </div>
            </Card>

            <Card className="p-6 flex-1">
               <h3 className="font-display font-bold text-cream text-lg mb-4">Active Sessions</h3>
               <div className="space-y-4">
                  <SessionRow device="MacBook Pro" location="San Francisco, US" time="Active now" current />
                  <SessionRow device="iPhone 14 Pro" location="San Francisco, US" time="2 hours ago" />
               </div>
               <div className="mt-6 pt-4 border-t border-rule">
                  <button className="text-sm text-rust font-medium" onClick={() => showToast("All other sessions securely revoked.", "success")}>Revoke all other sessions</button>
               </div>
            </Card>
         </div>
      </div>
    </div>
  );
}

function SecurityConfig({ icon, title, sub, action, color = "text-lime", onClick }: any) {
   return (
      <div className="flex items-center justify-between p-3 rounded-2 hover:bg-rule-soft transition-colors cursor-pointer">
         <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-bg-elev border border-rule flex items-center justify-center [&>svg]:w-5 [&>svg]:h-5 ${color}`}>
               {icon}
            </div>
            <div>
               <div className="text-sm font-bold text-cream">{title}</div>
               <div className="text-xs text-bone">{sub}</div>
            </div>
         </div>
         <Button variant="secondary" size="sm" onClick={onClick}>{action}</Button>
      </div>
   )
}

function SessionRow({ device, location, time, current }: any) {
   return (
      <div className="flex items-center justify-between pb-3 border-b border-rule/50 last:border-0 last:pb-0">
         <div>
            <div className="text-sm font-medium text-cream flex items-center gap-2">
               {device}
               {current && <span className="px-2 py-0.5 rounded-full bg-lime/10 text-lime text-[10px] font-bold uppercase tracking-wider">Current</span>}
            </div>
            <div className="text-xs text-bone">{location} · {time}</div>
         </div>
      </div>
   )
}
