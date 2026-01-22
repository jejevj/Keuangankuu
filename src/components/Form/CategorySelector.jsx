import React, { memo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useStore } from '../../store/useAppStore';

const CategorySelector = ({ categories, selectedId, onSelect }) => {
  const { theme } = useStore();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map((category) => {
        const isSelected = selectedId === category.id.toString();
        return (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.item,
              isSelected && [styles.itemSelected, { backgroundColor: theme.primary + '15' }],
            ]}
            onPress={() => onSelect(category.id.toString())}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: (category.color_code || category.color) + '20' }]}>
              <Text style={styles.icon}>{category.icon}</Text>
            </View>
            <Text
              style={[
                styles.name,
                { color: theme.textSecondary },
                isSelected && [styles.nameSelected, { color: theme.primary }],
              ]}
              numberOfLines={1}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingVertical: 4,
  },
  item: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    minWidth: 72,
  },
  itemSelected: {
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  icon: {
    fontSize: 22,
  },
  name: {
    fontSize: 11,
    textAlign: 'center',
  },
  nameSelected: {
    fontWeight: '600',
  },
});

export default memo(CategorySelector);
