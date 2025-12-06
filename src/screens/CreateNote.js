// src/screens/CreateNote.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { createNote, defaultCategories } from '../storage/notesStorage';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';

export default function CreateNote({ navigation }) {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const categories = defaultCategories();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(categories[0]);
    const [isPinned, setIsPinned] = useState(false);
    
    // Checklist
    const [isChecklist, setIsChecklist] = useState(false);
    const [checklistItems, setChecklistItems] = useState([]);

    // --- LOGJIKA E RE (FOTO & ALARM) ---
    const [imageUri, setImageUri] = useState(null);
    const [reminderDate, setReminderDate] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);

    // 1. Zgjidh Foto
    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
        }
    };

    // 2. Menaxhimi i Alarmit
    const handleDateConfirm = (event, selectedDate) => {
        setShowDatePicker(false);
        if (selectedDate && selectedDate > new Date()) {
            setReminderDate(selectedDate);
        }
    };

    const scheduleNotification = async (title, body, date) => {
        const trigger = date; 
        const id = await Notifications.scheduleNotificationAsync({
            content: { title: title || 'Kujtesë Shënimi', body: body || 'Kliko për të parë shënimin.' },
            trigger,
        });
        return id;
    };

    // Checklist functions
    const toggleChecklistMode = () => {
        if (isChecklist) {
            const text = checklistItems.map(i => (i.done ? '[x] ' : '[ ] ') + i.text).join('\n');
            setContent(text);
        } else {
            const lines = content.split('\n').filter(l => l.trim().length > 0);
            const newItems = lines.map((line, index) => ({
                id: Date.now() + index,
                text: line.replace(/^\[x\] |^\[ \] /, ''),
                done: line.startsWith('[x] ')
            }));
            if (newItems.length === 0) newItems.push({ id: Date.now(), text: '', done: false });
            setChecklistItems(newItems);
        }
        setIsChecklist(!isChecklist);
    };

    const addChecklistItem = () => setChecklistItems([...checklistItems, { id: Date.now(), text: '', done: false }]);
    const updateChecklistItem = (id, text) => setChecklistItems(items => items.map(i => i.id === id ? { ...i, text } : i));
    const toggleItemDone = (id) => setChecklistItems(items => items.map(i => i.id === id ? { ...i, done: !i.done } : i));
    const removeChecklistItem = (id) => setChecklistItems(items => items.filter(i => i.id !== id));

    const handleSave = async () => {
        if (!title.trim() && !content.trim() && checklistItems.length === 0 && !imageUri) {
            navigation.goBack();
            return;
        }

        const finalChecklist = isChecklist ? checklistItems.filter(i => i.text.trim().length > 0) : [];
        
        // Planifiko njoftimin nëse ka datë
        let notifId = null;
        if (reminderDate) {
            notifId = await scheduleNotification(title, "Mos harro shënimin tënd!", reminderDate);
        }

        await createNote({
            title: title.trim(),
            content: isChecklist ? '' : content.trim(),
            checklist: finalChecklist,
            isChecklist: isChecklist,
            category: selectedCategory,
            pinned: isPinned,
            imageUri: imageUri, // Ruajmë foton
            reminderDate: reminderDate ? reminderDate.toISOString() : null, // Ruajmë datën
            notificationId: notifId, // Ruajmë ID e njoftimit për ta fshirë më vonë
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        });

        navigation.goBack();
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
            {/* Top Bar */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
                    <Ionicons name="close" size={28} color={theme.text} />
                </TouchableOpacity>
                <View style={styles.actions}>
                    <TouchableOpacity onPress={pickImage} style={styles.iconBtn}>
                        <Ionicons name="image-outline" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.iconBtn}>
                        <Ionicons name={reminderDate ? "alarm" : "alarm-outline"} size={24} color={reminderDate ? theme.primary : theme.text} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={toggleChecklistMode} style={styles.iconBtn}>
                        <Ionicons name={isChecklist ? "document-text-outline" : "list-outline"} size={24} color={theme.text} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setIsPinned(!isPinned)} style={styles.iconBtn}>
                        <Ionicons name={isPinned ? "pin" : "pin-outline"} size={24} color={isPinned ? theme.primary : theme.text} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSave} style={[styles.saveBtn, { backgroundColor: theme.primary }]}>
                        <Text style={styles.saveText}>Ruaj</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView style={styles.content}>
                {/* --- IMAGE PREVIEW --- */}
                {imageUri && (
                    <View style={styles.imageContainer}>
                        <Image source={{ uri: imageUri }} style={styles.previewImage} />
                        <TouchableOpacity onPress={() => setImageUri(null)} style={styles.removeImageBtn}>
                            <Ionicons name="close-circle" size={24} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                )}

                {/* --- REMINDER PREVIEW --- */}
                {reminderDate && (
                    <View style={[styles.reminderBadge, { backgroundColor: theme.inputBg }]}>
                        <Ionicons name="alarm" size={16} color={theme.primary} />
                        <Text style={{ color: theme.text, marginLeft: 8, marginRight: 8 }}>
                            {format(reminderDate, 'dd MMM yyyy, HH:mm')}
                        </Text>
                        <TouchableOpacity onPress={() => setReminderDate(null)}>
                            <Ionicons name="close" size={16} color={theme.subText} />
                        </TouchableOpacity>
                    </View>
                )}

                <TextInput 
                    placeholder="Titulli"
                    placeholderTextColor={theme.subText}
                    style={[styles.titleInput, { color: theme.text }]}
                    value={title}
                    onChangeText={setTitle}
                    multiline
                />

                <View style={styles.categoryContainer}>
                    <Text style={[styles.label, { color: theme.subText }]}>Kategoria:</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {categories.map(cat => {
                            const isActive = selectedCategory.id === cat.id;
                            const activeColor = theme.categories[cat.id];
                            return (
                                <TouchableOpacity 
                                    key={cat.id}
                                    style={[styles.chip, { backgroundColor: isActive ? activeColor : theme.inputBg, borderWidth: 1, borderColor: isActive ? activeColor : 'transparent' }]}
                                    onPress={() => setSelectedCategory(cat)}
                                >
                                    <Text style={{ color: isActive ? '#FFF' : theme.text, fontWeight: '600', fontSize: 12 }}>{cat.name}</Text>
                                </TouchableOpacity>
                            )
                        })}
                    </ScrollView>
                </View>

                {isChecklist ? (
                    <View style={{ paddingBottom: 50 }}>
                        {checklistItems.map((item, index) => (
                            <View key={item.id} style={styles.checkRow}>
                                <TouchableOpacity onPress={() => toggleItemDone(item.id)}>
                                    <Ionicons name={item.done ? "checkbox" : "square-outline"} size={24} color={item.done ? theme.subText : theme.primary} />
                                </TouchableOpacity>
                                <TextInput
                                    style={[styles.checkInput, { color: item.done ? theme.subText : theme.text, textDecorationLine: item.done ? 'line-through' : 'none' }]}
                                    placeholder="Detyra..."
                                    placeholderTextColor={theme.subText}
                                    value={item.text}
                                    onChangeText={(text) => updateChecklistItem(item.id, text)}
                                />
                                <TouchableOpacity onPress={() => removeChecklistItem(item.id)}>
                                    <Ionicons name="close" size={20} color={theme.subText} />
                                </TouchableOpacity>
                            </View>
                        ))}
                        <TouchableOpacity onPress={addChecklistItem} style={styles.addItemBtn}>
                            <Ionicons name="add-circle-outline" size={24} color={theme.primary} />
                            <Text style={[styles.addItemText, { color: theme.primary }]}>Shto rresht</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TextInput 
                        placeholder="Filloni të shkruani..."
                        placeholderTextColor={theme.subText}
                        style={[styles.contentInput, { color: theme.text }]}
                        value={content}
                        onChangeText={setContent}
                        multiline
                        textAlignVertical="top"
                    />
                )}
            </ScrollView>

            {/* Date Picker Modal */}
            {showDatePicker && (
                <DateTimePicker
                    value={new Date()}
                    mode="datetime"
                    display="default"
                    onChange={handleDateConfirm}
                    minimumDate={new Date()}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10 },
    iconBtn: { padding: 8, marginRight: 5 },
    actions: { flexDirection: 'row', alignItems: 'center' },
    saveBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginLeft: 5 },
    saveText: { color: '#FFF', fontWeight: 'bold' },
    content: { flex: 1, paddingHorizontal: 20 },
    titleInput: { fontSize: 28, fontWeight: 'bold', marginVertical: 10 },
    categoryContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 15, height: 40 },
    label: { marginRight: 10, fontSize: 14 },
    chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginRight: 8 },
    contentInput: { fontSize: 18, lineHeight: 28, minHeight: 200, paddingBottom: 50 },
    // Checklist
    checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    checkInput: { flex: 1, fontSize: 18, marginLeft: 10, paddingVertical: 5 },
    addItemBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 10, opacity: 0.8 },
    addItemText: { fontSize: 16, marginLeft: 8, fontWeight: '600' },
    // New Image & Reminder Styles
    imageContainer: { width: '100%', height: 200, borderRadius: 16, marginBottom: 15, overflow: 'hidden' },
    previewImage: { width: '100%', height: '100%' },
    removeImageBtn: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20 },
    reminderBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', padding: 8, borderRadius: 8, marginBottom: 10 },
});