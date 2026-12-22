import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { CAREER_CATEGORIES } from '../data/roles.ts';

interface AboutPageProps {
  onStartInterview: () => void;
}

const ABOUT_IMAGE = '/src/assets/images/about_preparation_studio_1797948158020.jpg';

export const AboutPage: React.FC<AboutPageProps> = ({ onStartInterview }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-sm font-medium text-indigo-700">About InterviewMate AI</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
            Practical interview coaching for every career path.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            InterviewMate AI helps students, freshers, and working professionals prepare for real interviews with role-specific questions and honest, structured feedback. Instead of forcing everyone through the same generic checklist, every session adapts to your exact job role, experience level, interview format, and target skills.
          </p>
          <p className="text-base text-slate-600 leading-relaxed">
            All question generation and answer evaluations run securely on the server side using the Google Gemini API. If the AI service is temporarily unreachable or unconfigured, the app reports the issue clearly rather than substituting simulated questions or fabricated grades.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartInterview}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Start Practising
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3]">
            {!imgError ? (
              <img
                src={ABOUT_IMAGE}
                alt="Career planning notebook and study materials inside a sunlit modern office library"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 flex flex-col items-center justify-center p-8 text-white text-center">
                <BookOpen className="w-8 h-8 text-indigo-300 mb-3" aria-hidden="true" />
                <p className="font-display text-lg font-semibold">
                  Practice Smarter. Improve Continuously.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-slate-200 pt-12">
        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            How answers are evaluated
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Technical interviews are evaluated on technical accuracy, relevance, clarity, and completeness. HR, behavioural, situational, and mixed interviews are graded on relevance, reasoning and judgment, clarity, and completeness—with a sample improved answer calibrated to your experience level.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Privacy and local history
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            No account creation is required. Draft answers and completed interview reports are stored locally in your browser&apos;s storage so you can review past sessions or delete them at any time. API keys stay strictly on the backend server.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Covered career categories
          </h2>
          <ul className="text-sm text-slate-600 space-y-1">
            {CAREER_CATEGORIES.map((cat) => (
              <li key={cat.id}>
                {cat.name} ({cat.roles.length} roles)
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
