import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList, RefreshControl, SafeAreaView, ScrollView } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { getOrdersForClient } from '../services/api';
import socketService from '../services/socket';

export default function ClientDashboard({ navigation }) {
  const { user, logout } = useContext(AuthContext);
  const [mixProposal, setMixProposal] = useState(null);
  const [activeOrders, setActiveOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadActiveOrders();
    
    // Listen for mix proposals from hookah masters
    socketService.onMixProposal(user.id, (proposal) => {
      setMixProposal(proposal);
      Alert.alert(
        'Нова пропозиція міксу!',
        `Кальянщик пропонує вам: ${proposal.mix.flavors.join(', ')}`,
        [
          { text: 'Відхилити', style: 'cancel' },
          { text: 'Прийняти', onPress: () => acceptProposal(proposal) }
        ]
      );
    });

    return () => {
      socketService.removeListener(`proposal_${user.id}`);
      activeOrders.forEach(order => {
        socketService.removeListener(`order_status_${order.id}`);
      });
    };
  }, [user]);

  const loadActiveOrders = async () => {
    try {
      setRefreshing(true);
      const data = await getOrdersForClient(user.id);
      // Only show pending and accepted orders, limit to most recent 5
      const active = data
        .filter(o => o.status === 'pending' || o.status === 'accepted')
        .slice(0, 5);
      setActiveOrders(active);
      
      // Listen for status updates on active orders
      active.forEach(order => {
        socketService.onOrderStatusUpdate(order.id, (updatedOrder) => {
          setActiveOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
          // Reload if order completed/cancelled to remove from active list
          if (updatedOrder.status === 'completed' || updatedOrder.status === 'cancelled') {
            loadActiveOrders();
          }
        });
      });
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const acceptProposal = (proposal) => {
    // Navigate to create order with pre-filled mix
    navigation.navigate('CreateOrder', { 
      proposedMix: proposal.mix,
      barId: proposal.barId 
    });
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

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Очікує підтвердження';
      case 'accepted': return 'Готується';
      case 'completed': return 'Виконано';
      case 'cancelled': return 'Скасовано';
      default: return status;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.welcome}>Вітаємо, {user.username}!</Text>
        
        {activeOrders.length > 0 && (
          <View style={styles.activeOrdersSection}>
            <Text style={styles.sectionTitle}>Активні замовлення</Text>
            <FlatList
              data={activeOrders}
              keyExtractor={(item) => item.id.toString()}
              style={styles.activeOrdersList}
              scrollEnabled={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={loadActiveOrders} />
              }
              renderItem={({ item }) => (
                <View style={styles.orderCard}>
                  <Text style={styles.orderFlavors}>🔥 {item.mix.flavors.join(', ')}</Text>
                  {item.mix.description && (
                    <Text style={styles.orderDescription}>{item.mix.description}</Text>
                  )}
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
                  </View>
                </View>
              )}
            />
          </View>
        )}
        
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('BarSelection')}
        >
          <Text style={styles.cardTitle}>🔥 Створити замовлення</Text>
          <Text style={styles.cardDescription}>Оберіть бар і замовте кальян</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('OrderHistory')}
        >
          <Text style={styles.cardTitle}>📋 Історія замовлень</Text>
          <Text style={styles.cardDescription}>Перегляньте всі ваші замовлення</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Вийти</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  welcome: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  activeOrdersSection: {
    marginBottom: 20,
    maxHeight: 250,
  },
  activeOrdersList: {
    maxHeight: 200,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  orderCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  orderFlavors: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  orderDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  card: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 15,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
  },
  logoutButton: {
    backgroundColor: '#ff4444',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
