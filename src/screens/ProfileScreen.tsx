import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ImageBackground,
} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import {RootState} from '../store/store';
import {resetUserState} from '../store/slices/userSlice';
import {MaterialIcons} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';
import * as Progress from 'react-native-progress';
import {Course, Skill} from '../types';
import AuthService from '../services/authService';

const ProfileScreen = ({navigation}: any) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.currentUser);
  const enrolledCourses = useSelector(
    (state: RootState) => state.courses.enrolledCourses,
  );
  const savedJobs = useSelector((state: RootState) => state.jobs.savedJobs);

  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  const completedCourses = enrolledCourses.filter(
    (c: Course) => c.progress === 100,
  ).length;

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AuthService.logout();
              dispatch(resetUserState());
              navigation.reset({
                index: 0,
                routes: [{name: 'Auth'}],
              });
            } catch (error) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ],
    );
  };

  const handleChangePassword = async () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (passwords.new.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters');
      return;
    }

    if (passwords.new !== passwords.confirm) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    const result = await AuthService.changePassword(
      passwords.current,
      passwords.new,
    );

    if (result.success) {
      Alert.alert('Success', 'Password changed successfully');
      setShowChangePasswordModal(false);
      setPasswords({current: '', new: '', confirm: ''});
    } else {
      Alert.alert('Error', result.error || 'Failed to change password');
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await AuthService.deleteAccount();
            if (result.success) {
              navigation.reset({
                index: 0,
                routes: [{name: 'Auth'}],
              });
            } else {
              Alert.alert('Error', result.error || 'Failed to delete account');
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ImageBackground
        source={{uri: 'https://pbs.twimg.com/media/EcNN7O-UwAAmbgo.jpg'}} // Change to your image
        style={styles.header}
        imageStyle={styles.headerImage}
        resizeMode="cover">
        {/* Optional overlay for better text readability */}
        <View style={styles.headerOverlay} />
        
        <View style={styles.profileCircle}>
          <Text style={styles.profileInitial}>
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </Text>
        </View>
        <Text style={styles.profileName}>{user?.name || 'User'}</Text>
        <Text style={styles.profileEmail}>{user?.email || ''}</Text>
        <View style={styles.targetRole}>
          <Text style={styles.targetRoleText}>{user?.targetRole}</Text>
        </View>
      </ImageBackground>

      <View style={styles.content}>
        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user?.assessmentScore || 0}</Text>
            <Text style={styles.statLabel}>Skill Score</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{enrolledCourses.length}</Text>
            <Text style={styles.statLabel}>Enrolled Courses</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{completedCourses}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Skills Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Skills</Text>
          {user?.skills && user.skills.length > 0 ? (
            user.skills.map((skill: Skill) => (
              <View key={skill.id} style={styles.skillCard}>
                <View style={styles.skillHeader}>
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Text style={styles.skillLevel}>{skill.level}%</Text>
                </View>
                <Progress.Bar
                  progress={skill.level / 100}
                  width={null}
                  color="#667eea"
                  unfilledColor="#E0E0E0"
                  borderWidth={0}
                  height={8}
                  borderRadius={4}
                />
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <MaterialIcons name="school" size={50} color="#E0E0E0" />
              <Text style={styles.emptyText}>
                Complete assessment to see your skills
              </Text>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('Assessment')}>
                <Text style={styles.actionButtonText}>Take Assessment</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Activity Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Learning Activity</Text>
          <View style={styles.activityCard}>
            <View style={styles.activityItem}>
              <MaterialIcons name="school" size={24} color="#667eea" />
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>Active Courses</Text>
                <Text style={styles.activityValue}>{enrolledCourses.length}</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <MaterialIcons name="check-circle" size={24} color="#4CAF50" />
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>Completed Courses</Text>
                <Text style={styles.activityValue}>{completedCourses}</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <MaterialIcons name="bookmark" size={24} color="#FF6B6B" />
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>Saved Jobs</Text>
                <Text style={styles.activityValue}>{savedJobs.length}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => Alert.alert('Coming Soon', 'Edit profile feature coming soon!')}>
            <MaterialIcons name="person-outline" size={24} color="#2C3E50" />
            <Text style={styles.settingText}>Edit Profile</Text>
            <MaterialIcons name="chevron-right" size={24} color="#7F8C8D" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => setShowChangePasswordModal(true)}>
            <MaterialIcons name="lock-outline" size={24} color="#2C3E50" />
            <Text style={styles.settingText}>Change Password</Text>
            <MaterialIcons name="chevron-right" size={24} color="#7F8C8D" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => Alert.alert('Coming Soon', 'Notifications settings coming soon!')}>
            <MaterialIcons name="notifications-none" size={24} color="#2C3E50" />
            <Text style={styles.settingText}>Notifications</Text>
            <MaterialIcons name="chevron-right" size={24} color="#7F8C8D" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => Alert.alert('Privacy', 'Privacy settings and data management.')}>
            <MaterialIcons name="shield" size={24} color="#2C3E50" />
            <Text style={styles.settingText}>Privacy & Security</Text>
            <MaterialIcons name="chevron-right" size={24} color="#7F8C8D" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => Alert.alert('Help', 'Contact support at support@skillforge.com')}>
            <MaterialIcons name="help-outline" size={24} color="#2C3E50" />
            <Text style={styles.settingText}>Help & Support</Text>
            <MaterialIcons name="chevron-right" size={24} color="#7F8C8D" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => Alert.alert('SkillForge', 'Version 1.0.0\nAI-Powered Learning & Job Matching')}>
            <MaterialIcons name="info-outline" size={24} color="#2C3E50" />
            <Text style={styles.settingText}>About</Text>
            <MaterialIcons name="chevron-right" size={24} color="#7F8C8D" />
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={styles.dangerTitle}>Danger Zone</Text>
          
          <TouchableOpacity 
            style={styles.dangerButton}
            onPress={handleDeleteAccount}>
            <MaterialIcons name="delete-outline" size={24} color="#FF6B6B" />
            <Text style={styles.dangerButtonText}>Delete Account</Text>
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="white" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>

      {/* Change Password Modal */}
      <Modal
        visible={showChangePasswordModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowChangePasswordModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Password</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Current Password"
              secureTextEntry
              value={passwords.current}
              onChangeText={text => setPasswords({...passwords, current: text})}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="New Password"
              secureTextEntry
              value={passwords.new}
              onChangeText={text => setPasswords({...passwords, new: text})}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Confirm New Password"
              secureTextEntry
              value={passwords.confirm}
              onChangeText={text => setPasswords({...passwords, confirm: text})}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowChangePasswordModal(false);
                  setPasswords({current: '', new: '', confirm: ''});
                }}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmButton}
                onPress={handleChangePassword}>
                <Text style={styles.modalConfirmText}>Change</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    padding: 30,
    paddingTop: 60,
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerImage: {
    // No border radius needed
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(234, 82, 82, 0.6)', // Semi-transparent overlay
  },
  profileCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    zIndex: 1,
  },
  profileInitial: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#667eea',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
    zIndex: 1,
  },
  profileEmail: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 15,
    zIndex: 1,
  },
  targetRole: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    zIndex: 1,
  },
  targetRoleText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    padding: 20,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 10,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 15,
  },
  skillCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  skillName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
  },
  skillLevel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#667eea',
  },
  activityCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  activityInfo: {
    flex: 1,
    marginLeft: 15,
  },
  activityTitle: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 4,
  },
  activityValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingText: {
    flex: 1,
    fontSize: 16,
    color: '#2C3E50',
    marginLeft: 15,
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 15,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  dangerButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#FF6B6B',
    fontWeight: '600',
    marginLeft: 15,
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    gap: 8,
  },
  logoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#7F8C8D',
    marginTop: 10,
    marginBottom: 15,
    textAlign: 'center',
  },
  actionButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalCancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '600',
  },
  modalConfirmButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#667eea',
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
});

export default ProfileScreen;
