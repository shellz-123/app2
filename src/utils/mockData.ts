import { Course, Job, User, Skill } from '../types';
import courseService from '../services/courseService';
import jobService from '../services/jobService';

/**
 * Mock user data for testing
 */
export const mockUser: User = {
  id: 'user_001',
  name: 'Juan Dela Cruz',
  email: 'juan.delacruz@email.com',
  skills: [
    {
      id: 'skill_001',
      name: 'HTML',
      level: 75,
      category: 'Frontend',
      lastUpdated: '2026-01-05',
      progress: 75,
    },
    {
      id: 'skill_002',
      name: 'CSS',
      level: 70,
      category: 'Frontend',
      lastUpdated: '2026-01-05',
      progress: 70,
    },
    {
      id: 'skill_003',
      name: 'JavaScript',
      level: 65,
      category: 'Frontend',
      lastUpdated: '2026-01-06',
      progress: 65,
    },
    {
      id: 'skill_004',
      name: 'React',
      level: 45,
      category: 'Frontend',
      lastUpdated: '2026-01-08',
      progress: 45,
    },
  ],
  completedCourses: [],
  currentLevel: 'Intermediate',
  targetRole: 'Frontend Developer',
  assessmentScore: 72,
  careerGoals: [
    'Become a proficient Frontend Developer',
    'Master React and TypeScript',
    'Build portfolio projects',
    'Get hired at a tech company',
  ],
  preferredLearningStyle: 'interactive',
  experience: '1 year as Junior Developer',
};

/**
 * Mock courses - loaded from real dataset via courseService
 */
export const mockCourses: Course[] = courseService.getAllCourses();

/**
 * Mock jobs - loaded from real dataset via jobService
 */
export const mockJobs: Job[] = jobService.getAllJobs();

/**
 * Get recommended courses for mock user
 */
export const getMockRecommendedCourses = (): Course[] => {
  const userSkills = mockUser.skills.map(s => s.name);
  
  // Get skills needed for target role
  const targetRoleSkills = [
    'HTML',
    'CSS',
    'JavaScript',
    'React',
    'TypeScript',
    'REST API',
    'Git',
  ];

  return courseService.getRecommendedCourses(
    userSkills,
    targetRoleSkills,
    mockUser.currentLevel
  );
};

/**
 * Get matched jobs for mock user
 */
export const getMockMatchedJobs = (): Job[] => {
  const userSkills = mockUser.skills.map(s => s.name);
  
  return jobService.getMatchedJobs(
    userSkills,
    mockUser.targetRole,
    'Entry Level'
  );
};

/**
 * Mock assessment questions
 */
export const mockAssessmentQuestions = [
  {
    id: 'q001',
    question: 'What does HTML stand for?',
    options: [
      'Hyper Text Markup Language',
      'High Tech Modern Language',
      'Home Tool Markup Language',
      'Hyperlinks and Text Markup Language',
    ],
    correctAnswer: 0,
    skill: 'HTML',
    difficulty: 'easy' as const,
    explanation: 'HTML stands for HyperText Markup Language, the standard markup language for web pages.',
  },
  {
    id: 'q002',
    question: 'Which CSS property is used to change the text color of an element?',
    options: ['text-color', 'font-color', 'color', 'text-style'],
    correctAnswer: 2,
    skill: 'CSS',
    difficulty: 'easy' as const,
    explanation: 'The "color" property in CSS is used to set the color of text.',
  },
  {
    id: 'q003',
    question: 'Which of the following is NOT a JavaScript data type?',
    options: ['String', 'Boolean', 'Float', 'Undefined'],
    correctAnswer: 2,
    skill: 'JavaScript',
    difficulty: 'medium' as const,
    explanation: 'JavaScript uses "Number" for all numeric values, not separate "Float" and "Integer" types.',
  },
  {
    id: 'q004',
    question: 'What is the correct way to create a function in JavaScript?',
    options: [
      'function myFunction()',
      'function:myFunction()',
      'create myFunction()',
      'def myFunction()',
    ],
    correctAnswer: 0,
    skill: 'JavaScript',
    difficulty: 'easy' as const,
    explanation: 'Functions in JavaScript are declared with the "function" keyword followed by the function name.',
  },
  {
    id: 'q005',
    question: 'In React, what is used to pass data from parent to child component?',
    options: ['State', 'Props', 'Context', 'Redux'],
    correctAnswer: 1,
    skill: 'React',
    difficulty: 'medium' as const,
    explanation: 'Props (properties) are used to pass data from parent components to child components in React.',
  },
];

/**
 * Export all mock data
 */
export default {
  mockUser,
  mockCourses,
  mockJobs,
  mockAssessmentQuestions,
  getMockRecommendedCourses,
  getMockMatchedJobs,
};
