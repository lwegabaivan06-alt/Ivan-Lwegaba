import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { INVESTMENT_PLANS, SUPPORTED_CURRENCIES } from '../data/mockData';
import { InvestmentPlan, CurrencyCode, PaymentChannel, ActiveInvestment } from '../types';
import {
  formatCurrency,
  formatUGX,
  formatDate,
  convertFromCurrencyToUGX,
} from '../utils/formatters';
import {
  TrendingUp,
  ShieldCheck,
  PlusCircle,
  ArrowUpRight,
  Clock,
  Layers,
  CheckCircle2,
  AlertCircle,
  X,
  Coins,
} from 'lucide-react';

export const InvestmentsView: React.FC = () => {
  const {
    investments,
    displayCurrency,
    simCards,
    processInvestment,
    reinvestProfits,
    requestSecureAuth,
    setActiveTab,
  } = useApp();

  const [selectedPlanToInvest, setSelectedPlanToInvest] = useState<InvestmentPlan | null>(null);
  const [investAmount, setInvestAmount] = useState<number>(5);
  const [investCurrency, setInvestCurrency] = useState<CurrencyCode>('USD');
  const [investChannel, setInvestChannel] = useState<PaymentChannel>('MTN_MOMO');
  const [investSimId, setInvestSimId] = useState<string>(simCards[0]?.id || 'sim_mtn_01');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const [reinvestModalInv, setReinvestModalInv] = useState<ActiveInvestment | null>(null);

  const handleOpenInvestModal = (plan: InvestmentPlan) => {
    setSelectedPlanToInvest(plan);
    setInvestAmount(plan.minDepositUSD || 5);
  };

  const handleConfirmInvestment = () => {
    if (!selectedPlanToInvest || investAmount < selectedPlanToInvest.minDepositUSD) {
      alert(`Minimum investment for this plan is ${investCurrency} ${selectedPlanToInvest?.minDepositUSD}`);
      return;
    }

    const planTitle = selectedPlanToInvest.title;

    // Secure authentication challenge
    requestSecureAuth(
      `Confirm Investment of ${investCurrency} ${investAmount.toLocaleString()} in ${planTitle}`,
      async () => {
        setIsSubmitting(true);
        const success = await processInvestment(
          selectedPlanToInvest.id,
          investAmount,
          investCurrency,
          investChannel,
          investSimId
        );
        setIsSubmitting(false);
        if (success) {
          setSelectedPlanToInvest(null);
          setSuccessBanner(`Successfully activated investment in "${planTitle}"!`);
          setTimeout(() => setSuccessBanner(null), 4000);
        }
      },
      false
    );
  };

  const handleReinvestAction = (inv: ActiveInvestment) => {
    if (inv.withdrawableProfitUGX <= 0) {
      alert('No available profit to reinvest for this portfolio.');
      return;
    }

    requestSecureAuth(
      `Reinvest & Compound Profit of ${formatCurrency(inv.withdrawableProfitUGX, displayCurrency)} into Principal`,
      async () => {
        await reinvestProfits(inv.id, inv.withdrawableProfitUGX);
        setSuccessBanner(`Profits compounded into principal for ${inv.planTitle}!`);
        setTimeout(() => setSuccessBanner(null), 4000);
      },
      false
    );
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Commercial Investment Portfolios
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Deploy capital across high-velocity sales pipelines backed by telecom float & verified merchant networks
          </p>
        </div>

        <button
          onClick={() => setActiveTab('sales')}
          className="px-3.5 py-1.5 text-xs font-semibold text-neutral-200 bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Layers className="w-3.5 h-3.5 text-amber-400" />
          <span>Track Portfolio Sales</span>
        </button>
      </div>

      {successBanner && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner(null)} className="text-[11px] underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Active Portfolios Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            My Active Investment Allocations ({investments.length})
          </h2>
          <span className="text-xs text-neutral-400 font-mono">
            Total Principal: {formatCurrency(investments.reduce((a, b) => a + b.principalUGX, 0), displayCurrency)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {investments.map((inv) => {
            const startDate = new Date(inv.startDate);
            const maturityDate = new Date(inv.maturityDate);
            const now = new Date();
            const totalDuration = maturityDate.getTime() - startDate.getTime();
            const elapsed = Math.max(0, now.getTime() - startDate.getTime());
            const progressPct = Math.min(100, Math.round((elapsed / totalDuration) * 100)) || 35;

            return (
              <div
                key={inv.id}
                className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded">
                      {inv.category}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                      Active
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white line-clamp-1">
                    {inv.planTitle}
                  </h3>
                  <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
                    Funding SIM: {inv.simCardUsed}
                  </p>
                </div>

                <div className="space-y-2 py-2 border-y border-neutral-800/80 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400">Principal Deployed:</span>
                    <span className="font-mono font-bold text-white tabular-nums">
                      {formatCurrency(inv.principalUGX, displayCurrency)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400">Sales Volume Generated:</span>
                    <span className="font-mono text-cyan-400 tabular-nums">
                      {formatCurrency(inv.currentSalesVolumeUGX, displayCurrency)} ({inv.salesCount} orders)
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400">Accrued Realized Profit:</span>
                    <span className="font-mono font-bold text-emerald-400 tabular-nums">
                      {formatCurrency(inv.withdrawableProfitUGX, displayCurrency)}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-[10px] font-mono text-neutral-400 mb-1">
                    <span>Maturity Cycle: {inv.durationDays} Days</span>
                    <span>{progressPct}% Completed</span>
                  </div>
                  <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-amber-400 h-1.5 rounded-full transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => setActiveTab('profits')}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    Cash Out Profit
                  </button>
                  <button
                    onClick={() => handleReinvestAction(inv)}
                    className="py-1.5 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-300 hover:text-white border border-neutral-700 text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                    title="Compound profits back into principal"
                  >
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                    Compound
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Available Investment Opportunities Catalog */}
      <div className="space-y-4 pt-4">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Available Investment Campaigns
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Verified liquidity pools with guaranteed sales clearing agreements
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {INVESTMENT_PLANS.map((plan) => {
            const fundedPct = Math.round((plan.totalPoolFundedUSD / plan.targetPoolUSD) * 100);

            return (
              <div
                key={plan.id}
                className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                      {plan.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      +10% Weekly Interest (+{plan.durationWeeks * 10}% Return)
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white">{plan.title}</h3>
                  <p className="text-xs text-neutral-400 mt-1">{plan.tagline}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 py-2 border-y border-neutral-800/80 text-center text-xs">
                  <div>
                    <div className="text-[10px] text-neutral-400">Min. Deposit</div>
                    <div className="font-mono font-bold text-amber-400 mt-0.5">
                      ${plan.minDepositUSD} USD
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-neutral-400">Lockup Period</div>
                    <div className="font-mono font-semibold text-white mt-0.5">
                      {plan.durationWeeks} Weeks ({plan.durationDays}d)
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-neutral-400">Weekly Return</div>
                    <div className="font-mono font-semibold text-emerald-400 mt-0.5">
                      10% / Week
                    </div>
                  </div>
                </div>

                {/* Pool Progress */}
                <div>
                  <div className="flex justify-between text-[10px] font-mono text-neutral-400 mb-1">
                    <span>Pool Subscribed: ${plan.totalPoolFundedUSD.toLocaleString()} / ${plan.targetPoolUSD.toLocaleString()}</span>
                    <span>{fundedPct}%</span>
                  </div>
                  <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-400 h-1.5 rounded-full"
                      style={{ width: `${fundedPct}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => handleOpenInvestModal(plan)}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-neutral-950 bg-amber-400 hover:bg-amber-300 transition-colors flex items-center justify-center gap-1.5 text-xs shadow-xs"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Invest in Campaign (Min. ${plan.minDepositUSD})</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invest Capital Modal */}
      {selectedPlanToInvest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl text-neutral-100 space-y-4">
            <button
              onClick={() => setSelectedPlanToInvest(null)}
              className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-semibold">
                New Investment Allocation · Min. $9
              </span>
              <h2 className="text-lg font-bold text-white mt-0.5">
                {selectedPlanToInvest.title}
              </h2>
              <p className="text-xs text-neutral-400">
                Weekly Interest: <strong className="text-emerald-400">10% per week</strong> · {selectedPlanToInvest.durationWeeks} Weeks Duration (+{selectedPlanToInvest.durationWeeks * 10}% Total)
              </p>
            </div>

            {/* Amount & Currency */}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Amount to Invest (Min. ${selectedPlanToInvest.minDepositUSD})
                </label>
                <input
                  type="number"
                  min={selectedPlanToInvest.minDepositUSD}
                  value={investAmount}
                  onChange={(e) => setInvestAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-base font-mono font-semibold text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Currency
                </label>
                <select
                  value={investCurrency}
                  onChange={(e) => setInvestCurrency(e.target.value as CurrencyCode)}
                  className="w-full py-2.5 px-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-mono font-semibold text-white focus:outline-none focus:border-amber-400"
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Payment Rail / Destination */}
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Funding Account Rail
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInvestChannel('MTN_MOMO')}
                  className={`py-2 px-2 text-xs font-medium rounded-lg border text-center transition-colors ${
                    investChannel === 'MTN_MOMO'
                      ? 'bg-amber-400/10 border-amber-400 text-amber-300 font-bold'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                  }`}
                >
                  <div>MTN MoMo</div>
                  <div className="text-[10px] font-mono text-neutral-400">0780432933</div>
                </button>
                <button
                  type="button"
                  onClick={() => setInvestChannel('MASTERCARD')}
                  className={`py-2 px-2 text-xs font-medium rounded-lg border text-center transition-colors ${
                    investChannel === 'MASTERCARD'
                      ? 'bg-purple-500/10 border-purple-400 text-purple-300 font-bold'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                  }`}
                >
                  <div>Mastercard</div>
                  <div className="text-[10px] font-mono text-neutral-400">5316922691876539</div>
                </button>
              </div>
            </div>

            {/* Summary preview */}
            <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800/80 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-neutral-400">Principal Deposit (UGX):</span>
                <span className="font-mono font-bold text-white">
                  {formatUGX(convertFromCurrencyToUGX(investAmount, investCurrency))}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">10% Weekly Interest (+{selectedPlanToInvest.durationWeeks * 10}%):</span>
                <span className="font-mono font-bold text-amber-400">
                  +{formatUGX(
                    convertFromCurrencyToUGX(investAmount, investCurrency) *
                      (0.10 * selectedPlanToInvest.durationWeeks)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-850 pt-1">
                <span className="text-neutral-400">Estimated Total Withdrawable:</span>
                <span className="font-mono font-bold text-emerald-400">
                  {formatUGX(
                    convertFromCurrencyToUGX(investAmount, investCurrency) *
                      (1 + 0.10 * selectedPlanToInvest.durationWeeks)
                  )}
                </span>
              </div>
            </div>

            <button
              onClick={handleConfirmInvestment}
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl font-bold text-neutral-950 bg-amber-400 hover:bg-amber-300 transition-colors flex items-center justify-center gap-2 text-xs shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Authorize & Activate with Security PIN</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
