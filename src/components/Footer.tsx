import React from 'react';
import type { AppRoute } from '../types/interview.ts';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="max-w-md space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="28" height="28" rx="7" fill="#1E293B" />
                <path
                  d="M8.5 9.5H19.5M8.5 14H15.5M8.5 18.5H12.5"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="18.75" cy="18.25" r="2.75" fill="#818CF8" />
              </svg>
              <span className="font-display text-base font-bold tracking-tight">
                InterviewMate AI
              </span>
            </button>
            <p className="text-sm text-slate-400 leading-relaxed">
              Practice Smarter. Improve Continuously. Get Interview-Ready.
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Role-specific interview questions and structured answer evaluations powered securely by Google Gemini on the server side.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-10 gap-y-4 text-sm">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('setup')}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Start Interview
            </button>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              My Progress
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              About
            </button>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} InterviewMate AI. Built for career preparation.</p>
          <p>Interview history is stored locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
};
