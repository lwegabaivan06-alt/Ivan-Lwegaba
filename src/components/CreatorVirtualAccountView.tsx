import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PaymentChannel } from '../types';
import { formatUGX, formatCurrency, formatDate } from '../utils/formatters';
import {
  Wallet,
  ArrowUpRight,
  Smartphone,
  CreditCard,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  Users,
  Activity,
  Zap,
  Building,
  ArrowDownLeft,
  Sparkles,
  ExternalLink,
  DollarSign,
  Layers,
  Lock,
} from 'lucide-react';

export const CreatorVirtualAccountView: React.FC = () => {
  const {
    creatorVirtualAccount,
    monitoredDeposits,
    withdrawFromVirtualAccount,
    simulateIncomingUserDeposit,
    isLiveDepositFeedActive,
    setIsLiveDepositFeedActive,
    displayCurrency,
    openReceipt,
  } = useApp();

  // Withdraw state
  const [withdrawAmountUGX, setWithdrawAmountUGX] = useState<number>(
    creatorVirtualAccount.virtualBalanceUGX
  );
  const [isProcessingWithdraw, setIsProcessingWithdraw] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [filterChannel, setFilterChannel] = useState<'ALL' | PaymentChannel>('ALL');

  const availableBalance = creatorVirtualAccount.virtualBalanceUGX;

  // Filtered deposits
  const filteredDeposits = monitoredDeposits.filter((dep) => {
    if (filterChannel === 'ALL') return true;
    return dep.channel === filterChannel;
  });

  // Calculate statistics across monitored deposits
  const totalMtnDepositsUGX = monitoredDeposits
    .filter((d) => d.channel === 'MTN_MOMO')
    .reduce((acc, curr) => acc + curr.amountUGX, 0);

  const totalAirtelDepositsUGX = monitoredDeposits
    .filter((d) => d.channel === 'AIRTEL_MONEY')
    .reduce((acc, curr) => acc + curr.amountUGX, 0);

  const totalMastercardDepositsUGX = monitoredDeposits
    .filter((d) => d.channel === 'MASTERCARD')
    .reduce((acc, curr) => acc + curr.amountUGX, 0);

  // Set quick percentage amounts
  const handleSetPercentage = (pct: number) => {
    const calculated = Math.round((availableBalance * pct) / 100);
    setWithdrawAmountUGX(calculated);
  };

  // Direct 1-tap Cash Out to Creator's personal Mobile Money (0780432933)
  const handleExecuteWithdraw = async () => {
    if (withdrawAmountUGX <= 0) {
      alert('Please enter a valid cash amount to withdraw.');
      return;
    }

    if (withdrawAmountUGX > availableBalance) {
      alert('Withdrawal amount exceeds available virtual account cash balance.');
      return;
    }

    setIsProcessingWithdraw(true);
    setSuccessMessage(null);

    try {
      // Simulate rapid carrier network routing to 0780432933
      setTimeout(async () => {
        const result = await withdrawFromVirtualAccount(withdrawAmountUGX);
        setIsProcessingWithdraw(false);
        setSuccessMessage(
          `Successfully transferred ${formatUGX(
            withdrawAmountUGX
          )} from your Virtual Account directly to your Personal MTN Mobile Money (${creatorVirtualAccount.personalMomoNumber})!`
        );
        // Reset input to remaining balance
        setWithdrawAmountUGX(Math.max(0, availableBalance - withdrawAmountUGX));
        // Open receipt modal for full official proof
        openReceipt(result.tx);
      }, 700);
    } catch (err: any) {
      setIsProcessingWithdraw(false);
      alert(err.message || 'Failed to complete cash withdrawal.');
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-400 text-neutral-950">
              CREATOR MASTER SUITE
            </span>
            <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-mono">
              <span className={`w-2 h-2 rounded-full ${isLiveDepositFeedActive ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-500'}`} />
              {isLiveDepositFeedActive ? 'Auto-Deposit Inflow Stream Active' : 'Live Inflow Stream Paused'}
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white mt-1">
            Creator Virtual Treasury & Other Users' Deposits Monitor
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            All other users' deposits land directly into this virtual account float. Withdraw cash directly to your personal MTN account (<strong className="text-amber-400 font-mono">0780432933</strong>) with 1 tap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Live Auto-Stream Toggle */}
          <button
            onClick={() => setIsLiveDepositFeedActive(!isLiveDepositFeedActive)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 ${
              isLiveDepositFeedActive
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
            }`}
            title="Toggle automatic inflow of deposits from other users"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Auto-Stream: {isLiveDepositFeedActive ? 'ON' : 'OFF'}</span>
          </button>

          {/* Quick Manual Simulation */}
          <button
            onClick={() => simulateIncomingUserDeposit()}
            className="px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:text-white bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-lg transition-colors flex items-center gap-1.5"
            title="Simulate a new deposit arriving from another platform user right now"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>+ Simulate User Deposit</span>
          </button>
        </div>
      </div>

      {/* Visual Deposit Routing Pipeline: Explaining how other users' deposits go to virtual account */}
      <div className="p-4 rounded-2xl bg-neutral-900/90 border border-amber-500/30 relative overflow-hidden shadow-sm">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Step 1: Other Users Deposit */}
          <div className="flex-1 p-3.5 rounded-xl bg-neutral-950/80 border border-neutral-800 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
                <Users className="w-3 h-3" />
                1. Other Users Deposit
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">10% Weekly ROI</span>
            </div>
            <div className="text-xs font-bold text-white">Platform Customers Funding</div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Deposits arrive via authorized payment rails: MTN (<span className="text-neutral-200 font-mono">0780432933</span>), Airtel (<span className="text-neutral-200 font-mono">0705715833</span>), or Mastercard (<span className="text-neutral-200 font-mono">5316922691876539</span>).
            </p>
          </div>

          {/* Arrow Separator */}
          <div className="hidden lg:flex items-center justify-center shrink-0 text-amber-400">
            <ArrowUpRight className="w-5 h-5 rotate-45 stroke-[2.5]" />
          </div>

          {/* Step 2: Virtual Account Pool */}
          <div className="flex-1 p-3.5 rounded-xl bg-neutral-950/80 border border-amber-500/40 space-y-1 ring-1 ring-amber-500/20">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
                <Wallet className="w-3 h-3 text-amber-400" />
                2. Goes to Virtual Account
              </span>
              <span className="px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-300 font-mono text-[9px] font-bold">
                PLATFORM TREASURY
              </span>
            </div>
            <div className="text-xs font-bold text-white">All Deposited Float Centralized Here</div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Every deposit made by other users credits directly to your <strong className="text-amber-300">Creator Virtual Account balance</strong> in real time.
            </p>
          </div>

          {/* Arrow Separator */}
          <div className="hidden lg:flex items-center justify-center shrink-0 text-emerald-400">
            <ArrowUpRight className="w-5 h-5 rotate-45 stroke-[2.5]" />
          </div>

          {/* Step 3: Payout to Personal Account */}
          <div className="flex-1 p-3.5 rounded-xl bg-neutral-950/80 border border-neutral-800 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
                <Smartphone className="w-3 h-3 text-emerald-400" />
                3. Cash Out to Personal MoMo
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">Instant Clearing</span>
            </div>
            <div className="text-xs font-bold text-white">Direct Transfer to 0780432933</div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Tap <strong className="text-white">"Withdraw Cash"</strong> below to confirm instant transfer from the virtual account directly to your personal MTN account.
            </p>
          </div>
        </div>

        {/* Quick Simulator Buttons for other users depositing */}
        <div className="mt-3 pt-3 border-t border-neutral-800/80 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-neutral-400 font-medium text-[11px]">Test other users depositing to Virtual Account:</span>
          <button
            onClick={() => simulateIncomingUserDeposit({ name: 'Kato Ronald', phone: '+256 772 ••• 419', ch: 'MTN_MOMO', amountUSD: 25 })}
            className="px-2.5 py-1 rounded bg-neutral-850 hover:bg-neutral-800 border border-neutral-750 text-amber-300 text-[11px] font-mono transition-colors"
          >
            +$25 Kato R. (MTN)
          </button>
          <button
            onClick={() => simulateIncomingUserDeposit({ name: 'Sarah Nalubega', phone: '+256 705 ••• 881', ch: 'AIRTEL_MONEY', amountUSD: 50 })}
            className="px-2.5 py-1 rounded bg-neutral-850 hover:bg-neutral-800 border border-neutral-750 text-red-300 text-[11px] font-mono transition-colors"
          >
            +$50 Sarah N. (Airtel)
          </button>
          <button
            onClick={() => simulateIncomingUserDeposit({ name: 'David Mukasa', phone: '+256 782 ••• 394', ch: 'MASTERCARD', amountUSD: 100 })}
            className="px-2.5 py-1 rounded bg-neutral-850 hover:bg-neutral-800 border border-neutral-750 text-purple-300 text-[11px] font-mono transition-colors"
          >
            +$100 David M. (Card)
          </button>
          <button
            onClick={() => simulateIncomingUserDeposit({ name: 'Grace Namatovu', phone: '+256 701 ••• 618', ch: 'MTN_MOMO', amountUSD: 250 })}
            className="px-2.5 py-1 rounded bg-neutral-850 hover:bg-neutral-800 border border-neutral-750 text-emerald-300 text-[11px] font-mono transition-colors"
          >
            +$250 Grace N. (MTN)
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-start gap-3 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-bold text-sm text-white">Direct Transfer Completed</h4>
            <p className="mt-0.5 text-emerald-300">{successMessage}</p>
            <div className="mt-2 text-[11px] font-mono text-emerald-400 flex items-center gap-3">
              <span>Destination: 0780432933 (MTN MoMo)</span>
              <span>·</span>
              <span>Status: Settled Instantly</span>
            </div>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-400 hover:text-emerald-200 text-xs font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Treasury Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Available Virtual Cash */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-950 border border-amber-500/30 relative overflow-hidden shadow-lg shadow-amber-500/5">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
            <span className="font-medium text-amber-300/90 uppercase tracking-wider text-[10px]">
              Available Virtual Cash
            </span>
            <Wallet className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white tabular-nums">
            {formatCurrency(creatorVirtualAccount.virtualBalanceUGX, displayCurrency)}
          </div>
          <div className="text-xs font-mono text-amber-400/90 mt-1 font-semibold">
            {formatUGX(creatorVirtualAccount.virtualBalanceUGX)}
          </div>
          <div className="text-[11px] text-neutral-400 mt-2 pt-2 border-t border-neutral-800 flex items-center justify-between">
            <span>Ready for Direct Payout</span>
            <span className="text-emerald-400 font-bold">100% Liquid</span>
          </div>
        </div>

        {/* Card 2: Personal Payout Destination */}
        <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 relative">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
            <span className="font-medium uppercase tracking-wider text-[10px]">
              Personal Mobile Money
            </span>
            <Smartphone className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            {creatorVirtualAccount.personalMomoNumber}
          </div>
          <div className="text-xs font-mono text-neutral-300 mt-1 flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-400 text-[10px] font-bold">
              MTN MoMo
            </span>
            <span>{creatorVirtualAccount.creatorName}</span>
          </div>
          <div className="text-[11px] text-neutral-400 mt-2 pt-2 border-t border-neutral-800 flex items-center justify-between">
            <span>Direct Rail Status</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Target
            </span>
          </div>
        </div>

        {/* Card 3: Total Withdrawn to Personal Account */}
        <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
            <span className="font-medium uppercase tracking-wider text-[10px]">
              Total Cashed Out
            </span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums">
            {formatCurrency(creatorVirtualAccount.totalWithdrawnToPersonalUGX, displayCurrency)}
          </div>
          <div className="text-xs font-mono text-neutral-400 mt-1">
            {formatUGX(creatorVirtualAccount.totalWithdrawnToPersonalUGX)}
          </div>
          <div className="text-[11px] text-neutral-400 mt-2 pt-2 border-t border-neutral-800 flex items-center justify-between">
            <span>Last Cash Out</span>
            <span className="text-neutral-300 font-mono">
              {creatorVirtualAccount.lastPayoutTimestamp || 'Today'}
            </span>
          </div>
        </div>

        {/* Card 4: Total Monitored Deposits Pool */}
        <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
            <span className="font-medium uppercase tracking-wider text-[10px]">
              Total Deposits Monitored
            </span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold font-mono text-purple-300 tabular-nums">
            {formatCurrency(creatorVirtualAccount.totalDepositsMonitoredUGX, displayCurrency)}
          </div>
          <div className="text-xs font-mono text-neutral-400 mt-1">
            {formatUGX(creatorVirtualAccount.totalDepositsMonitoredUGX)}
          </div>
          <div className="text-[11px] text-neutral-400 mt-2 pt-2 border-t border-neutral-800 flex items-center justify-between">
            <span>Active Depositors</span>
            <span className="text-amber-400 font-bold font-mono">
              {creatorVirtualAccount.activeDepositorsCount} Customers
            </span>
          </div>
        </div>
      </div>

      {/* Main Action Hub: 1-Tap "Withdraw Cash" Section */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-amber-500/40 relative shadow-xl overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                Transfer Cash to Personal Account (0780432933)
              </h2>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Move money from your creator virtual treasury directly into your personal MTN Mobile Money number{' '}
              <strong className="text-amber-400 font-mono">0780432933</strong>. Tap the button below to confirm the instant transfer.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <div className="px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center gap-2">
                <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-neutral-400">Target SIM:</span>
                <span className="text-white font-mono font-bold">0780432933</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-neutral-400">Network:</span>
                <span className="text-white font-semibold">MTN Uganda Instant Float</span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-neutral-400">Transfer Fee:</span>
                <span className="text-emerald-400 font-bold font-mono">0 UGX (Zero Fee)</span>
              </div>
            </div>
          </div>

          {/* Quick Cash-Out Controller */}
          <div className="w-full lg:w-96 p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                <span>Amount to Transfer:</span>
                <span className="font-mono text-amber-400 font-bold">
                  Avail: {formatUGX(availableBalance)}
                </span>
              </div>

              <div className="relative">
                <input
                  type="number"
                  value={withdrawAmountUGX || ''}
                  onChange={(e) => setWithdrawAmountUGX(Number(e.target.value))}
                  placeholder="Enter UGX amount"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-neutral-900 border border-neutral-750 font-mono font-bold text-white text-base focus:outline-none focus:border-amber-400 transition-colors"
                />
                <span className="absolute right-3.5 top-3 text-xs font-mono font-bold text-neutral-400">
                  UGX
                </span>
              </div>
            </div>

            {/* Quick Percentage Presets */}
            <div className="grid grid-cols-4 gap-1.5 text-xs font-mono">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleSetPercentage(pct)}
                  className={`py-1.5 px-2 rounded-md font-semibold transition-colors ${
                    withdrawAmountUGX === Math.round((availableBalance * pct) / 100)
                      ? 'bg-amber-400 text-neutral-950'
                      : 'bg-neutral-850 hover:bg-neutral-800 text-neutral-300'
                  }`}
                >
                  {pct === 100 ? 'All Cash' : `${pct}%`}
                </button>
              ))}
            </div>

            {/* Prominent 1-Tap "Withdraw Cash" CTA */}
            <button
              onClick={handleExecuteWithdraw}
              disabled={isProcessingWithdraw || availableBalance <= 0 || withdrawAmountUGX <= 0}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg ${
                isProcessingWithdraw
                  ? 'bg-amber-600 text-white cursor-wait opacity-80'
                  : availableBalance <= 0 || withdrawAmountUGX <= 0
                  ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-neutral-950 shadow-amber-500/20 active:scale-[0.98]'
              }`}
            >
              {isProcessingWithdraw ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-neutral-950" />
                  <span>Transferring to 0780432933...</span>
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                  <span className="text-base tracking-tight">Withdraw Cash</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-neutral-400">
              Direct transfer confirmation to <span className="text-amber-400 font-mono font-semibold">0780432933</span> with immediate receipt.
            </p>
          </div>
        </div>
      </div>

      {/* Breakdown by Payment Channel Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* MTN MoMo Rail */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 font-bold">
              MTN
            </div>
            <div>
              <div className="text-xs text-neutral-400 font-medium">MTN Master Rail</div>
              <div className="text-sm font-bold font-mono text-white">0780432933</div>
            </div>
          </div>
          <div className="text-right font-mono">
            <div className="text-sm font-bold text-amber-400">
              {formatUGX(totalMtnDepositsUGX)}
            </div>
            <div className="text-[10px] text-neutral-400">Monitored Inflow</div>
          </div>
        </div>

        {/* Airtel Money Rail */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 font-bold">
              AIR
            </div>
            <div>
              <div className="text-xs text-neutral-400 font-medium">Airtel SIM Rail</div>
              <div className="text-sm font-bold font-mono text-white">0705715833</div>
            </div>
          </div>
          <div className="text-right font-mono">
            <div className="text-sm font-bold text-red-400">
              {formatUGX(totalAirtelDepositsUGX)}
            </div>
            <div className="text-[10px] text-neutral-400">Monitored Inflow</div>
          </div>
        </div>

        {/* Mastercard Rail */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
              MC
            </div>
            <div>
              <div className="text-xs text-neutral-400 font-medium">Mastercard Rail</div>
              <div className="text-sm font-bold font-mono text-white">5316922691876539</div>
            </div>
          </div>
          <div className="text-right font-mono">
            <div className="text-sm font-bold text-purple-400">
              {formatUGX(totalMastercardDepositsUGX)}
            </div>
            <div className="text-[10px] text-neutral-400">Monitored Inflow</div>
          </div>
        </div>
      </div>

      {/* Live Monitored User Deposits Feed */}
      <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Real-Time User Deposits Live Monitor</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-neutral-800 text-neutral-300 font-normal">
                {filteredDeposits.length} Records
              </span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Live tracking of other users depositing into platform payment channels with 10% weekly interest cycles
            </p>
          </div>

          {/* Rail Filter Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-neutral-950 border border-neutral-800 rounded-lg text-xs">
            {(['ALL', 'MTN_MOMO', 'AIRTEL_MONEY', 'MASTERCARD'] as const).map((ch) => {
              const label =
                ch === 'ALL'
                  ? 'All Rails'
                  : ch === 'MTN_MOMO'
                  ? 'MTN'
                  : ch === 'AIRTEL_MONEY'
                  ? 'Airtel'
                  : 'Mastercard';
              const isActive = filterChannel === ch;
              return (
                <button
                  key={ch}
                  onClick={() => setFilterChannel(ch)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    isActive
                      ? 'bg-neutral-800 text-amber-400 font-bold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Monitored Deposits Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px] font-mono tracking-wider">
                <th className="pb-3 font-semibold">User & Contact</th>
                <th className="pb-3 font-semibold">Authorized Channel</th>
                <th className="pb-3 font-semibold">Deposit Amount</th>
                <th className="pb-3 font-semibold">Interest Term</th>
                <th className="pb-3 font-semibold">Timestamp / Reference</th>
                <th className="pb-3 font-semibold text-right">Virtual Pool Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 font-sans">
              {filteredDeposits.map((dep) => (
                <tr key={dep.id} className="hover:bg-neutral-850/50 transition-colors">
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-white">{dep.userName}</div>
                    <div className="text-[11px] text-neutral-400 font-mono">{dep.userPhone}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        dep.channel === 'MTN_MOMO'
                          ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                          : dep.channel === 'AIRTEL_MONEY'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      }`}
                    >
                      {dep.channel === 'MTN_MOMO'
                        ? 'MTN 0780432933'
                        : dep.channel === 'AIRTEL_MONEY'
                        ? 'Airtel 0705715833'
                        : 'Mastercard 5316922691876539'}
                    </span>
                  </td>
                  <td className="py-3 pr-3 font-mono">
                    <div className="font-bold text-white">${dep.amountUSD.toFixed(2)} USD</div>
                    <div className="text-[11px] text-neutral-400">{formatUGX(dep.amountUGX)}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="text-amber-400 font-semibold">{dep.weeklyInterestRatePct}% weekly</div>
                    <div className="text-[11px] text-neutral-400">{dep.interestPeriod}</div>
                  </td>
                  <td className="py-3 pr-3 font-mono text-[11px]">
                    <div className="text-neutral-300">{dep.timestamp}</div>
                    <div className="text-neutral-500 text-[10px]">{dep.referenceCode}</div>
                  </td>
                  <td className="py-3 text-right">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <CheckCircle2 className="w-3 h-3" />
                      Settled to Virtual
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
