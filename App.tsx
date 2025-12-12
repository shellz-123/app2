
import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import {Provider, useDispatch, useSelector} from 'react-redux';
import {MaterialIcons} from '@expo/vector-icons';
import {store, RootState} from './src/store/store';
import {loadCourses} from './src/store/slices/coursesSlice';
import {setUser, completeOnboarding} from './src/store/slices/userSlice';
import {View, ActivityIndicator, StyleSheet} from 'react-native';
import AuthService from './src/services/authService';

// Import Screens
import HomeScreen from './src/screens/HomeScreen';
import AssessmentScreen from './src/screens/AssessmentScreen';
import LearningScreen from './src/screens/LearningScreen';
import JobsScreen from './src/screens/JobsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import CourseDetailScreen from './src/screens/CourseDetailScreen';
import JobDetailScreen from './src/screens/JobDetailScreen';
import AIInsightsScreen from './src/screens/AIInsightsScreen';
import CareerRoadmapScreen from './src/screens/CareerRoadmapScreen';

// NEW AUTH SCREENS
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import SplashScreen from './src/screens/SplashScreen';


const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          let iconName: keyof typeof MaterialIcons.glyphMap;
          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Learning':
              iconName = 'school';
              break;
            case 'Jobs':
              iconName = 'work';
              break;
            case 'Profile':
              iconName = 'person';
              break;
            default:
              iconName = 'help';
          }
          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#667eea',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          height: 100,
          paddingBottom: 20,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: {width: 0, height: -2},
          shadowOpacity: 0.1,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerShown: false,
      })}>
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen 
        name="Learning" 
        component={LearningScreen}
        options={{
          tabBarLabel: 'Learn',
        }}
      />
      <Tab.Screen 
        name="Jobs" 
        component={JobsScreen}
        options={{
          tabBarLabel: 'Jobs',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Data Loader Component
 * Loads CSV data and checks authentication when app starts
 */
const DataLoader = ({children}: {children: React.ReactNode}) => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Check login
        const loggedIn = await AuthService.isLoggedIn();
        
        if (loggedIn) {
          const user = await AuthService.getCurrentUser();
          if (user) {
            dispatch(setUser(user));
            dispatch(completeOnboarding());
          }
        }

        // Load data
        await dispatch(loadCourses() as any);

      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  return <>{children}</>;
};


/**
 * Auth Navigator - Login/Register Flow
 */
const AuthNavigator = () => {
  return (
    <Stack.Navigator 
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

/**
 * Main App Navigator
 */
const AppNavigator = () => {
  const user = useSelector((state: RootState) => state.user.currentUser);
  const isOnboarded = useSelector((state: RootState) => state.user.isOnboarded);
  const Stack = createStackNavigator();

  let initialRoute = "Auth";

  if (user && !isOnboarded) initialRoute = "Onboarding";
  if (user && isOnboarded) initialRoute = "MainTabs";

  return (
    <Stack.Navigator 
      initialRouteName={initialRoute}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Auth" component={AuthNavigator} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Assessment" component={AssessmentScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
      <Stack.Screen name="JobDetail" component={JobDetailScreen} />
      <Stack.Screen name="AIInsights" component={AIInsightsScreen} />
      <Stack.Screen name="CareerRoadmap" component={CareerRoadmapScreen} />
    </Stack.Navigator>
  );
};

/**
 * Root App Component
 */
const App = () => {
  return (
    <Provider store={store}>
      <DataLoader>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </DataLoader>
    </Provider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
});

export default App;

