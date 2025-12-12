

import {User, Job, Course, AIRecommendation} from '../types';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

// ⚠️ IMPORTANT: Don't hardcode API key in production
// Use environment variables: process.env.ANTHROPIC_API_KEY
// For React Native: use react-native-config
const API_KEY = 'YOUR_API_KEY_HERE'; // Replace with env variable

interface AIAnalysisResult {
  skillGapAnalysis: string[];
  careerReadiness: number;
  recommendedActions: string[];
  salaryEstimate: {min: number; max: number};
  topCareerPaths: string[];
  learningPriority: string[];
  reasoning: string;
}

interface JobMatchResult {
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  strengthAnalysis: string;
  improvementTips: string[];
  estimatedTimeToReady: number;
  confidence: 'high' | 'medium' | 'low';
}

interface LearningPathResult {
  learningPath: Array<{
    phase: string;
    duration: string;
    skills: string[];
    courses: string[];
    milestone: string;
  }>;
  estimatedTimeToComplete: number;
  difficultyLevel: number;
  prerequisites: string[];
  dailyCommitment: number;
  milestones: string[];
}

export class RealAIService {
  /**
   * Make API call to Claude
   */
  private static async callClaudeAPI(prompt: string): Promise<string> {
    try {
      const response = await fetch(ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 2000,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      const textContent = data.content.find((c: any) => c.type === 'text');
      
      if (!textContent) {
        throw new Error('No text content in API response');
      }

      return textContent.text;
    } catch (error) {
      console.error('Claude API Error:', error);
      throw error;
    }
  }

  /**
   * Extract JSON from AI response (handles markdown formatting)
   */
  private static extractJSON(text: string): any {
    // Try to find JSON in markdown code block
    const codeBlockMatch = text.match(/```json?\s*([\s\S]*?)\s*```/);
    if (codeBlockMatch) {
      return JSON.parse(codeBlockMatch[1]);
    }

    // Try to find raw JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    throw new Error('No valid JSON found in response');
  }

  /**
   * Analyze user's skill profile with AI
   */
  static async analyzeSkillProfile(user: User): Promise<AIAnalysisResult> {
    const prompt = `You are an expert career advisor and skill analyst. Analyze this user's profile and provide detailed career insights.

USER PROFILE:
- Name: ${user.name}
- Target Role: ${user.targetRole}
- Current Level: ${user.currentLevel}
- Skills: ${user.skills.map(s => `${s.name} (${s.level}% proficiency)`).join(', ')}
- Completed Courses: ${user.completedCourses.length}
- Assessment Score: ${user.assessmentScore || 'Not taken'}

TASK:
Analyze this profile and provide a comprehensive career assessment. Consider:
1. Current skill strengths and weaknesses
2. Gap between current skills and target role requirements
3. Market demand for these skills
4. Career progression opportunities
5. Salary expectations based on skill level
6. Learning priorities

RETURN ONLY A JSON OBJECT (no markdown, no explanation) with this exact structure:
{
  "skillGapAnalysis": ["skill1", "skill2", "skill3"],
  "careerReadiness": 75,
  "recommendedActions": ["action1", "action2", "action3", "action4", "action5"],
  "salaryEstimate": {"min": 70, "max": 120},
  "topCareerPaths": ["path1", "path2", "path3"],
  "learningPriority": ["skill1", "skill2", "skill3"],
  "reasoning": "Detailed explanation of the analysis"
}`;

    try {
      const response = await this.callClaudeAPI(prompt);
      return this.extractJSON(response);
    } catch (error) {
      console.error('AI Analysis failed:', error);
      // Return fallback analysis
      return this.getFallbackAnalysis(user);
    }
  }

  /**
   * Match user with job using AI
   */
  static async matchJobWithAI(user: User, job: Job): Promise<JobMatchResult> {
    const prompt = `You are an expert recruitment AI. Analyze how well this candidate matches this job posting.

CANDIDATE PROFILE:
- Name: ${user.name}
- Skills: ${user.skills.map(s => `${s.name} (${s.level}% proficiency)`).join(', ')}
- Experience Level: ${user.currentLevel}
- Target Role: ${user.targetRole}
- Completed Courses: ${user.completedCourses.length}

JOB POSTING:
- Title: ${job.title}
- Company: ${job.company}
- Required Skills: ${job.requiredSkills.join(', ')}
- Location: ${job.location}
- Type: ${job.type}
- Description: ${job.description}

TASK:
Perform deep analysis of candidate-job fit considering:
1. Skill overlap and proficiency levels
2. Experience level match
3. Career trajectory alignment
4. Transferable skills
5. Learning curve estimation

RETURN ONLY JSON with this structure:
{
  "matchScore": 85,
  "matchingSkills": ["skill1", "skill2"],
  "missingSkills": ["skill3", "skill4"],
  "strengthAnalysis": "Detailed analysis of fit",
  "improvementTips": ["tip1", "tip2", "tip3"],
  "estimatedTimeToReady": 3,
  "confidence": "high"
}`;

    try {
      const response = await this.callClaudeAPI(prompt);
      return this.extractJSON(response);
    } catch (error) {
      console.error('Job matching failed:', error);
      return this.getFallbackJobMatch(user, job);
    }
  }

  /**
   * Generate personalized learning path with AI
   */
  static async generateLearningPath(
    user: User,
    targetSkills: string[],
  ): Promise<LearningPathResult> {
    const prompt = `You are an expert learning path designer. Create a personalized learning roadmap.

CURRENT STATE:
- User Level: ${user.currentLevel}
- Current Skills: ${user.skills.map(s => s.name).join(', ')}
- Target Role: ${user.targetRole}
- Courses Completed: ${user.completedCourses.length}

TARGET SKILLS NEEDED:
${targetSkills.join(', ')}

TASK:
Design a structured learning path that:
1. Builds on existing knowledge
2. Follows logical skill progression
3. Includes realistic time estimates
4. Sets clear milestones
5. Recommends specific courses

RETURN ONLY JSON:
{
  "learningPath": [
    {
      "phase": "Foundation",
      "duration": "2 months",
      "skills": ["skill1", "skill2"],
      "courses": ["course1", "course2"],
      "milestone": "Build basic project"
    }
  ],
  "estimatedTimeToComplete": 6,
  "difficultyLevel": 3,
  "prerequisites": ["prereq1", "prereq2"],
  "dailyCommitment": 2,
  "milestones": ["milestone1", "milestone2", "milestone3"]
}`;

    try {
      const response = await this.callClaudeAPI(prompt);
      return this.extractJSON(response);
    } catch (error) {
      console.error('Learning path generation failed:', error);
      return this.getFallbackLearningPath(user, targetSkills);
    }
  }

  /**
   * Generate AI career insights and recommendations
   */
  static async generateCareerInsights(
    user: User,
    jobs: Job[],
  ): Promise<AIRecommendation[]> {
    const topJobs = jobs.slice(0, 10);
    
    const prompt = `You are a career counselor AI. Provide actionable career recommendations.

USER PROFILE:
${JSON.stringify({
  name: user.name,
  targetRole: user.targetRole,
  level: user.currentLevel,
  skills: user.skills.map(s => ({name: s.name, level: s.level})),
  coursesCompleted: user.completedCourses.length,
})}

TOP MATCHING JOBS:
${topJobs.map(j => `- ${j.title} at ${j.company} (${j.matchScore}% match)`).join('\n')}

TASK:
Provide 4-6 specific, actionable recommendations across these categories:
- Skill Development
- Career Strategy
- Job Market Positioning
- Learning & Growth

For each recommendation, include:
- Clear title
- Specific description
- Priority level (high/medium/low)
- Reasoning why it matters
- 3-5 concrete action items

RETURN ONLY JSON ARRAY:
[
  {
    "id": "rec_1",
    "type": "skill",
    "title": "Master Critical Skills",
    "description": "Focus on high-demand technologies",
    "priority": "high",
    "reasoning": "These skills appear in 80% of target jobs",
    "actionItems": ["action1", "action2", "action3"]
  }
]`;

    try {
      const response = await this.callClaudeAPI(prompt);
      return this.extractJSON(response);
    } catch (error) {
      console.error('Insights generation failed:', error);
      return this.getFallbackInsights(user, jobs);
    }
  }

  /**
   * Predict career success using AI
   */
  static async predictCareerSuccess(user: User, targetJob: Job) {
    const prompt = `Analyze career success probability for this candidate.

CANDIDATE: ${JSON.stringify({
  skills: user.skills,
  level: user.currentLevel,
  courses: user.completedCourses.length,
})}

TARGET JOB: ${JSON.stringify({
  title: targetJob.title,
  required: targetJob.requiredSkills,
})}

Return JSON:
{
  "probability": 75,
  "factors": ["factor1", "factor2"],
  "improvements": ["improvement1"],
  "confidence": "high"
}`;

    try {
      const response = await this.callClaudeAPI(prompt);
      return this.extractJSON(response);
    } catch (error) {
      return {
        probability: 65,
        factors: ['Some skill overlap', 'Relevant experience'],
        improvements: ['Learn missing skills'],
        confidence: 'medium' as const,
      };
    }
  }

  // FALLBACK METHODS (when AI API fails or unavailable)

  private static getFallbackAnalysis(user: User): AIAnalysisResult {
    const avgSkill =
      user.skills.reduce((sum, s) => sum + s.level, 0) / (user.skills.length || 1);

    return {
      skillGapAnalysis: [
        'Advanced System Design',
        'Cloud Architecture',
        'DevOps Practices',
      ],
      careerReadiness: Math.round(avgSkill),
      recommendedActions: [
        'Complete 3-5 advanced courses in your domain',
        'Build 2-3 portfolio projects showcasing your skills',
        'Contribute to open-source projects',
        'Earn industry-recognized certifications',
        'Network with professionals in your field',
      ],
      salaryEstimate: {
        min: Math.round(avgSkill * 0.8),
        max: Math.round(avgSkill * 1.5),
      },
      topCareerPaths: [
        `Senior ${user.targetRole}`,
        `Lead ${user.targetRole}`,
        `${user.targetRole} Architect`,
      ],
      learningPriority: ['System Design', 'Advanced Algorithms', 'Best Practices'],
      reasoning:
        'Based on your current skill level and market trends, focusing on these areas will maximize your career growth.',
    };
  }

  private static getFallbackJobMatch(user: User, job: Job): JobMatchResult {
    const userSkills = user.skills.map(s => s.name.toLowerCase());
    const matching = job.requiredSkills.filter(req =>
      userSkills.some(us => req.toLowerCase().includes(us) || us.includes(req.toLowerCase())),
    );

    const matchScore = Math.round((matching.length / job.requiredSkills.length) * 100);
    const missing = job.requiredSkills.filter(s => !matching.includes(s));

    return {
      matchScore,
      matchingSkills: matching,
      missingSkills: missing,
      strengthAnalysis:
        matchScore > 70
          ? 'Strong candidate with good skill alignment'
          : matchScore > 50
          ? 'Moderate fit, some skill development needed'
          : 'Significant skill gaps to address',
      improvementTips: [
        `Learn the missing skills: ${missing.slice(0, 3).join(', ')}`,
        'Build projects demonstrating these skills',
        'Consider relevant certifications',
      ],
      estimatedTimeToReady: Math.max(1, Math.round((100 - matchScore) / 15)),
      confidence: matchScore > 75 ? 'high' : matchScore > 50 ? 'medium' : 'low',
    };
  }

  private static getFallbackLearningPath(
    user: User,
    targetSkills: string[],
  ): LearningPathResult {
    const phases = [
      {
        phase: 'Foundation Phase',
        duration: '2-3 months',
        skills: targetSkills.slice(0, 2),
        courses: ['Introduction to Core Concepts', 'Fundamentals Workshop'],
        milestone: 'Complete basic project demonstrating foundational skills',
      },
      {
        phase: 'Intermediate Phase',
        duration: '3-4 months',
        skills: targetSkills.slice(2, 4),
        courses: ['Advanced Topics Course', 'Practical Applications'],
        milestone: 'Build medium-complexity project',
      },
      {
        phase: 'Advanced Phase',
        duration: '2-3 months',
        skills: targetSkills.slice(4, 6),
        courses: ['Expert Level Training', 'Real-World Case Studies'],
        milestone: 'Create production-ready application',
      },
    ];

    return {
      learningPath: phases,
      estimatedTimeToComplete: 8,
      difficultyLevel: user.currentLevel === 'Beginner' ? 2 : 4,
      prerequisites: ['Basic programming', 'Problem-solving skills'],
      dailyCommitment: 2,
      milestones: phases.map(p => p.milestone),
    };
  }

  private static getFallbackInsights(user: User, jobs: Job[]): AIRecommendation[] {
    const avgSkill =
      user.skills.reduce((sum, s) => sum + s.level, 0) / (user.skills.length || 1);

    const recommendations: AIRecommendation[] = [];

    // Skill gap recommendation
    recommendations.push({
      id: 'insight_1',
      type: 'skill',
      title: 'Expand Your Technical Skills',
      description: `${3} high-demand skills are missing from your profile`,
      priority: 'high',
      reasoning: 'These skills appear frequently in your target job postings',
      actionItems: [
        'Enroll in specialized courses',
        'Practice through hands-on projects',
        'Join study groups or bootcamps',
      ],
    });

    // Career readiness
    if (avgSkill < 60) {
      recommendations.push({
        id: 'insight_2',
        type: 'career',
        title: 'Strengthen Your Foundation',
        description: 'Focus on mastering core fundamentals',
        priority: 'high',
        reasoning: 'Strong fundamentals are crucial for sustainable career growth',
        actionItems: [
          'Complete 3-5 beginner courses',
          'Build 2-3 foundational projects',
          'Practice coding daily',
        ],
      });
    }

    // Job market advice
    recommendations.push({
      id: 'insight_3',
      type: 'job',
      title: 'Optimize Your Job Search Strategy',
      description: `You have ${jobs.filter(j => j.matchScore >= 70).length} strong job matches`,
      priority: 'medium',
      reasoning: 'Strategic job applications improve success rate',
      actionItems: [
        'Apply to high-match opportunities first',
        'Tailor your resume for each application',
        'Prepare for technical interviews',
      ],
    });

    return recommendations;
  }
}

export default RealAIService;

