import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

const CategoryFilter = ({ categories, selectedCategory, onSelect }) => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
      <TouchableOpacity
        style={[styles.category, selectedCategory === 'All' && styles.selected]}
        onPress={() => onSelect('All')}
      >
        <Text style={styles.text}>All</Text>
      </TouchableOpacity>
      {categories.map((cat) => (
        <TouchableOpacity
          key={cat}
          style={[styles.category, selectedCategory === cat && styles.selected]}
          onPress={() => onSelect(cat)}
        >
          <Text style={styles.text}>{cat}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', marginBottom: 10 },
  category: { backgroundColor: '#ddd', paddingVertical: 5, paddingHorizontal: 15, borderRadius: 20, marginRight: 10 },
  selected: { backgroundColor: 'blue' },
  text: { color: '#000' },
});

export default CategoryFilter;
