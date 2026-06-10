# LiveChat — Real-Time Chat App with Authentication
> React.js + Node.js + Socket.IO + JWT + Google OAuth + MongoDB

---

## Features
- **JWT Authentication** — Register & login with email/password
- **Google OAuth 2.0** — One-click sign-in with Google
- **Protected WebSockets** — Socket connections require a valid JWT
- **Persistent users** — Stored in MongoDB with bcrypt-hashed passwords
- **Real-time messaging** — WebSockets via Socket.IO
- **Multiple rooms**, typing indicators, online users, chat history

---

## Project Structure

```
chat-app/
├── server/
│   ├── index.js              ← Express + Socket.IO + Passport
│   ├── .env.example          ← Copy to .env
│   ├── models/
│   │   └── User.js           ← Mongoose user schema
│   ├── routes/
│   │   └── auth.js           ← Register, login, Google OAuth
│   └── middleware/
│       ├── auth.js           ← JWT helpers + socket auth
│       └── passport.js       ← Google OAuth strategy
└── client/
    ├── .env.example
    └── src/
        ├── context/
        │   └── AuthContext.js ← Global auth state
        ├── pages/
        │   ├── AuthPage.jsx   ← Login + Register UI
        │   └── OAuthCallback.jsx
        └── components/
            ├── JoinScreen.jsx
            ├── ChatRoom.jsx
            ├── Message.jsx
            └── Sidebar.jsx
```

---

## ▶️ Setup & Run

### Prerequisites
- Node.js v16+
- MongoDB running locally OR a MongoDB Atlas URI

---

### Step 1 — Configure the Server

```bash
cd chat-app/server
cp .env.example .env
```

Edit `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=some_long_random_string_change_me
GOOGLE_CLIENT_ID=        ← from Google Cloud Console
GOOGLE_CLIENT_SECRET=    ← from Google Cloud Console
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
```

> **Skip Google OAuth for now?** Leave GOOGLE_CLIENT_ID/SECRET blank.
> Only the Google button won't work — email/password auth works fine.

---

### Step 2 — Get Google OAuth Credentials (optional but recommended)

1. Go to https://console.cloud.google.com
2. Create a new project (or select existing)
3. APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID
4. Application type: **Web application**
5. Add Authorized redirect URI:
   ```
   http://localhost:5000/api/auth/google/callback
   ```
6. Copy **Client ID** and **Client Secret** into your `.env`

---

### Step 3 — Start the Server

```bash
cd chat-app/server
npm install
npm run dev
```

Server: http://localhost:5000

---

### Step 4 — Start the Client

```bash
cd chat-app/client
cp .env.example .env
npm install
npm start
```

Client: http://localhost:3000

---

## 🌐 Deploy to Production

### Server on Railway / Render

Set these environment variables in the dashboard:
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/chatapp
JWT_SECRET=your_production_secret
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
CLIENT_URL=https://your-frontend.vercel.app
SERVER_URL=https://your-server.railway.app
PORT=5000
```

**Important:** Update Google Cloud Console → Authorized redirect URIs:
```
https://your-server.railway.app/api/auth/google/callback
```

### Client on Vercel

```bash
cd client
npx vercel
# Set: REACT_APP_SERVER_URL=https://your-server.railway.app
```

---

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | ✗ | Create account |
| POST | /api/auth/login | ✗ | Login, get JWT |
| GET | /api/auth/me | ✓ JWT | Get current user |
| GET | /api/auth/google | ✗ | Start Google OAuth |
| GET | /api/auth/google/callback | ✗ | Google OAuth return |

---

## Auth Flow

```
Register/Login → JWT token → stored in localStorage
                          → sent in Authorization: Bearer header (REST)
                          → sent in socket.handshake.auth.token (WebSocket)

Google OAuth → redirect to Google → callback → JWT issued → redirect to /auth/callback?token=...
```

---

## Environment Variables

| Variable | Where | Description |
|---|---|---|
| MONGODB_URI | server | MongoDB connection string |
| JWT_SECRET | server | Secret for signing JWTs |
| GOOGLE_CLIENT_ID | server | Google OAuth client ID |
| GOOGLE_CLIENT_SECRET | server | Google OAuth client secret |
| SERVER_URL | server | This server's public URL |
| CLIENT_URL | server | Frontend URL (for CORS + redirects) |
| PORT | server | Server port (default 5000) |
| REACT_APP_SERVER_URL | client | Server URL for API calls |
