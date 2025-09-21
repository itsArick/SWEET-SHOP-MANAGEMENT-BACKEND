# 🍭 Sweet Shop Management - Backend

Backend API for the **Sweet Shop Management System**, built with **Node.js, Express, MongoDB, and JWT authentication**.  
This API powers the frontend application by handling user authentication, sweets management, purchases, and admin operations.

## 🌐 Live Demo
- **API Base URL**: [https://sweet-shop-management-backend-g45g.onrender.com/api](https://sweet-shop-management-backend-g45g.onrender.com/api)
- **Frontend**: [https://sweet-shop-management-frontend-peach.vercel.app/](https://sweet-shop-management-frontend-peach.vercel.app/)

---

## 🚀 Tech Stack
- **Node.js & Express**
- **MongoDB & Mongoose**
- **JWT Authentication**
- **bcrypt.js (password hashing)**
- **CORS enabled**
- **Rate limiting middleware**
- **Input validation**

---

## ⚙️ Setup & Installation

### 1️⃣ Clone the repository
```bash
git clone <your-backend-repo-url>
cd sweet-shop-backend
```

### 2️⃣ Install dependencies
```bash
npm install
```

### 3️⃣ Setup Environment Variables

Create a `.env` file in the project root:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sweetShop?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# CORS Configuration
CLIENT_URL=http://localhost:3000

# Security
BCRYPT_ROUNDS=12
```

### 4️⃣ Seed Demo Data

Run the seeder to insert initial users and sweets:

```bash
npm run seed
```

### 5️⃣ Run the development server
```bash
npm run dev
```

The API will be available at: http://localhost:5000

---

## 📦 Available Scripts

```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
npm run seed       # Seed database with demo data
npm test           # Run tests (if configured)
```

---

## 📁 Project Structure

```
├── config/
│   └── database.js       # Database connection
├── controllers/
│   ├── authController.js # Authentication logic
│   ├── sweetController.js# Sweet management
│   └── purchaseController.js# Purchase handling
├── middleware/
│   ├── auth.js          # Authentication middleware
│   ├── errorHandler.js  # Error handling
│   ├── validation.js    # Input validation
│   ├── rateLimit.js     # Rate limiting
│   └── logger.js        # Request logging
├── models/
│   ├── User.js          # User schema
│   ├── Sweet.js         # Sweet schema
│   └── Purchase.js      # Purchase schema
├── routes/
│   ├── index.js         # Main route handler
│   ├── auth.js          # Auth routes
│   ├── sweets.js        # Sweet routes
│   └── purchases.js     # Purchase routes
├── scripts/
│   └── seed.js          # Database seeding
├── utils/
│   ├── response.js      # Response helpers
│   └── constants.js     # App constants
└── app.js               # Express app setup
```

---

## 📌 API Endpoints

### 🔐 Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get user profile | Yes |
| PUT | `/api/auth/profile` | Update profile | Yes |
| PUT | `/api/auth/change-password` | Change password | Yes |
| POST | `/api/auth/logout` | Logout user | Yes |

### 🍬 Sweets Management

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/sweets` | List all sweets | No |
| GET | `/api/sweets/featured` | Get featured sweets | No |
| GET | `/api/sweets/search` | Search sweets | No |
| GET | `/api/sweets/:id` | Get sweet by ID | No |
| POST | `/api/sweets` | Create sweet | Admin |
| PUT | `/api/sweets/:id` | Update sweet | Admin |
| DELETE | `/api/sweets/:id` | Delete sweet | Admin |
| POST | `/api/sweets/:id/purchase` | Purchase sweet | User |
| POST | `/api/sweets/:id/restock` | Restock sweet | Admin |
| PUT | `/api/sweets/:id/toggle-featured` | Toggle featured status | Admin |

### 📊 Purchase Management

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/purchases/my-purchases` | Get user purchases | User |
| GET | `/api/purchases` | Get all purchases | Admin |
| POST | `/api/purchases` | Create purchase | User |

### 👤 User Management (Admin Only)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/auth/users` | List all users | Admin |
| PUT | `/api/auth/users/:id/deactivate` | Deactivate user | Admin |
| PUT | `/api/auth/users/:id/activate` | Activate user | Admin |

---

## 🔑 Demo Credentials

```
Admin 1: admin@sweetshop.com / admin123
Admin 2: superadmin@sweetshop.com / super123
User 1:  user@sweetshop.com / user123
User 2:  test@sweetshop.com / test123
```

---

## 📌 Key Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin/User)
- Password hashing with bcrypt
- Token expiration handling
- Rate limiting on auth endpoints

### 🍬 Sweet Management
- CRUD operations for sweets
- Category-based filtering
- Featured sweets system
- Stock management
- Search functionality
- Image URL support

### 🛒 Purchase System
- Sweet purchasing with stock validation
- Purchase history tracking
- Admin purchase overview
- Inventory management

### 🔒 Security Features
- Input validation and sanitization
- Rate limiting middleware
- CORS protection
- Error handling middleware
- Request logging

### 📊 Admin Features
- User management (activate/deactivate)
- Sweet inventory management
- Purchase analytics
- Stock monitoring

---

## 🚀 Deployment

### Render Deployment (Current)

**Environment Variables on Render:**
```env
PORT=10000
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
CLIENT_URL=https://sweet-shop-management-frontend-peach.vercel.app
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
```

**Deployment Steps:**
1. Connect GitHub repository to Render
2. Create a new Web Service
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables
6. Deploy

---

## 📊 Database Schema

### User Model
```javascript
{
  username: String (required, unique)
  email: String (required, unique)
  password: String (required, hashed)
  role: String (enum: ['user', 'admin'], default: 'user')
  isActive: Boolean (default: true)
  lastLogin: Date
  createdAt: Date
  updatedAt: Date
}
```

### Sweet Model
```javascript
{
  name: String (required)
  category: String (enum: categories)
  price: Number (required, min: 0)
  quantity: Number (required, min: 0)
  description: String
  image: String (URL)
  featured: Boolean (default: false)
  discount: Object {
    percentage: Number,
    validUntil: Date
  }
  createdBy: ObjectId (ref: User)
  createdAt: Date
  updatedAt: Date
}
```

### Purchase Model
```javascript
{
  user: ObjectId (ref: User)
  sweet: ObjectId (ref: Sweet)
  quantity: Number (required)
  priceAtPurchase: Number (required)
  totalAmount: Number (required)
  purchaseDate: Date (default: Date.now)
}
```

---

## 🔧 Configuration

### Rate Limiting
- Authentication endpoints: 5 requests per 15 minutes
- General API endpoints: 100 requests per 15 minutes
- Configurable in `middleware/rateLimit.js`

### CORS Configuration
- Configurable allowed origins
- Credentials enabled for authentication
- Configured in `app.js`

### Database Configuration
- MongoDB connection with retry logic
- Connection pooling enabled
- Configured in `config/database.js`

---

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Errors**
   ```
   - Check MONGODB_URI format
   - Verify database user permissions
   - Ensure IP whitelist includes your deployment platform
   ```

2. **JWT Authentication Issues**
   ```
   - Verify JWT_SECRET is set
   - Check token expiration settings
   - Ensure proper token format in requests
   ```

3. **CORS Errors**
   ```
   - Verify CLIENT_URL matches frontend domain
   - Check CORS configuration in app.js
   - Ensure credentials are properly handled
   ```

4. **Rate Limiting Issues**
   ```
   - Wait for rate limit window to reset
   - Adjust limits in middleware/rateLimit.js
   - Use different IP or clear browser cache
   ```

---

## 📈 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error information"
}
```

---

## 🧪 Testing

### Manual Testing
Use tools like Postman or curl to test endpoints:

```bash
# Test API health
curl https://sweet-shop-management-backend-g45g.onrender.com/api

# Test authentication
curl -X POST https://sweet-shop-management-backend-g45g.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sweetshop.com","password":"admin123"}'
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check API documentation at `/api/health/endpoints`
- Contact the development team
