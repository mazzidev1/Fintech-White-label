import React, { useState, useEffect } from "react";
import { Card, Button, Chip } from "../components/ui";
import { useToast } from "../components/Toast";
import { BiometricModal } from "../components/BiometricModal";
import { DoodleCard } from "../components/DoodleCard";
import { Plus, Lock, CheckCircle, Smartphone } from "lucide-react";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowRightLeft,
  Send,
  Download,
  CreditCard,
  Building,
  TrendingUp,
  X,
  Star,
  Wallet,
  Landmark,
  ChevronDown
} from "lucide-react";
import { Link } from "react-router-dom";

const portfolioData = [
  { time: "1D", value: 38500 },
  { time: "1D", value: 39200 },
  { time: "1D", value: 38800 },
  { time: "1D", value: 40100 },
  { time: "1D", value: 39900 },
  { time: "1D", value: 41500 },
  { time: "1D", value: 42350.50 },
];

const COLORS = ["#F0B23E", "#D6FF3F", "#6BB6E8"];
const allocationData = [
  { name: "Stocks", value: 45 },
  { name: "Crypto", value: 35 },
  { name: "Cash", value: 20 },
];

const sparklineData = [10, 15, 13, 20, 18, 25, 23, 28, 25, 30];
const mapSparkline = (data: number[], color: string) =>
  data.map((v, i) => ({ val: v, name: i, color }));

export default function Dashboard() {
  const [showBanner, setShowBanner] = useState(true);
  const [timeTab, setTimeTab] = useState("1D");
  const [marketTab, setMarketTab] = useState("Stocks");
  const { showToast } = useToast();

  const [cards, setCards] = useState<any[]>([]);
  const [fiatBalance, setFiatBalance] = useState<number>(100000000.00);

  useEffect(() => {
    // 1. Retrieve Cards List
    const savedCards = localStorage.getItem("fintech_cards");
    if (savedCards) {
      try {
        setCards(JSON.parse(savedCards));
      } catch (e) {}
    } else {
      const defaultCards = [
        {
          id: "card-1",
          type: "physical",
          name: "Fintech Private Slate",
          brand: "VISA",
          number: "4521 8933 2194 4821",
          last4: "4821",
          expiry: "12/28",
          cvv: "842",
          isFrozen: false,
          fiatAccount: "USD",
          spendingLimit: 10000,
          spendingUsed: 1420.50,
          isOnlineEnabled: true,
          isInternationalEnabled: true,
          isAtmEnabled: true,
          design: "slate",
          status: "active"
        }
      ];
      localStorage.setItem("fintech_cards", JSON.stringify(defaultCards));
      setCards(defaultCards);
    }

    // 2. Retrieve Checking Cash Balance dynamically
    const savedAccs = localStorage.getItem("fintech_accounts");
    if (savedAccs) {
      try {
        const parsed = JSON.parse(savedAccs);
        const usdAcc = parsed.find((a: any) => a.currency === "USD");
        if (usdAcc) {
          setFiatBalance(usdAcc.balance);
        }
      } catch (e) {}
    }
  }, []);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto pb-24 lg:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-cream">
            Welcome back, John
          </h1>
          <p className="text-bone text-sm mt-1">
            Here's your total net worth at a glance · updated just now
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            to="/app/accounts"
            className="flex-1 sm:flex-none"
          >
            <Button variant="secondary" className="w-full">
              Add Money
            </Button>
          </Link>
          <Link to="/app/invest" className="flex-1 sm:flex-none">
            <Button className="w-full">Invest</Button>
          </Link>
        </div>
      </div>

      {/* Intro Banner */}
      {showBanner && (
        <div className="bg-lime-tint border border-lime-line rounded-3 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative">
          <button
            onClick={() => setShowBanner(false)}
            className="absolute top-3 right-3 text-lime hover:text-lime-soft"
          >
            <X className="w-4 h-4" />
          </button>
          <div>
            <h3 className="font-bold text-lime font-display">
              Unlock your Virtual Card
            </h3>
            <p className="text-sm text-lime/80 mt-1">
              Spend from any balance globally with 0% FX fees.
            </p>
          </div>
          <div className="flex items-center gap-3 sm:pr-6 w-full sm:w-auto">
            <Link to="/app/cards">
              <Button
                size="sm"
                className="bg-lime text-bg-base hover:bg-lime-soft"
              >
                Get Card Now
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Top Region */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Chart Card */}
        <DoodleCard className="lg:col-span-2 p-6 flex flex-col" pattern="dots">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <div className="text-sm text-bone mb-2">
                Total Net Worth
              </div>
              <div className="text-4xl sm:text-5xl font-display font-bold text-cream tabular-nums tracking-tight">
                $42,350.50
              </div>
              <div className="mt-3 inline-flex items-center gap-2">
                <Chip variant="success">+$1,240.20 / +3.01% today</Chip>
              </div>
            </div>
            <div className="flex bg-bg-elev p-1 rounded-pill border border-rule self-start w-full sm:w-auto overflow-x-auto">
              {["1D", "1W", "1M", "1Y", "All"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeTab(t)}
                  className={`px-4 py-1.5 rounded-pill text-xs font-bold transition-colors shrink-0 ${timeTab === t ? "bg-rule text-cream" : "text-bone hover:text-cream"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[240px] w-full mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={portfolioData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--color-lime)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-lime)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "var(--color-bg-elev)",
                    border: "1px solid var(--color-rule)",
                    borderRadius: "8px",
                  }}
                  itemStyle={{ color: "var(--color-cream)" }}
                  formatter={(value: number) => [
                    `$${value.toLocaleString()}`,
                    "Net Worth",
                  ]}
                  labelStyle={{ display: "none" }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--color-lime)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorValue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-auto">
            <QuickAction
              to="/app/accounts"
              icon={<Download className="w-5 h-5" />}
              label="Deposit"
              color="bg-lime/10 text-lime border-lime/20 hover:bg-lime/20"
            />
            <QuickAction
              to="/app/payments"
              icon={<Send className="w-5 h-5" />}
              label="Send"
              color="bg-info/10 text-info border-info/20 hover:bg-info/20"
            />
            <QuickAction
              to="/app/invest"
              icon={<TrendingUp className="w-5 h-5" />}
              label="Invest"
              color="bg-amber/10 text-amber border-amber/20 hover:bg-amber/20"
            />
            <QuickAction
              to="/app/accounts"
              icon={<ArrowRightLeft className="w-5 h-5" />}
              label="Exchange"
              color="bg-lime/10 text-lime border-lime/20 hover:bg-lime/20"
            />
            <QuickAction
              to="/app/cards"
              icon={<CreditCard className="w-5 h-5" />}
              label="Cards"
              color="bg-good/10 text-good border-good/20 hover:bg-good/20"
            />
            <QuickAction
              to="/app/payments"
              icon={<Building className="w-5 h-5" />}
              label="Bills"
              color="bg-rust/10 text-rust border-rust/20 hover:bg-rust/20"
            />
          </div>
        </DoodleCard>

        {/* Right Column Top */}
        <div className="space-y-6">
          <DoodleCard className="p-6" pattern="cross">
            <h3 className="text-sm font-medium text-bone mb-3">
              Available Spend Power
            </h3>
            <div className="text-3xl font-display font-medium text-cream tabular-nums mb-1">
              ${fiatBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-bone uppercase tracking-wider font-semibold font-mono">Cash Balance (USD Checkings)</div>
            <div className="mt-5 pt-5 border-t border-rule-soft space-y-4 font-sans text-left">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-semibold text-bone uppercase tracking-widest text-left font-display">
                  My Cards Deck ({cards.length})
                </h3>
                <Link to="/app/cards">
                  <span className="text-[10px] text-lime font-bold hover:underline flex items-center gap-1 cursor-pointer font-sans bg-lime/10 px-1.5 py-0.5 rounded">
                    + Create Card
                  </span>
                </Link>
              </div>

              {cards.length === 0 ? (
                <div className="p-4 text-center rounded bg-bg-elev/40 border border-rule/30 text-xs text-bone font-sans">
                  No active cards found. Link virtual card instantly!
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1 font-sans">
                  {cards.map((card: any) => (
                    <div 
                      key={card.id}
                      className="flex items-center justify-between p-3 rounded-2 border border-rule/60 bg-bg-elev/30 hover:border-rule transition-colors text-left"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* Miniature mockup */}
                        <div className={`w-10 h-6.5 rounded-1 flex items-center justify-center font-black text-[7px] select-none shrink-0 ${
                          card.design === "lime" ? "bg-lime text-bg-base font-bold" :
                          card.design === "gold" ? "bg-amber-400 text-black font-bold" :
                          card.design === "cyber" ? "bg-gradient-to-tr from-[#8a2387] to-[#f27121] text-white font-bold animate-pulse" : "bg-zinc-800 text-cream border border-zinc-700 font-bold"
                        }`}>
                          {card.brand === "VISA" ? "Visa" : "MCard"}
                        </div>

                        <div className="min-w-0">
                          <div className="text-xs font-bold text-cream truncate max-w-[125px]">
                            {card.name}
                          </div>
                          <div className="text-[10px] text-bone font-mono flex items-center gap-1 mt-0.5">
                            <span className="capitalize">{card.type}</span> · *{card.last4}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        {card.isFrozen ? (
                          <span className="text-[8px] bg-rust/10 text-rust border border-rust/35 px-1.5 py-0.5 rounded uppercase font-black tracking-wider shadow">Locked</span>
                        ) : (
                          <span className="text-[10px] text-lime font-mono font-bold">
                            ${(card.spendingLimit - card.spendingUsed).toLocaleString()} left
                          </span>
                        )}
                        <div className="text-[9px] text-bone font-semibold mt-0.5 font-mono">Linked: {card.fiatAccount}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/app/cards?action=create-virtual">
                    <Button variant="secondary" className="w-full h-10 p-1 text-[11px] font-black border-lime/30 text-lime bg-lime/5 flex items-center justify-center gap-2">
                       + Virtual
                    </Button>
                  </Link>
                  <Link to="/app/cards?action=order-physical">
                    <Button className="w-full h-10 p-1 text-[11px] font-black bg-lime text-bg-base hover:bg-lime-soft flex items-center justify-center gap-2">
                       Order Physical
                    </Button>
                  </Link>
                </div>
                <Link to="/app/cards" className="text-center">
                  <Button variant="secondary" className="w-full h-9 text-[11px] font-semibold text-bone py-1 hover:text-cream flex items-center justify-center gap-1">
                    Manage Limits & Rules →
                  </Button>
                </Link>
              </div>
            </div>
          </DoodleCard>

          {/* Allocation Donut */}
          <DoodleCard className="p-6" pattern="zigzag">
            <h3 className="font-display font-bold text-cream mb-6">
              Asset Allocation
            </h3>
            <div className="relative h-[200px] mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocationData}
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {allocationData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="text-xs text-bone font-medium">Total</div>
                <div className="text-xl font-display font-bold text-cream tabular-nums">
                  $42.3k
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-y-3 gap-x-2">
              {allocationData.map((item, i) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  ></div>
                  <div className="text-sm font-medium text-cream">
                    {item.name}
                  </div>
                  <div className="text-xs text-bone ml-auto">{item.value}%</div>
                </div>
              ))}
            </div>
          </DoodleCard>
        </div>
      </div>

      {/* Bottom Region */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          {/* Recent Activity */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-6">
            <h3 className="font-display font-bold text-cream text-lg">
              Recent activity
            </h3>
            <Link
              to="/app/transactions"
              className="text-sm text-lime hover:text-lime-soft font-medium"
            >
              See all
            </Link>
          </div>
          <div className="space-y-4">
            <ActivityRow
              icon={<CreditCard />}
              color="text-cream"
              bg="bg-cream/10"
              title="Uber Rides"
              sub="San Francisco · Card ending 4821"
              amount="-$24.50"
              amountClass="text-cream"
              subAmount="Completed"
              status="Completed"
            />
            <ActivityRow
              icon={<Download />}
              color="text-good"
              bg="bg-good/10"
              title="Salary Deposit"
              sub="Acme Corp LLC"
              amount="+$4,250.00"
              amountClass="text-good"
              subAmount="Success"
              status="Completed"
            />
            <ActivityRow
              icon={<ArrowUpRight />}
              color="text-lime"
              bg="bg-lime/10"
              title="Bought AAPL"
              sub="Market order · 10 Shares"
              amount="-$1,750.00"
              amountClass="text-cream"
              subAmount="+10 AAPL"
              status="Completed"
            />
            <ActivityRow
              icon={<Building />}
              color="text-info"
              bg="bg-info/10"
              title="Internet Bill"
              sub="Direct Debit"
              amount="-$85.00"
              amountClass="text-cream"
              subAmount="Auto-paid"
              status="Completed"
            />
            <ActivityRow
              icon={<Wallet />}
              color="text-amber"
              bg="bg-amber/10"
              title="Staking Reward"
              sub="Ethereum (ETH)"
              amount="+0.024 ETH"
              amountClass="text-amber"
              subAmount="Added to balance"
              status="Completed"
            />
            <ActivityRow
              icon={<Landmark />}
              color="text-info"
              bg="bg-info/10"
              title="Loan Disbursed"
              sub="Credit line advance"
              amount="+$5,000.00"
              amountClass="text-good"
              subAmount="Available"
              status="Completed"
              isLast
            />
          </div>
        </Card>
        </div>

        <div className="space-y-6 flex flex-col">
          {/* Markets snapshot */}
          <Card className="p-6 flex-1">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display font-bold text-cream text-lg">
                Explore Markets
              </h3>
              <Link
                to="/app/invest"
                className="text-sm text-lime hover:text-lime-soft font-medium"
              >
                View all
              </Link>
            </div>
            <div className="flex gap-4 border-b border-rule mb-4">
              {["Stocks", "Crypto", "Bonds"].map((t) => (
                <button
                  key={t}
                  onClick={() => setMarketTab(t)}
                  className={`text-sm font-medium pb-2 border-b-2 transition-colors ${marketTab === t ? "border-lime text-cream" : "border-transparent text-bone hover:text-cream"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {marketTab === "Stocks" && (
                <>
                  <MarketRow name="Apple Inc." ticker="AAPL" price="$175.24" change="+1.2%" isUp={true} spark={sparklineData} />
                  <MarketRow name="Tesla" ticker="TSLA" price="$210.45" change="-2.4%" isUp={false} spark={sparklineData} />
                  <MarketRow name="S&P 500 ETF" ticker="VOO" price="$440.10" change="+0.8%" isUp={true} spark={sparklineData} />
                </>
              )}
              {marketTab === "Crypto" && (
                <>
                  <MarketRow name="Bitcoin" ticker="BTC" price="$64,200" change="+4.2%" isUp={true} spark={sparklineData} />
                  <MarketRow name="Ethereum" ticker="ETH" price="$3,450" change="+2.1%" isUp={true} spark={sparklineData} />
                  <MarketRow name="Solana" ticker="SOL" price="$142.00" change="+12.4%" isUp={true} spark={sparklineData} />
                </>
              )}
               {marketTab === "Bonds" && (
                <>
                  <MarketRow name="US Treasury 10Y" ticker="US10Y" price="4.25%" change="+0.05" isUp={true} spark={sparklineData} />
                  <MarketRow name="US Treasury 2Y" ticker="US2Y" price="4.60%" change="-0.02" isUp={false} spark={sparklineData} />
                </>
              )}
            </div>
          </Card>

          {/* Watchlist */}
          <Card className="p-6">
            <h3 className="font-display font-bold text-cream text-lg mb-4">
              Your Watchlist
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <WatchlistCard ticker="AAPL" price="$175.24" change="+1.20%" isUp={true} />
              <WatchlistCard ticker="BTC" price="$64.2k" change="+4.20%" isUp={true} />
              <WatchlistCard ticker="NVDA" price="$840.50" change="-0.50%" isUp={false} />
              <WatchlistCard ticker="ETH" price="$3,450" change="+2.10%" isUp={true} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function QuickAction({
  icon,
  label,
  color,
  to,
}: {
  icon: React.ReactNode;
  label: string;
  color: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className={`flex flex-col items-center justify-center p-3 rounded-3 border transition-colors ${color} gap-2`}
    >
      {icon}
      <span className="text-xs font-bold text-cream">{label}</span>
    </Link>
  );
}

function ActivityRow({
  icon,
  color,
  bg,
  title,
  sub,
  amount,
  subAmount,
  amountClass,
  isLast,
}: any) {
  return (
    <div
      className={`flex justify-between items-center group ${isLast ? "" : "border-b border-rule/50 pb-4"}`}
    >
      <div className="flex gap-3 items-center">
        <div
          className={`w-10 h-10 rounded-pill flex items-center justify-center ${bg} ${color} shrink-0`}
        >
          {icon}
        </div>
        <div>
          <div className="text-sm font-medium text-cream">{title}</div>
          <div className="text-xs text-bone">{sub}</div>
        </div>
      </div>
      <div className="text-right">
        <div className={`text-sm font-mono font-medium ${amountClass}`}>
          {amount}
        </div>
        <div className="text-xs text-bone font-mono flex items-center justify-end gap-2">
          {subAmount}
        </div>
      </div>
    </div>
  );
}

function MarketRow({ name, ticker, price, change, isUp, spark }: any) {
  return (
    <div className="flex items-center justify-between p-2 hover:bg-rule-soft rounded-2 transition-colors cursor-pointer group">
      <div className="flex items-center gap-3 w-2/5 sm:w-1/3">
        <div className="w-8 h-8 rounded-pill bg-bg-elev border border-rule flex items-center justify-center font-bold text-xs shrink-0">
          {ticker[0]}
        </div>
        <div className="overflow-hidden">
          <div className="text-sm font-medium text-cream truncate">{name}</div>
          <div className="text-xs text-bone font-mono">{ticker}</div>
        </div>
      </div>
      <div className="w-20 h-8 hidden sm:block">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={mapSparkline(
              spark,
              isUp ? "var(--color-good)" : "var(--color-bad)",
            )}
          >
            <Area
              type="monotone"
              dataKey="val"
              stroke={isUp ? "var(--color-good)" : "var(--color-bad)"}
              strokeWidth={1.5}
              fill="transparent"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="text-right w-2/5 sm:w-1/3">
        <div className="text-sm font-mono text-cream">{price}</div>
        <div
          className={`text-xs font-mono font-medium ${isUp ? "text-good" : "text-bad"}`}
        >
          {change}
        </div>
      </div>
      <div className="w-16 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <Link to="/app/invest">
          <Button variant="secondary" size="sm" className="h-7 text-xs px-2">
            View
          </Button>
        </Link>
      </div>
    </div>
  );
}

function WatchlistCard({ ticker, price, change, isUp }: any) {
  return (
    <div className="p-3 border border-rule rounded-2 bg-bg-elev hover:border-rule-strong transition-colors cursor-pointer flex flex-col gap-2 relative group">
      <Star className="w-4 h-4 text-lime absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-pill bg-bg-base border border-rule flex items-center justify-center font-bold text-[10px]">
          {ticker[0]}
        </div>
        <div className="text-sm font-bold text-cream">{ticker}</div>
      </div>
      <div className="mt-1">
        <div className="text-sm font-mono text-cream">{price}</div>
        <div
          className={`text-xs font-mono font-medium ${isUp ? "text-good" : "text-bad"}`}
        >
          {change}
        </div>
      </div>
    </div>
  );
}
