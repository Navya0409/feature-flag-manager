# Getting Started with Feature Flag Manager

This guide walks you through setting up and running the Feature Flag Manager locally.

## 5-Minute Quick Start

### Step 1: Prerequisites Check
```bash
# Check Node.js is installed (need 16+)
node --version

# Check MongoDB is running
# On macOS: brew services start mongodb-community
# On Linux: sudo systemctl start mongod
# On Windows: net start MongoDB
```

### Step 2: Install and Setup
```bash
cd feature-flag-manager
npm install
cp .env.example .env
```

### Step 3: Configure AI (Optional but Recommended)
Get your free Groq API key at https://console.groq.com and add to `.env`:
```
GROQ_API_KEY=your_key_here
```

### Step 4: Seed Database
```bash
npm run seed
```
Creates admin user and 5 sample flags.

### Step 5: Start Development
```bash
npm run dev
```

### Step 6: Access the App
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Login: admin@example.com / admin123

## Detailed Setup

### 1. Node.js and MongoDB

**macOS (with Homebrew)**
```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Verify installation
mongosh
```

**Windows**
```bash
# Download and install from https://www.mongodb.com/try/download/community
# Or use Chocolatey:
choco install mongodb-community

# Start MongoDB
net start MongoDB
```

**Linux**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb
sudo systemctl start mongod
```

### 2. Clone and Install

```bash
git clone https://github.com/your-repo/feature-flag-manager.git
cd feature-flag-manager

# Install all dependencies (both server and client)
npm install

# This runs: npm install in both ./server and ./client directories
```

### 3. Environment Configuration

```bash
# Create .env file
cp .env.example .env

# Edit .env with your settings
# Required:
# - MONGO_URI (default works for local MongoDB)
# - JWT_SECRET (generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
# - JWT_REFRESH_SECRET (generate same as above)
# - GROQ_API_KEY (from https://console.groq.com)
```

**Generate Strong Secrets**
```bash
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Seed the Database

This creates an admin user and sample data for testing:

```bash
npm run seed
```

Output:
```
✓ Connected to MongoDB
✓ Created admin user (admin@example.com / admin123)
✓ Created 5 sample feature flags
✓ Seed completed successfully!
```

### 5. Start Development Server

```bash
npm run dev
```

This concurrently runs:
- Backend server on http://localhost:5000
- Frontend dev server on http://localhost:5173

### 6. Open in Browser

Navigate to http://localhost:5173

Login with:
- Email: `admin@example.com`
- Password: `admin123`

## What You Can Do Now

### 1. Explore the Dashboard
- View all 5 sample feature flags
- See their status, environment, and tags
- Filter by environment or status

### 2. Toggle a Flag
- Click the toggle switch on any flag
- Notice the Impact Modal shows AI analysis before confirming
- Toggle is saved and appears in audit log

### 3. Create a New Flag
- Click "+ New Flag"
- Enter description and get AI suggestions for flag key
- Configure targeting rules
- Save and see it in the dashboard

### 4. View Audit Logs
- Click "Audit" in nav to see all changes
- Click flag name to see detailed history
- View who changed what and when

### 5. Analyze Stale Flags
- Click "Stale" in nav
- Click "Run Analysis"
- AI identifies unused or risky flags with recommendations

### 6. Use the SDK
- Copy `sdk/flagClient.js` to your project
- See `sdk/EXAMPLE.js` for usage examples
- Call endpoints like:
  ```javascript
  const flags = new FlagClient({ baseUrl: 'http://localhost:5000' });
  const enabled = await flags.isEnabled('dark-mode-v2', 'user-123');
  ```

## Common Tasks

### Change the Admin Password

```bash
# Use MongoDB CLI
mongosh
use feature-flag-manager
db.users.updateOne(
  { email: 'admin@example.com' },
  { $set: { passwordHash: await bcrypt.hash('newpassword', 10) } }
)
```

### Create Additional Users

Use the admin UI:
1. Click on your name (top right)
2. Go to Users (not yet implemented - use API or direct DB insert)

Or use API:
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Developer User",
    "email": "dev@example.com",
    "password": "dev123",
    "role": "developer"
  }'
```

### View Database Directly

```bash
mongosh
use feature-flag-manager

# View all flags
db.featureflags.find().pretty()

# View audit log
db.auditlogs.find().pretty()

# Count users
db.users.countDocuments()
```

### Clear Database and Reseed

```bash
npm run seed
# This automatically clears existing data and reseeds
```

## Troubleshooting

### Port Already in Use

```bash
# Kill process using port 5000
# macOS/Linux:
lsof -i :5000
kill -9 <PID>

# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### MongoDB Won't Connect

```bash
# Check MongoDB is running
mongosh

# Or start it
# macOS:
brew services start mongodb-community

# Windows:
net start MongoDB

# Linux:
sudo systemctl start mongod
```

### Frontend Can't Reach Backend

1. Verify server is running: http://localhost:5000/api/v1/health
2. Check `.env` for correct API base URL
3. Check browser console for CORS errors
4. Verify `CLIENT_URL` is correct in server `.env`

### Groq API Errors

If you see 401 errors:
1. Get API key from https://console.groq.com
2. Add to `.env`: `GROQ_API_KEY=your_key`
3. Restart server: `npm run dev`

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules
rm package-lock.json
npm install

# Clear build directories
rm -rf server/dist client/dist

# Try again
npm run dev
```

## Next Steps

1. **Explore the codebase**
   - Backend: `server/controllers/` - request handlers
   - Frontend: `client/src/pages/` - page components
   - Services: `server/services/` - business logic

2. **Try the API**
   - Use Postman or curl to test endpoints
   - See README.md for full API documentation

3. **Integrate the SDK**
   - Copy `sdk/flagClient.js` to your app
   - Use in React, Vue, vanilla JS, etc.

4. **Deploy**
   - See README.md Deployment section
   - Frontend → Vercel/Netlify
   - Backend → Railway/Render/Heroku
   - Database → MongoDB Atlas

## Development Tips

### Enable Debug Logging
```javascript
// In server/index.js or services
console.log('Debug:', variable); // Works with --watch
```

### Hot Reload
- Frontend: Auto-reloads on file changes (Vite)
- Backend: Auto-restarts with `node --watch` (Node 18+)

### Database Inspection
```bash
# Visual MongoDB explorer
npm install -g mongosh
mongosh
```

### API Testing
```bash
# Test health endpoint
curl http://localhost:5000/api/v1/health

# List flags
curl http://localhost:5000/api/v1/flags

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

---

Need help? Check the README.md for API docs or review the code in `server/controllers/` for implementation examples.
