import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Home,
  RotateCcw,
} from 'lucide-react';
import { ScoreRing } from '../components/ScoreRing.tsx';
import { getScoreBand } from '../data/roles.ts';
import type { CompletedInterviewRecord } from '../types/interview.ts';
import { formatDisplayDateTime } from '../utils/storage.ts';

interface ResultsPageProps {
  record: CompletedInterviewRecord;
  onPracticeAgain: () => void;
  onStartNew: () => void;
  onReturnHome: () => void;
  onViewProgress: () => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  record,
  onPracticeAgain,
  onStartNew,
  onReturnHome,
  onViewProgress,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    record.questions[0]?.id ?? null
  );

  const hasEvaluations = record.evaluatedCount > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-indigo-700">
            Interview Results Report
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {record.config.role}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600">
            <span>{record.config.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{record.config.interviewType}</span>
            <span aria-hidden="true">·</span>
            <span>{record.config.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{record.config.experienceLevel}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDisplayDateTime(record.completedAt)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewProgress}
          className="text-sm font-medium text-indigo-700 hover:text-indigo-800 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
        >
          View My Progress
        </button>
      </div>

      {/* Overall performance summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        {hasEvaluations ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-3 flex flex-col items-center justify-center md:border-r md:border-slate-200 md:pr-6">
              <ScoreRing score={record.overallScore} size={132} strokeWidth={10} />
              <p className="mt-2 text-xs text-slate-500 tabular-nums text-center">
                {record.evaluatedCount} of {record.totalQuestions} evaluated
              </p>
            </div>

            <div className="md:col-span-9 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Relevance</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {record.averageRelevance}
                  </p>
                  <p className="text-[11px] text-slate-500">out of 100</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">{record.accuracyLabel}</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {record.averageAccuracyOrReasoning}
                  </p>
                  <p className="text-[11px] text-slate-500">out of 100</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Clarity</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {record.averageClarity}
                  </p>
                  <p className="text-[11px] text-slate-500">out of 100</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Completeness</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {record.averageCompleteness}
                  </p>
                  <p className="text-[11px] text-slate-500">out of 100</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Completed <span className="font-semibold text-slate-900 tabular-nums">{record.answeredCount}</span> drafted answers and <span className="font-semibold text-slate-900 tabular-nums">{record.evaluatedCount}</span> AI-evaluated responses out of <span className="font-semibold text-slate-900 tabular-nums">{record.totalQuestions}</span> generated questions. All scores reflect actual Gemini evaluations from this session.
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              No answers were submitted for evaluation
            </h2>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              This session ended before any answers were evaluated by Gemini, so no overall score was calculated. Start another session and click &ldquo;Submit Answer&rdquo; on each question to receive full AI scoring.
            </p>
          </div>
        )}
      </section>

      {/* Aggregated insights */}
      {hasEvaluations && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-emerald-800">
              Key strengths
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-4">
              {record.topStrengths.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-amber-800">
              Areas requiring improvement
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-4">
              {record.topWeaknesses.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-indigo-800">
              Recommendations
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-4">
              {record.topRecommendations.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Individual question breakdown */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Question-by-question breakdown
        </h2>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {record.questions.map((question, idx) => {
            const evaluation = record.evaluations[question.id];
            const answer = (record.answers[question.id] ?? '').trim();
            const isExpanded = expandedId === question.id;
            const band = evaluation ? getScoreBand(evaluation.overallScore) : null;

            return (
              <div key={question.id}>
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : question.id)}
                  aria-expanded={isExpanded}
                  className="w-full px-5 sm:px-6 py-4 flex items-start sm:items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums pt-0.5 shrink-0">
                      Q{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-medium text-slate-900 leading-snug">
                        {question.question}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {question.topic}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {evaluation && band ? (
                      <div className="text-right">
                        <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {evaluation.overallScore}/100
                        </span>
                        <span className={`block text-[11px] font-semibold ${band.textClass}`}>
                          {band.label}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                        {answer ? 'Draft only' : 'Skipped'}
                      </span>
                    )}
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 bg-slate-50/70 space-y-4 border-t border-slate-100">
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Your submitted answer</p>
                      <p className="mt-1.5 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                        {answer || 'No answer was entered for this question.'}
                      </p>
                    </div>

                    {evaluation && (
                      <>
                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-700 pt-2 border-t border-slate-200 tabular-nums">
                          <span>
                            Relevance: <strong className="font-mono text-slate-900">{evaluation.relevanceScore}/100</strong>
                          </span>
                          <span>
                            {evaluation.accuracyLabel}:{' '}
                            <strong className="font-mono text-slate-900">
                              {evaluation.accuracyOrReasoningScore}/100
                            </strong>
                          </span>
                          <span>
                            Clarity: <strong className="font-mono text-slate-900">{evaluation.clarityScore}/100</strong>
                          </span>
                          <span>
                            Completeness:{' '}
                            <strong className="font-mono text-slate-900">{evaluation.completenessScore}/100</strong>
                          </span>
                        </div>

                        <p className="text-sm text-slate-700 leading-relaxed">
                          <span className="font-semibold text-slate-900">Summary:</span>{' '}
                          {evaluation.verdict}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="font-semibold text-emerald-800 text-xs">Strengths</p>
                            <ul className="mt-1.5 list-disc pl-4 space-y-1 text-slate-700">
                              {evaluation.strengths.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-semibold text-amber-800 text-xs">To improve</p>
                            <ul className="mt-1.5 list-disc pl-4 space-y-1 text-slate-700">
                              {evaluation.weaknesses.map((w, i) => (
                                <li key={i}>{w}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-slate-700">
                            Sample improved answer
                          </p>
                          <p className="mt-1.5 p-3.5 rounded-lg bg-white border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                            {evaluation.sampleImprovedAnswer}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom actions */}
      <div className="pt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onPracticeAgain}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Practise Again
        </button>

        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
        >
          Start a New Interview
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onReturnHome}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-sm font-medium transition-colors cursor-pointer"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          Return to Home
        </button>
      </div>
    </div>
  );
};
