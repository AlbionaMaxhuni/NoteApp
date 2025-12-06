// src/screens/TrashScreen.js
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, StatusBar, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getTrash, restoreFromTrash, permanentlyDeleteFromTrash, cleanupTrash } from '../storage/notesStorage';
import { format, addDays } from 'date-fns';

export default function TrashScreen({ navigation }) {
    const { theme, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const [trash, setTrash] = useState([]);

    const loadTrash = useCallback(async () => {
        try {
            await cleanupTrash(); // Fshin ato që u ka kaluar afati
            const items = await getTrash();
            setTrash(items);
        } catch (e) {
            console.log("Error loading trash:", e);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadTrash();
        }, [loadTrash])
    );

    const handleRestore = async (id) => {
        await restoreFromTrash(id);
        loadTrash();
    };

    const handleDeleteForever = (id) => {
        Alert.alert('Fshij Përgjithmonë', 'Ky veprim nuk mund të kthehet pas.', [
            { text: 'Anulo', style: 'cancel' },
            { 
                text: 'Fshij', 
                style: 'destructive', 
                onPress: async () => {
                    await permanentlyDeleteFromTrash(id);
                    loadTrash();
                }
            }
        ]);
    };

    const renderItem = ({ item }) => {
        // --- FIX PËR ERRORIN E DATËS ---
        let trashedDate;
        try {
            // Provo të marrësh datën, nëse nuk ekziston merr datën e sotme
            const rawDate = item.trashedAt || item.updatedAt || new Date().toISOString();
            trashedDate = new Date(rawDate);
            
            // Nëse data është invalid (psh "NaN"), përdor datën e sotme
            if (isNaN(trashedDate.getTime())) {
                trashedDate = new Date();
            }
        } catch (e) {
            trashedDate = new Date();
        }

        // Llogarit datën e fshirjes automatike
        const autoDeleteDate = addDays(trashedDate, 30);
        // -------------------------------

        return (
            <View style={[styles.card, { backgroundColor: theme.card }]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{item.title || 'Pa titull'}</Text>
                    <Text style={[styles.desc, { color: theme.subText }]} numberOfLines={1}>{item.content}</Text>
                    
                    <View style={styles.warningBox}>
                        <Ionicons name="time-outline" size={12} color={theme.danger} style={{ marginRight: 4 }} />
                        <Text style={[styles.dateText, { color: theme.danger }]}>
                            Fshihet më: {format(autoDeleteDate, 'dd MMM, HH:mm')}
                        </Text>
                    </View>
                </View>

                <View style={styles.actions}>
                    <TouchableOpacity onPress={() => handleRestore(item.id)} style={[styles.btn, { backgroundColor: theme.primary }]}>
                        <Ionicons name="refresh" size={20} color="#FFF" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteForever(item.id)} style={[styles.btn, { backgroundColor: theme.danger, marginTop: 10 }]}>
                        <Ionicons name="close" size={20} color="#FFF" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
            {Platform.OS === 'android' && <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />}
            
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
                    <Ionicons name="arrow-back" size={26} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Shporta</Text>
            </View>

            <FlatList 
                data={trash}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={{ padding: 20 }}
                ListEmptyComponent={
                    <Text style={{ textAlign: 'center', color: theme.subText, marginTop: 50 }}>Shporta është bosh.</Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10 },
    iconBtn: { padding: 8, marginRight: 10 },
    headerTitle: { fontSize: 24, fontWeight: 'bold' },
    
    card: { flexDirection: 'row', padding: 15, borderRadius: 16, marginBottom: 15 },
    title: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    desc: { fontSize: 14, marginBottom: 8 },
    warningBox: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
    dateText: { fontSize: 12, fontWeight: '600' },
    
    actions: { justifyContent: 'center', marginLeft: 15 },
    btn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' }
});