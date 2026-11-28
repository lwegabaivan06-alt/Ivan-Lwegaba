import React, { useState } from 'react';
import { useApp, TimePeriodFilter } from '../context/AppContext';
import { formatUGX, formatCurrency, formatDate } from '../utils/formatters';
import { SalesChart } from './SalesChart';
import { MilestoneNotificationBanner } from './MilestoneNotificationBanner';
import { MilestoneThresholdConfigModal } from './MilestoneThresholdConfigModal';
import {
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Smartphone,
  CreditCard,
  PlusCircle,
  ExternalLink,
  Zap,
  Coins,
  ShieldCheck,
  Sparkles,
  Building,
} from 'lucide-react';

export const OverviewView: React.FC = () => {
  const {
    investments,
    salesRecords,
    transactions,
    simCards,
    displayCurrency,
    timePeriod,
    setTimePeriod,
    setActiveTab,
    simulateNewSale,
    openReceipt,
    totalCryptoValueUSD,
    totalCryptoValueUGX,
    aiEngineState,
    lastCryptoTick,
    startDepositFlow,
    creatorVirtualAccount,
  } = useApp();

  const [isMilestoneConfigOpen, setIsMilestoneConfigOpen] = useState<boolean>(false);

  // Filter sales by timePeriod
  const now = new Date();
  const filteredSales = salesRecords.filter((s) => {
    if (timePeriod === 'all') return true;
    const saleDate = new Date(s.timestamp);
    const diffDays = (now.getTime() - saleDate.getTime()) / (1000 * 3600 * 24);
    if (timePeriod === 'today') return diffDays <= 1;
    if (timePeriod === '7d') return diffDays <= 7;
    if (timePeriod === '30d') return diffDays <= 30;
    if (timePeriod === '90d') return diffDays <= 90;
    if (timePeriod === '1y') return diffDays <= 365;
    return true;
  });

  const totalSalesUGX = filteredSales.reduce((acc, curr) => acc + curr.grossSalesUGX, 0);
  const totalPeriodProfitUGX = filteredSales.reduce((acc, curr) => acc + curr.netProfitUGX, 0);
  const totalInvestedUGX = investments.reduce((acc, curr) => acc + curr.principalUGX, 0);
  const totalWithdrawableProfitUGX = investments.reduce(
    (acc, curr) => acc + curr.withdrawableProfitUGX,
    0
  );
  const combinedSimBalanceUGX = simCards.reduce((acc, curr) => acc + curr.balanceUGX, 0);

  const timePeriodLabels: { id: TimePeriodFilter; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: '7d', label: 'Last 7 Days' },
    { id: '30d', label: '30 Days' },
    { id: '90d', label: '90 Days' },
    { id: '1y', label: '1 Year' },
    { id: 'all', label: 'All Time' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Period Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Investment & Sales Terminal
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time profit yield across MTN MoMo, Airtel Money & Mastercard SIM rails
          </p>
        </div>

        {/* Time period segmented control */}
        <div className="flex items-center gap-1 p-1 bg-neutral-900 border border-neutral-800 rounded-lg">
          {timePeriodLabels.map((p) => {
            const isActive = timePeriod === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setTimePeriod(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-neutral-800 text-amber-400 font-semibold shadow-xs'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Milestone Alerts & Performance Highlights Banner */}
      <MilestoneNotificationBanner onOpenSettings={() => setIsMilestoneConfigOpen(true)} />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Portfolio Principal */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span>Active Invested Principal</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            {formatCurrency(totalInvestedUGX, displayCurrency)}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-1">
            {formatUGX(totalInvestedUGX)} across {investments.length} portfolios
          </div>
        </div>

        {/* Card 2: Total Sales Turnover (Period Filtered) */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span>Sales Turnover ({timePeriod})</span>
            <DollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            {formatCurrency(totalSalesUGX, displayCurrency)}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-1">
            {filteredSales.length} verified merchant sales settled
          </div>
        </div>

        {/* Card 3: Withdrawable Net Profit */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span>Available Profit to Cash Out</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums">
            {formatCurrency(totalWithdrawableProfitUGX, displayCurrency)}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-1 flex items-center justify-between">
            <span>{formatUGX(totalWithdrawableProfitUGX)}</span>
            <button
              onClick={() => setActiveTab('profits')}
              className="text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2"
            >
              Cash Out →
            </button>
          </div>
        </div>

        {/* Card 4: SIM & Mastercard Wallet Balance */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span>SIM & Card Liquidity</span>
            <CreditCard className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            {formatCurrency(combinedSimBalanceUGX, displayCurrency)}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-1 flex items-center gap-1.5">
            <span>MTN MoMo + Airtel Money</span>
          </div>
        </div>

        {/* Card 5: AI Crypto Vault (Live proof of crypto trading) */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span className="flex items-center gap-1.5">
              <span>AI Crypto Vault</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-amber-400 tabular-nums">
            ${totalCryptoValueUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-1 flex items-center justify-between">
            <span>{aiEngineState.winRatePct}% Win Rate</span>
            <button
              onClick={() => setActiveTab('trading')}
              className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-2"
            >
              Live Session →
            </button>
          </div>
        </div>
      </div>

      {/* Authorized Payment Rails & Direct Access Notice Strip */}
      <div className="p-3 bg-neutral-900/90 border border-neutral-800 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-neutral-300 font-medium">
            Authorized Direct Payment Rails:
          </span>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="px-2 py-0.5 rounded bg-amber-400/10 text-amber-400 border border-amber-400/20 font-bold">
              MTN: 0780432933
            </span>
            <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 font-bold">
              Airtel: 0705715833
            </span>
            <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
              Mastercard: 5316922691876539
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-400">
          <span>Min. Deposit: <strong className="text-emerald-400">$5.00</strong></span>
          <span className="text-neutral-600">·</span>
          <span>Weekly Yield: <strong className="text-amber-400">10% / week</strong></span>
        </div>
      </div>

      {/* Creator Master Virtual Account Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-neutral-900 via-neutral-900 to-amber-950/40 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-neutral-950 flex items-center justify-center font-black text-sm shrink-0 shadow-sm">
            <Building className="w-5 h-5 text-neutral-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono text-amber-400 uppercase tracking-wider">
                Creator Master Treasury Account
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] text-emerald-400 font-mono">Monitoring Incoming Deposits</span>
            </div>
            <div className="text-sm font-semibold text-white mt-0.5">
              Available Virtual Cash: <span className="font-mono text-amber-400 font-bold">{formatUGX(creatorVirtualAccount.virtualBalanceUGX)}</span> ({formatCurrency(creatorVirtualAccount.virtualBalanceUGX, displayCurrency)})
            </div>
            <div className="text-[11px] text-neutral-400 font-mono">
              Direct Destination: Personal MTN Mobile Money (<span className="text-white font-semibold">0780432933</span>)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('virtual_account')}
            className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
          >
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Withdraw Cash to 0780432933</span>
          </button>
        </div>
      </div>

      {/* Quick Action Strip */}
      <div className="p-3 bg-neutral-900/60 border border-neutral-800 rounded-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-neutral-400 font-medium">Quick Terminals:</span>
          <button
            onClick={startDepositFlow}
            className="px-3 py-1.5 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap active:scale-95"
            title="Tapping deposit directs you to verify your PIN code"
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            Deposit from $5
          </button>
          <button
            onClick={() => setActiveTab('virtual_account')}
            className="px-3 py-1.5 text-xs font-semibold text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Building className="w-3.5 h-3.5 text-amber-400" />
            <span>Creator Treasury</span>
          </button>
          <button
            onClick={() => setActiveTab('trading')}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>AI Crypto Trading</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </button>
          <button
            onClick={() => setActiveTab('investments')}
            className="px-3 py-1.5 text-xs font-medium text-white bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
            Invest Capital
          </button>
          <button
            onClick={() => setActiveTab('profits')}
            className="px-3 py-1.5 text-xs font-medium text-white bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
            Withdraw 10% Profits
          </button>
        </div>

        <button
          onClick={simulateNewSale}
          className="px-3 py-1.5 text-xs font-medium text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          title="Simulate incoming real-time merchant sale"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Simulate Live Merchant Sale (+Profit)</span>
        </button>
      </div>

      {/* Main Section Grid: Sales Performance Chart + Active Investments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Sales & Profit Chart */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-neutral-900 border border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Sales Volume vs Profit Accrual
              </h2>
              <p className="text-xs text-neutral-400">
                Period view: {timePeriod.toUpperCase()} · Net margin yield:{' '}
                {totalSalesUGX > 0
                  ? `${Math.round((totalPeriodProfitUGX / totalSalesUGX) * 100)}%`
                  : '14%'}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('sales')}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium"
            >
              Full Sales Log <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <div className="py-4">
            <SalesChart sales={filteredSales} period={timePeriod} />
          </div>

          <div className="pt-3 border-t border-neutral-800/80 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-[11px] text-neutral-400">Period Turnover</div>
              <div className="text-sm font-bold font-mono text-white tabular-nums">
                {formatCurrency(totalSalesUGX, displayCurrency)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-neutral-400">Net Period Profit</div>
              <div className="text-sm font-bold font-mono text-amber-400 tabular-nums">
                {formatCurrency(totalPeriodProfitUGX, displayCurrency)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-neutral-400">Transactions Count</div>
              <div className="text-sm font-bold font-mono text-white tabular-nums">
                {filteredSales.length} Orders
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Active Investment Allocations */}
        <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div>
              <h2 className="text-sm font-semibold text-white">Active Portfolios</h2>
              <p className="text-xs text-neutral-400">Linked sales operations</p>
            </div>
            <button
              onClick={() => setActiveTab('investments')}
              className="text-xs text-neutral-400 hover:text-white"
            >
              View All ({investments.length})
            </button>
          </div>

          <div className="space-y-3">
            {investments.slice(0, 3).map((inv) => (
              <div
                key={inv.id}
                className="p-3 rounded-lg bg-neutral-950/70 border border-neutral-800/80 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-white line-clamp-1">
                      {inv.planTitle}
                    </h3>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      {inv.simCardUsed}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-sm shrink-0">
                    Active
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs pt-1 border-t border-neutral-850">
                  <span className="text-neutral-400 text-[11px]">Invested:</span>
                  <span className="font-mono font-medium text-neutral-200 tabular-nums">
                    {formatCurrency(inv.principalUGX, displayCurrency)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-neutral-400 text-[11px]">Withdrawable Profit:</span>
                  <span className="font-mono font-bold text-amber-400 tabular-nums">
                    {formatCurrency(inv.withdrawableProfitUGX, displayCurrency)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setActiveTab('investments')}
            className="w-full py-2 text-xs font-semibold text-neutral-200 bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-lg transition-colors text-center"
          >
            Explore & Invest in New Campaigns
          </button>
        </div>
      </div>

      {/* Recent Transactions & SIM Rails */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Transactions Ledger */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div>
              <h2 className="text-sm font-semibold text-white">Recent Transactions</h2>
              <p className="text-xs text-neutral-400">
                Deposits, profit cash-outs & settlements
              </p>
            </div>
            <span className="text-xs text-neutral-400 font-mono">
              {transactions.length} Records
            </span>
          </div>

          <div className="divide-y divide-neutral-800/60 mt-2">
            {transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                onClick={() => openReceipt(tx)}
                className="py-3 flex items-center justify-between gap-4 hover:bg-neutral-850/50 px-2 rounded-lg cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-neutral-300 group-hover:text-amber-400 transition-colors">
                    {tx.type === 'DEPOSIT' ? (
                      <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                    ) : tx.type === 'PROFIT_WITHDRAWAL' ? (
                      <ArrowUpRight className="w-4 h-4 text-amber-400" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-cyan-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-medium text-white">{tx.title}</h3>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      {tx.destinationDetails} · {formatDate(tx.timestamp)}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-xs font-mono font-semibold tabular-nums ${
                      tx.type === 'DEPOSIT'
                        ? 'text-emerald-400'
                        : tx.type === 'PROFIT_WITHDRAWAL'
                        ? 'text-amber-400'
                        : 'text-white'
                    }`}
                  >
                    {tx.type === 'DEPOSIT' ? '+' : tx.type === 'PROFIT_WITHDRAWAL' ? '-' : ''}
                    {formatCurrency(tx.amountUGX, displayCurrency)}
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {tx.referenceCode}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: SIM Cards & Mastercard status */}
        <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div>
              <h2 className="text-sm font-semibold text-white">SIM & Card Status</h2>
              <p className="text-xs text-neutral-400">Mastercard & Mobile Wallets</p>
            </div>
            <button
              onClick={() => setActiveTab('cards')}
              className="text-xs text-amber-400 hover:text-amber-300 font-medium"
            >
              Manage →
            </button>
          </div>

          <div className="space-y-3">
            {simCards.map((sim) => (
              <div
                key={sim.id}
                className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                      sim.carrier === 'MTN'
                        ? 'bg-amber-400 text-neutral-950'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {sim.carrier === 'MTN' ? 'MTN' : 'AIR'}
                  </div>
                  <div>
                    <h3 className="text-xs font-medium text-white">{sim.simNumber}</h3>
                    <p className="text-[10px] text-neutral-400 font-mono">
                      USSD: {sim.ussdCode} · {sim.mastercard ? 'Mastercard Linked' : 'SIM Wallet'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-mono font-bold text-white tabular-nums">
                    {formatCurrency(sim.balanceUGX, displayCurrency)}
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono">Verified Active</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-neutral-950/80 border border-neutral-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-neutral-300">
              <CreditCard className="w-4 h-4 text-purple-400" />
              <div>
                <span className="font-semibold text-white">Direct Mastercard</span>
                <span className="block font-mono text-[11px] text-amber-400">5316922691876539</span>
              </div>
            </div>
            <span className="text-emerald-400 font-mono text-[11px]">10% Weekly Protected</span>
          </div>
        </div>
      </div>

      {/* Threshold Configuration Modal */}
      <MilestoneThresholdConfigModal
        isOpen={isMilestoneConfigOpen}
        onClose={() => setIsMilestoneConfigOpen(false)}
      />
    </div>
  );
};
