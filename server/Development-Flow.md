# Laravel API Authentication Setup

## 1. Authentication System

### Installed Dependencies
- Laravel Sanctum for API token authentication
- Required PHP extensions and packages

### Configuration
- Database setup in `.env`
- Sanctum configuration published and migrated
- API routes configured in `routes/api.php`

## 2. User Model
- Located at `app/Models/User.php`
- Uses `HasApiTokens` trait from Sanctum
- Mass assignable fields configured

## 3. Authentication Controllers

### AuthenticatedSessionController
- **Location**: `app/Http/Controllers/Auth/AuthenticatedSessionController.php`
- **Endpoints**:
  - `POST /api/login` - Authenticate user and return token
  - `POST /api/logout` - Invalidate user session

### RegisteredUserController
- **Location**: `app/Http/Controllers/Auth/RegisteredUserController.php`
- **Endpoint**: 
  - `POST /api/register` - Create new user account

## 4. API Routes
- **File**: `routes/api.php`
- **Public Routes**:
  - `POST /api/register` - User registration
  - `POST /api/login` - User login
- **Protected Routes** (require authentication):
  - `GET /api/user` - Get authenticated user data
  - `POST /api/logout` - Invalidate current token

## 5. Database
- **Migrations**:
  - Users table
  - Personal access tokens (for Sanctum)
- **Seeding**:
  - Default admin user created
  - Email: `admin@example.com`
  - Password: `password123`

## 6. Authentication Flow
1. User registers via `/api/register`
2. User logs in via `/api/login` and receives a token
3. Token is used in `Authorization: Bearer {token}` header for protected routes
4. User can access protected endpoints until token is invalidated

## 7. Environment Variables
- Database configuration
- App URL and environment settings
- Sanctum configuration

## 8. Security Measures
- CSRF protection
- Password hashing
- Token-based authentication
- Rate limiting (to be configured)

## Testing the API
Use the following cURL commands to test the API:

### Register a new user
```bash
curl -X POST http://localhost:8000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password",
    "password_confirmation": "password"
  }'
```

### Login
```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Get authenticated user (protected route)
```bash
curl -X GET http://localhost:8000/api/user \
  -H "Authorization: Bearer YOUR_API_TOKEN"
``` 
