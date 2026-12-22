import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import {
  CAREER_CATEGORIES,
  CUSTOM_QUESTION_OPTION,
  CUSTOM_ROLE_OPTION,
  DIFFICULTY_LEVELS,
  EXPERIENCE_LEVELS,
  getCategoryById,
  INTERVIEW_TYPES,
  MAX_QUESTION_COUNT,
  MIN_QUESTION_COUNT,
  QUESTION_COUNTS,
} from '../data/roles.ts';
import type {
  CareerCategoryId,
  DifficultyLevel,
  ExperienceLevel,
  InterviewConfig,
  InterviewType,
  QuestionCount,
} from '../types/interview.ts';

interface SetupPageProps {
  initialConfig?: Partial<InterviewConfig> | null;
  isGenerating: boolean;
  generationError: string | null;
  onClearError: () => void;
  onGenerate: (config: InterviewConfig) => Promise<void>;
}

export const SetupPage: React.FC<SetupPageProps> = ({
  initialConfig,
  isGenerating,
  generationError,
  onClearError,
  onGenerate,
}) => {
  const defaultCategoryId: CareerCategoryId =
    initialConfig?.categoryId ?? CAREER_CATEGORIES[0].id;
  const defaultCategory = getCategoryById(defaultCategoryId) ?? CAREER_CATEGORIES[0];

  const [categoryId, setCategoryId] = useState<CareerCategoryId>(defaultCategory.id);
  const [selectedRoleOption, setSelectedRoleOption] = useState<string>(() => {
    if (initialConfig?.isCustomRole) return CUSTOM_ROLE_OPTION;
    if (initialConfig?.role && defaultCategory.roles.includes(initialConfig.role)) {
      return initialConfig.role;
    }
    return defaultCategory.roles[0];
  });
  const [customRole, setCustomRole] = useState<string>(
    initialConfig?.isCustomRole ? initialConfig.role || '' : ''
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    initialConfig?.experienceLevel ?? 'Fresher'
  );
  const [interviewType, setInterviewType] = useState<InterviewType>(
    initialConfig?.interviewType ?? 'Technical'
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    initialConfig?.difficulty ?? 'Beginner'
  );
  const [questionCount, setQuestionCount] = useState<QuestionCount>(
    initialConfig?.questionCount ?? 5
  );
  const [isCustomCount, setIsCustomCount] = useState<boolean>(() => {
    if (initialConfig?.isCustomQuestionCount) return true;
    if (initialConfig?.questionCount && !QUESTION_COUNTS.includes(initialConfig.questionCount)) {
      return true;
    }
    return false;
  });
  const [customCountInput, setCustomCountInput] = useState<string>(() => {
    if (
      initialConfig?.isCustomQuestionCount ||
      (initialConfig?.questionCount && !QUESTION_COUNTS.includes(initialConfig.questionCount))
    ) {
      return String(initialConfig.questionCount ?? '');
    }
    return '';
  });
  const [skills, setSkills] = useState<string>(initialConfig?.skills ?? '');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!initialConfig) return;
    if (initialConfig.categoryId) {
      const cat = getCategoryById(initialConfig.categoryId) ?? CAREER_CATEGORIES[0];
      setCategoryId(cat.id);
      if (initialConfig.isCustomRole) {
        setSelectedRoleOption(CUSTOM_ROLE_OPTION);
        setCustomRole(initialConfig.role ?? '');
      } else if (initialConfig.role && cat.roles.includes(initialConfig.role)) {
        setSelectedRoleOption(initialConfig.role);
        setCustomRole('');
      } else {
        setSelectedRoleOption(cat.roles[0]);
      }
    }
    if (initialConfig.experienceLevel) setExperienceLevel(initialConfig.experienceLevel);
    if (initialConfig.interviewType) setInterviewType(initialConfig.interviewType);
    if (initialConfig.difficulty) setDifficulty(initialConfig.difficulty);
    if (initialConfig.questionCount) {
      setQuestionCount(initialConfig.questionCount);
      const shouldUseCustom =
        Boolean(initialConfig.isCustomQuestionCount) ||
        !QUESTION_COUNTS.includes(initialConfig.questionCount);
      setIsCustomCount(shouldUseCustom);
      setCustomCountInput(shouldUseCustom ? String(initialConfig.questionCount) : '');
    }
    if (typeof initialConfig.skills === 'string') setSkills(initialConfig.skills);
  }, [initialConfig]);

  const activeCategory = getCategoryById(categoryId) ?? CAREER_CATEGORIES[0];
  const isCustomRole = selectedRoleOption === CUSTOM_ROLE_OPTION;
  const resolvedRole = isCustomRole ? customRole.trim() : selectedRoleOption;

  const parseCustomCount = (raw: string): { valid: boolean; value?: number; error?: string } => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return {
        valid: false,
        error: `Please enter a whole number between ${MIN_QUESTION_COUNT} and ${MAX_QUESTION_COUNT}.`,
      };
    }
    if (!/^\d+$/.test(trimmed)) {
      return {
        valid: false,
        error: 'Please enter a valid whole number (no decimals or letters).',
      };
    }
    const num = Number(trimmed);
    if (!Number.isInteger(num) || num < MIN_QUESTION_COUNT || num > MAX_QUESTION_COUNT) {
      return {
        valid: false,
        error: `Number of questions must be between ${MIN_QUESTION_COUNT} and ${MAX_QUESTION_COUNT}.`,
      };
    }
    return { valid: true, value: num };
  };

  const customCountCheck = isCustomCount ? parseCustomCount(customCountInput) : null;
  const resolvedQuestionCount = isCustomCount
    ? customCountCheck?.valid && customCountCheck.value
      ? customCountCheck.value
      : null
    : questionCount;

  const handleCategoryChange = (nextId: CareerCategoryId) => {
    const nextCat = getCategoryById(nextId);
    if (!nextCat) return;
    setCategoryId(nextId);
    setSelectedRoleOption(nextCat.roles[0]);
    setCustomRole('');
    setFormErrors((prev) => ({ ...prev, role: '', customRole: '' }));
    onClearError();
  };

  const handleRoleChange = (value: string) => {
    setSelectedRoleOption(value);
    setFormErrors((prev) => ({ ...prev, role: '', customRole: '' }));
    onClearError();
  };

  const validateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!activeCategory) {
      errors.category = 'Please choose a career category.';
    }
    if (isCustomRole) {
      if (!customRole.trim()) {
        errors.customRole = 'Please enter your target job role.';
      } else if (customRole.trim().length < 2) {
        errors.customRole = 'Job role must be at least 2 characters long.';
      }
    } else if (!selectedRoleOption) {
      errors.role = 'Please select a job role.';
    }

    if (isCustomCount) {
      const check = parseCustomCount(customCountInput);
      if (!check.valid || check.value === undefined) {
        errors.questionCount = check.error ?? 'Please enter a number between 1 and 30.';
      }
    }

    if (skills.trim().length > 300) {
      errors.skills = 'Please keep optional skills under 300 characters.';
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const finalQuestionCount = isCustomCount
      ? Number(customCountInput.trim())
      : questionCount;

    const config: InterviewConfig = {
      categoryId: activeCategory.id,
      categoryName: activeCategory.name,
      role: resolvedRole,
      isCustomRole,
      experienceLevel,
      interviewType,
      difficulty,
      questionCount: finalQuestionCount,
      isCustomQuestionCount: isCustomCount,
      skills: skills.trim(),
    };

    await onGenerate(config);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 animate-fade-in">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Set up your interview session
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          Configure your role, experience, and focus area. Gemini will generate a tailored set of questions matching your exact selection.
        </p>
      </div>

      {generationError && (
        <div
          role="alert"
          className="mb-6 bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3 text-rose-900"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm leading-relaxed flex-1">
            <p className="font-semibold">Unable to generate interview questions</p>
            <p className="mt-0.5 text-rose-800">{generationError}</p>
          </div>
          <button
            type="button"
            onClick={onClearError}
            className="text-xs font-medium text-rose-700 hover:text-rose-900 underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <form
        onSubmit={validateAndSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Main configuration panel */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-8">
          {/* 1. Career Category */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-slate-900">
              1. Career category
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CAREER_CATEGORIES.map((category) => {
                const selected = category.id === categoryId;
                return (
                  <button
                    key={category.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => handleCategoryChange(category.id)}
                    aria-pressed={selected}
                    className={`text-left p-4 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                      selected
                        ? 'border-indigo-700 bg-indigo-50/70 text-slate-900'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900">
                      {category.name}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {category.roles.length} listed roles
                    </div>
                  </button>
                );
              })}
            </div>
            {formErrors.category && (
              <p className="text-xs font-medium text-rose-600">{formErrors.category}</p>
            )}
          </fieldset>

          {/* 2. Job Role */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div>
              <label
                htmlFor="job-role-select"
                className="block text-sm font-semibold text-slate-900"
              >
                2. Job role
              </label>
              <p className="mt-1 text-xs text-slate-500">
                Choose a listed role in {activeCategory.name}, or select &ldquo;Custom Job Role&rdquo; to enter any title.
              </p>
              <select
                id="job-role-select"
                value={selectedRoleOption}
                disabled={isGenerating}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 disabled:opacity-60"
              >
                {activeCategory.roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
                <option value={CUSTOM_ROLE_OPTION}>{CUSTOM_ROLE_OPTION}</option>
              </select>
              {formErrors.role && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{formErrors.role}</p>
              )}
            </div>

            {isCustomRole && (
              <div>
                <label
                  htmlFor="custom-role-input"
                  className="block text-sm font-medium text-slate-800"
                >
                  Enter custom job title
                </label>
                <input
                  id="custom-role-input"
                  type="text"
                  maxLength={80}
                  disabled={isGenerating}
                  value={customRole}
                  onChange={(e) => {
                    setCustomRole(e.target.value);
                    setFormErrors((prev) => ({ ...prev, customRole: '' }));
                  }}
                  placeholder="e.g. Biomedical Engineer, Supply Chain Analyst, UI Designer"
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 disabled:opacity-60 ${
                    formErrors.customRole
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-300 focus:border-indigo-600'
                  }`}
                />
                {formErrors.customRole && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {formErrors.customRole}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 3. Experience, Type, Difficulty, Count */}
          <div className="pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-slate-900">
                3. Experience level
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {EXPERIENCE_LEVELS.map((level) => {
                  const active = experienceLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      disabled={isGenerating}
                      aria-pressed={active}
                      onClick={() => setExperienceLevel(level)}
                      className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                        active
                          ? 'border-indigo-700 bg-indigo-700 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-slate-900">
                4. Difficulty
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTY_LEVELS.map((level) => {
                  const active = difficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      disabled={isGenerating}
                      aria-pressed={active}
                      onClick={() => setDifficulty(level)}
                      className={`px-2 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                        active
                          ? 'border-indigo-700 bg-indigo-700 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-slate-900">
                5. Interview type
              </legend>
              <div className="flex flex-wrap gap-2">
                {INTERVIEW_TYPES.map((type) => {
                  const active = interviewType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      disabled={isGenerating}
                      aria-pressed={active}
                      onClick={() => setInterviewType(type)}
                      className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                        active
                          ? 'border-indigo-700 bg-indigo-700 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-semibold text-slate-900">
                6. Number of questions
              </legend>
              <div className="flex flex-wrap gap-2">
                {QUESTION_COUNTS.map((count) => {
                  const active = !isCustomCount && questionCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      disabled={isGenerating}
                      aria-pressed={active}
                      onClick={() => {
                        setIsCustomCount(false);
                        setQuestionCount(count);
                        setFormErrors((prev) => ({ ...prev, questionCount: '' }));
                        onClearError();
                      }}
                      className={`min-w-[52px] px-3.5 py-2 rounded-lg border text-sm font-semibold font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                        active
                          ? 'border-indigo-700 bg-indigo-700 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={isGenerating}
                  aria-pressed={isCustomCount}
                  onClick={() => {
                    setIsCustomCount(true);
                    setFormErrors((prev) => ({ ...prev, questionCount: '' }));
                    onClearError();
                  }}
                  className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                    isCustomCount
                      ? 'border-indigo-700 bg-indigo-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {CUSTOM_QUESTION_OPTION}
                </button>
              </div>

              {isCustomCount && (
                <div className="pt-1.5">
                  <label
                    htmlFor="custom-question-count"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Enter custom number of questions ({MIN_QUESTION_COUNT}–{MAX_QUESTION_COUNT})
                  </label>
                  <input
                    id="custom-question-count"
                    type="number"
                    min={MIN_QUESTION_COUNT}
                    max={MAX_QUESTION_COUNT}
                    step={1}
                    inputMode="numeric"
                    disabled={isGenerating}
                    value={customCountInput}
                    onChange={(e) => {
                      const next = e.target.value;
                      setCustomCountInput(next);
                      const check = parseCustomCount(next);
                      if (check.valid && check.value !== undefined) {
                        setQuestionCount(check.value);
                      }
                      setFormErrors((prev) => ({ ...prev, questionCount: '' }));
                      onClearError();
                    }}
                    placeholder="e.g. 12"
                    className={`mt-1.5 w-full max-w-[180px] rounded-lg border bg-white px-3.5 py-2 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 disabled:opacity-60 ${
                      formErrors.questionCount
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-300 focus:border-indigo-600'
                    }`}
                  />
                  {formErrors.questionCount ? (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                      {formErrors.questionCount}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500">
                      Choose any whole number from {MIN_QUESTION_COUNT} to {MAX_QUESTION_COUNT}.
                    </p>
                  )}
                </div>
              )}
            </fieldset>
          </div>

          {/* 7. Optional skills */}
          <div className="pt-6 border-t border-slate-200">
            <label
              htmlFor="skills-input"
              className="block text-sm font-semibold text-slate-900"
            >
              7. Skills or topics <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <p className="mt-1 text-xs text-slate-500">
              Enter relevant skills separated by commas to focus the questions. Example: Python, SQL, Machine Learning.
            </p>
            <input
              id="skills-input"
              type="text"
              maxLength={300}
              disabled={isGenerating}
              value={skills}
              onChange={(e) => {
                setSkills(e.target.value);
                setFormErrors((prev) => ({ ...prev, skills: '' }));
              }}
              placeholder="e.g. Python, SQL, Machine Learning"
              className="mt-2.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 disabled:opacity-60"
            />
            {formErrors.skills && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{formErrors.skills}</p>
            )}
          </div>
        </div>

        {/* Summary & Generate sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Session summary
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Review your interview configuration before generating live questions.
            </p>
          </div>

          <dl className="divide-y divide-slate-100 text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 shrink-0">Category</dt>
              <dd className="text-slate-900 font-medium text-right">{activeCategory.shortName}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 shrink-0">Job role</dt>
              <dd className="text-slate-900 font-medium text-right break-words">
                {resolvedRole || 'Enter custom role'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 shrink-0">Experience</dt>
              <dd className="text-slate-900 font-medium text-right">{experienceLevel}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 shrink-0">Interview type</dt>
              <dd className="text-slate-900 font-medium text-right">{interviewType}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 shrink-0">Difficulty</dt>
              <dd className="text-slate-900 font-medium text-right">{difficulty}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 shrink-0">Questions</dt>
              <dd className="text-slate-900 font-semibold font-mono tabular-nums text-right">
                {resolvedQuestionCount !== null
                  ? resolvedQuestionCount
                  : `Enter ${MIN_QUESTION_COUNT}–${MAX_QUESTION_COUNT}`}
              </dd>
            </div>
            {skills.trim() && (
              <div className="py-2.5">
                <dt className="text-slate-500">Skills focus</dt>
                <dd className="mt-1 text-slate-900 font-medium text-xs leading-relaxed break-words">
                  {skills.trim()}
                </dd>
              </div>
            )}
          </dl>

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 disabled:bg-indigo-400 text-white font-semibold text-sm transition-colors cursor-pointer disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Generating Interview...
              </>
            ) : (
              <>
                Generate Interview
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>

          {isGenerating && (
            <p className="text-xs text-slate-600 text-center leading-relaxed">
              Gemini is crafting {resolvedQuestionCount ?? questionCount} unique {interviewType.toLowerCase()} {((resolvedQuestionCount ?? questionCount) === 1) ? 'question' : 'questions'} for {resolvedRole}.
              {(resolvedQuestionCount ?? questionCount) >= 20
                ? ' Larger sets may take up to a minute to ensure every question is unique.'
                : ' This usually takes a few seconds.'}
            </p>
          )}
        </aside>
      </form>
    </div>
  );
};
