import io from 'socket.io-client';

const SOCKET_URL = 'http://192.168.0.107:5000'; // Backend URL

class SocketService {
  socket = null;

  connect() {
    this.socket = io(SOCKET_URL);
    
    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  joinBar(barId) {
    if (this.socket) {
      this.socket.emit('join_bar', barId);
    }
  }

  onNewOrder(callback) {
    if (this.socket) {
      this.socket.on('new_order', callback);
    }
  }

  onOrderStatus(orderId, callback) {
    if (this.socket) {
      this.socket.on(`order_status_${orderId}`, callback);
    }
  }

  onOrderStatusUpdate(orderId, callback) {
    if (this.socket) {
      this.socket.on(`order_status_${orderId}`, callback);
    }
  }

  onMixProposal(clientId, callback) {
    if (this.socket) {
      this.socket.on(`proposal_${clientId}`, callback);
    }
  }

  removeListener(event) {
    if (this.socket) {
      this.socket.off(event);
    }
  }
}

export default new SocketService();
