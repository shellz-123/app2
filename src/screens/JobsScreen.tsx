import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Animated,
  Modal,
  ImageBackground,
} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import {RootState} from '../store/store';
import {toggleSaveJob} from '../store/slices/jobsSlice';
import {MaterialIcons} from '@expo/vector-icons';
import {LinearGradient} from 'expo-linear-gradient';

const JobsScreen = ({navigation}: any) => {
  const dispatch = useDispatch();
  const matchedJobs = useSelector((state: RootState) => state.jobs.matchedJobs);
  const savedJobs = useSelector((state: RootState) => state.jobs.savedJobs);
  const userSkills = useSelector(
    (state: RootState) => state.user.currentUser?.skills || [],
  );
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Research-aligned filters based on AI skill matching and gap analysis
  const matchFilters = [
    { id: 'all', label: 'All Matches', icon: 'work', color: '#667eea', count: 0 },
    { id: 'ready', label: 'Ready to Apply', icon: 'verified', color: '#4CAF50', maxGap: 0 },
    { id: 'close', label: '1-2 Skills Away', icon: 'trending-up', color: '#2196F3', minGap: 1, maxGap: 2 },
    { id: 'learning', label: 'Learning Path', icon: 'school', color: '#FF9800', minGap: 3 },
  ];

  const filteredJobs = matchedJobs.filter(job => {
    // Search filter
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.requiredSkills.some(skill => 
        skill.toLowerCase().includes(searchQuery.toLowerCase())
      );
    
    if (!matchesSearch) return false;

    // Skill gap calculation
    const matchingSkills = job.requiredSkills.filter((reqSkill: string) =>
      userSkills.some((userSkill: any) =>
        userSkill.name.toLowerCase().includes(reqSkill.toLowerCase()),
      ),
    );
    const skillGap = job.requiredSkills.length - matchingSkills.length;

    // Apply AI-based filters
    switch (selectedFilter) {
      case 'all':
        return true;
      case 'ready':
        return skillGap === 0;
      case 'close':
        return skillGap >= 1 && skillGap <= 2;
      case 'learning':
        return skillGap >= 3;
      default:
        return true;
    }
  });

  // Update filter counts
  matchFilters.forEach(filter => {
    filter.count = matchedJobs.filter(job => {
      const matchingSkills = job.requiredSkills.filter((reqSkill: string) =>
        userSkills.some((userSkill: any) =>
          userSkill.name.toLowerCase().includes(reqSkill.toLowerCase()),
        ),
      );
      const skillGap = job.requiredSkills.length - matchingSkills.length;

      switch (filter.id) {
        case 'all': return true;
        case 'ready': return skillGap === 0;
        case 'close': return skillGap >= 1 && skillGap <= 2;
        case 'learning': return skillGap >= 3;
        default: return true;
      }
    }).length;
  });

  const handleSaveJob = (jobId: string) => {
    dispatch(toggleSaveJob(jobId));
  };

  const selectedFilterData = matchFilters.find(f => f.id === selectedFilter);

  return (
    <View style={styles.container}>
      {/* AI-Powered Header */}
      <ImageBackground
        source={{uri: 'https://pbs.twimg.com/media/EcNN7O-UwAAmbgo.jpg'}} // Change to your image
        style={styles.headerGradient}
        imageStyle={styles.headerImage}
        resizeMode="cover">
        {/* Optional overlay for better text readability */}
        <View style={styles.headerOverlay} />
        
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <View style={styles.aiLabel}>
                <MaterialIcons name="auto-awesome" size={16} color="#FFD700" />
                <Text style={styles.aiLabelText}>AI-Powered</Text>
              </View>
              <Text style={styles.headerTitle}>Job Matching</Text>
            </View>
            <TouchableOpacity 
              style={styles.insightButton}
              onPress={() => navigation.navigate('AIInsights')}>
              <MaterialIcons name="insights" size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Enhanced Search Bar */}
          <View style={styles.searchContainer}>
            <MaterialIcons name="search" size={22} color="#667eea" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by skills, role, or company..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#95A5A6"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <MaterialIcons name="close" size={20} color="#95A5A6" />
              </TouchableOpacity>
            )}
          </View>

          {/* User Profile Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <MaterialIcons name="verified-user" size={18} color="white" />
              <Text style={styles.statNumber}>{userSkills.length}</Text>
              <Text style={styles.statLabel}>Skills</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="trending-up" size={18} color="#4CAF50" />
              <Text style={styles.statNumber}>{matchedJobs.length}</Text>
              <Text style={styles.statLabel}>Matched</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="bookmark" size={18} color="#FFD700" />
              <Text style={styles.statNumber}>{savedJobs.length}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>
        </View>
      </ImageBackground>


      {/* AI-Based Smart Filters */}
      <View style={styles.filterSection}>
        <View style={styles.filterHeader}>
          <Text style={styles.filterTitle}>Smart Filters</Text>
          <TouchableOpacity 
            style={styles.advancedFilterButton}
            onPress={() => setShowFilterModal(true)}>
            <MaterialIcons name="tune" size={18} color="#667eea" />
            <Text style={styles.advancedFilterText}>Advanced</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}>
          {matchFilters.map((filter) => {
            const isSelected = selectedFilter === filter.id;
            return (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterChip,
                  isSelected && {
                    backgroundColor: filter.color,
                    borderColor: filter.color,
                  },
                ]}
                onPress={() => setSelectedFilter(filter.id)}
                activeOpacity={0.7}>
                <View style={[
                  styles.filterIconContainer,
                  isSelected && styles.filterIconContainerActive
                ]}>
                  <MaterialIcons 
                    name={filter.icon as any} 
                    size={18} 
                    color={isSelected ? 'white' : filter.color} 
                  />
                </View>
                <View style={styles.filterInfo}>
                  <Text style={[
                    styles.filterLabel,
                    isSelected && styles.filterLabelActive
                  ]}>
                    {filter.label}
                  </Text>
                  <Text style={[
                    styles.filterCount,
                    isSelected && styles.filterCountActive
                  ]}>
                    {filter.count} jobs
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Results Summary */}
      <View style={styles.resultsHeader}>
        <View style={styles.resultsInfo}>
          <View style={[styles.resultsDot, {backgroundColor: selectedFilterData?.color}]} />
          <Text style={styles.resultsText}>
            Showing {filteredJobs.length} {selectedFilterData?.label}
          </Text>
        </View>
        <TouchableOpacity style={styles.sortButton}>
          <MaterialIcons name="sort" size={18} color="#7F8C8D" />
          <Text style={styles.sortText}>Best Match</Text>
        </TouchableOpacity>
      </View>

      {/* Job Cards */}
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job, index) => (
              <EnhancedJobCard
                key={job.id}
                job={job}
                isSaved={savedJobs.includes(job.id)}
                onSave={() => handleSaveJob(job.id)}
                onPress={() => navigation.navigate('JobDetail', {jobId: job.id})}
                userSkills={userSkills}
                navigation={navigation}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <LinearGradient
                colors={['#F5F7FA', '#E8EAED']}
                style={styles.emptyCircle}>
                <MaterialIcons name="search-off" size={48} color="#BDC3C7" />
              </LinearGradient>
              <Text style={styles.emptyTitle}>No Jobs Found</Text>
              <Text style={styles.emptyText}>
                Try adjusting your filters or complete skill assessments to get better matches
              </Text>
              <TouchableOpacity 
                style={styles.assessmentButton}
                onPress={() => navigation.navigate('Assessment')}>
                <MaterialIcons name="psychology" size={20} color="white" />
                <Text style={styles.assessmentButtonText}>Take AI Assessment</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Advanced Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Advanced Filters</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <MaterialIcons name="close" size={24} color="#2C3E50" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalSectionTitle}>Coming Soon</Text>
              <Text style={styles.modalSectionText}>
                • Filter by specific skills{'\n'}
                • Location preferences{'\n'}
                • Salary ranges{'\n'}
                • Company size{'\n'}
                • Industry sectors
              </Text>
            </ScrollView>

            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowFilterModal(false)}>
              <Text style={styles.modalCloseButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const EnhancedJobCard = ({job, isSaved, onSave, onPress, userSkills, navigation}: any) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  // Calculate skill match details
  const matchingSkills = job.requiredSkills.filter((reqSkill: string) =>
    userSkills.some((userSkill: any) =>
      userSkill.name.toLowerCase().includes(reqSkill.toLowerCase()),
    ),
  );

  const missingSkills = job.requiredSkills.filter(
    (reqSkill: string) =>
      !userSkills.some((userSkill: any) =>
        userSkill.name.toLowerCase().includes(reqSkill.toLowerCase()),
      ),
  );

  const matchPercentage = job.matchScore;
  const readinessLevel = 
    matchPercentage >= 90 ? 'Perfect Match' :
    matchPercentage >= 75 ? 'Strong Match' :
    matchPercentage >= 60 ? 'Good Match' : 'Potential Match';

  const readinessColor =
    matchPercentage >= 90 ? '#4CAF50' :
    matchPercentage >= 75 ? '#66BB6A' :
    matchPercentage >= 60 ? '#FF9800' : '#9E9E9E';

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[{transform: [{scale: scaleAnim}]}]}>
      <TouchableOpacity
        style={[styles.jobCard, {borderLeftColor: readinessColor, borderLeftWidth: 4}]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}>
        
        {/* Header Section */}
        <View style={styles.cardHeader}>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.companyLogo}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}>
            <MaterialIcons name="business" size={26} color="white" />
          </LinearGradient>

          <View style={styles.cardHeaderInfo}>
            <Text style={styles.jobTitle} numberOfLines={1}>
              {job.title}
            </Text>
            <Text style={styles.jobCompany} numberOfLines={1}>
              {job.company}
            </Text>
            <View style={styles.jobMetaRow}>
              <View style={styles.metaItem}>
                <MaterialIcons name="location-on" size={12} color="#7F8C8D" />
                <Text style={styles.metaText}>{job.location}</Text>
              </View>
              <View style={styles.metaDivider} />
              <View style={styles.metaItem}>
                <MaterialIcons name="work-outline" size={12} color="#7F8C8D" />
                <Text style={styles.metaText}>{job.type}</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.saveIcon, isSaved && styles.saveIconActive]} 
            onPress={onSave}>
            <MaterialIcons
              name={isSaved ? 'bookmark' : 'bookmark-border'}
              size={24}
              color={isSaved ? '#667eea' : '#BDC3C7'}
            />
          </TouchableOpacity>
        </View>

        {/* AI Match Score Section - KEY FEATURE */}
        <View style={[styles.matchSection, {backgroundColor: readinessColor + '15'}]}>
          <View style={styles.matchLeft}>
            <View style={styles.matchScoreContainer}>
              <LinearGradient
                colors={[readinessColor, readinessColor + 'CC']}
                style={styles.matchScoreCircle}>
                <Text style={styles.matchScoreText}>{matchPercentage}%</Text>
              </LinearGradient>
              <View style={styles.matchInfo}>
                <Text style={[styles.matchLabel, {color: readinessColor}]}>
                  {readinessLevel}
                </Text>
                <Text style={styles.matchSubtext}>AI Confidence Score</Text>
              </View>
            </View>
          </View>

          <View style={styles.matchRight}>
            <View style={styles.skillSummary}>
              <MaterialIcons name="check-circle" size={16} color="#4CAF50" />
              <Text style={styles.skillSummaryText}>
                {matchingSkills.length}/{job.requiredSkills.length} skills
              </Text>
            </View>
          </View>
        </View>

        {/* Salary */}
        <View style={styles.salaryRow}>
          <MaterialIcons name="payments" size={18} color="#4CAF50" />
          <Text style={styles.salary}>{job.salary}</Text>
          <Text style={styles.salaryPeriod}>annually</Text>
        </View>

        {/* Skills Analysis - Research Aligned */}
        <View style={styles.skillsAnalysis}>
          <Text style={styles.skillsAnalysisTitle}>
            <MaterialIcons name="analytics" size={14} color="#667eea" /> Skill Match Analysis
          </Text>
          
          <View style={styles.skillsGrid}>
            {job.requiredSkills.slice(0, 4).map((skill: string, idx: number) => {
              const isMatched = matchingSkills.includes(skill);
              return (
                <View 
                  key={idx} 
                  style={[
                    styles.skillPill,
                    isMatched ? styles.skillPillMatched : styles.skillPillMissing
                  ]}>
                  <MaterialIcons 
                    name={isMatched ? 'check-circle' : 'add-circle-outline'} 
                    size={12} 
                    color={isMatched ? '#4CAF50' : '#FF9800'} 
                  />
                  <Text 
                    style={[
                      styles.skillPillText,
                      isMatched ? styles.skillPillTextMatched : styles.skillPillTextMissing
                    ]}>
                    {skill}
                  </Text>
                </View>
              );
            })}
            {job.requiredSkills.length > 4 && (
              <View style={styles.moreSkillsPill}>
                <Text style={styles.moreSkillsText}>
                  +{job.requiredSkills.length - 4} more
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Action Footer */}
        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            <MaterialIcons name="schedule" size={14} color="#95A5A6" />
            <Text style={styles.postedText}>{job.postedDate}</Text>
          </View>
          
          <View style={styles.footerRight}>
            {missingSkills.length > 0 ? (
              <TouchableOpacity 
                style={styles.learnButton}
                onPress={() => navigation.navigate('Learning')}>
                <MaterialIcons name="school" size={16} color="#FF9800" />
                <Text style={styles.learnButtonText}>
                  Learn {missingSkills.length} Skill{missingSkills.length > 1 ? 's' : ''}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.readyBadge}>
                <MaterialIcons name="verified" size={16} color="#4CAF50" />
                <Text style={styles.readyBadgeText}>Ready to Apply</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  headerGradient: {
    paddingTop: 50,
  },

  headerImage: {
  resizeMode: 'cover',
},

  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(234, 82, 82, 0.6)', // Semi-transparent overlay
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    zIndex: 1
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  aiLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  aiLabelText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  insightButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: '#2C3E50',
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
    fontWeight: '600',
  },
  filterSection: {
    backgroundColor: 'white',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EAED',
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E50',
  },
  advancedFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F8F9FD',
    borderRadius: 8,
  },
  advancedFilterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#667eea',
    marginLeft: 6,
  },
  filtersContent: {
    paddingHorizontal: 16,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#F8F9FD',
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#E8EAED',
    minWidth: 140,
  },
  filterIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  filterIconContainerActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  filterInfo: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2C3E50',
  },
  filterLabelActive: {
    color: 'white',
  },
  filterCount: {
    fontSize: 11,
    color: '#7F8C8D',
    marginTop: 2,
  },
  filterCountActive: {
    color: 'rgba(255, 255, 255, 0.85)',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'white',
  },
  resultsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultsDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  resultsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#F8F9FD',
    borderRadius: 8,
  },
  sortText: {
    fontSize: 13,
    color: '#7F8C8D',
    fontWeight: '500',
    marginLeft: 4,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  jobCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#667eea',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  companyLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardHeaderInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 4,
  },
  jobCompany: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 6,
    fontWeight: '500',
  },
  jobMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: '#7F8C8D',
    marginLeft: 4,
    fontWeight: '500',
  },
  metaDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 8,
  },
  saveIcon: {
    padding: 4,
  },
  saveIconActive: {
    backgroundColor: '#F0EFFF',
    borderRadius: 8,
  },
  matchSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  matchLeft: {
    flex: 1,
  },
  matchScoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  matchScoreCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  matchScoreText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  matchInfo: {
    flex: 1,
  },
  matchLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  matchSubtext: {
    fontSize: 11,
    color: '#7F8C8D',
    marginTop: 2,
  },
  matchRight: {
    alignItems: 'flex-end',
  },
  skillSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  skillSummaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 6,
  },
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FFF4',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  salary: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4CAF50',
    marginLeft: 6,
  },
  salaryPeriod: {
    fontSize: 12,
    color: '#81C784',
    marginLeft: 6,
  },
  skillsAnalysis: {
    marginBottom: 12,
  },
  skillsAnalysisTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#667eea',
    marginBottom: 10,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  skillPillMatched: {
    backgroundColor: '#E8F5E9',
    borderColor: '#C8E6C9',
  },
  skillPillMissing: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FFE0B2',
  },
  skillPillText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  skillPillTextMatched: {
    color: '#4CAF50',
  },
  skillPillTextMissing: {
    color: '#FF9800',
  },
  moreSkillsPill: {
    backgroundColor: '#F0F2F5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 8,
  },
  moreSkillsText: {
    fontSize: 12,
    color: '#7F8C8D',
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postedText: {
    fontSize: 12,
    color: '#95A5A6',
    marginLeft: 6,
    fontWeight: '500',
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  learnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  learnButtonText: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: '600',
    marginLeft: 6,
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  readyBadgeText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 6,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  assessmentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#667eea',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  assessmentButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EAED',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  modalBody: {
    padding: 20,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#667eea',
    marginBottom: 12,
  },
  modalSectionText: {
    fontSize: 14,
    color: '#7F8C8D',
    lineHeight: 24,
  },
  modalCloseButton: {
    backgroundColor: '#667eea',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default JobsScreen;
