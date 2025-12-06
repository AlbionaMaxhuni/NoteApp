// src/context/ThemeContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../theme/colors'; // <--- E RËNDËSISHME: Duhet të importojmë ngjyrat këtu

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const stored = await AsyncStorage.getItem('APP_THEME');
        if (stored !== null) setIsDark(JSON.parse(stored));
      } catch (e) {
        console.log("Error loading theme:", e);
      }
    };
    loadTheme();
  }, []);

  // E ndryshova emrin nga 'toggleTheme' në 'toggle' që të përputhet me HomeScreen
  const toggle = async () => {
    setIsDark(prev => {
      const newState = !prev;
      AsyncStorage.setItem('APP_THEME', JSON.stringify(newState));
      return newState;
    });
  };

  // Këtu krijojmë objektin e plotë 'theme' që përmban ngjyrat
  const theme = isDark ? colors.dark : colors.light;

  return (
    // Tani po e pasojmë 'theme' te të gjithë komponentët
    <ThemeContext.Provider value={{ theme, isDark, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);