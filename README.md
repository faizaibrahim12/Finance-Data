# Finance Data Processing and Access Control Backend

A comprehensive backend API for managing financial records with role-based access control, built with Node.js, Express, and MongoDB.

## 🚀 Features

- **User Authentication** - JWT-based authentication with secure password hashing
- **Role-Based Access Control** - Three-tier role system (Viewer, Analyst, Admin)
- **Financial Records Management** - Full CRUD operations for income/expense tracking
- **Dashboard Analytics** - Summary statistics, trends, and category breakdowns
- **Input Validation** - Comprehensive validation using express-validator
- **Error Handling** - Centralized error handling with meaningful responses
- **Pagination & Filtering** - Efficient data retrieval with query parameters

## 📋 Roles & Permissions

| Role    | View Records | Create Records | Update Records | Delete Records | Manage Users |
|---------|-------------|----------------|----------------|----------------|--------------|
| Viewer  | ✅          | ❌             | ❌             | ❌             | ❌           |
| Analyst | ✅          | ✅             | ❌             | ❌             | ❌           |
| Admin   | ✅          | ✅             | ✅             | ✅             | ✅           |

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Setup Steps

1. **Clone the repository**
   ```bash
   cd finance-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   MONGO_URI=mongodb://localhost:27017/financeDB
   PORT=5000
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   NODE_ENV=development
   ```

4. **Start the server**
   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "role": "viewer"  // optional: viewer, analyst, admin
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "viewer",
      "status": "active"
    },
    "token": "jwt_token_here"
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

---

### User Management Endpoints (Admin Only)

#### Get All Users
```http
GET /api/users?role=admin&status=active&page=1&limit=10
Authorization: Bearer <token>
```

#### Get User by ID
```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Update User
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "updated@example.com",
  "role": "analyst",
  "status": "active"
}
```

#### Update User Status
```http
PATCH /api/users/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "inactive"
}
```

#### Delete User
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

#### Get User Statistics
```http
GET /api/users/stats
Authorization: Bearer <token>
```

---

### Financial Records Endpoints

#### Create Record (Analyst, Admin)
```http
POST /api/records
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 5000.00,
  "type": "income",  // income or expense
  "category": "Salary",
  "date": "2026-04-01",
  "description": "Monthly salary",
  "notes": "Optional notes"
}
```

#### Get All Records
```http
GET /api/records?type=income&category=Salary&startDate=2026-01-01&endDate=2026-04-01&page=1&limit=10
Authorization: Bearer <token>
```

#### Get Record by ID
```http
GET /api/records/:id
Authorization: Bearer <token>
```

#### Update Record (Admin)
```http
PUT /api/records/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 5500.00,
  "description": "Updated description"
}
```

#### Delete Record (Admin)
```http
DELETE /api/records/:id
Authorization: Bearer <token>
```

#### Get Records by Category
```http
GET /api/records/category/:category
Authorization: Bearer <token>
```

---

### Dashboard Endpoints

#### Get Dashboard Summary
```http
GET /api/dashboard/summary
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "start": "2026-04-01T00:00:00.000Z",
      "end": "2026-04-30T23:59:59.999Z"
    },
    "summary": {
      "totalIncome": 10000,
      "totalExpense": 4500,
      "netBalance": 5500,
      "incomeCount": 5,
      "expenseCount": 8,
      "totalTransactions": 13
    },
    "categoryBreakdown": {
      "income": [
        { "category": "Salary", "total": 8000, "count": 1 },
        { "category": "Freelance", "total": 2000, "count": 4 }
      ],
      "expense": [
        { "category": "Food", "total": 1500, "count": 5 },
        { "category": "Transport", "total": 800, "count": 3 }
      ]
    }
  }
}
```

#### Get Monthly Trends (Last 6 Months)
```http
GET /api/dashboard/trends
Authorization: Bearer <token>
```

#### Get Recent Activity
```http
GET /api/dashboard/recent-activity?limit=10
Authorization: Bearer <token>
```

#### Get Category Statistics
```http
GET /api/dashboard/categories?type=expense
Authorization: Bearer <token>
```

#### Get Yearly Summary
```http
GET /api/dashboard/yearly-summary?year=2026
Authorization: Bearer <token>
```

---

## 🔐 Access Control Implementation

The application uses a middleware-based access control system:

1. **Authentication Middleware** (`protect`) - Verifies JWT token and loads user
2. **Role Middleware** (`authorize`, `canViewRecords`, etc.) - Checks user permissions
3. **Validation Middleware** - Validates input before processing

### Example Protected Route
```javascript
router.post('/', canCreateRecords, validateCreateRecord, createRecord);
```

## 📁 Project Structure

```
finance-backend/
├── src/
│   ├── app.js                 # Express app setup
│   ├── server.js              # Server entry point
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   ├── User.js            # User schema
│   │   └── FinancialRecord.js # Financial record schema
│   ├── controllers/
│   │   ├── authController.js  # Auth logic
│   │   ├── userController.js  # User management
│   │   ├── recordController.js# Record CRUD
│   │   └── dashboardController.js # Analytics
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT authentication
│   │   ├── roleMiddleware.js  # Role-based access
│   │   ├── validationMiddleware.js # Input validation
│   │   └── errorMiddleware.js # Error handling
│   └── routes/
│       ├── authRoutes.js
│       ├── userRoutes.js
│       ├── recordRoutes.js
│       └── dashboardRoutes.js
├── .env                       # Environment variables
├── package.json
└── README.md
```

## 🧪 Testing with cURL

### Register and Login
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Create a Record (with token)
```bash
curl -X POST http://localhost:5000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"amount":1000,"type":"income","category":"Salary","description":"Test income"}'
```

### Get Dashboard Summary
```bash
curl -X GET http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## ⚠️ Security Notes

1. **Change JWT_SECRET** in production to a strong random string
2. **Use HTTPS** in production environments
3. **Enable CORS** only for trusted origins
4. **Rate limiting** can be added for production use
5. **Input sanitization** is handled by express-validator

## 📝 Assumptions Made

1. Users can only access their own financial records (unless admin)
2. Analysts can create records but not modify/delete
3. Only admins can manage users and modify/delete records
4. Viewers have read-only access to dashboard and records
5. Passwords are hashed with bcrypt (salt rounds: 10)
6. JWT tokens expire after 30 days

## 🚧 Optional Enhancements

- [ ] Refresh token implementation
- [ ] Password reset functionality
- [ ] Email verification
- [ ] Rate limiting
- [ ] API documentation with Swagger
- [ ] Unit and integration tests
- [ ] Export data to CSV/PDF
- [ ] Budget tracking and alerts

## 📄 License

This project is created for educational/assessment purposes.

## 👤 Author

Faiza Ibrahim  
Email: faizaibrahim14789@gmail.com
#   F i n a n c e - D a t a  
 