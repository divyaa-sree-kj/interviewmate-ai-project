import {
  CareerCategory,
  DifficultyLevel,
  ExperienceLevel,
  InterviewType,
  QuestionCount,
} from '../types/interview.ts';

export const CUSTOM_ROLE_OPTION = 'Custom Job Role';

export const CAREER_CATEGORIES: CareerCategory[] = [
  {
    id: 'engineering',
    name: 'Engineering and Technology',
    shortName: 'Engineering & Tech',
    description: 'Software development, AI, data, security, and cloud infrastructure roles.',
    roles: [
      'Software Developer',
      'Python Developer',
      'Java Developer',
      'Web Developer',
      'AI Engineer',
      'Data Scientist',
      'Data Analyst',
      'Cybersecurity Analyst',
      'Cloud Engineer',
    ],
  },
  {
    id: 'management',
    name: 'Management and Business',
    shortName: 'Management & Business',
    description: 'Strategy, people operations, delivery, marketing, and product leadership roles.',
    roles: [
      'Business Analyst',
      'HR Executive',
      'Marketing Executive',
      'Project Manager',
      'Operations Manager',
      'Product Manager',
    ],
  },
  {
    id: 'commerce',
    name: 'Commerce and Finance',
    shortName: 'Commerce & Finance',
    description: 'Accounting, corporate finance, auditing, compliance, and retail banking roles.',
    roles: [
      'Accountant',
      'Financial Analyst',
      'Auditor',
      'Banking Executive',
    ],
  },
  {
    id: 'arts_science',
    name: 'Arts and Science',
    shortName: 'Arts & Science',
    description: 'Writing, academic research, teaching, laboratory science, and communications.',
    roles: [
      'Content Writer',
      'Research Assistant',
      'Lecturer',
      'Laboratory Assistant',
      'Communication Executive',
    ],
  },
  {
    id: 'other',
    name: 'Other Professional Roles',
    shortName: 'Other Roles',
    description: 'Customer experience, commercial sales, digital outreach, and administration.',
    roles: [
      'Customer Support Executive',
      'Sales Executive',
      'Digital Marketing Executive',
      'Administrative Executive',
    ],
  },
];

export const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  'Fresher',
  '0–2 years',
  '2–5 years',
  '5+ years',
];

export const INTERVIEW_TYPES: InterviewType[] = [
  'Technical',
  'HR',
  'Behavioural',
  'Situational',
  'Mixed Interview',
];

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const MIN_QUESTION_COUNT = 1;
export const MAX_QUESTION_COUNT = 30;
export const CUSTOM_QUESTION_OPTION = 'Custom Number';

export const QUESTION_COUNTS: QuestionCount[] = [5, 10, 15, 20, 30];

export function getCategoryById(id: string): CareerCategory | undefined {
  return CAREER_CATEGORIES.find((cat) => cat.id === id);
}

export function getScoreBand(score: number): {
  label: string;
  textClass: string;
  barClass: string;
  surfaceClass: string;
  borderClass: string;
} {
  if (score >= 80) {
    return {
      label: 'Strong',
      textClass: 'text-emerald-700',
      barClass: 'bg-emerald-600',
      surfaceClass: 'bg-emerald-50',
      borderClass: 'border-emerald-200',
    };
  }
  if (score >= 60) {
    return {
      label: 'Good',
      textClass: 'text-indigo-700',
      barClass: 'bg-indigo-600',
      surfaceClass: 'bg-indigo-50',
      borderClass: 'border-indigo-200',
    };
  }
  if (score >= 40) {
    return {
      label: 'Developing',
      textClass: 'text-amber-700',
      barClass: 'bg-amber-500',
      surfaceClass: 'bg-amber-50',
      borderClass: 'border-amber-200',
    };
  }
  return {
    label: 'Needs Work',
    textClass: 'text-rose-700',
    barClass: 'bg-rose-600',
    surfaceClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
  };
}
