# Backend Setup Guide for Business Assistant

## 🚀 **Complete Backend Implementation**

I've created a comprehensive Node.js/Express backend with MongoDB for your Business Assistant app. Here's what's included:

## 📁 **Backend Structure**

```
backend/
├── server.js                 # Main server file
├── package.json              # Dependencies and scripts
├── env.example              # Environment variables template
├── config/
│   └── database.js          # MongoDB connection
├── models/
│   ├── User.js             # User model with authentication
│   ├── Business.js         # Business model with settings
│   └── CashFlow.js         # Cash flow entries with analytics
├── routes/
│   └── auth.js             # Authentication routes
├── middleware/
│   ├── auth.js             # JWT authentication middleware
│   └── errorHandler.js     # Error handling middleware
└── scripts/
    ├── migrate.js          # Database migration script
    └── seed.js             # Sample data seeding
```

## 🛠 **Setup Instructions**

### **1. Install MongoDB**
```bash
# macOS (using Homebrew)
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### **2. Setup Backend**
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env file with your settings
nano .env
```

### **3. Configure Environment Variables**
```bash
# .env file
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/business-assistant

# JWT Secrets (CHANGE THESE!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Security
BCRYPT_ROUNDS=12
```

### **4. Start Backend Server**
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

## 🔌 **API Endpoints**

### **Authentication Routes**
- `POST /api/auth/register` - Register new user and business
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user info

### **Business Routes** (Protected)
- `GET /api/business` - Get business details
- `PUT /api/business` - Update business settings
- `GET /api/business/users` - Get business users
- `POST /api/business/users` - Add new user to business

### **Cash Flow Routes** (Protected)
- `GET /api/cashflow` - Get cash flow entries
- `POST /api/cashflow` - Add new cash flow entry
- `PUT /api/cashflow/:id` - Update cash flow entry
- `DELETE /api/cashflow/:id` - Delete cash flow entry
- `GET /api/cashflow/analytics` - Get cash flow analytics

### **Analytics Routes** (Protected)
- `GET /api/analytics/usage` - Get usage analytics
- `GET /api/analytics/insights` - Get business insights
- `POST /api/analytics/track` - Track user interaction

## 🔐 **Security Features**

### **Authentication**
- JWT-based authentication
- Refresh token mechanism
- Password hashing with bcrypt
- Account lockout after failed attempts
- Password change detection

### **Authorization**
- Role-based access control (Owner, Manager, Employee)
- Business data isolation
- Permission-based API access
- Token expiration handling

### **Security Middleware**
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation
- Error handling

## 📊 **Database Models**

### **User Model**
- Personal information (name, email, password)
- Business association
- Role and permissions
- Security settings
- Preferences and settings

### **Business Model**
- Business information (name, type, industry)
- Settings and preferences
- Subscription management
- User limits and features

### **CashFlow Model**
- Income and expense tracking
- Category management
- Recurring transactions
- File attachments
- Analytics aggregation

## 🔄 **Data Migration from Local Storage**

To migrate from local AsyncStorage to the backend:

### **1. Update React Native App**
```javascript
// Replace local services with API calls
import { apiService } from './services/api/ApiService';

// Example: Update AuthService
class AuthService {
  async login(email, password) {
    const response = await apiService.post('/auth/login', {
      email,
      password
    });
    
    // Store tokens securely
    await SecureStore.setItemAsync('accessToken', response.data.tokens.accessToken);
    await SecureStore.setItemAsync('refreshToken', response.data.tokens.refreshToken);
    
    return response.data;
  }
}
```

### **2. Create API Service**
```javascript
// services/api/ApiService.js
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

class ApiService {
  constructor() {
    this.baseURL = 'http://localhost:5000/api';
    this.setupInterceptors();
  }

  setupInterceptors() {
    // Add auth token to requests
    axios.interceptors.request.use(async (config) => {
      const token = await SecureStore.getItemAsync('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle token refresh
    axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await this.refreshToken();
          return axios.request(error.config);
        }
        return Promise.reject(error);
      }
    );
  }

  async refreshToken() {
    const refreshToken = await SecureStore.getItemAsync('refreshToken');
    const response = await axios.post(`${this.baseURL}/auth/refresh`, {
      refreshToken
    });
    
    await SecureStore.setItemAsync('accessToken', response.data.tokens.accessToken);
    await SecureStore.setItemAsync('refreshToken', response.data.tokens.refreshToken);
  }
}
```

## 🚀 **Deployment Options**

### **1. Local Development**
- MongoDB running locally
- Backend on localhost:5000
- React Native app connects to localhost

### **2. Cloud Deployment**
- **MongoDB Atlas** for database
- **Heroku/Railway/DigitalOcean** for backend
- **Expo/EAS** for mobile app deployment

### **3. Production Setup**
```bash
# Environment variables for production
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/business-assistant
JWT_SECRET=super-secure-production-secret
FRONTEND_URL=https://your-app-domain.com
```

## 📱 **React Native Integration**

### **Install Additional Dependencies**
```bash
npm install axios expo-secure-store
```

### **Update App Configuration**
```javascript
// Update API base URL in your app
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:5000/api'
  : 'https://your-backend-domain.com/api';
```

## 🔧 **Development Commands**

```bash
# Backend development
npm run dev          # Start with nodemon
npm start           # Start production server
npm test            # Run tests
npm run migrate     # Run database migrations
npm run seed        # Seed sample data

# Database operations
mongosh             # Connect to MongoDB shell
db.businesses.find() # Query businesses
db.users.find()     # Query users
```

## 📈 **Analytics & Monitoring**

The backend includes:
- **Request logging** with Morgan
- **Error tracking** with Winston
- **Performance monitoring**
- **User activity tracking**
- **Business analytics aggregation**

## 🔒 **Security Best Practices**

1. **Change default secrets** in production
2. **Use HTTPS** in production
3. **Implement rate limiting**
4. **Regular security updates**
5. **Database backups**
6. **Environment variable security**

## 🎯 **Next Steps**

1. **Setup MongoDB** locally or use MongoDB Atlas
2. **Configure environment variables**
3. **Start the backend server**
4. **Update React Native app** to use API
5. **Test authentication flow**
6. **Deploy to production**

The backend is now ready to handle all your Business Assistant app's data needs with proper security, scalability, and real-time analytics! 🚀
