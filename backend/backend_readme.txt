# Notes App Backend

Node.js Express TypeScript backend with PostgreSQL database for the note-taking application.

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Database Setup

**Install PostgreSQL:**
- Download from https://www.postgresql.org/download/
- Create a new database named `notesapp`

**Or use Docker:**
```bash
docker run --name postgres-notes -e POSTGRES_PASSWORD=password -e POSTGRES_DB=notesapp -p 5432:5432 -d postgres
```

### 3. Environment Configuration

Copy `.env.example` to `.env` and update:
```bash
cp .env.example .env
```

Update these values in `.env`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/notesapp?schema=public"
JWT_SECRET=your-super-secret-jwt-key
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASSWORD=your-gmail-app-password
```

### 4. Database Migration
```bash
npx prisma generate
npx prisma db push
```

### 5. Start Development Server
```bash
npm run dev
```

Server will run on http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/verify-otp` - Email verification
- `POST /api/auth/login` - User login
- `POST /api/auth/google` - Google OAuth
- `GET /api/auth/profile` - Get user profile

### Notes
- `GET /api/notes` - Get all user notes
- `POST /api/notes` - Create new note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note
- `GET /api/notes/:id` - Get single note

## Email Setup (Gmail)

1. Enable 2-Factor Authentication
2. Generate App Password:
   - Google Account → Security → App Passwords
   - Generate password for "Mail"
3. Use app password in EMAIL_PASSWORD

## Testing

Test the API with curl or Postman:

```bash
# Health check
curl http://localhost:5000/health

# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

## Database Schema

- **Users**: id, email, password, name, googleId, isEmailVerified
- **Notes**: id, title, content, userId, createdAt, updatedAt  
- **OTPCodes**: id, code, email, userId, expiresAt, isUsed

## Security Features

- JWT authentication
- Password hashing (bcrypt)
- Rate limiting
- Input validation
- CORS protection
- Helmet security headers