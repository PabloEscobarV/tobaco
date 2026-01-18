# Hookah Bar Management System

A modern mobile application for managing hookah bar orders with real-time communication between clients and hookah masters.

## Features

### Client Features
- 🔐 Create account and login
- 🏢 Select hookah bar
- 🎨 Choose tobacco flavors and create custom mixes
- 📱 Receive real-time mix proposals from hookah masters
- 📋 View order history
- ✅ Confirm or reject mix suggestions

### Hookah Master Features
- 🔐 Create master account
- 📊 View incoming orders in real-time
- ✅ Accept or reject orders
- 🎨 Create and propose custom mixes to clients
- 📦 Manage tobacco inventory
- ✔️ Mark orders as completed

## Tech Stack

### Backend
- Node.js + Express
- MongoDB (Mongoose)
- Socket.io (real-time communication)
- JWT authentication
- Bcrypt (password hashing)

### Mobile App
- React Native (Expo)
- React Navigation
- Socket.io Client
- Axios (HTTP requests)
- AsyncStorage (local persistence)

## Installation

### Prerequisites
- Node.js (v14+)
- MongoDB
- Expo CLI (`npm install -g expo-cli`)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with your configuration:
```
PORT=5000
JWT_SECRET=your_secret_key
MONGODB_URI=mongodb://localhost:27017/hookahapp
```

4. Start MongoDB service

5. Run the backend:
```bash
node index.js
```

### Mobile App Setup

1. Navigate to mobile directory:
```bash
cd mobile
```

2. Install dependencies:
```bash
npm install
```

3. Update API URL in `src/services/api.js` and `src/services/socket.js` to match your backend URL

4. Start the Expo development server:
```bash
npx expo start
```

5. Scan QR code with Expo Go app (iOS/Android) or run in emulator

## Usage

### First Time Setup

1. **Create Hookah Bars** (use API or MongoDB directly):
```javascript
POST /api/bars
{
  "name": "Smoke Lounge",
  "address": "123 Main St"
}
```

2. **Add Flavors to Bar**:
```javascript
POST /api/bars/:barId/flavors
{
  "name": "Mint",
  "brand": "Darkside"
}
```

3. **Register Users**:
   - Open mobile app
   - Click "Зареєструватися"
   - Choose role (Client or Hookah Master)
   - Create account

### Client Flow

1. Login as client
2. Click "Створити замовлення"
3. Select a hookah bar
4. Choose tobacco flavors
5. Add optional notes
6. Confirm order
7. Wait for hookah master response

### Hookah Master Flow

1. Login as hookah master
2. View incoming orders
3. Accept order or propose alternative mix
4. If proposing mix, client receives notification
5. Once client confirms, mark order as completed

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Bars
- `GET /api/bars` - Get all bars
- `POST /api/bars` - Create new bar
- `GET /api/bars/:id/flavors` - Get bar flavors
- `POST /api/bars/:id/flavors` - Add flavor to bar

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/bar/:barId` - Get orders for specific bar
- `PUT /api/orders/:id/status` - Update order status
- `POST /api/orders/offer-mix` - Hookah master offers mix to client

## Real-time Events

### Socket.io Events

**Server → Client:**
- `new_order` - New order notification (to hookah masters)
- `order_status_<orderId>` - Order status update (to clients)
- `proposal_<clientId>` - Mix proposal from master (to specific client)

**Client → Server:**
- `join_bar` - Join bar room for real-time updates

## Project Structure

```
backend/
├── index.js              # Main server file
├── src/
│   ├── models/          # MongoDB models
│   │   ├── User.js
│   │   ├── HookahBar.js
│   │   └── Order.js
│   ├── controllers/     # Route controllers
│   │   ├── authController.js
│   │   ├── barController.js
│   │   └── orderController.js
│   └── routes/          # API routes
│       ├── authRoutes.js
│       ├── barRoutes.js
│       └── orderRoutes.js

mobile/
├── App.js               # Main app component
├── src/
│   ├── screens/        # App screens
│   │   ├── LoginScreen.js
│   │   ├── RegisterScreen.js
│   │   ├── ClientDashboard.js
│   │   ├── MasterDashboard.js
│   │   ├── BarSelectionScreen.js
│   │   ├── CreateOrderScreen.js
│   │   └── OrderHistoryScreen.js
│   ├── context/        # React context
│   │   └── AuthContext.js
│   └── services/       # API & Socket services
│       ├── api.js
│       └── socket.js
```

## Future Enhancements

- [ ] Push notifications
- [ ] Payment integration
- [ ] Rating and review system
- [ ] Photo uploads for custom mixes
- [ ] Admin panel for bar management
- [ ] Analytics dashboard
- [ ] Multi-language support
- [ ] Loyalty program

## License

MIT

## Author

Created for modern hookah bar management 🔥
