# Feature Flag Manager

A production-grade feature flag management system with AI-powered impact analysis. Built with React, Node.js, MongoDB, and Groq AI.

## Features

✨ **Core Features**
- 🚀 Create, update, and manage feature flags
- 🎯 Advanced targeting rules (percentage rollout, user targeting)
- 🔐 Role-based access control (Admin, Developer, Viewer)
- 📊 Real-time flag toggle with impact analysis
- 🤖 AI-powered features:
  - Suggest flag names from descriptions
  - Analyze impact before toggling flags
  - Detect stale flags for cleanup
- 📋 Complete audit trail for compliance
- 🔄 Multiple environments (development, staging, production)

## Tech Stack

### Backend
- **Framework**: Express.js (Node.js)
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (Access + Refresh tokens)
- **Password Hashing**: bcrypt
- **Validation**: Zod
- **AI**: Groq SDK (llama3-8b-8192)
- **Security**: Helmet, CORS, Rate limiting
- **Logging**: Morgan

### Frontend
- **Framework**: React 18 + Vite
- **State Management**: Zustand (auth) + React Query (server state)
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Routing**: React Router v6

### SDK
- **Vanilla JavaScript**: No dependencies, lightweight (~2KB)

## Quick Start

### Prerequisites
- Node.js 16+
- MongoDB 5.0+
- Groq API Key (get one at https://console.groq.com)

### 1. Installation

```bash
cd feature-flag-manager

# Install dependencies for both server and client
npm install

# Create .env file from template
cp .env.example .env
```

### 2. Configure Environment

Edit `.env`:
```
MONGO_URI=mongodb://localhost:27017/feature-flag-manager
JWT_SECRET=your_super_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_here
GROQ_API_KEY=your_groq_api_key
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 3. Seed Database

```bash
npm run seed
```

This creates:
- Admin user: `admin@example.com` / `admin123`
- 5 sample feature flags

### 4. Start Development

```bash
# Runs both server (port 5000) and client (port 5173) concurrently
npm run dev
```

Access the application at `http://localhost:5173`

## Project Structure

```
feature-flag-manager/
├── server/
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routes
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Auth, error handling
│   ├── services/         # Business logic (AI, flag evaluation)
│   ├── index.js          # Express app entry
│   └── seed.js           # Database seeding
├── client/
│   ├── src/
│   │   ├── components/   # Reusable React components
│   │   ├── pages/        # Page components
│   │   ├── store/        # Zustand stores
│   │   ├── api/          # API client
│   │   └── main.jsx      # Vite entry point
│   └── index.html
├── sdk/
│   └── flagClient.js     # Lightweight JS SDK
└── package.json          # Monorepo config
```

## API Documentation

### Authentication

**Register**
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123",
  "role": "developer"
}
```

**Login**
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}

Response:
{
  "success": true,
  "data": {
    "user": { "id", "name", "email", "role" },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

### Feature Flags

**List Flags**
```http
GET /api/v1/flags?environment=production&status=enabled
Authorization: Bearer <accessToken>
```

**Create Flag**
```http
POST /api/v1/flags
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "key": "dark-mode-v2",
  "name": "Dark Mode v2",
  "description": "Enable dark theme",
  "environment": "production",
  "tags": ["ui", "theme"]
}
```

**Get Flag**
```http
GET /api/v1/flags/:key
```

**Update Flag**
```http
PATCH /api/v1/flags/:key
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "New description",
  "tags": ["ui"]
}
```

**Toggle Flag** (with impact analysis)
```http
PATCH /api/v1/flags/:key/toggle
Authorization: Bearer <accessToken>
```

**Update Targeting Rules**
```http
PATCH /api/v1/flags/:key/rules
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "targetingRules": [
    { "type": "percentage", "value": 25 },
    { "type": "userIds", "value": ["user1", "user2"] }
  ]
}
```

**Delete Flag**
```http
DELETE /api/v1/flags/:key
Authorization: Bearer <accessToken>
```

### Audit

**Get Flag Audit History**
```http
GET /api/v1/audit/flags/:key/audit
```

**Get Global Audit Log** (Admin only)
```http
GET /api/v1/audit?limit=50&skip=0
Authorization: Bearer <accessToken>
```

### AI Features

**Suggest Flag Names**
```http
POST /api/v1/ai/suggest-name
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "description": "Enable dark mode for users in beta"
}

Response:
{
  "success": true,
  "data": {
    "suggestions": ["dark-mode-beta", "beta-dark-theme", "dark-ui-beta"]
  }
}
```

**Analyze Stale Flags**
```http
POST /api/v1/ai/stale-flags
Authorization: Bearer <accessToken>

Response:
{
  "success": true,
  "data": {
    "staleFlagCandidates": [
      {
        "key": "old-feature",
        "reason": "Flag created 90 days ago, never toggled",
        "recommendation": "Consider removing or repurposing"
      }
    ]
  }
}
```

**Analyze Impact**
```http
POST /api/v1/ai/impact
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "flagKey": "dark-mode-v2",
  "action": "enable"
}

Response:
{
  "success": true,
  "data": {
    "analysis": {
      "affectedUserEstimate": 5000,
      "touchedEndpoints": ["/api/ui/theme", "/api/user/preferences"],
      "riskLevel": "low",
      "rollbackPlan": "Disable the flag immediately",
      "reasoning": "Low risk feature toggle with existing rollout strategy"
    },
    "saved": true
  }
}
```

### SDK Endpoints

**Evaluate Flag** (No auth required)
```http
GET /api/v1/sdk/evaluate/:flagKey?userId=user-123
```

## Using the SDK

### Installation

```bash
# Copy flagClient.js to your project
cp sdk/flagClient.js path/to/your/project/
```

### Usage

```javascript
import { FlagClient } from './flagClient.js';

// Initialize
const flags = new FlagClient({
  baseUrl: 'https://flags.example.com',
});

// Check if enabled
const darkModeEnabled = await flags.isEnabled('dark-mode-v2', 'user-123');
if (darkModeEnabled) {
  enableDarkMode();
}

// Get detailed info
const flag = await flags.getFlag('new-dashboard', 'user-456');
console.log(flag);
// Output: { enabled: true, reason: 'percentage_match' }
```

## Role-Based Access Control

| Action | Admin | Developer | Viewer |
|--------|-------|-----------|--------|
| View flags | ✓ | ✓ | ✓ |
| Create flag | ✓ | ✓ | ✗ |
| Edit flag | ✓ | ✓ | ✗ |
| Toggle flag | ✓ | ✓ | ✗ |
| Delete flag | ✓ | ✗ | ✗ |
| View audit | ✓ | ✓* | ✓ |
| Global audit | ✓ | ✗ | ✗ |

*Developers can view audit for flags they created

## Flag Evaluation Logic

The system uses deterministic evaluation to ensure consistent flag states:

1. **Disabled Check**: If flag is disabled → return `false`
2. **User ID Rule**: If userId matches targeting rule → return `true`
3. **Percentage Rule**: Hash `userId + flagKey` modulo 100 → check against percentage
4. **No Rules**: If enabled with no rules → return `true`
5. **Default**: return `false`

This ensures:
- Same user always gets the same flag state
- Percentage rollouts are stable and consistent
- User targeting overrides percentage rules

## Database Schemas

### User
- `name` (String): User's display name
- `email` (String): Unique email address
- `passwordHash` (String): Hashed password
- `role` (Enum): admin | developer | viewer
- `createdAt` (Date): Account creation timestamp

### FeatureFlag
- `key` (String): Unique identifier (kebab-case)
- `name` (String): Human-readable name
- `description` (String): What this flag does
- `enabled` (Boolean): Current state
- `environment` (Enum): development | staging | production
- `targetingRules` (Array): Percentage and user targeting rules
- `tags` (Array): For categorization
- `createdBy` (Ref): User who created
- `updatedBy` (Ref): Last user to modify
- `lastModifiedAt` (Date): Last change timestamp
- `staleAfterDays` (Number): Days before considered stale (default 30)

### AuditLog
- `flagId` (Ref): Which flag changed
- `flagKey` (String): Flag key (denormalized)
- `action` (Enum): created | updated | toggled | deleted | rule_changed
- `changedBy` (Ref): User who made change
- `previousValue` (Mixed): State before change
- `newValue` (Mixed): State after change
- `ipAddress` (String): Client IP address
- `timestamp` (Date): When change occurred

### ImpactAnalysis
- `flagId` (Ref): Related flag
- `flagKey` (String): Flag key (denormalized)
- `affectedUserEstimate` (Number): Estimated users impacted
- `touchedEndpoints` (Array): API endpoints affected
- `rollbackPlan` (String): How to revert if needed
- `riskLevel` (Enum): low | medium | high
- `reasoning` (String): AI-generated explanation
- `createdBy` (Ref): User who requested analysis
- `createdAt` (Date): Analysis timestamp

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MONGO_URI` | `mongodb://localhost:27017/feature-flag-manager` | MongoDB connection string |
| `PORT` | `5000` | Server port |
| `JWT_SECRET` | — | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | — | Secret for signing refresh tokens |
| `JWT_EXPIRY` | `15m` | Access token expiration |
| `JWT_REFRESH_EXPIRY` | `7d` | Refresh token expiration |
| `GROQ_API_KEY` | — | API key for Groq AI |
| `CLIENT_URL` | `http://localhost:5173` | Frontend URL for CORS |
| `VITE_API_BASE_URL` | `http://localhost:5000` | Backend URL from frontend |

## Development

### Running Tests

```bash
# (To be added with testing framework)
```

### Building for Production

```bash
npm run build
```

This creates:
- `server/dist/` (minified backend)
- `client/dist/` (optimized frontend build)

### Deployment

1. **Server**: Deploy to Node.js hosting (Heroku, Railway, AWS Lambda)
2. **Frontend**: Deploy to static host (Vercel, Netlify, S3 + CloudFront)
3. **Database**: MongoDB Atlas or self-managed instance
4. **Environment**: Set all required variables

## Security Considerations

- ✅ JWT tokens with expiration and refresh rotation
- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ CORS configuration
- ✅ Rate limiting (100 requests/15 minutes)
- ✅ Helmet for HTTP headers
- ✅ Request validation with Zod
- ✅ Role-based access control
- ✅ Audit logging for compliance

**Production Checklist**:
- [ ] Use strong JWT secrets (40+ characters)
- [ ] Enable MongoDB authentication
- [ ] Use HTTPS in production
- [ ] Set secure CORS origins
- [ ] Configure rate limits appropriately
- [ ] Review and adjust admin user permissions
- [ ] Set up log aggregation
- [ ] Enable database backups
- [ ] Use environment-specific .env files

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED
```
- Ensure MongoDB is running: `mongod`
- Check `MONGO_URI` in `.env`
- Try local connection: `mongodb://localhost:27017/feature-flag-manager`

### Groq API Error
```
Error: 401 Unauthorized
```
- Verify `GROQ_API_KEY` in `.env`
- Generate new key at https://console.groq.com
- Ensure key has API access enabled

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
- Change `PORT` in `.env`
- Or kill existing process: `lsof -i :5000` → `kill -9 <PID>`

### Frontend Can't Connect to Backend
```
Error: GET http://localhost:5000/api/v1/... 404
```
- Verify server is running on correct port
- Check `VITE_API_BASE_URL` in frontend
- Ensure CORS is configured correctly

## Contributing

This is a production-grade application. When contributing:

1. Follow the existing code style
2. Add tests for new features
3. Update documentation
4. Keep security best practices
5. Review audit logs for changes

## License

MIT

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check console logs and audit trail
4. Open an issue with detailed description

---

**Built with ❤️ for production feature management**
