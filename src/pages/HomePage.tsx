import React, { useState } from 'react';
import { ArrowRight, BookOpen, Briefcase, CheckCircle2, FileText, Target } from 'lucide-react';
import { CAREER_CATEGORIES } from '../data/roles.ts';
import type { AppRoute, CareerCategoryId } from '../types/interview.ts';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onQuickStartRole: (categoryId: CareerCategoryId, role: string) => void;
  hasActiveSession: boolean;
  onResumeSession: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_interview_workspace_1797948153601.jpg';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose your field and role',
    description:
      'Pick from five career domains and 28 listed job roles—or enter any custom job title—along with experience level, interview type, and difficulty.',
  },
  {
    step: '02',
    title: 'Generate live interview questions',
    description:
      'Gemini creates a tailored set of 5, 10, or 15 realistic questions adapted to your exact role, optional skills, and career stage.',
  },
  {
    step: '03',
    title: 'Answer and get scored feedback',
    description:
      'Write responses one question at a time. Submit any answer to receive structured scores, strengths, missing points, suggestions, and a sample improved answer.',
  },
  {
    step: '04',
    title: 'Review results and track growth',
    description:
      'Finish your session to view an aggregated performance report and compare real completed sessions over time in My Progress.',
  },
];

const CAPABILITIES = [
  {
    icon: Target,
    title: 'Role-specific question sets',
    description:
      'A Python Developer receives programming and architecture prompts; an HR Executive receives recruitment, conflict resolution, and employee-relations scenarios.',
  },
  {
    icon: CheckCircle2,
    title: 'Calibrated multi-criteria scoring',
    description:
      'Answers are graded out of 100 across relevance, accuracy or reasoning, clarity, and completeness—with honest scores that reflect what you actually wrote.',
  },
  {
    icon: FileText,
    title: 'Actionable improvement guidance',
    description:
      'Every evaluation points out what you handled well, what fell short, specific steps to strengthen your response, and a realistic sample answer.',
  },
  {
    icon: BookOpen,
    title: 'Cross-domain career coverage',
    description:
      'Designed for students, freshers, and working professionals across Engineering, Business Management, Commerce & Finance, Arts & Science, and service roles.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onQuickStartRole,
  hasActiveSession,
  onResumeSession,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <div className="bg-slate-50">
      {/* Hero section: balanced 2-column split */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-indigo-700 mb-4">
                Practice Smarter · Improve Continuously · Get Interview-Ready
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)' }}
              >
                Prepare for Every Interview with AI.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Practise role-specific interview questions, evaluate your answers and improve your interview confidence with intelligent AI-powered feedback.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('setup')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600"
                >
                  Start Practising
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                {hasActiveSession ? (
                  <button
                    type="button"
                    onClick={onResumeSession}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-medium text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    Resume Active Session
                  </button>
                ) : (
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center justify-center px-3 py-3 text-sm sm:text-base font-medium text-slate-700 hover:text-indigo-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    See how it works
                  </a>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-500">
                <span>5 career domains</span>
                <span aria-hidden="true">·</span>
                <span>Custom job roles</span>
                <span aria-hidden="true">·</span>
                <span>Gemini question generation</span>
                <span aria-hidden="true">·</span>
                <span>No sign-up required</span>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm min-h-[260px] sm:min-h-[340px] lg:min-h-[400px] flex items-center justify-center">
                {!heroImgError ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Clean modern workspace with a laptop and notebook prepared for an interview"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 p-8 flex flex-col justify-end text-white">
                    <Briefcase className="w-8 h-8 text-indigo-300 mb-4" aria-hidden="true" />
                    <p className="font-display text-xl font-semibold">InterviewMate AI</p>
                    <p className="text-sm text-slate-300 mt-1">
                      Structured practice across every major career discipline.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core capabilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Built for realistic interview preparation
          </h2>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">
            Every question set and answer evaluation is generated live using the Gemini API—never recycled static prompts or simulated grades.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              How InterviewMate AI works
            </h2>
            <p className="mt-3 text-slate-600 text-base leading-relaxed">
              Four straightforward steps from selecting your target role to reviewing detailed feedback.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="pt-5 border-t border-slate-300">
                <span className="font-mono text-sm font-semibold text-indigo-700 tabular-nums">
                  {item.step}.
                </span>
                <h3 className="mt-2.5 font-display text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported career domains */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Practice across career domains
            </h2>
            <p className="mt-3 text-slate-600 text-base leading-relaxed">
              Select any role below to jump directly into interview setup, or enter your own custom job title.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('setup')}
            className="text-sm font-semibold text-indigo-700 hover:text-indigo-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open custom setup
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAREER_CATEGORIES.map((category, idx) => (
            <div
              key={category.id}
              className={`bg-white border border-slate-200 rounded-xl p-6 flex flex-col ${
                idx === 0 ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {category.name}
                </h3>
                <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap shrink-0">
                  {category.roles.length} roles
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-600">{category.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {category.roles.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => onQuickStartRole(category.id, role)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-800 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Ready to run your next practice interview?
            </h2>
            <p className="mt-2.5 text-slate-300 text-sm sm:text-base leading-relaxed">
              Configure your target role in under a minute and receive tailored questions generated specifically for your background.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('setup')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:ring-indigo-400"
          >
            Start Practising
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
