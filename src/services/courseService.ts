import { Course } from '../types';
import coursesData from '../data/free_courses.json';

/**
 * Course Service - Manages course data and recommendations
 * Based on SkillForge paper: AI-based skill gap identification and learning recommendations
 */
class CourseService {
  private courses: Course[];

  constructor() {
  // Load courses from JSON dataset
  this.courses = coursesData.courses.map(course => ({
    id: course.id,
    title: course.title,
    description: course.description,
    category: course.category,
    level: course.level,
    duration: course.duration,
    rating: course.rating,
    enrolled: course.enrolled,
    skills: course.skills,
    modules: course.modules.map(module => ({
      ...module,
      lessons: module.lessons.map(lesson => ({
        ...lesson,
        type: lesson.type as "video" | "project" | "reading" | "quiz"
      }))
    })),
    instructor: course.instructor,
    completionCertificate: course.completionCertificate,
  }));
}

  /**
   * Get all available courses
   */
  getAllCourses(): Course[] {
    return this.courses;
  }

  /**
   * Get course by ID
   */
  getCourseById(id: string): Course | undefined {
    return this.courses.find(course => course.id === id);
  }

  /**
   * Search courses by query
   */
  searchCourses(query: string): Course[] {
    const lowerQuery = query.toLowerCase();
    return this.courses.filter(
      course =>
        course.title.toLowerCase().includes(lowerQuery) ||
        course.description.toLowerCase().includes(lowerQuery) ||
        course.skills.some(skill => skill.toLowerCase().includes(lowerQuery)) ||
        course.category.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filter courses by category
   */
  getCoursesByCategory(category: string): Course[] {
    return this.courses.filter(
      course => course.category.toLowerCase() === category.toLowerCase()
    );
  }

  /**
   * Filter courses by level
   */
  getCoursesByLevel(level: string): Course[] {
    return this.courses.filter(
      course => course.level.toLowerCase() === level.toLowerCase()
    );
  }

  /**
   * Get courses by skill
   */
  getCoursesBySkill(skill: string): Course[] {
    return this.courses.filter(course =>
      course.skills.some(
        courseSkill =>
          courseSkill.toLowerCase().includes(skill.toLowerCase())
      )
    );
  }

  /**
   * Get completely free courses (100% free, no payment)
   */
  getCompletelyFreeCourses(): Course[] {
    // Filter courses from providers that are 100% free
    const freeProviders = [
      'freeCodeCamp',
      'DICT Philippines',
      'TESDA',
      'GitHub',
      'Docker',
      'Great Learning',
      'University of Helsinki'
    ];
    
    return this.courses.filter(course => {
      const provider = (course as any).provider || '';
      return freeProviders.some(fp => provider.includes(fp));
    });
  }

  /**
   * Get courses with free audit option (can learn for free, optional paid certificate)
   */
  getFreeAuditCourses(): Course[] {
    // Courses from Coursera, edX that offer free audit
    const auditProviders = ['Coursera', 'edX', 'University of'];
    
    return this.courses.filter(course => {
      const provider = (course as any).provider || '';
      return auditProviders.some(ap => provider.includes(ap));
    });
  }

  /**
   * Get Philippine government courses (DICT, TESDA)
   */
  getGovernmentCourses(): Course[] {
    return this.courses.filter(course => {
      const provider = (course as any).provider || '';
      return provider.includes('DICT') || provider.includes('TESDA');
    });
  }

  /**
   * AI-BASED SKILL GAP ANALYSIS AND COURSE RECOMMENDATIONS
   * Based on paper: "assess user profiles, identify skill gaps, recommend targeted learning modules"
   */
  getRecommendedCourses(
    userSkills: string[],
    targetJobSkills: string[],
    userLevel: string = 'Beginner'
  ): Course[] {
    // 1. Identify skill gaps (skills needed for target job that user doesn't have)
    const skillGaps = this.identifySkillGaps(userSkills, targetJobSkills);

    // 2. Find courses that teach the missing skills
    const relevantCourses = this.courses.filter(course => {
      // Check if course teaches any of the gap skills
      const teachesGapSkills = course.skills.some(courseSkill =>
        skillGaps.some(gapSkill =>
          courseSkill.toLowerCase().includes(gapSkill.toLowerCase()) ||
          gapSkill.toLowerCase().includes(courseSkill.toLowerCase())
        )
      );

      // Check if course level is appropriate
      const levelMatch = this.isAppropriateLevel(course.level, userLevel);

      return teachesGapSkills && levelMatch;
    });

    // 3. Score and rank courses by relevance
    const scoredCourses = relevantCourses.map(course => {
      const matchScore = this.calculateCourseMatchScore(
        course,
        skillGaps,
        userLevel
      );

      return {
        ...course,
        matchScore,
      };
    });

    // 4. Sort by match score (highest first)
    return scoredCourses.sort((a, b) => b.matchScore - a.matchScore);
  }

  /**
   * Identify skill gaps between user skills and target job requirements
   */
  private identifySkillGaps(
    userSkills: string[],
    targetJobSkills: string[]
  ): string[] {
    const normalizedUserSkills = userSkills.map(s => s.toLowerCase());
    
    return targetJobSkills.filter(
      targetSkill =>
        !normalizedUserSkills.some(userSkill =>
          userSkill.includes(targetSkill.toLowerCase()) ||
          targetSkill.toLowerCase().includes(userSkill)
        )
    );
  }

  /**
   * Calculate how well a course matches the user's needs
   */
  private calculateCourseMatchScore(
    course: Course,
    skillGaps: string[],
    userLevel: string
  ): number {
    let score = 0;

    // Score based on how many gap skills the course teaches (0-60 points)
    const matchingSkills = course.skills.filter(courseSkill =>
      skillGaps.some(gapSkill =>
        courseSkill.toLowerCase().includes(gapSkill.toLowerCase()) ||
        gapSkill.toLowerCase().includes(courseSkill.toLowerCase())
      )
    );
    score += (matchingSkills.length / skillGaps.length) * 60;

    // Score based on level appropriateness (0-20 points)
    if (this.isExactLevel(course.level, userLevel)) {
      score += 20;
    } else if (this.isAppropriateLevel(course.level, userLevel)) {
      score += 10;
    }

    // Score based on course rating (0-10 points)
    score += (course.rating / 5) * 10;

    // Score based on course popularity (0-10 points)
    const popularityScore = Math.min(course.enrolled / 100000, 1) * 10;
    score += popularityScore;

    return Math.round(score);
  }

  /**
   * Check if course level matches user level exactly
   */
  private isExactLevel(courseLevel: string, userLevel: string): boolean {
    return courseLevel.toLowerCase() === userLevel.toLowerCase();
  }

  /**
   * Check if course level is appropriate for user
   */
  private isAppropriateLevel(courseLevel: string, userLevel: string): boolean {
    const levels = ['beginner', 'intermediate', 'advanced'];
    const courseLevelIndex = levels.indexOf(courseLevel.toLowerCase());
    const userLevelIndex = levels.indexOf(userLevel.toLowerCase());

    if (courseLevelIndex === -1 || userLevelIndex === -1) return true;

    // Course should be at user level or one level higher
    return courseLevelIndex <= userLevelIndex + 1;
  }

  /**
   * Get popular courses (most enrolled)
   */
  getPopularCourses(limit: number = 10): Course[] {
    return [...this.courses]
      .sort((a, b) => b.enrolled - a.enrolled)
      .slice(0, limit);
  }

  /**
   * Get top rated courses
   */
  getTopRatedCourses(limit: number = 10): Course[] {
    return [...this.courses]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit);
  }

  /**
   * Get beginner-friendly courses
   */
  getBeginnerCourses(): Course[] {
    return this.courses.filter(
      course => course.level.toLowerCase() === 'beginner'
    );
  }

  /**
   * Create a learning path (sequence of courses) for a target role
   */
  createLearningPath(
    userSkills: string[],
    targetRole: string
  ): Course[] {
    // Define skill requirements for common roles
    const roleSkills: { [key: string]: string[] } = {
      'Web Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
      'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'],
      'Backend Developer': ['Node.js', 'Python', 'SQL', 'REST API', 'MongoDB'],
      'Full Stack Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB'],
      'Data Analyst': ['Python', 'SQL', 'Statistics', 'Data Visualization', 'Excel'],
      'Data Scientist': ['Python', 'Machine Learning', 'Statistics', 'SQL', 'Pandas'],
      'Mobile Developer': ['React Native', 'JavaScript', 'Mobile Development'],
      'DevOps Engineer': ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux'],
      'Cybersecurity': ['Network Security', 'Cybersecurity', 'Risk Assessment'],
      'UI/UX Designer': ['Figma', 'UI Design', 'UX Design', 'Prototyping'],
    };

    const targetSkills = roleSkills[targetRole] || [];
    const recommendations = this.getRecommendedCourses(userSkills, targetSkills);

    // Order by foundational to advanced
    return this.orderByDifficulty(recommendations);
  }

  /**
   * Order courses from beginner to advanced
   */
  private orderByDifficulty(courses: Course[]): Course[] {
    const levelOrder = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3 };
    
    return [...courses].sort((a, b) => {
      const levelA = levelOrder[a.level as keyof typeof levelOrder] || 2;
      const levelB = levelOrder[b.level as keyof typeof levelOrder] || 2;
      return levelA - levelB;
    });
  }

  /**
   * Get course statistics
   */
  getStatistics() {
    return {
      totalCourses: this.courses.length,
      freeForeverCount: this.getCompletelyFreeCourses().length,
      freeAuditCount: this.getFreeAuditCourses().length,
      governmentCount: this.getGovernmentCourses().length,
      categories: this.getUniqueCategories(),
      averageRating: (
        this.courses.reduce((sum, c) => sum + c.rating, 0) / this.courses.length
      ).toFixed(2),
    };
  }

  /**
   * Get unique categories
   */
  getUniqueCategories(): string[] {
    return Array.from(new Set(this.courses.map(c => c.category)));
  }
}

export default new CourseService();
