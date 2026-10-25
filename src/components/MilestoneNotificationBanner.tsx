import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MilestoneNotification, MilestoneCategory } from '../types';
import { formatUGX, formatCurrency, formatDateTime } from '../utils/formatters';
import {
  Bell,
  Award,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  Check,
  CheckCheck,
  X,
  Sliders,
  Sparkles,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

interface MilestoneBannerProps {
  onOpenSettings: () => void;
}

export const MilestoneNotificationBanner: React.FC<MilestoneBannerProps> = ({ onOpenSettings }) => {
  const {
    milestones,
    unreadMilestonesCount,
    markMilestoneRead,
    dismissMilestone,
    markAllMilestonesRead,
    setActiveTab,
    triggerManualMilestoneCheck,
    displayCurrency,
    milestoneSettings,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'sales' | 'profits'>('all');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // Filter visible, undismissed milestones
  const activeMilestones = milestones.filter((m) => {
    if (m.isDismissed) return false;
    if (activeFilter === 'unread') return !m.isRead;
    if (activeFilter === 'sales') return m.category === 'SALES_VOLUME';
    if (activeFilter === 'profits') return m.category === 'PROFIT_RETURN';
    return true;
  });

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'Diamond':
        return 'text-cyan-300 border-cyan-400/30 bg-cyan-500/10';
      case 'Platinum':
        return 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10';
      case 'Gold':
        return 'text-amber-300 border-amber-400/30 bg-amber-500/10';
      case 'Silver':
        return 'text-neutral-300 border-neutral-400/30 bg-neutral-500/10';
      default:
        return 'text-orange-300 border-orange-400/30 bg-orange-500/10';
    }
  };

  const getCategoryIcon = (category: MilestoneCategory) => {
    switch (category) {
      case 'SALES_VOLUME':
        return <DollarSign className="w-4 h-4 text-amber-400" />;
      case 'PROFIT_RETURN':
        return <TrendingUp className="w-4 h-4 text-emerald-400" />;
      case 'ROI_TARGET':
        return <Award className="w-4 h-4 text-cyan-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-purple-400" />;
    }
  };

  const handleCtaClick = (milestone: MilestoneNotification) => {
    markMilestoneRead(milestone.id);
    if (milestone.ctaTab) {
      setActiveTab(milestone.ctaTab);
    }
  };

  if (!milestoneSettings.enableBannerInOverview) {
    return null;
  }

  return (
    <div className="rounded-xl bg-neutral-900 border border-neutral-800 overflow-hidden shadow-sm">
      {/* Banner Header */}
      <div className="p-4 bg-gradient-to-r from-neutral-900 via-neutral-850 to-neutral-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight">
                Milestone Alerts & Yield Thresholds
              </h2>
              {unreadMilestonesCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400 text-neutral-950">
                  {unreadMilestonesCount} New
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-400">
              Automated notifications when sales volume or investment returns cross target benchmarks
            </p>
          </div>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {unreadMilestonesCount > 0 && (
            <button
              onClick={markAllMilestonesRead}
              className="px-2.5 py-1 text-xs font-medium text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-md transition-colors flex items-center gap-1"
              title="Mark all as read"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Mark Read</span>
            </button>
          )}

          <button
            onClick={triggerManualMilestoneCheck}
            className="px-2.5 py-1 text-xs font-medium text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-md transition-colors flex items-center gap-1"
            title="Evaluate benchmarks now"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Check Milestones</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="p-1.5 text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 rounded-md transition-colors"
            title="Configure Threshold Milestones"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="px-2 py-1 text-xs text-neutral-400 hover:text-white transition-colors"
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 space-y-3">
          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 pb-1 overflow-x-auto text-xs no-scrollbar">
            <span className="text-[11px] text-neutral-400 font-medium mr-1 shrink-0">
              Filter by:
            </span>
            {[
              { id: 'all', label: `All Alerts (${milestones.filter((m) => !m.isDismissed).length})` },
              { id: 'unread', label: `Unread (${unreadMilestonesCount})` },
              { id: 'sales', label: 'Sales Thresholds' },
              { id: 'profits', label: 'Profit Returns' },
            ].map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-neutral-800 text-amber-400 font-semibold border border-amber-400/40 shadow-xs'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-850'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Milestones List */}
          {activeMilestones.length === 0 ? (
            <div className="py-8 px-4 text-center text-xs text-neutral-400 rounded-lg bg-neutral-950/60 border border-neutral-800/80">
              <Award className="w-8 h-8 text-neutral-600 mx-auto mb-2" />
              <p className="font-medium text-neutral-300">
                {activeFilter === 'unread'
                  ? 'No unread milestone notifications.'
                  : 'All performance milestone thresholds are clear.'}
              </p>
              <p className="text-[11px] text-neutral-500 mt-1">
                Trigger a live merchant sale or adjust thresholds to evaluate higher milestone targets.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeMilestones.map((milestone) => {
                const nextTargetUGX = milestone.thresholdUGX * 1.5;
                const progressToNext = Math.min(
                  100,
                  Math.round((milestone.metricValueUGX / nextTargetUGX) * 100)
                );

                return (
                  <div
                    key={milestone.id}
                    onClick={() => markMilestoneRead(milestone.id)}
                    className={`p-3.5 rounded-xl border transition-all ${
                      !milestone.isRead
                        ? 'bg-neutral-850 border-neutral-700/80 shadow-xs'
                        : 'bg-neutral-950 border-neutral-850 opacity-90'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700/60 flex items-center justify-center shrink-0 mt-0.5">
                          {getCategoryIcon(milestone.category)}
                        </div>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xs font-bold text-white tracking-tight">
                              {milestone.title}
                            </h3>
                            <span
                              className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border font-semibold ${getTierBadge(
                                milestone.tier
                              )}`}
                            >
                              {milestone.tier} Tier
                            </span>
                            {!milestone.isRead && (
                              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" title="Unread" />
                            )}
                          </div>

                          <p className="text-xs text-neutral-300 leading-relaxed">
                            {milestone.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-neutral-400 pt-1">
                            <span>
                              Threshold Met: <strong className="text-neutral-200">{formatUGX(milestone.thresholdUGX)}</strong>
                            </span>
                            <span>·</span>
                            <span>
                              Current Metric: <strong className="text-emerald-400">{formatUGX(milestone.metricValueUGX)}</strong> ({formatCurrency(milestone.metricValueUGX, displayCurrency)})
                            </span>
                            <span>·</span>
                            <span>{formatDateTime(milestone.timestamp)}</span>
                          </div>

                          {/* Next tier progression meter */}
                          <div className="pt-1.5 max-w-md">
                            <div className="flex justify-between text-[10px] font-mono text-neutral-400 mb-0.5">
                              <span>Pacing to next tier ({formatUGX(nextTargetUGX)})</span>
                              <span>{progressToNext}%</span>
                            </div>
                            <div className="w-full bg-neutral-800 rounded-full h-1 overflow-hidden">
                              <div
                                className="bg-amber-400 h-1 rounded-full transition-all"
                                style={{ width: `${progressToNext}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action & Dismiss Buttons */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {milestone.ctaText && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCtaClick(milestone);
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors flex items-center gap-1"
                          >
                            <span>{milestone.ctaText}</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            dismissMilestone(milestone.id);
                          }}
                          className="p-1 text-neutral-400 hover:text-white rounded hover:bg-neutral-800 transition-colors"
                          title="Dismiss notification"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
