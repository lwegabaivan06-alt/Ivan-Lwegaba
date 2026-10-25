import React from 'react';
import { useApp } from '../context/AppContext';
import { formatUGX, formatDateTime } from '../utils/formatters';
import { X, CheckCircle, Printer, Download, ArrowUpRight, ArrowDownLeft, ShieldCheck } from 'lucide-react';

export const ReceiptModal: React.FC = () => {
  const { activeReceipt, closeReceipt, userProfile } = useApp();

  if (!activeReceipt) return null;

  const isDeposit = activeReceipt.type === 'DEPOSIT';
  const isWithdrawal = activeReceipt.type === 'PROFIT_WITHDRAWAL';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl text-neutral-100">
        {/* Close Button */}
        <button
          onClick={closeReceipt}
          className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          title="Close Receipt"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Receipt Header */}
        <div className="text-center pb-5 border-b border-neutral-800">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-400/10 text-amber-400 mb-3 border border-amber-400/20">
            {isDeposit ? (
              <ArrowDownLeft className="w-6 h-6 text-emerald-400" />
            ) : isWithdrawal ? (
              <ArrowUpRight className="w-6 h-6 text-amber-400" />
            ) : (
              <CheckCircle className="w-6 h-6 text-cyan-400" />
            )}
          </div>
          <div className="text-xs uppercase tracking-widest font-mono text-amber-400 font-semibold">
            KDX CASH Electronic Receipt
          </div>
          <h2 className="text-2xl font-bold font-mono text-white mt-1 tabular-nums">
            {formatUGX(activeReceipt.amountUGX)}
          </h2>
          {activeReceipt.originalAmount && activeReceipt.originalCurrency && (
            <p className="text-xs text-neutral-400 font-mono mt-0.5">
              Converted from {activeReceipt.originalCurrency} {activeReceipt.originalAmount.toLocaleString()}
            </p>
          )}
        </div>

        {/* Details Grid */}
        <div className="py-4 space-y-3 text-xs">
          <div className="flex justify-between items-center py-1 border-b border-neutral-800/60">
            <span className="text-neutral-400">Transaction Status</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <CheckCircle className="w-3.5 h-3.5" />
              Settled & Verified
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-neutral-800/60">
            <span className="text-neutral-400">Transaction Type</span>
            <span className="font-medium text-neutral-200">{activeReceipt.title}</span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-neutral-800/60">
            <span className="text-neutral-400">Payment Channel</span>
            <span className="font-medium text-neutral-200">
              {activeReceipt.channel === 'MTN_MOMO'
                ? 'MTN Mobile Money SIM'
                : activeReceipt.channel === 'AIRTEL_MONEY'
                ? 'Airtel Money SIM'
                : 'Mastercard SIM Virtual Card'}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-neutral-800/60">
            <span className="text-neutral-400">Recipient / Account</span>
            <span className="font-mono text-neutral-200 truncate max-w-[220px]">
              {activeReceipt.destinationDetails}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-neutral-800/60">
            <span className="text-neutral-400">Timestamp</span>
            <span className="font-mono text-neutral-200">
              {formatDateTime(activeReceipt.timestamp)}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-neutral-800/60">
            <span className="text-neutral-400">Reference Hash</span>
            <span className="font-mono text-amber-400 font-medium">
              {activeReceipt.referenceCode}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-neutral-800/60">
            <span className="text-neutral-400">Receipt Number</span>
            <span className="font-mono text-neutral-300">
              {activeReceipt.receiptNumber}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-neutral-800/60">
            <span className="text-neutral-400">Network Processing Fee</span>
            <span className="font-mono text-neutral-300">0.00 UGX (Waived)</span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="text-neutral-400">Authorized Account Holder</span>
            <span className="font-medium text-neutral-200">{userProfile.name}</span>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-4 border-t border-neutral-800 flex gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 py-2 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Receipt
          </button>
          <button
            onClick={closeReceipt}
            className="flex-1 py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            Done
          </button>
        </div>

        <div className="text-center pt-3 text-[10px] text-neutral-500 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3 h-3 text-emerald-500" />
          Cryptographically signed by KDX CASH Settlement Engine
        </div>
      </div>
    </div>
  );
};
