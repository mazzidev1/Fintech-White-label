import React from "react";
import { Card, Button } from "../components/ui";
import { Shield, Key, Smartphone, Lock, Eye, AlertTriangle } from "lucide-react";
import { useToast } from "../components/Toast";

export default function Security() {
  const { showToast } = useToast();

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
                  <div>
                     <h3 className="font-bold text-rust mb-1">Account Recovery</h3>
                     <p className="text-sm text-bone mb-4">You haven't set up a recovery email. Add one now to ensure you can always access your funds.</p>
                     <Button variant="secondary" size="sm" className="bg-bg-elev" onClick={() => showToast("Recovery email prompt scheduled.", "info")}>Add Recovery Email</Button>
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
