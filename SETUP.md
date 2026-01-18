# Quick Setup Guide

## 1. Backend Setup

### Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Linux/Mac
sudo systemctl start mongod

# Or if using Docker
docker run -d -p 27017:27017 --name mongodb mongo
```

### Install and Run Backend
```bash
cd backend
npm install
npm run seed  # Seed database with sample data
npm start     # Start server
```

Backend will run on http://localhost:5000

## 2. Mobile App Setup

### Install Dependencies
```bash
cd mobile
npm install
```

### Update Configuration
Before running, update these files with your backend URL:

**mobile/src/services/api.js:**
```javascript
const API_URL = 'http://YOUR_IP:5000/api'; // Replace YOUR_IP with your machine's IP
```

**mobile/src/services/socket.js:**
```javascript
const SOCKET_URL = 'http://YOUR_IP:5000'; // Replace YOUR_IP with your machine's IP
```

💡 **Tip:** To find your IP address:
- Linux: `ip addr show` or `hostname -I`
- Mac: `ifconfig | grep "inet " | grep -v 127.0.0.1`
- Windows: `ipconfig`

### Run Mobile App
```bash
npx expo start
```

Then:
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Scan QR code with Expo Go app on your phone

## 3. Create Test Accounts

### Via Mobile App
1. Open the app
2. Click "Зареєструватися" (Register)
3. Create two accounts:
   - **Client Account:** Username: `client1`, Role: Client
   - **Master Account:** Username: `master1`, Role: Hookah Master

### Via API (Optional)
```bash
# Register Client
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"client1","password":"password123","role":"client"}'

# Register Hookah Master
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"master1","password":"password123","role":"hookah_master"}'
```

## 4. Test the Flow

### As Client:
1. Login with client account
2. Click "Створити замовлення" (Create Order)
3. Select a hookah bar (e.g., "Smoke Lounge")
4. Choose tobacco flavors
5. Add optional notes
6. Confirm order

### As Hookah Master:
1. Login with master account (on another device or after logout)
2. See the new order appear in real-time
3. Accept the order OR propose a different mix
4. If proposing mix, client will receive notification
5. Mark order as completed

## Troubleshooting

### Backend won't start
- Check if MongoDB is running: `mongosh` or `mongo`
- Check port 5000 is not in use: `lsof -i :5000` (Linux/Mac)

### Mobile app can't connect
- Make sure backend is running
- Use your machine's IP address, not `localhost`
- Check firewall settings
- Both devices should be on the same network

### Orders not appearing in real-time
- Check Socket.io connection in mobile app console
- Verify backend WebSocket is working: Visit http://localhost:5000 in browser

## Next Steps

1. **Customize the app** - Change colors, add your logo
2. **Add more flavors** - Use the API or directly in MongoDB
3. **Deploy** - Deploy backend to Heroku/Railway, use MongoDB Atlas
4. **Build APK** - `expo build:android` for production app

## Support

For issues, check the console logs:
- Backend: Terminal running `npm start`
- Mobile: Expo DevTools or device logs

Enjoy your Hookah Bar Management System! 🔥
