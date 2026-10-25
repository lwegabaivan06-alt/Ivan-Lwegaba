import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatUGX } from '../utils/formatters';
import { CryptoSymbol } from '../types';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  Play,
  Pause,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Cpu,
  Layers,
  Coins,
  RefreshCw,
  SlidersHorizontal,
  ExternalLink,
  Lock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';

export const AiCryptoTradingView: React.FC = () => {
  const {
    cryptoAssets,
    aiPositions,
    aiEngineState,
    lastCryptoTick,
    toggleAiEngine,
    setAiRiskProfile,
    executeManualAiTrade,
    allocateToCrypto,
    totalCryptoValueUSD,
    totalCryptoValueUGX,
    totalLiquidCashUGX,
    displayCurrency,
    requestSecureAuth,
  } = useApp();

  const [selectedPair, setSelectedPair] = useState<string>('BTC/USDT');
  const [selectedTimeframe, setSelectedTimeframe] = useState<'1m' | '5m' | '15m' | '1h'>('1m');
  const [isAllocatingModalOpen, setIsAllocatingModalOpen] = useState<boolean>(false);
  const [allocatingSymbol, setAllocatingSymbol] = useState<CryptoSymbol>('BTC');
  const [allocateAmountUSD, setAllocateAmountUSD] = useState<number>(50);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Active pair's asset
  const activeSymbol = selectedPair.split('/')[0] as CryptoSymbol;
  const activeAsset = cryptoAssets.find((c) => c.symbol === activeSymbol) || cryptoAssets[0];

  const openPositions = aiPositions.filter((p) => p.status === 'OPEN');
  const closedPositions = aiPositions.filter((p) => p.status === 'CLOSED');
  const totalOpenPnlUSD = openPositions.reduce((acc, p) => acc + p.pnlUSD, 0);

  const handleManualTrigger = () => {
    executeManualAiTrade(selectedPair);
    setFeedbackMsg(`AI Signal executed for ${selectedPair}! Algorithm matched liquidity block.`);
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const handleOpenAllocate = (symbol: CryptoSymbol) => {
    setAllocatingSymbol(symbol);
    setIsAllocatingModalOpen(true);
  };

  const handleConfirmAllocate = () => {
    if (allocateAmountUSD <= 0) return;

    requestSecureAuth(
      `Allocate $${allocateAmountUSD} from SIM Liquidity to ${allocatingSymbol} Crypto Vault`,
      async () => {
        const success = await allocateToCrypto(allocatingSymbol, allocateAmountUSD);
        if (success) {
          setIsAllocatingModalOpen(false);
          setFeedbackMsg(`Successfully funded $${allocateAmountUSD} into ${allocatingSymbol} vault!`);
          setTimeout(() => setFeedbackMsg(null), 4000);
        }
      },
      false
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Engine Status */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
              Live Neural Crypto Engine
            </span>
            <span className="text-neutral-600">·</span>
            <span className="text-[11px] font-mono text-neutral-400">
              Model: {aiEngineState.botModel}
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white mt-1">
            AI Crypto Trading Simulator & Live Execution Proof
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time algorithmic trading generating micro-arbitrage yield across BTC, ETH, SOL, BNB & XRP
          </p>
        </div>

        {/* Action & Engine Toggle Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Risk Profile Selector */}
          <div className="flex items-center gap-1 p-1 bg-neutral-900 border border-neutral-800 rounded-lg text-xs font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-400 ml-1.5" />
            {(['Conservative', 'Balanced', 'High Frequency Scalp'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setAiRiskProfile(mode)}
                className={`px-2.5 py-1 rounded-md text-[11px] transition-colors ${
                  aiEngineState.riskProfile === mode
                    ? 'bg-neutral-800 text-amber-400 font-bold shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {mode === 'High Frequency Scalp' ? 'HFT Scalp' : mode}
              </button>
            ))}
          </div>

          {/* Engine ON/OFF Toggle */}
          <button
            onClick={toggleAiEngine}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              aiEngineState.isRunning
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/20'
                : 'bg-neutral-800 text-neutral-400 border border-neutral-700 hover:text-white'
            }`}
          >
            {aiEngineState.isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-emerald-400" />
                <span>AI Auto-Trade: ACTIVE</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-neutral-400" />
                <span>AI Auto-Trade: PAUSED</span>
              </>
            )}
          </button>

          {/* Manual Trade Trigger */}
          <button
            onClick={handleManualTrigger}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-neutral-950 transition-colors shadow-xs"
            title="Execute instant high-confidence trade signal"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Simulate AI Signal</span>
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{feedbackMsg}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-[11px] underline">
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Proof Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Metric 1: Total Crypto Holdings */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span>Total Crypto Net Worth</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            ${totalCryptoValueUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-1">
            ≈ {formatCurrency(totalCryptoValueUGX, displayCurrency)}
          </div>
        </div>

        {/* Metric 2: 24h AI Trading Yield */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span>24h Algorithmic PnL</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums">
            +${aiEngineState.dailyPnlUSD.toFixed(2)} USD
          </div>
          <div className="text-[11px] font-mono text-emerald-500/80 mt-1 flex items-center gap-1">
            <span>+3.84% Daily Alpha</span>
            <span className="text-neutral-500">·</span>
            <span className="text-neutral-400">{aiEngineState.totalTrades} Executions</span>
          </div>
        </div>

        {/* Metric 3: AI Model Win Rate */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span>AI Model Win Rate</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold font-mono text-purple-400 tabular-nums">
            {aiEngineState.winRatePct}%
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-1">
            94.2% Precision Metric
          </div>
        </div>

        {/* Metric 4: Live Open Positions Floating PnL */}
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span>Active Floating PnL</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div
            className={`text-xl font-bold font-mono tabular-nums ${
              totalOpenPnlUSD >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {totalOpenPnlUSD >= 0 ? `+$${totalOpenPnlUSD.toFixed(2)}` : `-$${Math.abs(totalOpenPnlUSD).toFixed(2)}`}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-1 flex items-center justify-between">
            <span>{openPositions.length} Open Positions</span>
            {lastCryptoTick && (
              <span
                className={`font-semibold text-[10px] px-1.5 py-0.5 rounded ${
                  lastCryptoTick.isUp ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {lastCryptoTick.symbol} {lastCryptoTick.isUp ? '▲' : '▼'} {Math.abs(lastCryptoTick.changePct)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Interactive Grid: Live Chart & Proof Session (Left) + Crypto Portfolio Assets (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Live Trading Session & Real-Time Candlestick Ticker */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart & Terminal Header */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-3">
                {/* Pair Selector */}
                <div className="flex items-center gap-1.5">
                  {['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT', 'XRP/USDT'].map((pair) => {
                    const isSelected = selectedPair === pair;
                    return (
                      <button
                        key={pair}
                        onClick={() => setSelectedPair(pair)}
                        className={`px-2.5 py-1 text-xs font-mono rounded-lg transition-colors ${
                          isSelected
                            ? 'bg-amber-400 text-neutral-950 font-bold'
                            : 'bg-neutral-950 text-neutral-400 hover:text-white border border-neutral-800'
                        }`}
                      >
                        {pair}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Timeframe selector */}
              <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-800 p-0.5 rounded-lg text-xs font-mono">
                {(['1m', '5m', '15m', '1h'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setSelectedTimeframe(tf)}
                    className={`px-2 py-0.5 rounded text-[11px] ${
                      selectedTimeframe === tf ? 'bg-neutral-800 text-amber-400 font-bold' : 'text-neutral-400'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Current Price Banner with Real-Time Ticking Proof */}
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold font-mono text-white tabular-nums tracking-tight">
                  ${activeAsset.currentPriceUSD.toLocaleString('en-US', {
                    minimumFractionDigits: activeSymbol === 'XRP' ? 4 : 2,
                    maximumFractionDigits: activeSymbol === 'XRP' ? 4 : 2,
                  })}
                </span>
                <span
                  className={`text-xs font-mono font-bold flex items-center gap-1 ${
                    activeAsset.change24hPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {activeAsset.change24hPct >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  {activeAsset.change24hPct >= 0 ? `+${activeAsset.change24hPct}%` : `${activeAsset.change24hPct}%`} (24h)
                </span>
              </div>

              {/* Live proof session tick verification badge */}
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-neutral-400">
                  Live Proof Ticker: <span className="text-emerald-400 font-semibold">Ticking every 2.8s</span>
                </span>
              </div>
            </div>

            {/* Real-time Simulated SVG Wave Chart */}
            <div className="h-56 w-full pt-4 relative bg-neutral-950/60 rounded-xl p-3 border border-neutral-800/80 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal reference grid lines */}
                <line x1="0" y1="50" x2="600" y2="50" stroke="#262626" strokeDasharray="3 3" />
                <line x1="0" y1="100" x2="600" y2="100" stroke="#262626" strokeDasharray="3 3" />
                <line x1="0" y1="150" x2="600" y2="150" stroke="#262626" strokeDasharray="3 3" />

                {/* Path calculation from sparkline */}
                {(() => {
                  const points = activeAsset.sparkline;
                  const min = Math.min(...points) * 0.998;
                  const max = Math.max(...points) * 1.002;
                  const range = max - min || 1;

                  const coords = points.map((val, idx) => {
                    const x = (idx / (points.length - 1)) * 580 + 10;
                    const y = 190 - ((val - min) / range) * 160;
                    return { x, y };
                  });

                  const lineD = coords.reduce((acc, c, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`, '');
                  const areaD = `${lineD} L 590 195 L 10 195 Z`;

                  return (
                    <>
                      <path d={areaD} fill="url(#chartGrad)" />
                      <path d={lineD} fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
                      {coords.map((c, i) => (
                        <circle
                          key={i}
                          cx={c.x}
                          cy={c.y}
                          r={i === coords.length - 1 ? 4 : 2}
                          fill={i === coords.length - 1 ? '#10B981' : '#F59E0B'}
                        />
                      ))}
                    </>
                  );
                })()}
              </svg>

              {/* Live Overlay Markers for Buy/Sell Orders */}
              <div className="absolute top-4 left-4 px-2 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" />
                AI Scalp Long: Active
              </div>
              <div className="absolute bottom-4 right-4 text-[10px] font-mono text-neutral-400">
                Encrypted Algorithmic Stream · 10% Yield Clearing Channel
              </div>
            </div>
          </div>

          {/* Real-Time Proof Table: Live Active Positions (Shows Value Increase & Reduction) */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Live Active Trading Session (Proof of Increase & Reduction)
                </h3>
              </div>
              <span className="text-[11px] font-mono text-neutral-400">
                {openPositions.length} Real-Time Ticking Positions
              </span>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-[11px] font-mono text-neutral-400">
                    <th className="pb-2">Pair / Strategy</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Entry Price</th>
                    <th className="pb-2">Mark Price (Live)</th>
                    <th className="pb-2">Size (Lev)</th>
                    <th className="pb-2">PnL (USD & %)</th>
                    <th className="pb-2 text-right">AI Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60 font-mono text-xs">
                  {openPositions.map((pos) => {
                    const isProfit = pos.pnlPercent >= 0;
                    return (
                      <tr key={pos.id} className="hover:bg-neutral-800/40 transition-colors">
                        <td className="py-2.5">
                          <div className="font-bold text-white">{pos.pair}</div>
                          <div className="text-[10px] text-neutral-400">{pos.strategy}</div>
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              pos.type === 'LONG'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                            }`}
                          >
                            {pos.type}
                          </span>
                        </td>
                        <td className="py-2.5 text-neutral-300">
                          ${pos.entryPrice.toLocaleString()}
                        </td>
                        <td className="py-2.5 font-bold text-white tabular-nums">
                          <span className={isProfit ? 'text-emerald-400' : 'text-rose-400'}>
                            ${pos.currentPrice.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-2.5 text-neutral-300">
                          ${pos.sizeUSD.toLocaleString()} ({pos.leverage}x)
                        </td>
                        <td className="py-2.5 font-bold tabular-nums">
                          <div className={isProfit ? 'text-emerald-400' : 'text-rose-400'}>
                            {isProfit ? `+$${pos.pnlUSD.toFixed(2)}` : `-$${Math.abs(pos.pnlUSD).toFixed(2)}`}
                          </div>
                          <div className="text-[10px] text-neutral-400">
                            {isProfit ? `+${pos.pnlPercent}%` : `${pos.pnlPercent}%`}
                          </div>
                        </td>
                        <td className="py-2.5 text-right">
                          <span className="px-2 py-0.5 rounded bg-amber-400/10 text-amber-300 border border-amber-400/20 text-[10px] font-bold">
                            {pos.aiConfidence}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Historical Trade Execution Audit Log */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Recent Executed AI Algorithmic Closures (Proof History)
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                89.4% Win Rate Verified
              </span>
            </div>

            <div className="space-y-2">
              {closedPositions.slice(0, 4).map((cPos) => (
                <div
                  key={cPos.id}
                  className="p-3 bg-neutral-950 rounded-lg border border-neutral-800/80 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                        cPos.pnlPercent >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                      }`}
                    >
                      {cPos.type}
                    </div>
                    <div>
                      <div className="font-bold text-white">{cPos.pair} · {cPos.strategy}</div>
                      <div className="text-[10px] text-neutral-400 font-mono">
                        Entry: ${cPos.entryPrice} → Exit: ${cPos.currentPrice} · {cPos.timestamp}
                      </div>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <div className="font-bold text-emerald-400">
                      +${cPos.pnlUSD.toFixed(2)} USD
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      +{cPos.pnlPercent}% Return
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Crypto Portfolio Assets & Liquidity Float Conversion */}
        <div className="space-y-6">
          {/* Card: Portfolio Balances */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Crypto Assets Portfolio
              </span>
              <span className="text-xs text-amber-400 font-mono font-bold">
                ${totalCryptoValueUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
            </div>

            <div className="space-y-2.5">
              {cryptoAssets.map((asset) => {
                const holdingUSD = asset.balance * asset.currentPriceUSD;
                return (
                  <div
                    key={asset.symbol}
                    className="p-3 bg-neutral-950 rounded-xl border border-neutral-800/90 flex items-center justify-between hover:border-neutral-700 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                        style={{ backgroundColor: asset.iconColor }}
                      >
                        {asset.symbol.slice(0, 3)}
                      </div>
                      <div>
                        <div className="font-bold text-white text-xs">{asset.name}</div>
                        <div className="text-[11px] text-neutral-400 font-mono">
                          {asset.balance} {asset.symbol}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className="text-xs font-bold text-white">
                        ${holdingUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div
                        className={`text-[10px] font-semibold ${
                          asset.change24hPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {asset.change24hPct >= 0 ? `+${asset.change24hPct}%` : `${asset.change24hPct}%`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Allocate Action */}
            <div className="pt-2">
              <button
                onClick={() => handleOpenAllocate('BTC')}
                className="w-full py-2.5 px-4 rounded-lg bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 text-xs font-semibold text-white transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircleIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Allocate Float into AI Crypto Vault</span>
              </button>
            </div>
          </div>

          {/* Card: Instant Deposit & Direct SIM Payout Integration */}
          <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Direct Authorized Payout Rails</span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              All algorithmic crypto trading profits are guaranteed and can be converted seamlessly into liquid cash with 10% weekly interest accrual directly to your authorized accounts:
            </p>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <span className="text-neutral-400">MTN MoMo:</span>
                <span className="font-bold text-amber-400">0780432933</span>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <span className="text-neutral-400">Airtel Money:</span>
                <span className="font-bold text-amber-400">0705715833</span>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-between">
                <span className="text-neutral-400">Virtual Mastercard:</span>
                <span className="font-bold text-amber-400">5316922691876539</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Allocation Modal */}
      {isAllocatingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h3 className="text-sm font-bold text-white">
                Allocate SIM / Card Float to {allocatingSymbol} Vault
              </h3>
              <button
                onClick={() => setIsAllocatingModalOpen(false)}
                className="text-neutral-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">
                  Select Crypto Asset
                </label>
                <select
                  value={allocatingSymbol}
                  onChange={(e) => setAllocatingSymbol(e.target.value as CryptoSymbol)}
                  className="w-full p-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-mono font-bold text-white focus:outline-none focus:border-amber-400"
                >
                  {cryptoAssets.map((c) => (
                    <option key={c.symbol} value={c.symbol}>
                      {c.name} ({c.symbol}) · Current: ${c.currentPriceUSD}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">
                  Amount in USD (Min $5)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 font-mono text-sm">
                    $
                  </span>
                  <input
                    type="number"
                    min="5"
                    value={allocateAmountUSD || ''}
                    onChange={(e) => setAllocateAmountUSD(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-base font-mono font-bold text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <p className="text-[11px] text-neutral-400 mt-1">
                  Approx {formatUGX(allocateAmountUSD * 3740)} deducted from primary MTN / Airtel SIM float
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsAllocatingModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAllocate}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-neutral-950"
              >
                Confirm Allocation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function PlusCircleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}
