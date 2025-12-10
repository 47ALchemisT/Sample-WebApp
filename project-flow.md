# Geo Location App - Project Documentation

## Project Overview
A web application that allows users to:
- View their current IP geolocation information
- Search for geolocation details by IP address
- View locations on an interactive map
- Maintain a search history

## Tech Stack
### Backend (Laravel API)
- **Framework**: Laravel 12
- **Authentication**: Laravel Breeze with Sanctum
- **Database**: MySQL/SQLite
- **API**: RESTful endpoints

### Frontend (React)
- **Framework**: React 18+
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Context + LocalStorage
- **Maps**: Leaflet.js
- **HTTP Client**: Axios

## Backend Implementation

### 1. Setup & Configuration
- Initialized Laravel project with Breeze starter kit
- Configured Sanctum for API authentication
- Set up CORS and session configuration
- Created API routes for authentication

### 2. Database
- **Users Table**: Default Laravel users table (extended by Breeze)
- **Migrations**: Set up with necessary fields for user authentication
- **Seeders**: 
  - `DatabaseSeeder.php` creates initial admin/user accounts
  - Run with: `php artisan db:seed`

### 3. API Endpoints
- `POST /api/login` - User authentication
- `POST /api/logout` - User logout
- `GET /api/user` - Get authenticated user data


## Frontend Implementation

### 1. Project Structure


### 2. Authentication Flow
1. **Login**
   - User submits credentials via login form
   - Axios POST request to `/api/login`
   - On success, store auth token and user data
   - Redirect to home page

2. **Session Management**
   - Token stored in localStorage
   - Axios interceptors add auth token to requests
   - Auto-logout on 401 responses

### 3. Geolocation Features

#### Current Location
1. On Home component mount:
   - Fetch user's IP
   - Get geolocation data for current IP
   - Display on map and info card

#### IP Search
1. User enters IP in search bar
2. On submit:
   - Validate IP format
   - Fetch geolocation data
   - Update map view
   - Add to search history

#### Search History
- Stored in localStorage
- Each entry contains:
  - IP address
  - Location data
  - Timestamp
- Features:
  - View previous searches
  - Click to revisit location
  - Delete single/multiple entries

### 4. State Management
- **Auth Context**: Manages user authentication state
- **Local Storage**:
  - Auth token
  - User data
  - Search history

## User Flow

1. **Authentication**
   - User accesses login page
   - Enters credentials
   - On success, redirected to home

2. **Viewing Current Location**
   - Home page loads with current IP's geolocation
   - Map centers on user's location
   - Info card shows location details

3. **Searching by IP**
   - User enters IP in search bar
   - Map and info update with new location
   - Search added to history

4. **Managing History**
   - Click history items to revisit locations
   - Select multiple items to delete
   - Clear all history

## Security Considerations
- CSRF protection via Sanctum
- API rate limiting
- Input validation
- Secure token storage
- CORS configuration

## Development Setup

### Backend
1. Clone repository
2. `composer install`
3. Configure `.env` file
4. `php artisan key:generate`
5. `php artisan migrate --seed`
6. `php artisan serve`

### Frontend
1. `cd client`
2. `npm install`
3. `npm run dev`

### Developer
James Bryan V. Balambao