import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatUGX } from '../utils/formatters';
import { X, Sliders, CheckCircle2, Plus, Trash2, Sparkles, Bell } from 'lucide-react';

interface MilestoneConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MilestoneThresholdConfigModal: React.FC<MilestoneConfigModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    milestoneSettings,
    updateMilestoneSettings,
    triggerManualMilestoneCheck,
  } = useApp();

  const [salesThresholds, setSalesThresholds] = useState<number[]>(
    milestoneSettings.salesThresholdsUGX
  );
  const [profitThresholds, setProfitThresholds] = useState<number[]>(
    milestoneSettings.profitThresholdsUGX
  );
  const [enableBanner, setEnableBanner] = useState<boolean>(
    milestoneSettings.enableBannerInOverview
  );
  const [newSalesVal, setNewSalesVal] = useState<string>('');
  const [newProfitVal, setNewProfitVal] = useState<string>('');
  const [savedFeedback, setSavedFeedback] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleAddSalesThreshold = () => {
    const val = Number(newSalesVal);
    if (val > 0 && !salesThresholds.includes(val)) {
      setSalesThresholds([...salesThresholds, val].sort((a, b) => a - b));
      setNewSalesVal('');
    }
  };

  const handleRemoveSalesThreshold = (val: number) => {
    setSalesThresholds(salesThresholds.filter((t) => t !== val));
  };

  const handleAddProfitThreshold = () => {
    const val = Number(newProfitVal);
    if (val > 0 && !profitThresholds.includes(val)) {
      setProfitThresholds([...profitThresholds, val].sort((a, b) => a - b));
      setNewProfitVal('');
    }
  };

  const handleRemoveProfitThreshold = (val: number) => {
    setProfitThresholds(profitThresholds.filter((t) => t !== val));
  };

  const handleSaveSettings = () => {
    updateMilestoneSettings({
      salesThresholdsUGX: salesThresholds,
      profitThresholdsUGX: profitThresholds,
      enableBannerInOverview: enableBanner,
    });
    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl text-neutral-100 space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          title="Close Settings"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-neutral-800">
          <div className="w-9 h-9 rounded-lg bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Milestone & Threshold Settings
            </h2>
            <p className="text-xs text-neutral-400">
              Set commercial sales and profit yield milestones that trigger automated alerts
            </p>
          </div>
        </div>

        {savedFeedback && (
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Milestone configuration saved successfully!</span>
          </div>
        )}

        {/* Section 1: Sales Volume Thresholds */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">
              Sales Volume Milestones (UGX)
            </span>
            <span className="text-[11px] text-neutral-400">
              Triggers when sales turnover crosses target
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {salesThresholds.map((threshold) => (
              <span
                key={threshold}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-neutral-950 border border-neutral-800 text-neutral-200"
              >
                <span>{formatUGX(threshold)}</span>
                <button
                  onClick={() => handleRemoveSalesThreshold(threshold)}
                  className="text-neutral-500 hover:text-rose-400 transition-colors"
                  title="Remove threshold"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              placeholder="e.g. 50000000"
              value={newSalesVal}
              onChange={(e) => setNewSalesVal(e.target.value)}
              className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
            />
            <button
              onClick={handleAddSalesThreshold}
              className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 text-xs font-medium text-white rounded-lg flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Section 2: Profit Return Thresholds */}
        <div className="space-y-3 pt-2 border-t border-neutral-800/80">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">
              Net Profit Return Milestones (UGX)
            </span>
            <span className="text-[11px] text-neutral-400">
              Triggers when withdrawable profit reaches goal
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {profitThresholds.map((threshold) => (
              <span
                key={threshold}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-neutral-950 border border-neutral-800 text-emerald-400"
              >
                <span>{formatUGX(threshold)}</span>
                <button
                  onClick={() => handleRemoveProfitThreshold(threshold)}
                  className="text-neutral-500 hover:text-rose-400 transition-colors"
                  title="Remove threshold"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              placeholder="e.g. 15000000"
              value={newProfitVal}
              onChange={(e) => setNewProfitVal(e.target.value)}
              className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
            />
            <button
              onClick={handleAddProfitThreshold}
              className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 text-xs font-medium text-white rounded-lg flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Section 3: Overview Display Toggles */}
        <div className="pt-2 border-t border-neutral-800/80 space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs">
            <div>
              <div className="font-medium text-white">
                Show Milestone Alerts Banner in Overview
              </div>
              <div className="text-[11px] text-neutral-400">
                Display the alert strip at top of dashboard
              </div>
            </div>
            <input
              type="checkbox"
              checked={enableBanner}
              onChange={(e) => setEnableBanner(e.target.checked)}
              className="w-4 h-4 accent-amber-400 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                triggerManualMilestoneCheck();
                onClose();
              }}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 underline underline-offset-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simulate Triggering a Test Milestone Alert</span>
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-neutral-800 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-300 text-xs font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveSettings}
            className="flex-1 py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-bold transition-colors shadow-sm"
          >
            Save Milestone Settings
          </button>
        </div>
      </div>
    </div>
  );
};
