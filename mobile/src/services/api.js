import axios from 'axios';

const API_URL = 'http://192.168.0.107:5000/api'; // Backend URL

export const registerUser = async (username, password, role) => {
  const response = await axios.post(`${API_URL}/auth/register`, { username, password, role });
  return response.data;
};

export const loginUser = async (username, password) => {
  const response = await axios.post(`${API_URL}/auth/login`, { username, password });
  return response.data;
};

export const getBars = async () => {
  const response = await axios.get(`${API_URL}/bars`);
  return response.data;
};

export const getFlavors = async (barId) => {
  const response = await axios.get(`${API_URL}/bars/${barId}/flavors`);
  return response.data;
};

export const createOrder = async (clientId, barId, mix) => {
  const response = await axios.post(`${API_URL}/orders`, { clientId, barId, mix });
  return response.data;
};

export const getOrdersForBar = async (barId) => {
  const response = await axios.get(`${API_URL}/orders/bar/${barId}`);
  return response.data;
};

export const getOrdersForClient = async (clientId) => {
  const response = await axios.get(`${API_URL}/orders/client/${clientId}`);
  return response.data;
};

export const updateOrderStatus = async (orderId, status) => {
  const response = await axios.put(`${API_URL}/orders/${orderId}/status`, { status });
  return response.data;
};

export const offerMixToClient = async (clientId, mixDetails, barId) => {
  const response = await axios.post(`${API_URL}/orders/offer-mix`, { clientId, mixDetails, barId });
  return response.data;
};
