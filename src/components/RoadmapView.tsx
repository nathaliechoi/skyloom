import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Flame,
  BookOpen,
  MessageSquare,
  AlertTriangle,
  ArrowRight,
  Trophy,
  Star,
} from 'lucide-react';
import { GlossaryCategoryId, LearningProgress } from '../types';
import { ROADMAP_DAYS, WEEK_META } from '../data/roadmap';

interface RoadmapViewProps {
  progress: LearningProgress;
  totalTermsCount: number;
  onToggleDay: (day: number) => void;
  onJumpToGlossary: (category: GlossaryCategoryId) => void;
  onJumpToRoleplay: (scenarioId: string) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  progress,
  totalTermsCount,
  onToggleDay,
  onJumpToGlossary,
  onJumpToRoleplay,
}) => {
  const [selectedWeek, setSelectedWeek] = useState<1 | 2 | 3 | 4 | 0>(0);

  const completedCount = progress.completedDays.length;
  const pct = Math.round((completedCount / 30) * 100);
  const nextDay = ROADMAP_DAYS.find((d) => !progress.completedDays.includes(d.day)) ?? ROADMAP_DAYS[29];

  const visibleWeeks = selectedWeek === 0 ? WEEK_META : WEEK_META.filter((w) => w.week === selectedWeek);

  return (
    <div className="space-y-5">
      {/* Top Progress Dashboard */}
      <section className="sky-card p-4 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-[#0284C7]">
              <Trophy className="h-3.5 w-3.5" />
              30 天全品类服装外贸英文冲刺
            </div>
            <h1 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">
              从看懂 Tech Pack 到独立拿下欧美大单
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              下一站推荐：<strong className="text-[#0284C7]">Day {nextDay.day} · {nextDay.title}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onJumpToGlossary(nextDay.focusCategory)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7FB] bg-sky-50 px-3.5 py-2 text-xs font-semibold text-[#0284C7] hover:bg-sky-100"
            >
              <BookOpen className="h-4 w-4" />
              今日术语库
            </button>
            <button
              type="button"
              onClick={() => onJumpToRoleplay(nextDay.scenarioId)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0369A1]"
            >
              <MessageSquare className="h-4 w-4" />
              开始今日 AI 对练
            </button>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] p-3">
            <div className="text-[11px] font-medium text-slate-500">路线图打卡</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold text-[#0284C7] tabular-nums">{completedCount}</span>
              <span className="text-xs text-slate-500">/ 30 天 ({pct}%)</span>
            </div>
          </div>
          <div className="rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] p-3">
            <div className="text-[11px] font-medium text-slate-500">连续活跃</div>
            <div className="mt-1 flex items-center gap-1">
              <Flame className="h-4 w-4 text-amber-500" />
              <span className="text-xl font-bold text-slate-900 tabular-nums">{progress.streakDays}</span>
              <span className="text-xs text-slate-500">天</span>
            </div>
          </div>
          <div className="rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] p-3">
            <div className="text-[11px] font-medium text-slate-500">词库掌握 / 收藏</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold text-emerald-600 tabular-nums">
                {progress.masteredTermIds.length}
              </span>
              <span className="text-xs text-slate-500">
                / {totalTermsCount}（<Star className="inline h-3 w-3 text-amber-500" /> {progress.starredTermIds.length}）
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] p-3">
            <div className="text-[11px] font-medium text-slate-500">AI 实战对话</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold text-slate-900 tabular-nums">{progress.totalRoleplayTurns}</span>
              <span className="text-xs text-slate-500">轮谈判</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-sky-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-sky-400 transition-all duration-500"
              style={{ width: `${Math.max(pct, 2)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Week Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedWeek(0)}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            selectedWeek === 0
              ? 'bg-[#0284C7] text-white'
              : 'border border-[#CFE7FB] bg-white text-slate-700 hover:bg-sky-50'
          }`}
        >
          全部 4 周 (30天)
        </button>
        {WEEK_META.map((w) => {
          const weekDays = ROADMAP_DAYS.filter((d) => d.week === w.week);
          const doneInWeek = weekDays.filter((d) => progress.completedDays.includes(d.day)).length;
          return (
            <button
              key={w.week}
              type="button"
              onClick={() => setSelectedWeek(w.week)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedWeek === w.week
                  ? 'bg-[#0284C7] text-white'
                  : 'border border-[#CFE7FB] bg-white text-slate-700 hover:bg-sky-50'
              }`}
            >
              第 {w.week} 周 ({doneInWeek}/{weekDays.length})
            </button>
          );
        })}
      </div>

      {/* Weeks & Day Cards */}
      <div className="space-y-6">
        {visibleWeeks.map((week) => {
          const days = ROADMAP_DAYS.filter((d) => d.week === week.week);
          return (
            <div key={week.week} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{week.title}</h2>
                  <p className="text-xs text-slate-500">{week.subtitle}</p>
                </div>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0284C7]">
                  {week.days}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {days.map((day) => {
                  const done = progress.completedDays.includes(day.day);
                  return (
                    <article
                      key={day.day}
                      className={`sky-card flex flex-col justify-between p-4 transition ${
                        done ? 'border-emerald-300 bg-emerald-50/20' : 'hover:border-sky-400'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                                  done
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-sky-100 text-[#0284C7]'
                                }`}
                              >
                                DAY {day.day}
                              </span>
                              <h3 className="text-sm font-bold text-slate-900">{day.title}</h3>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">{day.subtitle}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleDay(day.day)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                              done
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'border border-[#CFE7FB] bg-white text-slate-600 hover:border-[#0284C7] hover:text-[#0284C7]'
                            }`}
                          >
                            {done ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                已打卡
                              </>
                            ) : (
                              <>
                                <Circle className="h-3.5 w-3.5" />
                                打卡
                              </>
                            )}
                          </button>
                        </div>

                        {/* Objectives */}
                        <ul className="space-y-1 text-xs text-slate-700">
                          {day.objectives.map((obj, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284C7]" />
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Key Terms */}
                        <div className="flex flex-wrap gap-1.5">
                          {day.keyTerms.map((term) => (
                            <span
                              key={term}
                              className="rounded-md border border-[#CFE7FB] bg-[#F3F9FF] px-2 py-0.5 text-[11px] font-medium text-sky-900"
                            >
                              {term}
                            </span>
                          ))}
                        </div>

                        {/* Amber Pitfall */}
                        <div className="pitfall-box flex items-start gap-2 p-2.5 text-[11px] leading-relaxed">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <div>
                            <span className="font-semibold">大货避坑：</span>
                            {day.pitfallTip}
                          </div>
                        </div>
                      </div>

                      {/* Footer Quick Jump */}
                      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#E6F2FC] pt-3">
                        <span className="text-[11px] text-slate-500 truncate">{day.dailyTask}</span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onJumpToGlossary(day.focusCategory)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#CFE7FB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0284C7] hover:bg-sky-50"
                          >
                            术语库
                          </button>
                          <button
                            type="button"
                            onClick={() => onJumpToRoleplay(day.scenarioId)}
                            className="inline-flex items-center gap-0.5 rounded-lg bg-[#0284C7] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0369A1]"
                          >
                            AI 对练
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
