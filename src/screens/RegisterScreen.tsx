import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
  ImageBackground,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {MaterialIcons} from '@expo/vector-icons';
import {useDispatch} from 'react-redux';
import {setUser, completeOnboarding} from '../store/slices/userSlice';
import AuthService from '../services/authService';

const RegisterScreen = ({navigation}: any) => {
  const dispatch = useDispatch();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    targetRole: '',
    currentLevel: '',
  });

  // Errors
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    targetRole: '',
    currentLevel: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const roles = [
    'Software Developer',
    'Data Scientist',
    'UI/UX Designer',
    'Product Manager',
    'DevOps Engineer',
    'Digital Marketer',
    'Mobile Developer',
    'Backend Developer',
    'Frontend Developer',
  ];

  const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateStep1 = (): boolean => {
    let valid = true;
    const newErrors = {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      targetRole: '',
      currentLevel: '',
    };

    if (!formData.name) {
      newErrors.name = 'Name is required';
      valid = false;
    } else if (formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
      valid = false;
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
      valid = false;
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
      valid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
      valid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      valid = false;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
      valid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const validateStep2 = (): boolean => {
    let valid = true;
    const newErrors = {...errors};

    if (!formData.targetRole) {
      newErrors.targetRole = 'Please select your target role';
      valid = false;
    }

    if (!formData.currentLevel) {
      newErrors.currentLevel = 'Please select your experience level';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleRegister = async () => {
    if (!validateStep2()) return;

    setLoading(true);
    try {
      const result = await AuthService.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        targetRole: formData.targetRole,
        currentLevel: formData.currentLevel,
      });

      if (result.success && result.user) {
        dispatch(setUser(result.user));
        dispatch(completeOnboarding());

        Alert.alert(
          'Registration Successful!',
          'Your account has been created. Take the assessment to get started.',
          [
            {
              text: 'OK',
              onPress: () => navigation.replace('Assessment'),
            },
          ],
        );
      } else {
        Alert.alert('Registration Failed', result.error || 'Please try again');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData({...formData, [field]: value});
    if (errors[field as keyof typeof errors]) {
      setErrors({...errors, [field]: ''});
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled">
        {/* Header */}
        <ImageBackground
          source={{uri: 'https://pbs.twimg.com/media/EcNN7O-UwAAmbgo.jpg'}} // Use URL or require()
          style={styles.header}
          imageStyle={styles.headerImage}
          resizeMode="cover">
          {/* Optional: Add a semi-transparent overlay for better text readability */}
          <View style={styles.overlay} />
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              if (step === 2) {
                setStep(1);
              } else {
                navigation.goBack();
              }
            }}>
            <MaterialIcons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            Step {step} of 2 - {step === 1 ? 'Account Info' : 'Career Details'}
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, {width: step === 1 ? '50%' : '100%'}]}
            />
          </View>
        </ImageBackground>

        <View style={styles.formContainer}>
          {step === 1 ? (
            /* STEP 1: Basic Information */
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Full Name</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    errors.name ? styles.inputError : null,
                  ]}>
                  <MaterialIcons
                    name="person"
                    size={20}
                    color="#999"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your full name"
                    placeholderTextColor="#999"
                    value={formData.name}
                    onChangeText={text => updateField('name', text)}
                    editable={!loading}
                  />
                </View>
                {errors.name ? (
                  <Text style={styles.errorText}>{errors.name}</Text>
                ) : null}
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email Address</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    errors.email ? styles.inputError : null,
                  ]}>
                  <MaterialIcons
                    name="email"
                    size={20}
                    color="#999"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    placeholderTextColor="#999"
                    value={formData.email}
                    onChangeText={text => updateField('email', text)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
                {errors.email ? (
                  <Text style={styles.errorText}>{errors.email}</Text>
                ) : null}
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    errors.password ? styles.inputError : null,
                  ]}>
                  <MaterialIcons
                    name="lock"
                    size={20}
                    color="#999"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Create a password"
                    placeholderTextColor="#999"
                    value={formData.password}
                    onChangeText={text => updateField('password', text)}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    editable={!loading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}>
                    <MaterialIcons
                      name={showPassword ? 'visibility' : 'visibility-off'}
                      size={20}
                      color="#999"
                    />
                  </TouchableOpacity>
                </View>
                {errors.password ? (
                  <Text style={styles.errorText}>{errors.password}</Text>
                ) : null}
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Confirm Password</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    errors.confirmPassword ? styles.inputError : null,
                  ]}>
                  <MaterialIcons
                    name="lock"
                    size={20}
                    color="#999"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm your password"
                    placeholderTextColor="#999"
                    value={formData.confirmPassword}
                    onChangeText={text => updateField('confirmPassword', text)}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    editable={!loading}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    style={styles.eyeIcon}>
                    <MaterialIcons
                      name={
                        showConfirmPassword ? 'visibility' : 'visibility-off'
                      }
                      size={20}
                      color="#999"
                    />
                  </TouchableOpacity>
                </View>
                {errors.confirmPassword ? (
                  <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                ) : null}
              </View>

              <TouchableOpacity
                style={styles.nextButton}
                onPress={handleNext}
                disabled={loading}>
                <LinearGradient
                  colors={['#ea6666ff', '#db3838ff']}
                  style={styles.buttonGradient}>
                  <Text style={styles.buttonText}>Next</Text>
                  <MaterialIcons name="arrow-forward" size={20} color="white" />
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            /* STEP 2: Career Information */
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Target Role</Text>
                <Text style={styles.helperText}>
                  What position are you aiming for?
                </Text>
                <ScrollView
                  style={styles.optionsScroll}
                  showsVerticalScrollIndicator={false}>
                  {roles.map((role, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.optionButton,
                        formData.targetRole === role && styles.optionSelected,
                      ]}
                      onPress={() => updateField('targetRole', role)}
                      disabled={loading}>
                      <Text
                        style={[
                          styles.optionText,
                          formData.targetRole === role &&
                            styles.optionTextSelected,
                        ]}>
                        {role}
                      </Text>
                      {formData.targetRole === role && (
                        <MaterialIcons
                          name="check-circle"
                          size={20}
                          color="#667eea"
                        />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                {errors.targetRole ? (
                  <Text style={styles.errorText}>{errors.targetRole}</Text>
                ) : null}
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Experience Level</Text>
                <Text style={styles.helperText}>
                  How would you rate your current experience?
                </Text>
                {levels.map((level, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionButton,
                      formData.currentLevel === level && styles.optionSelected,
                    ]}
                    onPress={() => updateField('currentLevel', level)}
                    disabled={loading}>
                    <Text
                      style={[
                        styles.optionText,
                        formData.currentLevel === level &&
                          styles.optionTextSelected,
                      ]}>
                      {level}
                    </Text>
                    {formData.currentLevel === level && (
                      <MaterialIcons
                        name="check-circle"
                        size={20}
                        color="#667eea"
                      />
                    )}
                  </TouchableOpacity>
                ))}
                {errors.currentLevel ? (
                  <Text style={styles.errorText}>{errors.currentLevel}</Text>
                ) : null}
              </View>

              <TouchableOpacity
                style={styles.nextButton}
                onPress={handleRegister}
                disabled={loading}>
                <LinearGradient
                  colors={['#ea6666ff', '#db3838ff']}
                  style={styles.buttonGradient}>
                  {loading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <>
                      <Text style={styles.buttonText}>Create Account</Text>
                      <MaterialIcons name="check" size={20} color="white" />
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </>
          )}

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              disabled={loading}>
              <Text style={styles.loginLink}>Log In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    overflow: 'hidden',
  },
  headerImage: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(234, 82, 82, 0.6)', // Semi-transparent overlay
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    zIndex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    zIndex: 1,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 16,
    zIndex: 1,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
    zIndex: 1,
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'white',
  },
  formContainer: {
    padding: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  helperText: {
    fontSize: 12,
    color: '#7F8C8D',
    marginBottom: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    paddingHorizontal: 12,
  },
  inputError: {
    borderColor: '#FF6B6B',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#2C3E50',
  },
  eyeIcon: {
    padding: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 4,
    marginLeft: 4,
  },
  optionsScroll: {
    maxHeight: 250,
  },
  optionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    marginBottom: 10,
  },
  optionSelected: {
    borderColor: '#667eea',
    backgroundColor: '#F0F4FF',
  },
  optionText: {
    fontSize: 16,
    color: '#2C3E50',
    flex: 1,
  },
  optionTextSelected: {
    color: '#667eea',
    fontWeight: '600',
  },
  nextButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 20,
    marginBottom: 20,
  },
  buttonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  loginText: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  loginLink: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
});

export default RegisterScreen