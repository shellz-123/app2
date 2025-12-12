

import AsyncStorage from '@react-native-async-storage/async-storage';
import {User} from '../types';

const STORAGE_KEYS = {
  USER: '@skillforge_user',
  TOKEN: '@skillforge_token',
  IS_LOGGED_IN: '@skillforge_logged_in',
};

export class AuthService {
  /**
   * Register a new user
   */
  static async register(userData: {
    name: string;
    email: string;
    password: string;
    targetRole: string;
    currentLevel: string;
  }): Promise<{success: boolean; user?: User; error?: string}> {
    try {
      // Check if email already exists
      const existingUsers = await this.getAllUsers();
      const emailExists = existingUsers.some(u => u.email === userData.email);

      if (emailExists) {
        return {
          success: false,
          error: 'Email already registered',
        };
      }

      // Create new user
      const newUser: User = {
        id: Date.now().toString(),
        name: userData.name,
        email: userData.email,
        skills: [],
        completedCourses: [],
        currentLevel: userData.currentLevel,
        targetRole: userData.targetRole,
        assessmentScore: 0,
        careerGoals: [],
        preferredLearningStyle: 'video',
      };

      // Store password separately (hashed in real app)
      const userWithPassword = {
        ...newUser,
        password: userData.password, // In production, hash this!
      };

      // Save to storage
      await this.saveUserToStorage(userWithPassword);
      
      // Add to users list
      existingUsers.push(userWithPassword);
      await AsyncStorage.setItem(
        '@skillforge_all_users',
        JSON.stringify(existingUsers),
      );

      // Log in the user
      await this.setCurrentUser(newUser);

      return {success: true, user: newUser};
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Registration failed. Please try again.',
      };
    }
  }

  /**
   * Login user
   */
  static async login(
    email: string,
    password: string,
  ): Promise<{success: boolean; user?: User; error?: string}> {
    try {
      const allUsers = await this.getAllUsers();
      const user = allUsers.find(
        u => u.email === email && u.password === password,
      );

      if (!user) {
        return {
          success: false,
          error: 'Invalid email or password',
        };
      }

      // Remove password from user object before storing
      const {password: _, ...userWithoutPassword} = user;
      await this.setCurrentUser(userWithoutPassword);

      return {success: true, user: userWithoutPassword};
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Login failed. Please try again.',
      };
    }
  }

  /**
   * Logout user
   */
  static async logout(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER,
        STORAGE_KEYS.TOKEN,
        STORAGE_KEYS.IS_LOGGED_IN,
      ]);
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  /**
   * Get current logged in user
   */
  static async getCurrentUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (!userData) return null;
      return JSON.parse(userData);
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  /**
   * Check if user is logged in
   */
  static async isLoggedIn(): Promise<boolean> {
    try {
      const isLoggedIn = await AsyncStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
      return isLoggedIn === 'true';
    } catch (error) {
      return false;
    }
  }

  /**
   * Update user profile
   */
  static async updateUser(updates: Partial<User>): Promise<User | null> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) return null;

      const updatedUser = {...currentUser, ...updates};
      await this.setCurrentUser(updatedUser);

      // Update in all users list
      const allUsers = await this.getAllUsers();
      const userIndex = allUsers.findIndex(u => u.id === currentUser.id);
      if (userIndex !== -1) {
        allUsers[userIndex] = {...allUsers[userIndex], ...updates};
        await AsyncStorage.setItem(
          '@skillforge_all_users',
          JSON.stringify(allUsers),
        );
      }

      return updatedUser;
    } catch (error) {
      console.error('Update user error:', error);
      return null;
    }
  }

  /**
   * Change password
   */
  static async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<{success: boolean; error?: string}> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) {
        return {success: false, error: 'No user logged in'};
      }

      const allUsers = await this.getAllUsers();
      const user = allUsers.find(u => u.id === currentUser.id);

      if (!user || user.password !== currentPassword) {
        return {success: false, error: 'Current password is incorrect'};
      }

      // Update password
      user.password = newPassword;
      await AsyncStorage.setItem(
        '@skillforge_all_users',
        JSON.stringify(allUsers),
      );

      return {success: true};
    } catch (error) {
      console.error('Change password error:', error);
      return {success: false, error: 'Failed to change password'};
    }
  }

  /**
   * Delete account
   */
  static async deleteAccount(): Promise<{success: boolean; error?: string}> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) {
        return {success: false, error: 'No user logged in'};
      }

      // Remove from all users
      const allUsers = await this.getAllUsers();
      const filteredUsers = allUsers.filter(u => u.id !== currentUser.id);
      await AsyncStorage.setItem(
        '@skillforge_all_users',
        JSON.stringify(filteredUsers),
      );

      // Logout
      await this.logout();

      return {success: true};
    } catch (error) {
      console.error('Delete account error:', error);
      return {success: false, error: 'Failed to delete account'};
    }
  }

  // PRIVATE HELPER METHODS

  private static async setCurrentUser(user: User): Promise<void> {
    await AsyncStorage.multiSet([
      [STORAGE_KEYS.USER, JSON.stringify(user)],
      [STORAGE_KEYS.IS_LOGGED_IN, 'true'],
      [STORAGE_KEYS.TOKEN, `token_${user.id}`], // Mock token
    ]);
  }

  private static async saveUserToStorage(user: any): Promise<void> {
    await AsyncStorage.setItem(`@user_${user.email}`, JSON.stringify(user));
  }

  private static async getAllUsers(): Promise<any[]> {
    try {
      const usersData = await AsyncStorage.getItem('@skillforge_all_users');
      return usersData ? JSON.parse(usersData) : [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Get user statistics
   */
  static async getUserStats(userId: string): Promise<{
    totalCourses: number;
    completedCourses: number;
    learningStreak: number;
    totalHours: number;
    certificates: number;
  }> {
    try {
      const statsData = await AsyncStorage.getItem(`@stats_${userId}`);
      if (statsData) {
        return JSON.parse(statsData);
      }
      return {
        totalCourses: 0,
        completedCourses: 0,
        learningStreak: 0,
        totalHours: 0,
        certificates: 0,
      };
    } catch (error) {
      return {
        totalCourses: 0,
        completedCourses: 0,
        learningStreak: 0,
        totalHours: 0,
        certificates: 0,
      };
    }
  }

  /**
   * Update user statistics
   */
  static async updateUserStats(
    userId: string,
    stats: Partial<{
      totalCourses: number;
      completedCourses: number;
      learningStreak: number;
      totalHours: number;
      certificates: number;
    }>,
  ): Promise<void> {
    try {
      const currentStats = await this.getUserStats(userId);
      const updatedStats = {...currentStats, ...stats};
      await AsyncStorage.setItem(
        `@stats_${userId}`,
        JSON.stringify(updatedStats),
      );
    } catch (error) {
      console.error('Update stats error:', error);
    }
  }

  /**
   * Clear all app data (for testing)
   */
  static async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.clear();
      console.log('All data cleared');
    } catch (error) {
      console.error('Clear data error:', error);
    }
  }
}

export default AuthService;
