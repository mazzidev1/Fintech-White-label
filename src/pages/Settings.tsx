import React, { useState } from "react";
import { Card, Button, Input, Label } from "../components/ui";
import { useToast } from "../components/Toast";
import {
  User,
  Shield,
  Bell,
  CreditCard,
  Smartphone,
  Check,
  Lock,
  ChevronRight,
  Monitor,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

export default function Settings() {
  const [tab, setTab] = useState("profile");
  const { theme, setTheme, actualTheme } = useTheme();
  const { showToast } = useToast();

  // Payment sources state variables
  const [sources, setSources] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBankName, setNewBankName] = useState("");
  const [newBankNum, setNewBankNum] = useState("");
  const [newHolder, setNewHolder] = useState("Adaeze Doe");

  React.useEffect(() => {
    const saved = localStorage.getItem("fintech_payment_sources");
    if (saved) {
      setSources(JSON.parse(saved));
    } else {
      const defaultSrc = [
        { id: "src-1", type: "bank", name: "Guaranty Trust Bank", details: "****4920", holder: "Adaeze Doe" },
        { id: "src-2", type: "bank", name: "Chase Bank", details: "****1142", holder: "Adaeze Doe" },
        { id: "src-3", type: "card", name: "Debit Card (Visa)", details: "****5521", holder: "Adaeze Doe" },
      ];
      localStorage.setItem("fintech_payment_sources", JSON.stringify(defaultSrc));
      setSources(defaultSrc);
    }
  }, []);

  const handleRemoveSource = (id: string, name: string) => {
    const updated = sources.filter(s => s.id !== id);
    setSources(updated);
    localStorage.setItem("fintech_payment_sources", JSON.stringify(updated));
    showToast(`Payment method "${name}" unlinked successfully.`, "success");
  };

  const handleAddSourceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankName || !newBankNum) {
      showToast("Please fill out all fields.", "error");
      return;
    }
    const last4 = newBankNum.slice(-4) || "9999";
    const newSrc = {
      id: "src-" + Date.now(),
      type: "bank" as const,
      name: newBankName,
      details: "****" + last4,
      holder: newHolder
    };
    const updated = [...sources, newSrc];
    setSources(updated);
    localStorage.setItem("fintech_payment_sources", JSON.stringify(updated));
    showToast(`Bank account "${newBankName}" linked successfully!`, "success");
    setNewBankName("");
    setNewBankNum("");
    setShowAddModal(false);
  };

  return (
    <div className="max-w-5xl mx-auto pb-24 lg:pb-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-cream">
            Settings
          </h1>
          <p className="text-bone text-sm mt-1">
            Manage your account preferences and security.
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Navigation */}
        <div className="w-full md:w-64 shrink-0 space-y-1">
          <button
            onClick={() => setTab("profile")}
            className={`w-full flex items-center gap-3 p-3 rounded-2 text-sm font-medium transition-colors ${tab === "profile" ? "bg-rule text-cream" : "text-bone hover:bg-rule-soft hover:text-cream"}`}
          >
            <User className="w-4 h-4" /> Profile
          </button>
          <button
            onClick={() => setTab("security")}
            className={`w-full flex items-center gap-3 p-3 rounded-2 text-sm font-medium transition-colors ${tab === "security" ? "bg-rule text-cream" : "text-bone hover:bg-rule-soft hover:text-cream"}`}
          >
            <Shield className="w-4 h-4" /> Security
          </button>
          <button
            onClick={() => setTab("payment")}
            className={`w-full flex items-center gap-3 p-3 rounded-2 text-sm font-medium transition-colors ${tab === "payment" ? "bg-rule text-cream" : "text-bone hover:bg-rule-soft hover:text-cream"}`}
          >
            <CreditCard className="w-4 h-4" /> Payment Methods
          </button>
          <button
            onClick={() => setTab("notifications")}
            className={`w-full flex items-center gap-3 p-3 rounded-2 text-sm font-medium transition-colors ${tab === "notifications" ? "bg-rule text-cream" : "text-bone hover:bg-rule-soft hover:text-cream"}`}
          >
            <Bell className="w-4 h-4" /> Notifications
          </button>
          <button
            onClick={() => setTab("appearance")}
            className={`w-full flex items-center gap-3 p-3 rounded-2 text-sm font-medium transition-colors ${tab === "appearance" ? "bg-rule text-cream" : "text-bone hover:bg-rule-soft hover:text-cream"}`}
          >
            <Monitor className="w-4 h-4" /> Appearance
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6">
          {tab === "profile" && (
            <Card className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-cream mb-4">
                  Personal Information
                </h3>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 rounded-full bg-lime/10 text-lime flex items-center justify-center text-2xl font-bold uppercase">
                    AD
                  </div>
                  <div>
                    <Button variant="secondary" size="sm" onClick={() => showToast("Avatar updated successfully.", "success")}>
                      Change Avatar
                    </Button>
                    <p className="text-xs text-bone mt-2">
                      JPG, GIF or PNG. Max size of 800K
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input defaultValue="Adaeze" />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input defaultValue="Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input defaultValue="adaeze@example.com" disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input defaultValue="+234 800 000 0000" disabled />
                  </div>
                </div>
              </div>
              <div className="pt-6 border-t border-rule-soft">
                <Button onClick={() => showToast("Profile information saved.", "success")}>Save Changes</Button>
              </div>
            </Card>
          )}

          {tab === "security" && (
            <div className="space-y-6">
              <Card className="p-6 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-cream mb-4">
                    Two-Factor Authentication (2FA)
                  </h3>
                  <p className="text-sm text-bone mb-4">
                    Protect your account with an extra layer of security. Once
                    configured you'll be required to enter both your password
                    and an authentication code from your mobile phone in order
                    to sign in.
                  </p>

                  <div className="flex items-center justify-between p-4 border border-lime/30 bg-lime/5 rounded-3">
                    <div className="flex items-center gap-3">
                      <Smartphone className="w-6 h-6 text-lime" />
                      <div>
                        <div className="font-bold text-cream">
                          Authenticator App
                        </div>
                        <div className="text-xs text-good flex items-center gap-1">
                          <Check className="w-3 h-3" /> Enabled
                        </div>
                      </div>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => showToast("2FA configuration initiated. Check your app.", "info")}>
                      Configure
                    </Button>
                  </div>
                </div>
              </Card>

              <Card className="p-6 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-cream mb-4">
                    Change Password
                  </h3>
                  <div className="space-y-4 max-w-md">
                    <div className="space-y-2">
                      <Label>Current Password</Label>
                      <Input type="password" />
                    </div>
                    <div className="space-y-2">
                      <Label>New Password</Label>
                      <Input type="password" />
                    </div>
                    <div className="space-y-2">
                      <Label>Confirm New Password</Label>
                      <Input type="password" />
                    </div>
                    <Button onClick={() => showToast("Password successfully updated.", "success")}>Update Password</Button>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {tab === "payment" && (
            <div className="space-y-6">
              <Card className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-cream">Bank Accounts & linked payment methods</h3>
                  <Button size="sm" onClick={() => setShowAddModal(true)}>Add Account</Button>
                </div>

                <div className="space-y-3">
                  {sources.map((src) => (
                    <div key={src.id} className="p-4 border border-rule rounded-3 bg-bg-base flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-pill bg-[#008751]/10 flex items-center justify-center border border-[#008751]/20">
                          <div className="w-6 h-4 bg-white rounded-1 border border-rule relative overflow-hidden">
                            <div className="absolute inset-y-0 left-0 w-2 bg-[#008751]"></div>
                            <div className="absolute inset-y-0 right-0 w-2 bg-[#008751]"></div>
                          </div>
                        </div>
                        <div>
                          <div className="font-bold text-cream">
                            {src.name}
                          </div>
                          <div className="text-sm text-bone">
                            {src.details} <span className="text-xs text-bone/60">({src.holder || "Primary"})</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="secondary" size="sm" onClick={() => handleRemoveSource(src.id, src.name)}>
                        Remove
                      </Button>
                    </div>
                  ))}

                  {sources.length === 0 && (
                    <div className="p-8 border border-dashed border-rule rounded-2 text-center text-bone mb-3 text-sm">
                      No linked accounts. Click "Add Account" to link one now.
                    </div>
                  )}
                </div>
              </Card>

              {/* Add Account Modal Overlay */}
              {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  <div className="absolute inset-0 bg-bg-base/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                  <Card className="relative w-full max-w-md p-6 shadow-2xl border border-rule-strong animate-in duration-200">
                    <button onClick={() => setShowAddModal(false)} className="absolute right-4 top-4 text-bone hover:text-cream transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                    <h3 className="text-lg font-bold text-cream mb-2 font-display">Link Bank Account</h3>
                    <p className="text-xs text-bone mb-4">Instantly link your external bank account securely via high-grade TLS encryption.</p>

                    <form onSubmit={handleAddSourceSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label>Bank Name</Label>
                        <Input 
                          placeholder="e.g. GTBank, Chase, Wells Fargo" 
                          value={newBankName} 
                          onChange={e => setNewBankName(e.target.value)} 
                          required 
                        />
                      </div>

                      <div className="space-y-1.5 font-mono">
                        <Label>Account Number</Label>
                        <Input 
                          type="password"
                          placeholder="e.g. 1012345678" 
                          maxLength={12}
                          value={newBankNum} 
                          onChange={e => setNewBankNum(e.target.value.replace(/\D/g, ""))} 
                          required 
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label>Account Holder Name</Label>
                        <Input 
                          value={newHolder} 
                          onChange={e => setNewHolder(e.target.value)} 
                          required 
                        />
                      </div>

                      <div className="pt-2 flex justify-end gap-2">
                        <Button variant="secondary" type="button" onClick={() => setShowAddModal(false)}>Cancel</Button>
                        <Button type="submit">Link Account</Button>
                      </div>
                    </form>
                  </Card>
                </div>
              )}
            </div>
          )}

          {tab === "notifications" && (
            <Card className="p-6 space-y-6">
              <h3 className="text-lg font-bold text-cream mb-4">
                Notification Preferences
              </h3>

              <div className="space-y-4">
                <div className="flex items-start justify-between border-b border-rule-soft pb-4">
                  <div>
                    <div className="font-bold text-cream">Investment Updates</div>
                    <div className="text-sm text-bone">
                      Receive notifications when your trades complete or change
                      status.
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      defaultChecked
                    />
                    <div className="w-11 h-6 bg-rule rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-lime"></div>
                  </label>
                </div>
                <div className="flex items-start justify-between border-b border-rule-soft pb-4">
                  <div>
                    <div className="font-bold text-cream">Security Alerts</div>
                    <div className="text-sm text-bone">
                      Get notified of suspicious logins or changes to your
                      account security.
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      defaultChecked
                      disabled
                    />
                    <div className="w-11 h-6 bg-lime rounded-full opacity-70 after:content-[''] after:absolute after:top-[2px] after:left-[calc(100%-22px)] after:bg-white after:rounded-full after:h-5 after:w-5"></div>
                  </label>
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-bold text-cream">Marketing Emails</div>
                    <div className="text-sm text-bone">
                      Receive newsletters, promotions, and feature
                      announcements.
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-rule rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-lime"></div>
                  </label>
                </div>
              </div>
            </Card>
          )}

          {tab === "appearance" && (
            <Card className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-cream mb-4">
                  Appearance
                </h3>
                <p className="text-sm text-bone mb-6">
                  Customize the visual theme of the application.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    onClick={() => setTheme("light")}
                    className={`p-4 rounded-3 text-left border transition-all ${theme === "light" ? "border-lime bg-lime/5" : "border-rule bg-bg-base hover:border-rule-strong"}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                        <Sun className="w-5 h-5 text-amber-500" />
                      </div>
                      {theme === "light" && (
                        <Check className="w-5 h-5 text-lime" />
                      )}
                    </div>
                    <div className="font-bold text-cream">Light</div>
                    <div className="text-xs text-bone mt-1">
                      Clean and bright
                    </div>
                  </button>

                  <button
                    onClick={() => setTheme("dark")}
                    className={`p-4 rounded-3 text-left border transition-all ${theme === "dark" ? "border-lime bg-lime/5" : "border-rule bg-bg-base hover:border-rule-strong"}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">
                        <Moon className="w-5 h-5 text-zinc-300" />
                      </div>
                      {theme === "dark" && (
                        <Check className="w-5 h-5 text-lime" />
                      )}
                    </div>
                    <div className="font-bold text-cream">Dark</div>
                    <div className="text-xs text-bone mt-1">
                      Easy on the eyes
                    </div>
                  </button>

                  <button
                    onClick={() => setTheme("system")}
                    className={`p-4 rounded-3 text-left border transition-all ${theme === "system" ? "border-lime bg-lime/5" : "border-rule bg-bg-base hover:border-rule-strong"}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-10 h-10 rounded-full bg-slate-200/20 flex items-center justify-center">
                        <Monitor className="w-5 h-5 text-slate-400" />
                      </div>
                      {theme === "system" && (
                        <Check className="w-5 h-5 text-lime" />
                      )}
                    </div>
                    <div className="font-bold text-cream">System</div>
                    <div className="text-xs text-bone mt-1">
                      Matches your device
                    </div>
                  </button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
