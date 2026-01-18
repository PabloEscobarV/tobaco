import React, { useContext, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, TextInput, Modal, SafeAreaView, ScrollView } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import socketService from '../services/socket';
import { getOrdersForBar, updateOrderStatus, offerMixToClient, getFlavors } from '../services/api';

export default function MasterDashboard({ navigation }) {
  const { user, logout } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [flavors, setFlavors] = useState([]);
  const [selectedFlavors, setSelectedFlavors] = useState([]);
  
  // Assume user.currentBar is set (in real app, let master select their bar)
  const barId = user.currentBar || 1; // placeholder - first bar ID

  useEffect(() => {
    loadOrders();
    loadFlavors();
    
    socketService.joinBar(barId);
    socketService.onNewOrder((order) => {
      setOrders(prev => [order, ...prev]);
      Alert.alert('Нове замовлення!', `Від ${order.client?.username}`);
    });

    return () => {
      socketService.removeListener('new_order');
    };
  }, []);

  const loadOrders = async () => {
    try {
      const data = await getOrdersForBar(barId);
      // Show all orders, but prioritize pending/accepted
      const sortedOrders = data.sort((a, b) => {
        const statusOrder = { pending: 0, accepted: 1, completed: 2, cancelled: 3 };
        return (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99);
      });
      setOrders(sortedOrders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const loadFlavors = async () => {
    try {
      const data = await getFlavors(barId);
      setFlavors(data);
    } catch (error) {
      console.error('Failed to load flavors:', error);
    }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      loadOrders();
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося оновити статус');
    }
  };

  const openOfferMixModal = (clientId) => {
    setSelectedClient(clientId);
    setModalVisible(true);
  };

  const sendMixOffer = async () => {
    try {
      await offerMixToClient(selectedClient, { flavors: selectedFlavors }, barId);
      Alert.alert('Успіх', 'Пропозицію надіслано клієнту');
      setModalVisible(false);
      setSelectedFlavors([]);
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося надіслати пропозицію');
    }
  };

  const toggleFlavor = (flavorName) => {
    if (selectedFlavors.includes(flavorName)) {
      setSelectedFlavors(selectedFlavors.filter(f => f !== flavorName));
    } else {
      setSelectedFlavors([...selectedFlavors, flavorName]);
    }
  };

  const handleLogout = () => {
    socketService.disconnect();
    logout();
    navigation.replace('Login');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FFA500';
      case 'accepted': return '#4CAF50';
      case 'completed': return '#2196F3';
      case 'cancelled': return '#f44336';
      default: return '#999';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Панель кальянщика</Text>
        <TouchableOpacity style={styles.logoutButtonTop} onPress={handleLogout}>
          <Text style={styles.logoutText}>Вийти</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        style={styles.ordersList}
        contentContainerStyle={styles.ordersListContent}
        showsVerticalScrollIndicator={true}
        nestedScrollEnabled={true}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <Text style={styles.clientName}>Клієнт: {item.client?.username}</Text>
            <Text style={styles.flavors}>Смаки: {item.mix.flavors.join(', ')}</Text>
            {item.mix.description && (
              <Text style={styles.description}>Побажання: {item.mix.description}</Text>
            )}
            
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
            
            {item.status === 'pending' && (
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.acceptButton]}
                  onPress={() => handleStatusUpdate(item.id, 'accepted')}
                >
                  <Text style={styles.actionText}>Прийняти</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.offerButton]}
                  onPress={() => openOfferMixModal(item.client.id)}
                >
                  <Text style={styles.actionText}>Запропонувати інший мікс</Text>
                </TouchableOpacity>
              </View>
            )}
            
            {item.status === 'accepted' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.completeButton]}
                onPress={() => handleStatusUpdate(item.id, 'completed')}
              >
                <Text style={styles.actionText}>Завершити</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
      
      {/* Modal for offering mix */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Запропонувати мікс</Text>
            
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
                  <Text style={styles.flavorText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Скасувати</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.sendButton]}
                onPress={sendMixOffer}
              >
                <Text style={styles.modalButtonText}>Надіслати</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    height: '100vh',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 10,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButtonTop: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  ordersList: {
    flex: 1,
  },
  ordersListContent: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  orderCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
  },
  clientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  flavors: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  description: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginBottom: 10,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 10,
  },
  statusText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  offerButton: {
    backgroundColor: '#2196F3',
  },
  completeButton: {
    backgroundColor: '#FF9800',
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  flavorItem: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#f5f5f5',
  },
  flavorSelected: {
    backgroundColor: '#e8f5e9',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  flavorText: {
    fontSize: 16,
    color: '#333',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#999',
  },
  sendButton: {
    backgroundColor: '#4CAF50',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
