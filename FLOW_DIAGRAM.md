# System Flow Diagram

## User Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              REGISTRATION / LOGIN                            │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                    ┌──────────────────┴──────────────────┐
                    │                                     │
                    ▼                                     ▼
         ┌──────────────────┐                  ┌──────────────────┐
         │  CLIENT ACCOUNT  │                  │  MASTER ACCOUNT  │
         └──────────────────┘                  └──────────────────┘
                    │                                     │
                    ▼                                     ▼
         ┌──────────────────┐                  ┌──────────────────┐
         │ Client Dashboard │                  │ Master Dashboard │
         │                  │                  │                  │
         │ • Create Order   │                  │ • View Orders    │
         │ • Order History  │                  │ • Accept/Reject  │
         │ • Receive Offers │                  │ • Offer Mixes    │
         └──────────────────┘                  └──────────────────┘
```

## Order Creation Flow (Client)

```
1. CLIENT DASHBOARD
   │
   ├─► Click "Create Order"
   │
   ▼
2. BAR SELECTION SCREEN
   │
   ├─► Choose Hookah Bar
   │
   ▼
3. CREATE ORDER SCREEN
   │
   ├─► Load available flavors from bar
   ├─► Select tobacco flavors (multi-select)
   ├─► Add optional description
   ├─► Confirm order
   │
   ▼
4. ORDER SENT
   │
   └─► Socket.io emits 'new_order' → Hookah Masters receive notification
```

## Order Processing Flow (Hookah Master)

```
1. MASTER DASHBOARD
   │
   ├─► Receives real-time order via Socket.io
   │
   ▼
2. ORDER APPEARS IN LIST
   │
   ├─► View order details (client, flavors, notes)
   │
   ├─► Option A: Accept Order ──────────────────┐
   │                                             │
   ├─► Option B: Propose Different Mix          │
   │              │                              │
   │              ▼                              │
   │         Open Mix Builder Modal             │
   │              │                              │
   │              ├─► Select flavors             │
   │              ├─► Send proposal              │
   │              │                              │
   │              ▼                              │
   │    Client receives notification ─┐         │
   │              │                    │         │
   │              ▼                    │         │
   │    Client accepts/rejects         │         │
   │              │                    │         │
   │              └────────────────────┼─────────┤
   │                                   │         │
   └───────────────────────────────────┴─────────┤
                                                 │
                                                 ▼
                                        3. ORDER ACCEPTED
                                                 │
                                                 ├─► Master prepares hookah
                                                 │
                                                 ▼
                                        4. MARK AS COMPLETED
                                                 │
                                                 └─► Client notified
```

## Real-Time Communication

```
┌──────────────┐                    ┌──────────────┐                    ┌──────────────┐
│    CLIENT    │                    │    SERVER    │                    │    MASTER    │
│   (Mobile)   │                    │  (Backend)   │                    │   (Mobile)   │
└──────────────┘                    └──────────────┘                    └──────────────┘
       │                                    │                                    │
       │  Socket.io Connect                 │                                    │
       │───────────────────────────────────>│                                    │
       │                                    │                                    │
       │                                    │  Socket.io Connect                 │
       │                                    │<───────────────────────────────────│
       │                                    │                                    │
       │                                    │  emit 'join_bar' (barId)           │
       │                                    │<───────────────────────────────────│
       │                                    │                                    │
       │  POST /api/orders                  │                                    │
       │───────────────────────────────────>│                                    │
       │                                    │                                    │
       │                                    │  emit 'new_order' → to bar room    │
       │                                    │───────────────────────────────────>│
       │                                    │                                    │
       │                                    │                                    │
       │                                    │  POST /api/orders/offer-mix        │
       │                                    │<───────────────────────────────────│
       │                                    │                                    │
       │  on 'proposal_<clientId>'          │                                    │
       │<───────────────────────────────────│                                    │
       │                                    │                                    │
       │  User accepts proposal             │                                    │
       │                                    │                                    │
       │  POST /api/orders                  │                                    │
       │───────────────────────────────────>│                                    │
       │                                    │                                    │
       │                                    │  emit 'new_order' → to bar room    │
       │                                    │───────────────────────────────────>│
```

## Database Schema

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER COLLECTION                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ _id          : ObjectId                                                     │
│ username     : String (unique, required)                                    │
│ password     : String (hashed, required)                                    │
│ role         : String (enum: 'client' | 'hookah_master')                   │
│ currentBar   : ObjectId (ref: HookahBar) - for hookah_master               │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                           HOOKAHBAR COLLECTION                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ _id          : ObjectId                                                     │
│ name         : String (required)                                            │
│ address      : String                                                       │
│ flavors      : Array [                                                      │
│                  {                                                          │
│                    name: String (required)                                  │
│                    brand: String                                            │
│                    inStock: Boolean (default: true)                         │
│                  }                                                          │
│                ]                                                            │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                            ORDER COLLECTION                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│ _id          : ObjectId                                                     │
│ client       : ObjectId (ref: User, required)                               │
│ bar          : ObjectId (ref: HookahBar, required)                          │
│ mix          : {                                                            │
│                  flavors: [String]                                          │
│                  description: String                                        │
│                }                                                            │
│ status       : String (enum: 'pending' | 'accepted' |                      │
│                             'completed' | 'cancelled')                      │
│ createdAt    : Date (default: Date.now)                                     │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Tech Stack Layers

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          PRESENTATION LAYER                                  │
│                         (React Native + Expo)                                │
│                                                                              │
│  • LoginScreen           • RegisterScreen        • BarSelectionScreen       │
│  • ClientDashboard       • MasterDashboard       • CreateOrderScreen        │
│  • OrderHistoryScreen                                                       │
│                                                                              │
│  Context: AuthContext (Global state for authentication)                     │
└─────────────────────────────────────────────────────────────────────────────┘
                                       ▲
                                       │
                                       │ API Calls (Axios) + WebSocket (Socket.io)
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           APPLICATION LAYER                                  │
│                          (Node.js + Express)                                 │
│                                                                              │
│  Routes:                                                                     │
│  ├─ /api/auth/*          → authController.js                                │
│  ├─ /api/bars/*          → barController.js                                 │
│  └─ /api/orders/*        → orderController.js                               │
│                                                                              │
│  Middleware: CORS, JSON Parser, Socket.io injector                          │
│  Authentication: JWT (jsonwebtoken)                                         │
│  Real-time: Socket.io (WebSocket)                                           │
└─────────────────────────────────────────────────────────────────────────────┘
                                       ▲
                                       │
                                       │ Mongoose ODM
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            DATA LAYER                                        │
│                              (MongoDB)                                       │
│                                                                              │
│  Collections: users, hookahbars, orders                                     │
│  Models: User.js, HookahBar.js, Order.js                                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Security Flow

```
1. REGISTRATION
   Client sends: { username, password, role }
   Server:
   ├─► Validate input
   ├─► Hash password (bcrypt)
   ├─► Save to database
   └─► Return success

2. LOGIN
   Client sends: { username, password }
   Server:
   ├─► Find user in database
   ├─► Compare password with hash (bcrypt)
   ├─► Generate JWT token
   └─► Return { token, user }
   
   Client:
   ├─► Store token in AsyncStorage
   └─► Include token in future requests

3. AUTHENTICATED REQUESTS
   Client:
   ├─► Read token from AsyncStorage
   └─► Send in Authorization header
   
   Server:
   ├─► Verify JWT token (middleware)
   ├─► Extract user info from token
   └─► Process request
```
