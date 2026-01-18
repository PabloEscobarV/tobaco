import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { getFlavors, createOrder } from '../services/api';

export default function CreateOrderScreen({ navigation, route }) {
  const { user } = useContext(AuthContext);
  const { bar, proposedMix, barId } = route.params || {};
  
  const [flavors, setFlavors] = useState([]);
  const [selectedFlavors, setSelectedFlavors] = useState(proposedMix?.flavors || []);
  const [description, setDescription] = useState(proposedMix?.description || '');

  useEffect(() => {
    if (bar) {
      loadFlavors();
    }
  }, [bar]);

  const loadFlavors = async () => {
    try {
      const data = await getFlavors(bar.id);
      setFlavors(data.filter(f => f.inStock));
    } catch (error) {
      console.error('Failed to load flavors:', error);
    }
  };

  const toggleFlavor = (flavorName) => {
    if (selectedFlavors.includes(flavorName)) {
      setSelectedFlavors(selectedFlavors.filter(f => f !== flavorName));
    } else {
      setSelectedFlavors([...selectedFlavors, flavorName]);
    }
  };

  const handleCreateOrder = async () => {
    if (selectedFlavors.length === 0) {
      Alert.alert('Помилка', 'Оберіть хоча б один смак');
      return;
    }

    try {
      const newOrder = await createOrder(user.id, bar.id, {
        flavors: selectedFlavors,
        description
      });
      Alert.alert('Успіх', 'Замовлення створено! Очікуйте на підтвердження кальянщика.');
      // Navigate to order history to see the new order
      navigation.navigate('ClientDashboard');
      navigation.navigate('OrderHistory');
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося створити замовлення');
      console.error('Order creation error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Створення замовлення</Text>
      {bar && <Text style={styles.barName}>{bar.name}</Text>}
      
      <Text style={styles.sectionTitle}>Оберіть смаки:</Text>
      
      <FlatList
        data={flavors}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.flavorItem,
              selectedFlavors.includes(item.name) && styles.flavorSelected
            ]}
            onPress={() => toggleFlavor(item.name)}
          >
            <Text style={[
              styles.flavorText,
              selectedFlavors.includes(item.name) && styles.flavorTextSelected
            ]}>
              {item.name}
            </Text>
            {item.brand && (
              <Text style={styles.brandText}>{item.brand}</Text>
            )}
          </TouchableOpacity>
        )}
      />
      
      <Text style={styles.selectedTitle}>
        Обрано: {selectedFlavors.join(', ') || 'Нічого'}
      </Text>
      
      <TextInput
        style={styles.input}
        placeholder="Додаткові побажання (опціонально)"
        value={description}
        onChangeText={setDescription}
        multiline
      />
      
      <TouchableOpacity style={styles.button} onPress={handleCreateOrder}>
        <Text style={styles.buttonText}>Підтвердити замовлення</Text>
      </TouchableOpacity>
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
    marginBottom: 10,
    color: '#333',
  },
  barName: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 10,
    color: '#333',
  },
  flavorItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  flavorSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#e8f5e9',
  },
  flavorText: {
    fontSize: 16,
    color: '#333',
  },
  flavorTextSelected: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  brandText: {
    fontSize: 12,
    color: '#999',
    marginTop: 3,
  },
  selectedTitle: {
    fontSize: 16,
    marginTop: 15,
    marginBottom: 10,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    minHeight: 60,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
