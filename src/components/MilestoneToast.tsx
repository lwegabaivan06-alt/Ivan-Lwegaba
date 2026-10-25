import React from 'react';
import { useApp } from '../context/AppContext';
import { Award, X, ChevronRight } from 'lucide-react';

export const MilestoneToast: React.FC = () => {
  const { activeMilestoneToast, dismissMilestoneToast, setActiveTab, markMilestoneRead } = useApp();

  if (!activeMilestoneToast) return null;

  const handleCta = () => {
    markMilestoneRead(activeMilestoneToast.id);
    if (activeMilestoneToast.ctaTab) {
      setActiveTab(activeMilestoneToast.ctaTab);
    }
    dismissMilestoneToast();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full p-4 rounded-xl bg-neutral-900/95 border border-amber-500/40 shadow-2xl backdrop-blur-md text-white animate-slideUp">
      <div className="flex items-start justify-between gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-400 border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
          <Award className="w-5 h-5" />
        </div>

        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider">
              Milestone Unlocked!
            </span>
          </div>
          <h4 className="text-xs font-bold text-white line-clamp-1">
            {activeMilestoneToast.title}
          </h4>
          <p className="text-[11px] text-neutral-300 line-clamp-2">
            {activeMilestoneToast.description}
          </p>

          <div className="pt-2 flex items-center gap-2">
            {activeMilestoneToast.ctaText && (
              <button
                onClick={handleCta}
                className="px-2.5 py-1 text-[11px] font-bold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded transition-colors flex items-center gap-1"
              >
                <span>{activeMilestoneToast.ctaText}</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
            <button
              onClick={dismissMilestoneToast}
              className="text-[11px] text-neutral-400 hover:text-white px-2 py-1"
            >
              Dismiss
            </button>
          </div>
        </div>

        <button
          onClick={dismissMilestoneToast}
          className="text-neutral-500 hover:text-neutral-300 p-1"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
