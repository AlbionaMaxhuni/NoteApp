// src/screens/HomeScreen.js
import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, StatusBar, Alert, Platform, ScrollView, LayoutAnimation, UIManager, Animated } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons'; 
import { useTheme } from '../context/ThemeContext';
import { searchNotes, togglePin, deleteNoteToTrash, defaultCategories, addToSearchHistory, getSearchHistory } from '../storage/notesStorage';
import NoteCard from '../components/NoteCard';
import Swipeable from 'react-native-gesture-handler/Swipeable';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const CategoryFilter = ({ categories, selectedId, onSelect, theme }) => {
  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false} 
      style={styles.filterContainer}
      contentContainerStyle={{ paddingHorizontal: 20 }}
    >
      <TouchableOpacity 
        style={[
          styles.filterChip, 
          { 
            backgroundColor: selectedId === 'all' ? theme.text : theme.card,
            borderWidth: 1,
            borderColor: selectedId === 'all' ? theme.text : theme.border
          }
        ]}
        onPress={() => onSelect('all')}
      >
        <Text style={[styles.filterText, { color: selectedId === 'all' ? theme.background : theme.text }]}>All</Text>
      </TouchableOpacity>

      {categories.map(cat => {
          const isActive = selectedId === cat.id;
          const activeColor = theme.categories[cat.id];
          return (
            <TouchableOpacity 
                key={cat.id}
                style={[
                styles.filterChip, 
                { 
                    backgroundColor: isActive ? activeColor : theme.card,
                    borderColor: isActive ? activeColor : theme.border,
                    borderWidth: 1,
                }
                ]}
                onPress={() => onSelect(cat.id)}
            >
                <Text style={[
                    styles.filterText, 
                    { 
                        color: isActive ? '#FFF' : theme.text,
                        fontWeight: isActive ? '700' : '500' 
                    }
                ]}>
                    {cat.name}
                </Text>
            </TouchableOpacity>
          );
      })}
    </ScrollView>
  );
};

const HomeScreen = ({ navigation }) => {
    const { theme, isDark, toggle } = useTheme();
    const insets = useSafeAreaInsets();
    
    const [query, setQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [notes, setNotes] = useState([]);
    const [history, setHistory] = useState([]); 
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isGrid, setIsGrid] = useState(false);
    const [greeting, setGreeting] = useState('Mirësevini');

    let rowMap = new Map();

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting('Mirëmëngjes ☀️');
        else if (hour < 18) setGreeting('Mirëdita 🌤️');
        else setGreeting('Mirëmbrëma 🌙');
    }, []);

    const loadData = useCallback(async () => {
        setIsRefreshing(true);
        let data = await searchNotes(query);
        const hist = await getSearchHistory();
        setHistory(hist);
        
        if (selectedCategory !== 'all') {
            data = data.filter(n => n.category?.id === selectedCategory);
        }

        data.sort((a, b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
        });

        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setNotes(data);
        setIsRefreshing(false);
    }, [query, selectedCategory]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const toggleLayout = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsGrid(!isGrid);
    };

    const handleSearchSubmit = async () => {
        if (query.trim().length > 0) {
            await addToSearchHistory(query.trim());
            loadData();
        }
    };

    const handleHistoryClick = (text) => {
        setQuery(text);
    };

    const handlePinToggle = async (note) => {
        await togglePin(note.id);
        loadData();
    }
    
    const handleDelete = async (note) => {
        if (rowMap.get(note.id)) {
            rowMap.get(note.id).close();
        }

        Alert.alert('Fshij Shënimin', `Dëshironi ta dërgoni shënimin në shportë?`, [
            { text: 'Anulo', style: 'cancel' },
            { text: 'Fshij', style: 'destructive', onPress: async () => {
                await deleteNoteToTrash(note.id);
                loadData();
            }}
        ]);
    }
    
    const handleLongPress = (note) => {
        Alert.alert('Opsione', note.title || 'Zgjidh veprimin', [
            { text: note.pinned ? 'Unpin' : 'Pin', onPress: () => handlePinToggle(note) },
            { text: 'Fshij', style: 'destructive', onPress: () => handleDelete(note) },
            { text: 'Anulo', style: 'cancel' },
        ]);
    }

    // --- STILI I RI PER BUTONIN SWIPE (i ndarë dhe i rrumbullakosur) ---
    const renderRightActions = (progress, dragX, note) => {
        const scale = dragX.interpolate({
            inputRange: [-80, 0],
            outputRange: [1, 0],
            extrapolate: 'clamp',
        });

        return (
            <TouchableOpacity onPress={() => handleDelete(note)} activeOpacity={0.6}>
                <View style={[styles.deleteAction, { backgroundColor: theme.danger }]}>
                    <Animated.View style={{ transform: [{ scale }] }}>
                        <Ionicons name="trash-outline" size={24} color="#FFF" />
                    </Animated.View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
            {Platform.OS === 'android' && <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />}
            
            <View style={styles.header}>
                <View>
                    <Text style={[styles.greeting, { color: theme.subText }]}>{greeting},</Text>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>Shënimet e mia</Text>
                </View>
                <View style={styles.headerIcons}>
                    <TouchableOpacity onPress={toggleLayout} style={[styles.iconBtn, { backgroundColor: theme.inputBg }]}>
                        <Ionicons name={isGrid ? "list" : "grid"} size={20} color={theme.text} />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Trash')} style={[styles.iconBtn, { backgroundColor: theme.inputBg }]}>
                        <Ionicons name="trash-outline" size={20} color={theme.text} />
                    </TouchableOpacity>
                    
                    <TouchableOpacity onPress={toggle} style={[styles.iconBtn, { backgroundColor: theme.inputBg }]}>
                         <Ionicons name={isDark ? "sunny" : "moon"} size={20} color={theme.text} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={[styles.searchWrapper, { backgroundColor: theme.inputBg }]}>
                <Ionicons name="search" size={20} color={theme.subText} style={{ marginRight: 10 }} />
                <TextInput 
                    style={[styles.searchInput, { color: theme.text }]}
                    placeholder="Kërko shënimet..."
                    placeholderTextColor={theme.subText}
                    value={query}
                    onChangeText={setQuery} 
                    onSubmitEditing={handleSearchSubmit}
                    returnKeyType="search"
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={() => setQuery('')}>
                        <Ionicons name="close-circle" size={18} color={theme.subText} />
                    </TouchableOpacity>
                )}
            </View>

            {query.length === 0 && history.length > 0 && (
                 <View style={{ paddingHorizontal: 20, marginBottom: 15, flexDirection: 'row' }}>
                     {history.map((h, index) => (
                         <TouchableOpacity key={index} onPress={() => handleHistoryClick(h)} style={{ marginRight: 10, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: theme.card, borderRadius: 20, borderWidth: 1, borderColor: theme.border }}>
                             <Text style={{ color: theme.subText, fontSize: 12, fontWeight: '500' }}>{h}</Text>
                         </TouchableOpacity>
                     ))}
                 </View>
            )}

            <View style={{ height: 60 }}>
                <CategoryFilter 
                    categories={defaultCategories()} 
                    selectedId={selectedCategory} 
                    onSelect={setSelectedCategory} 
                    theme={theme}
                />
            </View>

            <FlatList
                key={isGrid ? 'grid' : 'list'} 
                data={notes}
                numColumns={isGrid ? 2 : 1}
                columnWrapperStyle={isGrid ? { justifyContent: 'space-between', paddingHorizontal: 20 } : null}
                keyExtractor={i => i.id}
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                renderItem={({ item }) => {
                    if (!item) return null;
                    if (isGrid) {
                        return (
                            <NoteCard 
                                note={item} 
                                isGrid={isGrid}
                                onEdit={() => navigation.navigate('EditNote', { note: item })}
                                onLongPress={handleLongPress} 
                            />
                        );
                    }

                    return (
                        <Swipeable
                            ref={ref => (rowMap.set(item.id, ref))}
                            renderRightActions={(progress, dragX) => renderRightActions(progress, dragX, item)}
                            overshootRight={false}
                        >
                            <NoteCard 
                                note={item} 
                                isGrid={isGrid}
                                onEdit={() => navigation.navigate('EditNote', { note: item })}
                                onLongPress={handleLongPress} 
                            />
                        </Swipeable>
                    );
                }}
                refreshing={isRefreshing}
                onRefresh={loadData}
                contentContainerStyle={{ 
                    paddingHorizontal: isGrid ? 0 : 20, 
                    paddingBottom: 100 
                }}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <View style={[styles.emptyIconBg, { backgroundColor: theme.inputBg }]}>
                             <Ionicons name="create-outline" size={50} color={theme.primary} />
                        </View>
                        <Text style={[styles.emptyTitle, { color: theme.text }]}>Asnjë shënim këtu</Text>
                        <Text style={[styles.emptySub, { color: theme.subText }]}>
                            {query ? 'Nuk u gjet asnjë rezultat për kërkimin.' : 'Krijo shënimin tënd të parë duke klikuar butonin +'}
                        </Text>
                    </View>
                }
            />

            <TouchableOpacity 
                style={[styles.fab, { backgroundColor: theme.primary }]}
                onPress={() => navigation.navigate('CreateNote')}
                activeOpacity={0.8}
            >
                <Ionicons name="add" size={32} color="#FFF" />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
    greeting: { fontSize: 13, fontWeight: '600', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
    headerTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
    headerIcons: { flexDirection: 'row' },
    iconBtn: { padding: 10, marginLeft: 8, borderRadius: 12 }, 
    
    searchWrapper: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, height: 50, borderRadius: 16, marginHorizontal: 20, marginBottom: 15 },
    searchInput: { flex: 1, fontSize: 16, height: '100%' },
    
    filterContainer: { marginTop: 0, marginBottom: 10 },
    filterChip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, marginRight: 10, justifyContent: 'center', height: 36 },
    filterText: { fontSize: 14, fontWeight: '600' },
    
    emptyContainer: { alignItems: 'center', marginTop: 60, paddingHorizontal: 40 },
    emptyIconBg: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    emptyTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
    
    fab: { 
        position: 'absolute', right: 20, bottom: 40, width: 64, height: 64, borderRadius: 32, 
        justifyContent: 'center', alignItems: 'center', 
        shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 
    },

    // --- STILI I RI PËR BUTONIN I SHKËPUTUR ---
    deleteAction: {
        justifyContent: 'center',
        alignItems: 'center',
        width: 70, // Pak më i vogël
        height: '100%',
        borderRadius: 16, // Rrumbullakosje e plotë në të gjitha anët
        marginLeft: 10, // Hapësirë nga karta (Shkëputja)
    }
});

export default HomeScreen;