/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PracticePage } from './pages/PracticePage.tsx';
import { ProgressPage } from './pages/ProgressPage.tsx';
import { ResultsPage } from './pages/ResultsPage.tsx';
import { SetupPage } from './pages/SetupPage.tsx';
import { getCategoryById } from './data/roles.ts';
import type {
  ActiveInterviewSession,
  AppRoute,
  CareerCategoryId,
  CompletedInterviewRecord,
  InterviewConfig,
} from './types/interview.ts';
import {
  ApiClientError,
  requestAnswerEvaluation,
  requestInterviewQuestions,
} from './utils/api.ts';
import {
  addCompletedRecord,
  buildCompletedRecord,
  clearInterviewHistory,
  deleteCompletedRecord,
  loadActiveSession,
  loadInterviewHistory,
  saveActiveSession,
} from './utils/storage.ts';

function pathToRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  switch (clean) {
    case '/setup':
      return 'setup';
    case '/practice':
      return 'practice';
    case '/results':
      return 'results';
    case '/progress':
      return 'progress';
    case '/about':
      return 'about';
    default:
      return 'home';
  }
}

function routeToPath(route: AppRoute): string {
  switch (route) {
    case 'home':
      return '/';
    case 'setup':
      return '/setup';
    case 'practice':
      return '/practice';
    case 'results':
      return '/results';
    case 'progress':
      return '/progress';
    case 'about':
      return '/about';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    pathToRoute(window.location.pathname)
  );
  const [history, setHistory] = useState<CompletedInterviewRecord[]>(() =>
    loadInterviewHistory()
  );
  const [activeSession, setActiveSession] = useState<ActiveInterviewSession | null>(() =>
    loadActiveSession()
  );
  const [currentResult, setCurrentResult] = useState<CompletedInterviewRecord | null>(() => {
    const existing = loadInterviewHistory();
    return existing[0] ?? null;
  });
  const [setupPrefill, setSetupPrefill] = useState<Partial<InterviewConfig> | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [evaluatingQuestionId, setEvaluatingQuestionId] = useState<string | null>(null);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);

  const navigate = useCallback((nextRoute: AppRoute, options?: { replace?: boolean }) => {
    setRoute(nextRoute);
    const targetPath = routeToPath(nextRoute);
    if (window.location.pathname !== targetPath) {
      if (options?.replace) {
        window.history.replaceState(null, '', targetPath);
      } else {
        window.history.pushState(null, '', targetPath);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(pathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Persist active draft session automatically
  useEffect(() => {
    saveActiveSession(activeSession);
  }, [activeSession]);

  // Guard routes that require active data if user navigates directly
  useEffect(() => {
    if (route === 'practice' && !activeSession) {
      navigate('setup', { replace: true });
    } else if (route === 'results' && !currentResult) {
      navigate('progress', { replace: true });
    }
  }, [route, activeSession, currentResult, navigate]);

  const handleQuickStartRole = useCallback(
    (categoryId: CareerCategoryId, role: string) => {
      const cat = getCategoryById(categoryId);
      setGenerationError(null);
      setSetupPrefill({
        categoryId,
        categoryName: cat?.name,
        role,
        isCustomRole: false,
      });
      navigate('setup');
    },
    [navigate]
  );

  const handleGenerateInterview = useCallback(
    async (config: InterviewConfig) => {
      setIsGenerating(true);
      setGenerationError(null);
      setEvaluationError(null);

      try {
        const questions = await requestInterviewQuestions(config);
        const sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const newSession: ActiveInterviewSession = {
          id: sessionId,
          config,
          questions,
          answers: {},
          evaluations: {},
          currentIndex: 0,
          startedAt: new Date().toISOString(),
        };
        setActiveSession(newSession);
        saveActiveSession(newSession);
        setSetupPrefill(config);
        navigate('practice');
      } catch (error) {
        const message =
          error instanceof ApiClientError
            ? error.message
            : 'Unable to generate questions right now. Please try again.';
        setGenerationError(message);
      } finally {
        setIsGenerating(false);
      }
    },
    [navigate]
  );

  const handleUpdateAnswer = useCallback((questionId: string, answer: string) => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: answer,
        },
      };
    });
  }, []);

  const handleChangeQuestionIndex = useCallback((nextIndex: number) => {
    setEvaluationError(null);
    setActiveSession((prev) => {
      if (!prev) return prev;
      const clamped = Math.max(0, Math.min(prev.questions.length - 1, nextIndex));
      return { ...prev, currentIndex: clamped };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleEvaluateAnswer = useCallback(
    async (questionId: string, answer: string) => {
      if (!activeSession) return;
      const question = activeSession.questions.find((q) => q.id === questionId);
      if (!question) return;

      setEvaluatingQuestionId(questionId);
      setEvaluationError(null);

      try {
        const evaluation = await requestAnswerEvaluation({
          config: activeSession.config,
          question,
          answer,
        });

        setActiveSession((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            answers: {
              ...prev.answers,
              [questionId]: answer,
            },
            evaluations: {
              ...prev.evaluations,
              [questionId]: evaluation,
            },
          };
        });
      } catch (error) {
        const message =
          error instanceof ApiClientError
            ? error.message
            : 'Unable to evaluate your answer right now. Please try again.';
        setEvaluationError(message);
      } finally {
        setEvaluatingQuestionId(null);
      }
    },
    [activeSession]
  );

  const handleFinishInterview = useCallback(() => {
    if (!activeSession) return;
    const completed = buildCompletedRecord(activeSession);
    const updatedHistory = addCompletedRecord(completed);
    setHistory(updatedHistory);
    setCurrentResult(completed);
    setActiveSession(null);
    saveActiveSession(null);
    navigate('results');
  }, [activeSession, navigate]);

  const handlePracticeAgain = useCallback(() => {
    if (currentResult) {
      setGenerationError(null);
      setSetupPrefill(currentResult.config);
      void handleGenerateInterview(currentResult.config);
    } else {
      navigate('setup');
    }
  }, [currentResult, handleGenerateInterview, navigate]);

  const handleOpenRecord = useCallback(
    (record: CompletedInterviewRecord) => {
      setCurrentResult(record);
      navigate('results');
    },
    [navigate]
  );

  const handleDeleteRecord = useCallback(
    (id: string) => {
      const updated = deleteCompletedRecord(id);
      setHistory(updated);
      if (currentResult?.id === id) {
        setCurrentResult(updated[0] ?? null);
      }
    },
    [currentResult]
  );

  const handleClearHistory = useCallback(() => {
    clearInterviewHistory();
    setHistory([]);
    setCurrentResult(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar currentRoute={route} onNavigate={(next) => navigate(next)} />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={(next) => navigate(next)}
            onQuickStartRole={handleQuickStartRole}
            hasActiveSession={Boolean(activeSession)}
            onResumeSession={() => navigate('practice')}
          />
        )}

        {route === 'setup' && (
          <SetupPage
            initialConfig={setupPrefill}
            isGenerating={isGenerating}
            generationError={generationError}
            onClearError={() => setGenerationError(null)}
            onGenerate={handleGenerateInterview}
          />
        )}

        {route === 'practice' && activeSession && (
          <PracticePage
            session={activeSession}
            onUpdateAnswer={handleUpdateAnswer}
            onChangeIndex={handleChangeQuestionIndex}
            onEvaluateAnswer={handleEvaluateAnswer}
            evaluatingQuestionId={evaluatingQuestionId}
            evaluationError={evaluationError}
            onClearEvaluationError={() => setEvaluationError(null)}
            onFinishInterview={handleFinishInterview}
            onStartNewSetup={() => navigate('setup')}
          />
        )}

        {route === 'results' && currentResult && (
          <ResultsPage
            record={currentResult}
            onPracticeAgain={handlePracticeAgain}
            onStartNew={() => {
              setSetupPrefill(null);
              navigate('setup');
            }}
            onReturnHome={() => navigate('home')}
            onViewProgress={() => navigate('progress')}
          />
        )}

        {route === 'progress' && (
          <ProgressPage
            history={history}
            onOpenRecord={handleOpenRecord}
            onDeleteRecord={handleDeleteRecord}
            onClearAll={handleClearHistory}
            onStartInterview={() => navigate('setup')}
          />
        )}

        {route === 'about' && (
          <AboutPage onStartInterview={() => navigate('setup')} />
        )}
      </main>

      <Footer onNavigate={(next) => navigate(next)} />
    </div>
  );
}
