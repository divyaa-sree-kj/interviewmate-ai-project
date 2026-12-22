import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, Trash2 } from 'lucide-react';
import { CAREER_CATEGORIES, getScoreBand } from '../data/roles.ts';
import type { CompletedInterviewRecord } from '../types/interview.ts';
import { formatDisplayDate } from '../utils/storage.ts';

interface ProgressPageProps {
  history: CompletedInterviewRecord[];
  onOpenRecord: (record: CompletedInterviewRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onStartInterview: () => void;
}

const ScoreTrendChart: React.FC<{ records: CompletedInterviewRecord[] }> = ({ records }) => {
  const ordered = [...records].reverse().slice(-12);
  const width = 760;
  const height = 220;
  const padX = 44;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = ordered.map((r, i) => {
    const x =
      ordered.length === 1
        ? width / 2
        : padX + (i / (ordered.length - 1)) * innerW;
    const y = padY + (1 - Math.max(0, Math.min(100, r.overallScore)) / 100) * innerH;
    return { x, y, score: r.overallScore, role: r.config.role, date: formatDisplayDate(r.completedAt) };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const yTicks = [0, 25, 50, 75, 100];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[460px] h-auto"
        role="img"
        aria-label="Interview score trend across recent evaluated sessions"
      >
        {yTicks.map((tick) => {
          const y = padY + (1 - tick / 100) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
              <text
                x={padX - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px]"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {tick}
              </text>
            </g>
          );
        })}

        <polyline
          fill="none"
          stroke="#4F46E5"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polyline}
        />

        {points.map((p, idx) => (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5"
              fill="#FFFFFF"
              stroke="#3730A3"
              strokeWidth="2.5"
            />
            <title>{`${p.role} (${p.date}): ${p.score}/100`}</title>
            <text
              x={p.x}
              y={p.y - 11}
              textAnchor="middle"
              className="fill-slate-700 text-[11px] font-semibold"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              {p.score}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const ProgressPage: React.FC<ProgressPageProps> = ({
  history,
  onOpenRecord,
  onDeleteRecord,
  onClearAll,
  onStartInterview,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const evaluatedSessions = useMemo(
    () => history.filter((r) => r.evaluatedCount > 0),
    [history]
  );

  const stats = useMemo(() => {
    const totalQuestionsEvaluated = history.reduce((sum, r) => sum + r.evaluatedCount, 0);
    const avgScore =
      evaluatedSessions.length > 0
        ? Math.round(
            evaluatedSessions.reduce((sum, r) => sum + r.overallScore, 0) /
              evaluatedSessions.length
          )
        : null;
    const bestScore =
      evaluatedSessions.length > 0
        ? Math.max(...evaluatedSessions.map((r) => r.overallScore))
        : null;

    return {
      totalSessions: history.length,
      totalQuestionsEvaluated,
      avgScore,
      bestScore,
    };
  }, [history, evaluatedSessions]);

  const filteredHistory = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return history.filter((record) => {
      if (categoryFilter !== 'all' && record.config.categoryId !== categoryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        record.config.role.toLowerCase().includes(query) ||
        record.config.interviewType.toLowerCase().includes(query) ||
        record.config.categoryName.toLowerCase().includes(query)
      );
    });
  }, [history, searchQuery, categoryFilter]);

  if (history.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center animate-fade-in">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12 space-y-5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            My Progress
          </h1>
          <p className="text-base text-slate-600 max-w-md mx-auto leading-relaxed">
            You haven&apos;t completed an interview yet. Start your first practice session!
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartInterview}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Start Practising
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs text-slate-500 pt-2">
            Completed interview results are saved locally in your browser so your progress stays available across visits.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            My Progress
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            Review real scores and feedback from your completed interview sessions stored in this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartInterview}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          New Interview
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Sessions completed</p>
          <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {stats.totalSessions}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Questions evaluated</p>
          <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {stats.totalQuestionsEvaluated}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Average score</p>
          <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {stats.avgScore !== null ? `${stats.avgScore}` : '—'}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Highest score</p>
          <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {stats.bestScore !== null ? `${stats.bestScore}` : '—'}
          </p>
        </div>
      </div>

      {/* Score trend */}
      {evaluatedSessions.length >= 2 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Recent score trend
            </h2>
            <span className="text-xs text-slate-500">
              Last {Math.min(12, evaluatedSessions.length)} evaluated sessions
            </span>
          </div>
          <ScoreTrendChart records={evaluatedSessions} />
        </section>
      )}

      {/* Search & filter controls */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by job role or type..."
                aria-label="Search interview history"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by career category"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            >
              <option value="all">All categories</option>
              {CAREER_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.shortName}
                </option>
              ))}
            </select>
          </div>

          {!confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap"
            >
              Clear history
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-700">Delete all sessions?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmClearAll(false);
                  onClearAll();
                }}
                className="font-semibold text-rose-700 hover:underline cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* History table (desktop) & stacked cards (mobile) */}
        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No sessions match your current search or filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Job role</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Evaluated</th>
                  <th className="py-3 px-4 text-right">Score</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredHistory.map((record) => {
                  const hasScore = record.evaluatedCount > 0;
                  const band = hasScore ? getScoreBand(record.overallScore) : null;
                  return (
                    <tr key={record.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-slate-900">
                          {record.config.role}
                        </div>
                        <div className="text-xs text-slate-500">
                          {record.config.categoryName} · {record.config.difficulty}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {record.config.interviewType}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {formatDisplayDate(record.completedAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {record.evaluatedCount}/{record.totalQuestions}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {hasScore && band ? (
                          <div>
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              {record.overallScore}/100
                            </span>
                            <span className={`block text-[11px] font-semibold ${band.textClass}`}>
                              {band.label}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500">Not graded</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenRecord(record)}
                            className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                          >
                            View Report
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(record.id)}
                            aria-label={`Delete ${record.config.role} interview from ${formatDisplayDate(record.completedAt)}`}
                            className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
