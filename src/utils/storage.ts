import type {
  ActiveInterviewSession,
  CompletedInterviewRecord,
} from '../types/interview.ts';

const ACTIVE_SESSION_KEY = 'interviewmate_active_session_v1';
const HISTORY_STORAGE_KEY = 'interviewmate_history_v1';
const MAX_HISTORY_RECORDS = 50;

export function loadActiveSession(): ActiveInterviewSession | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveInterviewSession;
    if (!parsed || !parsed.config || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveSession(session: ActiveInterviewSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
      return;
    }
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota issues without crashing user flow
  }
}

export function loadInterviewHistory(): CompletedInterviewRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as CompletedInterviewRecord[];
  } catch {
    return [];
  }
}

export function saveInterviewHistory(records: CompletedInterviewRecord[]): void {
  try {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(records.slice(0, MAX_HISTORY_RECORDS))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function addCompletedRecord(
  record: CompletedInterviewRecord
): CompletedInterviewRecord[] {
  const existing = loadInterviewHistory().filter((item) => item.id !== record.id);
  const updated = [record, ...existing].slice(0, MAX_HISTORY_RECORDS);
  saveInterviewHistory(updated);
  return updated;
}

export function deleteCompletedRecord(recordId: string): CompletedInterviewRecord[] {
  const updated = loadInterviewHistory().filter((item) => item.id !== recordId);
  saveInterviewHistory(updated);
  return updated;
}

export function clearInterviewHistory(): void {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function dedupeTake(items: string[], maxCount: number): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    const text = raw.trim();
    const key = text.toLowerCase();
    if (text && !seen.has(key)) {
      seen.add(key);
      result.push(text);
    }
    if (result.length >= maxCount) break;
  }
  return result;
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((acc, v) => acc + v, 0) / values.length);
}

export function buildCompletedRecord(
  session: ActiveInterviewSession
): CompletedInterviewRecord {
  const answeredCount = session.questions.filter(
    (q) => (session.answers[q.id] ?? '').trim().length > 0
  ).length;

  const evals = session.questions
    .map((q) => session.evaluations[q.id])
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  const accuracyLabel =
    session.config.interviewType === 'Technical'
      ? 'Technical Accuracy'
      : 'Reasoning & Judgment';

  return {
    id: session.id,
    config: session.config,
    questions: session.questions,
    answers: { ...session.answers },
    evaluations: { ...session.evaluations },
    startedAt: session.startedAt,
    completedAt: new Date().toISOString(),
    totalQuestions: session.questions.length,
    answeredCount,
    evaluatedCount: evals.length,
    overallScore: mean(evals.map((e) => e.overallScore)),
    averageRelevance: mean(evals.map((e) => e.relevanceScore)),
    averageAccuracyOrReasoning: mean(evals.map((e) => e.accuracyOrReasoningScore)),
    accuracyLabel,
    averageClarity: mean(evals.map((e) => e.clarityScore)),
    averageCompleteness: mean(evals.map((e) => e.completenessScore)),
    topStrengths: dedupeTake(
      evals.flatMap((e) => e.strengths),
      6
    ),
    topWeaknesses: dedupeTake(
      evals.flatMap((e) => e.weaknesses),
      6
    ),
    topRecommendations: dedupeTake(
      evals.flatMap((e) => e.suggestions),
      6
    ),
  };
}

export function formatDisplayDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString.slice(0, 10);
  }
}

export function formatDisplayDateTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString.slice(0, 16);
  }
}
