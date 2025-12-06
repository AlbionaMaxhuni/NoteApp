// src/components/BiometricAuth.js
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function BiometricAuth({ children }) {
    const { theme } = useTheme();
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [hasHardware, setHasHardware] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkHardware();
    }, []);

    const checkHardware = async () => {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        
        // Nëse telefoni nuk ka FaceID/Fingerprint, e hapim direkt aplikacionin
        if (!compatible || !enrolled) {
            setIsUnlocked(true);
            setIsLoading(false);
            return;
        }

        setHasHardware(true);
        authenticate();
    };

    const authenticate = async () => {
        setIsLoading(true);
        try {
            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Konfirmo identitetin për të hyrë',
                fallbackLabel: 'Përdor kodin e telefonit',
                cancelLabel: 'Anulo',
                disableDeviceFallback: false,
            });

            if (result.success) {
                setIsUnlocked(true);
            }
        } catch (error) {
            console.log(error);
        } finally {
            setIsLoading(false);
        }
    };

    // Nëse është hapur, shfaq aplikacionin (fëmijët)
    if (isUnlocked) {
        return children;
    }

    // Ekrani i Kyçur (Dizajn Premium)
    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.content}>
                <View style={[styles.iconContainer, { backgroundColor: theme.inputBg }]}>
                    <Ionicons name="lock-closed" size={50} color={theme.primary} />
                </View>
                
                <Text style={[styles.title, { color: theme.text }]}>Shënimet janë të Kyçura</Text>
                <Text style={[styles.subtitle, { color: theme.subText }]}>
                    Kërkohet identifikimi biometrik për të vazhduar.
                </Text>

                <TouchableOpacity 
                    style={[styles.button, { backgroundColor: theme.primary }]} 
                    onPress={authenticate}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.btnText}>Hap Aplikacionin</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
    content: { alignItems: 'center', width: '100%' },
    iconContainer: { 
        width: 100, height: 100, borderRadius: 50, 
        justifyContent: 'center', alignItems: 'center', marginBottom: 25 
    },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
    subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 40, lineHeight: 22 },
    button: { 
        width: '100%', paddingVertical: 16, borderRadius: 16, 
        alignItems: 'center', shadowOpacity: 0.2, shadowOffset: {width: 0, height: 5}, shadowRadius: 10 
    },
    btnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});