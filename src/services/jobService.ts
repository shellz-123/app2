import { Job } from '../types';
import jobsData from '../data/philippine_jobs.json';

/**
 * Job Service - Manages job data and AI-based job matching
 * Based on SkillForge paper: "generate job matches based on individual abilities and career goals"
 */
class JobService {
  private jobs: Job[];

  constructor() {
    // Load jobs from JSON dataset
    this.jobs = jobsData.jobs.map(job => ({
      id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
      salary: job.salary,
      matchScore: 0,
      requiredSkills: job.requiredSkills,
      description: job.description,
      postedDate: job.postedDate,
      benefits: job.benefits,
      applicationDeadline: job.applicationDeadline,
      remote: job.remote,
    }));
  }

  /**
   * Get all available jobs
   */
  getAllJobs(): Job[] {
    return this.jobs;
  }

  /**
   * Get job by ID
   */
  getJobById(id: string): Job | undefined {
    return this.jobs.find(job => job.id === id);
  }

  /**
   * Search jobs by query
   */
  searchJobs(query: string): Job[] {
    const lowerQuery = query.toLowerCase();
    return this.jobs.filter(
      job =>
        job.title.toLowerCase().includes(lowerQuery) ||
        job.company.toLowerCase().includes(lowerQuery) ||
        job.description.toLowerCase().includes(lowerQuery) ||
        job.location.toLowerCase().includes(lowerQuery) ||
        job.requiredSkills.some(skill =>
          skill.toLowerCase().includes(lowerQuery)
        )
    );
  }

  /**
   * Filter jobs by location
   */
  getJobsByLocation(location: string): Job[] {
    return this.jobs.filter(job =>
      job.location.toLowerCase().includes(location.toLowerCase())
    );
  }

  /**
   * Filter jobs by salary range (in PHP)
   */
  getJobsBySalaryRange(minSalary: number, maxSalary: number): Job[] {
    return this.jobs.filter(job => {
      const jobData = jobsData.jobs.find(j => j.id === job.id);
      if (!jobData) return false;
      
      return (
        jobData.salaryMin >= minSalary && jobData.salaryMax <= maxSalary
      );
    });
  }

  /**
   * Filter jobs by experience level
   */
  getJobsByExperienceLevel(level: string): Job[] {
    return this.jobs.filter(job => {
      const jobData = jobsData.jobs.find(j => j.id === job.id);
      if (!jobData) return false;
      
      return jobData.experienceLevel.toLowerCase() === level.toLowerCase();
    });
  }

  /**
   * Get entry level jobs
   */
  getEntryLevelJobs(): Job[] {
    return this.getJobsByExperienceLevel('Entry Level');
  }

  /**
   * Get remote jobs
   */
  getRemoteJobs(): Job[] {
    return this.jobs.filter(job => job.remote === true);
  }

  /**
   * AI-BASED JOB MATCHING ALGORITHM
   * Based on paper: "generate job matches based on individual abilities and career goals"
   * Uses NLP-inspired skill matching similar to research by Rojas-Galeano (2022)
   */
  getMatchedJobs(
    userSkills: string[],
    targetRole?: string,
    experienceLevel?: string
  ): Job[] {
    // Calculate match score for each job
    const jobsWithScores = this.jobs.map(job => {
      const matchScore = this.calculateJobMatchScore(job, userSkills);
      
      return {
        ...job,
        matchScore,
      };
    });

    // Filter by experience level if specified
    let filteredJobs = jobsWithScores;
    if (experienceLevel) {
      filteredJobs = jobsWithScores.filter(job => {
        const jobData = jobsData.jobs.find(j => j.id === job.id);
        return jobData?.experienceLevel.toLowerCase() === experienceLevel.toLowerCase();
      });
    }

    // Filter by target role if specified
    if (targetRole) {
      filteredJobs = filteredJobs.filter(job =>
        job.title.toLowerCase().includes(targetRole.toLowerCase())
      );
    }

    // Sort by match score (highest first)
    return filteredJobs
      .sort((a, b) => b.matchScore - a.matchScore)
      .filter(job => job.matchScore >= 30); // Only show jobs with at least 30% match
  }

  /**
   * Calculate job match score based on user skills
   * Algorithm based on research from Jirjees et al. (2025) and Karthikeyan et al. (2025)
   */
  calculateJobMatchScore(job: Job, userSkills: string[]): number {
    const jobData = jobsData.jobs.find(j => j.id === job.id);
    if (!jobData) return 0;

    const requiredSkills = jobData.requiredSkills;
    const preferredSkills = jobData.preferredSkills || [];

    // Normalize skills to lowercase for comparison
    const normalizedUserSkills = userSkills.map(s => s.toLowerCase());

    // Calculate required skills match (70% weight)
    let requiredMatches = 0;
    requiredSkills.forEach(reqSkill => {
      if (this.skillMatches(reqSkill, normalizedUserSkills)) {
        requiredMatches++;
      }
    });
    const requiredScore = (requiredMatches / requiredSkills.length) * 70;

    // Calculate preferred skills match (30% weight)
    let preferredMatches = 0;
    if (preferredSkills.length > 0) {
      preferredSkills.forEach(prefSkill => {
        if (this.skillMatches(prefSkill, normalizedUserSkills)) {
          preferredMatches++;
        }
      });
      const preferredScore = (preferredMatches / preferredSkills.length) * 30;
      return Math.round(requiredScore + preferredScore);
    }

    // If no preferred skills, give full 30 points as bonus
    return Math.round(requiredScore + 30);
  }

  /**
   * Check if a skill matches user's skill set (with fuzzy matching)
   * Based on NLP techniques from Schlippe & Bothmer (2023)
   */
  private skillMatches(targetSkill: string, userSkills: string[]): boolean {
    const target = targetSkill.toLowerCase();
    
    return userSkills.some(userSkill => {
      // Exact match
      if (userSkill === target) return true;
      
      // Partial match (either direction)
      if (userSkill.includes(target) || target.includes(userSkill)) return true;
      
      // Common variations
      const variations: { [key: string]: string[] } = {
        'javascript': ['js', 'ecmascript'],
        'typescript': ['ts'],
        'react': ['reactjs', 'react.js'],
        'node.js': ['nodejs', 'node'],
        'mongodb': ['mongo'],
        'postgresql': ['postgres'],
        'python': ['py'],
        'rest api': ['rest', 'restful', 'api'],
      };
      
      if (variations[target]) {
        return variations[target].some(v => userSkill.includes(v));
      }
      
      if (variations[userSkill]) {
        return variations[userSkill].some(v => target.includes(v));
      }
      
      return false;
    });
  }

  /**
   * Get skill gaps for a specific job
   * Shows which skills user needs to acquire
   */
  getSkillGapsForJob(job: Job, userSkills: string[]): {
    missingRequired: string[];
    missingPreferred: string[];
    matchPercentage: number;
  } {
    const jobData = jobsData.jobs.find(j => j.id === job.id);
    if (!jobData) {
      return { missingRequired: [], missingPreferred: [], matchPercentage: 0 };
    }

    const normalizedUserSkills = userSkills.map(s => s.toLowerCase());

    // Find missing required skills
    const missingRequired = jobData.requiredSkills.filter(
      reqSkill => !this.skillMatches(reqSkill, normalizedUserSkills)
    );

    // Find missing preferred skills
    const missingPreferred = (jobData.preferredSkills || []).filter(
      prefSkill => !this.skillMatches(prefSkill, normalizedUserSkills)
    );

    // Calculate match percentage
    const matchScore = this.calculateJobMatchScore(job, userSkills);

    return {
      missingRequired,
      missingPreferred,
      matchPercentage: matchScore,
    };
  }

  /**
   * Get job recommendations based on target role
   */
  getJobRecommendations(
    targetRole: string,
    userSkills: string[],
    limit: number = 10
  ): Job[] {
    const matchedJobs = this.getMatchedJobs(userSkills, targetRole);
    return matchedJobs.slice(0, limit);
  }

  /**
   * Get similar jobs (based on required skills)
   */
  getSimilarJobs(jobId: string, limit: number = 5): Job[] {
    const job = this.getJobById(jobId);
    if (!job) return [];

    const jobData = jobsData.jobs.find(j => j.id === jobId);
    if (!jobData) return [];

    // Score other jobs by skill overlap
    const scoredJobs = this.jobs
      .filter(j => j.id !== jobId)
      .map(otherJob => {
        const otherJobData = jobsData.jobs.find(j => j.id === otherJob.id);
        if (!otherJobData) return { job: otherJob, score: 0 };

        const sharedSkills = jobData.requiredSkills.filter(skill =>
          otherJobData.requiredSkills.some(
            s => s.toLowerCase() === skill.toLowerCase()
          )
        );

        const score = sharedSkills.length;
        return { job: otherJob, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return scoredJobs.map(s => s.job);
  }

  /**
   * Get trending jobs (most recently posted)
   */
  getTrendingJobs(limit: number = 10): Job[] {
    return [...this.jobs]
      .sort((a, b) => {
        const dateA = new Date(a.postedDate).getTime();
        const dateB = new Date(b.postedDate).getTime();
        return dateB - dateA;
      })
      .slice(0, limit);
  }

  /**
   * Get jobs by company
   */
  getJobsByCompany(company: string): Job[] {
    return this.jobs.filter(job =>
      job.company.toLowerCase().includes(company.toLowerCase())
    );
  }

  /**
   * Get job statistics
   */
  getStatistics() {
    const jobsDataArray = jobsData.jobs;
    
    const salaries = jobsDataArray.map(j => (j.salaryMin + j.salaryMax) / 2);
    const avgSalary = salaries.reduce((a, b) => a + b, 0) / salaries.length;

    return {
      totalJobs: this.jobs.length,
      remoteJobs: this.getRemoteJobs().length,
      entryLevelJobs: this.getEntryLevelJobs().length,
      averageSalary: Math.round(avgSalary),
      locations: this.getUniqueLocations(),
      companies: this.getUniqueCompanies(),
      topSkills: this.getTopSkills(),
    };
  }

  /**
   * Get unique locations
   */
  getUniqueLocations(): string[] {
    return Array.from(new Set(this.jobs.map(j => j.location)));
  }

  /**
   * Get unique companies
   */
  getUniqueCompanies(): string[] {
    return Array.from(new Set(this.jobs.map(j => j.company)));
  }

  /**
   * Get most in-demand skills
   */
  getTopSkills(limit: number = 10): { skill: string; count: number }[] {
    const skillCounts: { [key: string]: number } = {};

    jobsData.jobs.forEach(job => {
      job.requiredSkills.forEach(skill => {
        const normalizedSkill = skill.toLowerCase();
        skillCounts[normalizedSkill] = (skillCounts[normalizedSkill] || 0) + 1;
      });
    });

    return Object.entries(skillCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }
}

export default new JobService();
