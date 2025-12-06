// src/components/NoteCard.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { format } from 'date-fns';

const NoteCard = ({ note, onEdit, onLongPress, isGrid }) => {
  if (!note) return null;

  const { theme } = useTheme();

  const categoryId = note.category?.id;
  const categoryColor = (categoryId && theme.categories?.[categoryId]) 
    ? theme.categories[categoryId] 
    : theme.subText;

  const isChecklist = note.isChecklist;
  let checklistInfo = null;
  if (isChecklist && Array.isArray(note.checklist)) {
      const total = note.checklist.length;
      const done = note.checklist.filter(i => i && i.done).length;
      checklistInfo = { total, done };
  }

  let hasReminder = false;
  try {
     if(note.reminderDate) hasReminder = new Date(note.reminderDate) > new Date();
  } catch(e) {}

  let displayDate = '';
  try {
     displayDate = format(new Date(note.updatedAt || note.createdAt || Date.now()), 'dd MMM');
  } catch(e) { displayDate = '...'; }

  return (
    <TouchableOpacity 
      onPress={() => onEdit && onEdit(note)} 
      onLongPress={() => onLongPress && onLongPress(note)}
      activeOpacity={0.7}
      style={[
        styles.cardShadow, // Karta e jashtme mban vetëm hijen
        { 
          flex: isGrid ? 1 : 0, 
          margin: isGrid ? 6 : 0,
          marginBottom: isGrid ? 12 : 0,
          minHeight: isGrid ? 160 : 100,
        }
      ]}
    >
      {/* CONTAINER I BRENDSHËM (MASKING)
          Ky siguron që asgjë nuk del jashtë kornizës së rrumbullakët 
      */}
      <View style={[
          styles.innerContainer, 
          { 
              backgroundColor: theme.card,
              borderColor: note.pinned ? theme.primary : 'transparent',
              borderWidth: note.pinned ? 1.5 : 0,
          }
      ]}>

          {/* FOTOJA */}
          {note.imageUri && (
              <Image 
                source={{ uri: note.imageUri }} 
                style={{ 
                    width: '100%', 
                    height: isGrid ? 100 : 150, 
                }} 
                resizeMode="cover"
              />
          )}

          <View style={{ flexDirection: isGrid ? 'column' : 'row', flex: 1 }}>
              
              {/* VIJA E KATEGORISË (Tani pritet automatikisht nga overflow: hidden) */}
              {!isGrid && !note.imageUri && (
                  <View style={[
                      styles.categoryIndicator, 
                      { backgroundColor: categoryColor }
                  ]} />
              )}

              {isGrid && !note.imageUri && <View style={{ height: 4, width: '100%', backgroundColor: categoryColor }} />}

              <View style={styles.contentContainer}>
                <View style={styles.header}>
                  <Text style={[styles.title, { color: theme.text, fontSize: isGrid ? 16 : 17 }]} numberOfLines={1}>
                    {note.title || "Pa titull"}
                  </Text>
                  {note.pinned && (
                    <Ionicons name="pin" size={14} color={theme.primary} style={{ marginLeft: 6 }} />
                  )}
                </View>

                <View style={{ flex: 1 }}>
                    {isChecklist ? (
                        <View style={styles.checklistPreview}>
                            <Ionicons name="checkbox-outline" size={14} color={theme.primary} style={{ marginRight: 6 }} />
                            <Text style={{ color: theme.subText, fontSize: 12 }}>
                                {checklistInfo ? `${checklistInfo.done}/${checklistInfo.total}` : '0/0'}
                            </Text>
                        </View>
                    ) : (
                        <Text style={[styles.body, { color: theme.subText }]} numberOfLines={isGrid ? 3 : 2}>
                        {note.content || "Nuk ka përmbajtje..."}
                        </Text>
                    )}
                </View>

                <View style={styles.footer}>
                  {!isGrid && note.category && (
                    <View style={[styles.badge, { backgroundColor: categoryColor + '20' }]}>
                      <Text style={[styles.badgeText, { color: categoryColor }]}>
                        {note.category.name || '...'}
                      </Text>
                    </View>
                  )}

                  {hasReminder && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 10 }}>
                          <Ionicons name="alarm" size={14} color={theme.primary} />
                      </View>
                  )}
                  
                  <Text style={[styles.date, { color: theme.subText, marginLeft: 'auto' }]}>
                    {displayDate}
                  </Text>
                </View>
              </View>
          </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Stili i jashtëm vetëm për hije
  cardShadow: {
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4, // Android shadow
    backgroundColor: 'transparent', // E rëndësishme për hijen
  },
  // Stili i brendshëm që pret qoshet
  innerContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden', // <--- SEKRETI: Pret çdo gjë që del jashtë
  },
  categoryIndicator: { width: 6, height: '100%' }, 
  contentContainer: { flex: 1, padding: 14, paddingLeft: 12 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  title: { fontWeight: '700', flex: 1, letterSpacing: 0.3 },
  body: { fontSize: 13, lineHeight: 19, marginBottom: 8 },
  checklistPreview: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 'auto' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  date: { fontSize: 11, fontWeight: '500' }
});

export default NoteCard;