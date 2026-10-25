import React, { useState } from 'react';
import { useApp, TimePeriodFilter } from '../context/AppContext';
import { formatCurrency, formatUGX, formatDateTime } from '../utils/formatters';
import { SaleRecord } from '../types';
import {
  TrendingUp,
  DollarSign,
  Search,
  Download,
  Filter,
  Zap,
  CheckCircle2,
  Receipt,
  FileSpreadsheet,
} from 'lucide-react';
import { SalesChart } from './SalesChart';

export const SalesTrackerView: React.FC = () => {
  const {
    salesRecords,
    timePeriod,
    setTimePeriod,
    displayCurrency,
    simulateNewSale,
    openReceipt,
    transactions,
  } = useApp();

  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [customDays, setCustomDays] = useState<number>(30);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [justAddedNotification, setJustAddedNotification] = useState<string | null>(null);

  const timePeriodOptions: { id: TimePeriodFilter; label: string }[] = [
    { id: 'today', label: 'Today (24h)' },
    { id: '7d', label: 'Last 7 Days' },
    { id: '30d', label: 'Last 30 Days' },
    { id: '90d', label: 'Last 90 Days' },
    { id: '1y', label: 'Past 1 Year' },
    { id: 'all', label: 'All History' },
  ];

  const channels = [
    { id: 'all', label: 'All Sales Channels' },
    { id: 'MTN MoMo Merchant POS', label: 'MTN MoMo POS' },
    { id: 'Airtel Pay SIM', label: 'Airtel Pay SIM' },
    { id: 'Mastercard B2B Gateway', label: 'Mastercard B2B' },
    { id: 'Regional Trade Clearing', label: 'Regional Trade' },
  ];

  // Filtering
  const now = new Date();
  const filteredSales = salesRecords.filter((sale) => {
    // Channel filter
    if (selectedChannel !== 'all' && sale.salesChannel !== selectedChannel) {
      return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        sale.itemSold.toLowerCase().includes(q) ||
        sale.investmentTitle.toLowerCase().includes(q) ||
        sale.referenceNo.toLowerCase().includes(q) ||
        sale.customerRegion.toLowerCase().includes(q);
      if (!match) return false;
    }

    // Time filter
    if (timePeriod === 'all') return true;
    const saleDate = new Date(sale.timestamp);
    const diffDays = (now.getTime() - saleDate.getTime()) / (1000 * 3600 * 24);

    if (timePeriod === 'today') return diffDays <= 1;
    if (timePeriod === '7d') return diffDays <= 7;
    if (timePeriod === '30d') return diffDays <= 30;
    if (timePeriod === '90d') return diffDays <= 90;
    if (timePeriod === '1y') return diffDays <= 365;
    return true;
  });

  // Calculate aggregates
  const totalGrossUGX = filteredSales.reduce((acc, curr) => acc + curr.grossSalesUGX, 0);
  const totalCostUGX = filteredSales.reduce((acc, curr) => acc + curr.costBasisUGX, 0);
  const totalNetProfitUGX = filteredSales.reduce((acc, curr) => acc + curr.netProfitUGX, 0);
  const totalUnits = filteredSales.reduce((acc, curr) => acc + curr.units, 0);
  const averageMarginPct =
    totalGrossUGX > 0 ? Math.round((totalNetProfitUGX / totalGrossUGX) * 100) : 0;

  const handleSimulateSaleClick = () => {
    setIsSimulating(true);
    simulateNewSale();
    setTimeout(() => {
      setIsSimulating(false);
      setJustAddedNotification('Live merchant sale recorded & profit credited!');
      setTimeout(() => setJustAddedNotification(null), 3500);
    }, 400);
  };

  const exportSalesCsv = () => {
    const headers = 'ID,Date,Item,Channel,Units,Gross_UGX,Cost_UGX,NetProfit_UGX,Margin_Pct,Reference\n';
    const rows = filteredSales
      .map(
        (s) =>
          `"${s.id}","${s.timestamp}","${s.itemSold}","${s.salesChannel}",${s.units},${s.grossSalesUGX},${s.costBasisUGX},${s.netProfitUGX},${s.profitMarginPct}%,"${s.referenceNo}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KDX_CASH_Sales_${timePeriod}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Sales & Revenue Operations Tracker
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Audit commercial sales volume, cost basis, and net margins across defined time intervals
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportSalesCsv}
            className="px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-lg transition-colors flex items-center gap-1.5"
            title="Export CSV audit sheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleSimulateSaleClick}
            disabled={isSimulating}
            className="px-3.5 py-1.5 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Zap className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>Simulate Live Sale</span>
          </button>
        </div>
      </div>

      {/* Real-time Notification Banner */}
      {justAddedNotification && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-medium">{justAddedNotification}</span>
          </div>
          <span className="font-mono text-[11px] text-emerald-500">Live Telemetry</span>
        </div>
      )}

      {/* Configurable Time Period Selector Bar */}
      <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-semibold text-neutral-300">
            Select Evaluation Timeframe:
          </span>
          <span className="text-xs font-mono text-neutral-400">
            Showing records within: <strong className="text-amber-400">{timePeriod.toUpperCase()}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {timePeriodOptions.map((opt) => {
            const isSelected = timePeriod === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setTimePeriod(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  isSelected
                    ? 'bg-amber-400 text-neutral-950 font-semibold shadow-xs'
                    : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-750 hover:text-white border border-neutral-750'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Aggregate KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="text-xs text-neutral-400 mb-1">Gross Sales Turnover</div>
          <div className="text-lg md:text-xl font-bold font-mono text-white tabular-nums">
            {formatCurrency(totalGrossUGX, displayCurrency)}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
            {formatUGX(totalGrossUGX)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="text-xs text-neutral-400 mb-1">Cost Basis (COGS)</div>
          <div className="text-lg md:text-xl font-bold font-mono text-neutral-300 tabular-nums">
            {formatCurrency(totalCostUGX, displayCurrency)}
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
            {formatUGX(totalCostUGX)} inventory float
          </div>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="text-xs text-neutral-400 mb-1">Net Realized Profit</div>
          <div className="text-lg md:text-xl font-bold font-mono text-emerald-400 tabular-nums">
            {formatCurrency(totalNetProfitUGX, displayCurrency)}
          </div>
          <div className="text-[11px] font-mono text-emerald-500/80 mt-0.5">
            {formatUGX(totalNetProfitUGX)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="text-xs text-neutral-400 mb-1">Average Profit Margin</div>
          <div className="text-lg md:text-xl font-bold font-mono text-amber-400 tabular-nums">
            {averageMarginPct}%
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
            {totalUnits} Units Across {filteredSales.length} Orders
          </div>
        </div>
      </div>

      {/* Visual Chart of Sales in this time frame */}
      <div className="p-5 rounded-xl bg-neutral-900 border border-neutral-800">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-2">
          <h2 className="text-sm font-semibold text-white">
            Timeline Distribution ({timePeriod.toUpperCase()})
          </h2>
          <span className="text-xs text-neutral-400 font-mono">
            {filteredSales.length} Transactions Analyzed
          </span>
        </div>
        <SalesChart sales={filteredSales} period={timePeriod} />
      </div>

      {/* Filter and Search Bar for the Table */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search items, campaigns, reference codes or regions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 transition-colors"
          />
        </div>

        {/* Channel dropdown */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          <select
            value={selectedChannel}
            onChange={(e) => setSelectedChannel(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 rounded-lg px-3 py-2 focus:outline-none focus:border-amber-400 cursor-pointer"
          >
            {channels.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sales Records Data Table */}
      <div className="rounded-xl bg-neutral-900 border border-neutral-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-950/80 text-neutral-400 border-b border-neutral-800 font-mono uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4">Timestamp & Ref</th>
                <th className="py-3 px-4">Item / Commodity</th>
                <th className="py-3 px-4">Channel & Region</th>
                <th className="py-3 px-4 text-right">Units</th>
                <th className="py-3 px-4 text-right">Gross Sales</th>
                <th className="py-3 px-4 text-right">Net Profit</th>
                <th className="py-3 px-4 text-right">Margin</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 font-sans">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-400">
                    No sales records found for this period and filter.
                    <div className="mt-2">
                      <button
                        onClick={handleSimulateSaleClick}
                        className="px-3 py-1.5 text-xs text-amber-400 hover:text-amber-300 font-semibold underline"
                      >
                        Click to simulate a live merchant sale now
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="hover:bg-neutral-850/50 transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono">
                      <div className="text-neutral-200 font-medium">
                        {formatDateTime(sale.timestamp)}
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        {sale.referenceNo}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white group-hover:text-amber-400 transition-colors">
                        {sale.itemSold}
                      </div>
                      <div className="text-[11px] text-neutral-400 truncate max-w-[200px]">
                        {sale.investmentTitle}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-300 border border-neutral-750">
                        {sale.salesChannel}
                      </span>
                      <div className="text-[10px] text-neutral-400 mt-0.5 truncate max-w-[180px]">
                        {sale.customerRegion}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-medium text-neutral-300 tabular-nums">
                      {sale.units.toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-white tabular-nums">
                      <div>{formatCurrency(sale.grossSalesUGX, displayCurrency)}</div>
                      <div className="text-[10px] text-neutral-400 font-normal">
                        {formatUGX(sale.grossSalesUGX)}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400 tabular-nums">
                      <div>{formatCurrency(sale.netProfitUGX, displayCurrency)}</div>
                      <div className="text-[10px] text-emerald-500/80 font-normal">
                        {formatUGX(sale.netProfitUGX)}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-medium text-amber-400 tabular-nums">
                      {sale.profitMarginPct}%
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Settled
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
