import React, {useEffect} from 'react';
import {View, Text, StyleSheet, Animated, ImageBackground} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {MaterialIcons} from '@expo/vector-icons';
import AuthService from '../services/authService';

const SplashScreen = ({navigation}: any) => {
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.3);

  useEffect(() => {
    // Animate logo
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    // Check authentication after 2 seconds
    setTimeout(async () => {
      const isLoggedIn = await AuthService.isLoggedIn();
      if (isLoggedIn) {
        navigation.replace('MainTabs');
      } else {
        navigation.replace('Login');
      }
    }, 2000);
  }, []);

  return (
    <ImageBackground
      source={{uri: 'https://earist.edu.ph/wp-content/uploads/earist-logo-1.png'}} // Education/learning themed background
      style={styles.container}
      imageStyle={styles.backgroundImage}
      resizeMode="cover">
      {/* Overlay for better text readability */}
      <View style={styles.overlay} />
      
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{scale: scaleAnim}],
          },
        ]}>
        <MaterialIcons name="school" size={100} color="white" />
        <Text style={styles.title}>SkillForge</Text>
        <Text style={styles.subtitle}>AI-Powered Career Growth</Text>
      </Animated.View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundImage: {
    // No additional styling needed
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(228, 92, 92, 0.93)', // Blue overlay matching original gradient
  },
  logoContainer: {
    alignItems: 'center',
    zIndex: 1,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
  },
});

export default SplashScreen;
