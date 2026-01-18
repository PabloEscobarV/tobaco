import React, { useState, useEffect, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { getBars } from '../services/api';

export default function BarSelectionScreen({ navigation }) {
  const [bars, setBars] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    loadBars();
  }, []);

  const loadBars = async () => {
    try {
      const data = await getBars();
      setBars(data);
    } catch (error) {
      console.error('Failed to load bars:', error);
    }
  };

  const selectBar = (bar) => {
    navigation.navigate('CreateOrder', { bar });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Оберіть кальян-бар</Text>
      
      <FlatList
        data={bars}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.barCard}
            onPress={() => selectBar(item)}
          >
            <Text style={styles.barName}>{item.name}</Text>
            <Text style={styles.barAddress}>{item.address}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  barCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  barName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  barAddress: {
    fontSize: 14,
    color: '#666',
  },
});
