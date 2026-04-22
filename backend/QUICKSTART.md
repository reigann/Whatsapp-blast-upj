# 🚀 Quick Start Guide - WhatsApp Blast Backend

## Prerequisites
- Node.js 18 LTS atau lebih tinggi
- PostgreSQL 13 atau lebih tinggi  
- Redis 6 atau lebih tinggi
- npm atau yarn

## ⚡ Installation (Development)

### 1. Clone dan Setup
```bash
cd backend
cp .env.example .env
```

### 2. Edit .env
Ubah konfigurasi database dan Redis sesuai sistem Anda:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/whatsapp_blast_upj
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-secure-secret-key-change-this
CORS_ORIGIN=http://localhost:5173
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Setup Database
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed with default admin user
npm run seed
```

### 5. Start Server
```bash
npm run dev
```

Server berjalan di: **http://localhost:5000**

## ✅ Verifikasi Setup

```bash
# Check health endpoint
curl http://localhost:5000/api/v1/health
# Response: { "status": "ok", "timestamp": "..." }

# Login dengan admin user
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Default credentials:
- **Username**: `admin`
- **Password**: `admin123`
- **Email**: `admin@upj.com`

⚠️ **PENTING**: Ubah password ini sebelum production!

## 🐳 Installation (Docker)

### Quickest Setup
```bash
docker-compose up -d
```

This will start:
- PostgreSQL (port 5432)
- Redis (port 6379)
- API Server (port 5000)

### Database First Time
```bash
docker-compose exec backend npm run prisma:migrate
docker-compose exec backend npm run seed
```

## 📊 Database Management

### Open Prisma Studio (UI Editor)
```bash
npm run prisma:studio
```
Buka: http://localhost:5555

### View Database Logs
```bash
docker-compose logs postgres
```

### Reset Database
```bash
npm run prisma:migrate reset
npm run seed
```

Warning: This deletes all data!

## 🔌 Testing API

### Using cURL
```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  | jq -r '.data.token')

# Create campaign
curl -X POST http://localhost:5000/api/v1/campaigns \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Campaign",
    "description": "Test Description",
    "templateId": "template-id-here"
  }'
```

### Using Postman
1. Import endpoints from API documentation
2. Set `{{token}}` variable after login
3. Use in other requests as: `Authorization: Bearer {{token}}`

### Using Insomnia
Same as Postman, create environment with token variable

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/      - Configuration
│   ├── routes/      - API endpoints
│   ├── controllers/ - Request handlers
│   ├── services/    - Business logic
│   ├── middleware/  - Express middleware
│   ├── queues/      - Bull queue processors
│   ├── constants/   - Constants & enums
│   └── utils/       - Helper functions
├── prisma/          - Database schema
├── logs/            - Application logs
├── uploads/         - Uploaded files
└── README.md        - Full documentation
```

See [STRUCTURE.md](./STRUCTURE.md) for detailed architecture.

## 🔧 Common Tasks

### View Logs
```bash
# Real-time logs
tail -f logs/combined.log

# Error logs only
tail -f logs/error.log

# Docker logs
docker-compose logs -f backend
```

### Create New Database Migration
```bash
# Make changes to prisma/schema.prisma
npx prisma migrate dev --name your_migration_name
```

### Install New Package
```bash
npm install package-name
npm install --save-dev package-name

# Rebuild in Docker
docker-compose build backend
```

### Check Available Scripts
```bash
npm run
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000
netstat -tulpn | grep LISTEN
kill -9 <PID>

# Or change PORT in .env
```

### Database Connection Error
```bash
# Check PostgreSQL running
psql -U user -h localhost -d whatsapp_blast_upj

# Check connection string in .env
# Format: postgresql://user:password@host:port/database
```

### Redis Connection Error
```bash
# Check Redis running
redis-cli ping
# Should return: PONG

# Or in Docker:
docker-compose logs redis
```

### Migration Failed
```bash
# Reset and retry
npm run prisma:migrate reset
npm run seed
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Regenerate Prisma client
npm run prisma:generate
```

## 🔐 Environment Variables

```env
# Server
NODE_ENV=development          # development, production
PORT=5000                     # Server port

# Database
DATABASE_URL=...              # PostgreSQL connection string

# Redis
REDIS_HOST=localhost          # Redis host
REDIS_PORT=6379              # Redis port

# JWT
JWT_SECRET=your-secret        # Change this!
JWT_EXPIRY=8h                # Token expiry time

# Meta WhatsApp
META_WHATSAPP_API_VERSION=v18.0
META_WHATSAPP_BASE_URL=https://graph.facebook.com

# CORS
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000   # Ms
RATE_LIMIT_MAX_REQUESTS=60   # Messages per window

# File Upload
MAX_FILE_SIZE=52428800       # Bytes (50MB)
UPLOAD_DIR=./uploads         # Directory

# Logging
LOG_LEVEL=info               # debug, info, warn, error
```

## 📚 Additional Resources

- [Express.js Docs](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Bull Queue Docs](https://github.com/OptimalBits/bull)
- [Meta WhatsApp API](https://developers.facebook.com/docs/whatsapp/cloud-api)
- [JWT Introduction](https://jwt.io/introduction)

## 🆘 Getting Help

1. Check [README.md](./README.md) untuk full API documentation
2. Check [STRUCTURE.md](./STRUCTURE.md) untuk project architecture
3. Check logs di `logs/error.log`
4. Review error message di console

## 🎯 Next Steps

1. ✅ Setup complete
2. 📚 Read [README.md](./README.md) untuk API docs
3. 🔌 Test menggunakan Postman/cURL
4. 🚀 Connect dengan frontend (Vite React)
5. 🔐 Configure Meta WhatsApp token di .env
6. 📤 Create templates di dashboard

---

**Happy Coding!** 🎉

Last updated: April 2024
