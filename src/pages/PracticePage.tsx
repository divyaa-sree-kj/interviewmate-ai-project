import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flag,
  HelpCircle,
  Loader2,
  RotateCcw,
  Send,
} from 'lucide-react';
import { ScoreRing } from '../components/ScoreRing.tsx';
import { getScoreBand } from '../data/roles.ts';
import type { ActiveInterviewSession, AnswerEvaluation } from '../types/interview.ts';

interface PracticePageProps {
  session: ActiveInterviewSession;
  onUpdateAnswer: (questionId: string, answer: string) => void;
  onChangeIndex: (index: number) => void;
  onEvaluateAnswer: (questionId: string, answer: string) => Promise<void>;
  evaluatingQuestionId: string | null;
  evaluationError: string | null;
  onClearEvaluationError: () => void;
  onFinishInterview: () => void;
  onStartNewSetup: () => void;
}

const MetricBar: React.FC<{ label: string; score: number }> = ({ label, score }) => {
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const band = getScoreBand(safeScore);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono font-semibold text-slate-900 tabular-nums">
          {safeScore}/100
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${band.barClass}`}
          style={{
            width: `${safeScore}%`,
            transition: 'width 350ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>
    </div>
  );
};

export const PracticePage: React.FC<PracticePageProps> = ({
  session,
  onUpdateAnswer,
  onChangeIndex,
  onEvaluateAnswer,
  evaluatingQuestionId,
  evaluationError,
  onClearEvaluationError,
  onFinishInterview,
  onStartNewSetup,
}) => {
  const [showHint, setShowHint] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);

  const currentQuestion = session.questions[session.currentIndex];
  const currentAnswer = currentQuestion ? session.answers[currentQuestion.id] ?? '' : '';
  const currentEvaluation: AnswerEvaluation | undefined = currentQuestion
    ? session.evaluations[currentQuestion.id]
    : undefined;
  const isEvaluatingThis = evaluatingQuestionId === currentQuestion?.id;

  const totalQuestions = session.questions.length;
  const evaluatedCount = session.questions.filter((q) => Boolean(session.evaluations[q.id])).length;
  const answeredCount = session.questions.filter(
    (q) => (session.answers[q.id] ?? '').trim().length > 0
  ).length;
  const progressPercent = Math.round(((session.currentIndex + 1) / totalQuestions) * 100);
  const wordCount = currentAnswer.trim()
    ? currentAnswer.trim().split(/\s+/).length
    : 0;

  useEffect(() => {
    setShowHint(false);
    setValidationError(null);
  }, [session.currentIndex]);

  if (!currentQuestion) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          No active interview found
        </h1>
        <p className="mt-2 text-slate-600 text-sm">
          Set up a new interview session to start practising with Gemini-generated questions.
        </p>
        <button
          type="button"
          onClick={onStartNewSetup}
          className="mt-6 px-5 py-3 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold cursor-pointer"
        >
          Start Interview Setup
        </button>
      </div>
    );
  }

  const handleSubmit = async () => {
    const trimmed = currentAnswer.trim();
    if (!trimmed) {
      setValidationError('Please write your answer before submitting for AI evaluation.');
      return;
    }
    if (trimmed.length < 3) {
      setValidationError('Please provide a slightly longer answer before evaluating.');
      return;
    }
    setValidationError(null);
    onClearEvaluationError();
    await onEvaluateAnswer(currentQuestion.id, trimmed);
  };

  const handleFinishClick = () => {
    if (evaluatedCount < totalQuestions || answeredCount < totalQuestions) {
      setShowFinishConfirm(true);
    } else {
      onFinishInterview();
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 animate-fade-in">
      {/* Session header metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {session.config.role}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600">
            <span>{session.config.interviewType}</span>
            <span aria-hidden="true">·</span>
            <span>{session.config.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{session.config.experienceLevel}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleFinishClick}
          disabled={Boolean(evaluatingQuestionId)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <Flag className="w-4 h-4 text-indigo-700" aria-hidden="true" />
          Finish Interview
        </button>
      </div>

      {/* Progress bar & question jumper */}
      <div className="py-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-medium text-slate-900 tabular-nums">
            Question <span className="font-mono font-semibold">{session.currentIndex + 1}</span> of{' '}
            <span className="font-mono font-semibold">{totalQuestions}</span>
          </span>
          <span className="text-slate-600 tabular-nums">
            {evaluatedCount} evaluated · {answeredCount} drafted
          </span>
        </div>

        <div className="h-2 rounded-full bg-slate-200 overflow-hidden" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
          <div
            className="h-full bg-indigo-700 rounded-full"
            style={{
              width: `${progressPercent}%`,
              transition: 'width 260ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1" role="tablist" aria-label="Jump to question">
          {session.questions.map((q, idx) => {
            const isCurrent = idx === session.currentIndex;
            const isEvaluated = Boolean(session.evaluations[q.id]);
            const hasDraft = (session.answers[q.id] ?? '').trim().length > 0;
            return (
              <button
                key={q.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Question ${idx + 1}${isEvaluated ? ', evaluated' : hasDraft ? ', answered draft' : ', unanswered'}`}
                onClick={() => onChangeIndex(idx)}
                className={`inline-flex items-center justify-center gap-1 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                  totalQuestions > 15
                    ? 'min-w-[34px] h-8 px-2'
                    : 'min-w-[38px] h-9 px-2.5'
                } ${
                  isCurrent
                    ? 'border-indigo-700 bg-indigo-700 text-white'
                    : isEvaluated
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : hasDraft
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                {idx + 1}
                {isEvaluated && !isCurrent && <Check className="w-3 h-3" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active question & answer card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-6">
        <div className="space-y-3">
          <div className="text-xs font-medium text-indigo-700">
            Topic: {currentQuestion.topic}
          </div>
          <h2 className="font-display text-lg sm:text-xl md:text-2xl font-semibold text-slate-900 leading-snug">
            {currentQuestion.question}
          </h2>

          {/* Collapsible approach hint */}
          <div>
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-700 transition-colors cursor-pointer"
              aria-expanded={showHint}
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              {showHint ? 'Hide interviewer focus hint' : 'Show interviewer focus hint'}
              {showHint ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
            {showHint && (
              <div className="mt-2.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 space-y-1.5">
                <p>
                  <span className="font-semibold text-slate-900">Approach:</span>{' '}
                  {currentQuestion.hint}
                </p>
                <p>
                  <span className="font-semibold text-slate-900">What reviewers look for:</span>{' '}
                  {currentQuestion.expectedFocus}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Answer editor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="candidate-answer"
              className="text-sm font-semibold text-slate-900"
            >
              Your answer
            </label>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {wordCount} {wordCount === 1 ? 'word' : 'words'} · Saved automatically
            </span>
          </div>

          <textarea
            id="candidate-answer"
            rows={7}
            maxLength={6000}
            value={currentAnswer}
            onChange={(e) => {
              onUpdateAnswer(currentQuestion.id, e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="Write a clear, structured answer as you would explain it in a real interview..."
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm sm:text-base text-slate-900 leading-relaxed placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 resize-y min-h-[180px]"
          />

          {validationError && (
            <p role="alert" className="text-xs sm:text-sm font-medium text-rose-600">
              {validationError}
            </p>
          )}
        </div>

        {evaluationError && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-200 rounded-lg p-4 flex items-start gap-3 text-rose-900"
          >
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm flex-1">
              <p className="font-semibold">Evaluation could not be completed</p>
              <p className="mt-0.5 text-rose-800">{evaluationError}</p>
              <p className="mt-1 text-xs text-rose-700">Your written answer has been preserved.</p>
            </div>
            <button
              type="button"
              onClick={onClearEvaluationError}
              className="text-xs font-medium text-rose-700 hover:text-rose-900 underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Primary navigation & action controls */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={session.currentIndex === 0}
              onClick={() => onChangeIndex(session.currentIndex - 1)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              disabled={session.currentIndex === totalQuestions - 1}
              onClick={() => onChangeIndex(session.currentIndex + 1)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              Next
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            disabled={isEvaluatingThis}
            onClick={handleSubmit}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 disabled:bg-indigo-400 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-wait whitespace-nowrap"
          >
            {isEvaluatingThis ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Evaluating Answer...
              </>
            ) : currentEvaluation ? (
              <>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Re-evaluate Answer
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                Submit Answer
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading state indicator while Gemini evaluates */}
      {isEvaluatingThis && (
        <div
          aria-live="polite"
          className="mt-6 bg-white border border-slate-200 rounded-xl p-6 flex items-center gap-4"
        >
          <Loader2 className="w-6 h-6 text-indigo-700 animate-spin shrink-0" aria-hidden="true" />
          <div>
            <p className="font-display text-base font-semibold text-slate-900">
              Evaluating your response with Gemini
            </p>
            <p className="text-sm text-slate-600 mt-0.5">
              Scoring relevance, {session.config.interviewType === 'Technical' ? 'technical accuracy' : 'reasoning & judgment'}, clarity, and completeness...
            </p>
          </div>
        </div>
      )}

      {/* Evaluation feedback panel */}
      {currentEvaluation && !isEvaluatingThis && (
        <section
          aria-label="Answer evaluation feedback"
          className="mt-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-6 animate-fade-in"
        >
          <div className="flex flex-col md:flex-row md:items-center gap-6 pb-6 border-b border-slate-200">
            <div className="shrink-0 flex justify-center md:justify-start">
              <ScoreRing score={currentEvaluation.overallScore} />
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  AI Evaluation Summary
                </h3>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {currentEvaluation.verdict}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MetricBar label="Relevance" score={currentEvaluation.relevanceScore} />
                <MetricBar
                  label={currentEvaluation.accuracyLabel}
                  score={currentEvaluation.accuracyOrReasoningScore}
                />
                <MetricBar label="Clarity" score={currentEvaluation.clarityScore} />
                <MetricBar label="Completeness" score={currentEvaluation.completenessScore} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="text-sm font-semibold text-emerald-800">
                What you did well
              </h4>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-4">
                {currentEvaluation.strengths.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-amber-800">
                Missing or incorrect points
              </h4>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-4">
                {currentEvaluation.weaknesses.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-indigo-800">
                Improvement suggestions
              </h4>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-4">
                {currentEvaluation.suggestions.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200">
            <h4 className="text-sm font-semibold text-slate-900">
              Sample improved answer
            </h4>
            <p className="mt-2.5 p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {currentEvaluation.sampleImprovedAnswer}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {session.currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => onChangeIndex(session.currentIndex + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Next Question
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishClick}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Flag className="w-4 h-4" aria-hidden="true" />
                View Final Results
              </button>
            )}
          </div>
        </section>
      )}

      {/* Accessible confirmation modal when finishing an incomplete interview */}
      {showFinishConfirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="finish-modal-title"
        >
          <div className="bg-white rounded-xl border border-slate-200 shadow-lg max-w-md w-full p-6 space-y-4">
            <h3 id="finish-modal-title" className="font-display text-lg font-bold text-slate-900">
              Finish this interview early?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              You have evaluated{' '}
              <span className="font-semibold text-slate-900 tabular-nums">
                {evaluatedCount} of {totalQuestions}
              </span>{' '}
              questions. Your results report will be calculated strictly from the answers you submitted for evaluation.
            </p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowFinishConfirm(false)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
              >
                Continue Practising
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowFinishConfirm(false);
                  onFinishInterview();
                }}
                className="px-4 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold cursor-pointer"
              >
                Finish and View Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
