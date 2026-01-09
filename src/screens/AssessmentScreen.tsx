import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  ImageBackground,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {updateAssessmentScore, updateSkills} from '../store/slices/userSlice';
import {
  setRecommendedCourses,
  setCourses,
} from '../store/slices/coursesSlice';
import {setMatchedJobs, setJobs} from '../store/slices/jobsSlice';
import {AssessmentQuestion, Skill} from '../types';
import {mockCourses, mockJobs} from '../utils/mockData';
import {LinearGradient} from 'expo-linear-gradient';
import * as Progress from 'react-native-progress';
import {RootState} from '../store/store';

const {width} = Dimensions.get('window');

const assessmentQuestions: AssessmentQuestion[] = [
  {
    id: '1',
    question: '_____ computing is the provision of IT services on demand.',
    options: ['Utility', 'Grid', 'Mobile', 'Portable'],
    correctAnswer: 0,
    skill: 'Cloud Computing',
    difficulty: 'easy',
  },
  {
    id: '2',
    question: 'Nanotechnology is being developed to make computers much faster and _____.',
    options: ['larger', 'smaller', 'more secure', 'cheaper'],
    correctAnswer: 1,
    skill: 'Emerging Technologies',
    difficulty: 'easy',
  },
  {
    id: '3',
    question: '_____ uses computer-generated, three-dimensional images to create the illusion of interaction in a real-world environment.',
    options: ['Nanotechnology', 'Cloud computing', 'Virtual reality', 'Grid computing'],
    correctAnswer: 2,
    skill: 'Emerging Technologies',
    difficulty: 'easy',
  },
  {
    id: '4',
    question: 'What does API stand for in software development?',
    options: [
      'Application Programming Interface',
      'Advanced Programming Integration',
      'Automated Process Interface',
      'Application Process Integration',
    ],
    correctAnswer: 0,
    skill: 'Software Development',
    difficulty: 'easy',
  },
  {
    id: '5',
    question: 'Which SQL command is used to retrieve data from a database?',
    options: ['GET', 'SELECT', 'FETCH', 'RETRIEVE'],
    correctAnswer: 1,
    skill: 'Database Management',
    difficulty: 'easy',
  },
  {
    id: '6',
    question: 'What is the primary purpose of a firewall in network security?',
    options: [
      'Speed up internet connection',
      'Store passwords securely',
      'Block unauthorized network access',
      'Encrypt all data automatically',
    ],
    correctAnswer: 2,
    skill: 'Cybersecurity',
    difficulty: 'easy',
  },
  {
    id: '7',
    question: 'Which programming paradigm focuses on objects and classes?',
    options: ['Procedural', 'Object-Oriented', 'Functional', 'Logic'],
    correctAnswer: 1,
    skill: 'Programming Fundamentals',
    difficulty: 'easy',
  },
  {
    id: '8',
    question: 'What does HTML stand for in web development?',
    options: [
      'Hyper Text Markup Language',
      'High Tech Modern Language',
      'Home Tool Markup Language',
      'Hyperlinks and Text Markup Language',
    ],
    correctAnswer: 0,
    skill: 'Web Development',
    difficulty: 'easy',
  },
  {
    id: '9',
    question: 'What is the main purpose of Docker in software development?',
    options: [
      'Code editing and compilation',
      'Application containerization',
      'Database management',
      'Network traffic monitoring',
    ],
    correctAnswer: 1,
    skill: 'DevOps',
    difficulty: 'medium',
  },
  {
    id: '10',
    question: 'Which data structure uses the LIFO (Last In First Out) principle?',
    options: ['Queue', 'Stack', 'Array', 'Linked List'],
    correctAnswer: 1,
    skill: 'Data Structures',
    difficulty: 'medium',
  },
];

const AssessmentScreen = ({navigation}: any) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.currentUser);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [score, setScore] = useState(0);

  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index);
  };

  const handleNext = () => {
    if (selectedAnswer !== null) {
      const newAnswers = [...answers, selectedAnswer];
      setAnswers(newAnswers);

      if (currentQuestion < assessmentQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
      } else {
        calculateResults(newAnswers);
      }
    }
  };

  const calculateResults = (finalAnswers: number[]) => {
    let correctCount = 0;
    const skillScores: {[key: string]: {correct: number; total: number}} = {};

    assessmentQuestions.forEach((q, index) => {
      if (finalAnswers[index] === q.correctAnswer) {
        correctCount++;
      }

      if (!skillScores[q.skill]) {
        skillScores[q.skill] = {correct: 0, total: 0};
      }
      skillScores[q.skill].total++;
      if (finalAnswers[index] === q.correctAnswer) {
        skillScores[q.skill].correct++;
      }
    });

    const finalScore = Math.round(
      (correctCount / assessmentQuestions.length) * 100,
    );
    setScore(finalScore);

    const userSkills: Skill[] = Object.keys(skillScores).map((skill, idx) => ({
      id: `skill_${idx}`,
      name: skill,
      level: Math.round(
        (skillScores[skill].correct / skillScores[skill].total) * 100,
      ),
      category: 'Technical',
    }));

    dispatch(updateSkills(userSkills));
    dispatch(updateAssessmentScore(finalScore));

    const recommended = mockCourses
      .filter(course =>
        course.skills.some(s => userSkills.find(us => us.name === s)),
      )
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 5);

    dispatch(setCourses(mockCourses));
    dispatch(setRecommendedCourses(recommended));

    const matchedJobs = mockJobs
      .map(job => ({
        ...job,
        matchScore: calculateJobMatch(job, userSkills),
      }))
      .sort((a, b) => b.matchScore - a.matchScore);

    dispatch(setJobs(mockJobs));
    dispatch(setMatchedJobs(matchedJobs));

    setIsComplete(true);
  };

  const calculateJobMatch = (job: any, skills: Skill[]) => {
    const matchingSkills = job.requiredSkills.filter((req: string) =>
      skills.find(s => s.name.toLowerCase().includes(req.toLowerCase())),
    );
    return Math.round((matchingSkills.length / job.requiredSkills.length) * 100);
  };

  const handleComplete = () => {
    navigation.replace('MainTabs');
  };

  if (isComplete) {
    return (
      <ImageBackground
        source={{uri: 'https://earist.edu.ph/wp-content/uploads/earist-logo-1.png'}}
        style={styles.container}
        resizeMode="cover">
        <View style={styles.resultsOverlay} />
        
        <View style={styles.resultsContainer}>
          <Text style={styles.resultsTitle}>Assessment Complete!</Text>
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreText}>{score}%</Text>
            <Text style={styles.scoreLabel}>Overall Score</Text>
          </View>

          <View style={styles.resultsCard}>
            <Text style={styles.resultsCardTitle}>Your IT Skill Profile</Text>
            <Text style={styles.resultsCardText}>
              We've analyzed your technical strengths across {user?.skills?.length || 0} IT domains and created a personalized career path just for you.
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {user?.skills?.length || 0}
                </Text>
                <Text style={styles.statText}>IT Skills Assessed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>5</Text>
                <Text style={styles.statText}>Courses Recommended</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>12</Text>
                <Text style={styles.statText}>Job Matches</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.completeButton} onPress={handleComplete}>
              <Text style={styles.completeButtonText}>View My Dashboard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    );
  }

  const question = assessmentQuestions[currentQuestion];
  const progress = (currentQuestion + 1) / assessmentQuestions.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>✕</Text>
        </TouchableOpacity>
        <View style={styles.progressContainer}>
          <Progress.Bar
            progress={progress}
            width={width - 120}
            color="#d83636ff"
            unfilledColor="#E0E0E0"
            borderWidth={0}
            height={6}
          />
          <Text style={styles.progressText}>
            {currentQuestion + 1} / {assessmentQuestions.length}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{question.skill}</Text>
        </View>
        <Text style={styles.questionNumber}>Question {currentQuestion + 1}</Text>
        <Text style={styles.question}>{question.question}</Text>

        <View style={styles.optionsContainer}>
          {question.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionButton,
                selectedAnswer === index && styles.selectedOption,
              ]}
              onPress={() => handleAnswerSelect(index)}>
              <View style={styles.optionContent}>
                <View
                  style={[
                    styles.radio,
                    selectedAnswer === index && styles.radioSelected,
                  ]}>
                  {selectedAnswer === index && <View style={styles.radioDot} />}
                </View>
                <Text
                  style={[
                    styles.optionText,
                    selectedAnswer === index && styles.selectedOptionText,
                  ]}>
                  {option}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextButton, selectedAnswer === null && styles.disabledButton]}
          onPress={handleNext}
          disabled={selectedAnswer === null}>
          <LinearGradient
            colors={
              selectedAnswer === null
                ? ['#CCC', '#CCC']
                : ['#ea6666ff', '#db3838ff']
            }
            style={styles.gradient}>
            <Text style={styles.nextButtonText}>
              {currentQuestion < assessmentQuestions.length - 1
                ? 'Next Question'
                : 'Complete Assessment'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    fontSize: 24,
    color: '#2C3E50',
    marginRight: 15,
  },
  progressContainer: {
    flex: 1,
  },
  progressText: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#6C63FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 10,
  },
  categoryText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  questionNumber: {
    fontSize: 14,
    color: '#7F8C8D',
    fontWeight: '600',
    marginBottom: 10,
  },
  question: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 30,
    lineHeight: 30,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  selectedOption: {
    borderColor: '#6C63FF',
    backgroundColor: '#F0EFFF',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D0D0D0',
    marginRight: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: '#6C63FF',
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#6C63FF',
  },
  optionText: {
    fontSize: 16,
    color: '#2C3E50',
    flex: 1,
  },
  selectedOptionText: {
    color: '#6C63FF',
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    paddingBottom: 35, 
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  nextButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.5,
  },
  gradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  resultsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(228, 92, 92, 0.93)',
  },
  resultsContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  resultsTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 30,
    zIndex: 1,
  },
  scoreCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    zIndex: 1,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#6C63FF',
  },
  scoreLabel: {
    fontSize: 14,
    color: '#7F8C8D',
    marginTop: 5,
  },
  resultsCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    width: '100%',
    zIndex: 1,
  },
  resultsCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 10,
    textAlign: 'center',
  },
  resultsCardText: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 25,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6C63FF',
  },
  statText: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 5,
    textAlign: 'center',
  },
  completeButton: {
    backgroundColor: '#e6594fff',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  completeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AssessmentScreen;
