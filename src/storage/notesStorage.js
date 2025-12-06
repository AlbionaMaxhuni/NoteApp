// src/storage/notesStorage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTES_KEY = 'NOTES';
const SEARCH_HISTORY_KEY = 'SEARCH_HISTORY';

// KATEGORITË E REJA
export const defaultCategories = () => [
  { id: 'work', name: 'Work', color: 'work' },
  { id: 'studies', name: 'Studies', color: 'studies' },
  { id: 'personal', name: 'Personal', color: 'personal' },
  { id: 'ideas', name: 'Ideas', color: 'ideas' },
  { id: 'other', name: 'Other', color: 'other' },
];

export const getAllNotes = async () => {
  try {
    const notes = await AsyncStorage.getItem(NOTES_KEY);
    return notes ? JSON.parse(notes) : [];
  } catch {
    return [];
  }
};

export const saveAllNotes = async (notes) => {
  try {
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (error) {
    console.log('Error saving notes:', error);
  }
};

export const createNote = async (noteData) => {
    const newNote = {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        trashed: false,
        pinned: false,
        ...noteData
    };
    const notes = await getAllNotes();
    notes.unshift(newNote);
    await saveAllNotes(notes);
};

export const updateNote = async (id, updatedData) => {
  const notes = await getAllNotes();
  const index = notes.findIndex(n => n.id === id);
  if (index !== -1) {
    notes[index] = { ...notes[index], ...updatedData, updatedAt: new Date().toISOString() };
    await saveAllNotes(notes);
  }
};

export const togglePin = async (id) => {
    const notes = await getAllNotes();
    const index = notes.findIndex(n => n.id === id);
    if (index !== -1) {
        notes[index].pinned = !notes[index].pinned;
        await saveAllNotes(notes);
    }
}

export const deleteNoteToTrash = async (id) => {
  const notes = await getAllNotes();
  const index = notes.findIndex(n => n.id === id);
  if (index !== -1) {
    notes[index].trashed = true;
    notes[index].trashedAt = new Date().toISOString();
    await saveAllNotes(notes);
  }
};

export const addToSearchHistory = async (query) => {
  try {
    const history = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
    let parsed = history ? JSON.parse(history) : [];
    parsed = parsed.filter(item => item !== query);
    parsed.unshift(query);
    if (parsed.length > 5) parsed.pop();
    await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(parsed));
  } catch {}
};

export const getSearchHistory = async () => {
  try {
    const history = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
    return history ? JSON.parse(history) : [];
  } catch {
    return [];
  }
};

export const searchNotes = async (query) => {
    const all = await getAllNotes();
    if(!query) return all.filter(n => !n.trashed);
    
    const lowerQ = query.toLowerCase();
    return all.filter(n => 
        !n.trashed && 
        (n.title?.toLowerCase().includes(lowerQ) || 
         n.content?.toLowerCase().includes(lowerQ))
    );
};

export const getTrash = async () => {
    const all = await getAllNotes();
    return all.filter(n => n.trashed);
};

export const restoreFromTrash = async (id) => {
    const notes = await getAllNotes();
    const index = notes.findIndex(n => n.id === id);
    if(index !== -1) {
        notes[index].trashed = false;
        notes[index].trashedAt = null;
        await saveAllNotes(notes);
    }
};

export const permanentlyDeleteFromTrash = async (id) => {
    const notes = await getAllNotes();
    const filtered = notes.filter(n => n.id !== id);
    await saveAllNotes(filtered);
};

// RREGULLIMI: E quajmë 'cleanupTrash' që ta gjejë App.js
export const cleanupTrash = async () => {
  const notes = await getAllNotes();
  const now = new Date();
  const updatedNotes = notes.filter(n => {
    if (!n.trashed) return true;
    // Përdorim trashedAt ose trashedDate për siguri
    const dateStr = n.trashedAt || n.trashedDate;
    if (!dateStr) return true; 
    
    const trashedDate = new Date(dateStr);
    const diff = (now - trashedDate) / (1000 * 60 * 60 * 24);
    return diff <= 30;
  });
  await saveAllNotes(updatedNotes);
};

// Përputhshmëri: E eksportojmë edhe si 'purgeOldTrash' nëse ndonjë skedar tjetër e kërkon kështu
export const purgeOldTrash = cleanupTrash;