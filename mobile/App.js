import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { AuthProvider } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ClientDashboard from './src/screens/ClientDashboard';
import MasterDashboard from './src/screens/MasterDashboard';
import BarSelectionScreen from './src/screens/BarSelectionScreen';
import CreateOrderScreen from './src/screens/CreateOrderScreen';
import OrderHistoryScreen from './src/screens/OrderHistoryScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Вхід' }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Реєстрація' }} />
          <Stack.Screen name="ClientDashboard" component={ClientDashboard} options={{ title: 'Головна' }} />
          <Stack.Screen name="MasterDashboard" component={MasterDashboard} options={{ title: 'Панель кальянщика' }} />
          <Stack.Screen name="BarSelection" component={BarSelectionScreen} options={{ title: 'Оберіть бар' }} />
          <Stack.Screen name="CreateOrder" component={CreateOrderScreen} options={{ title: 'Створити замовлення' }} />
          <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} options={{ title: 'Історія замовлень' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
