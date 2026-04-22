# WhatsApp Blast UPJ - Struktur Proyek Backend

## 📁 Struktur Folder Lengkap

```
backend/
├── src/
│   ├── config/                      # Konfigurasi sistem
│   │   ├── env.js                  # Environment variables
│   │   ├── database.js             # Prisma database config
│   │   ├── redis.js                # Redis client
│   │   └── queue.js                # Bull Queue config
│   │
│   ├── routes/                      # API endpoints definition
│   │   ├── index.js                # Main router
│   │   ├── auth.routes.js          # Login/Auth endpoints
│   │   ├── campaign.routes.js      # Campaign CRUD endpoints
│   │   ├── template.routes.js      # Template management endpoints
│   │   ├── contact.routes.js       # Contact import endpoints
│   │   ├── message.routes.js       # Message monitoring endpoints
│   │   └── dashboard.routes.js     # Dashboard analytics endpoints
│   │
│   ├── controllers/                 # Request handlers
│   │   ├── auth.controller.js      # Auth logic
│   │   ├── campaign.controller.js  # Campaign operations
│   │   ├── template.controller.js  # Template operations
│   │   ├── contact.controller.js   # Contact operations
│   │   ├── message.controller.js   # Message logging
│   │   └── dashboard.controller.js # Analytics
│   │
│   ├── services/                    # Business logic layer
│   │   ├── auth.service.js         # JWT, password hashing
│   │   ├── campaign.service.js     # Campaign CRUD logic
│   │   ├── template.service.js     # Template management
│   │   ├── contact.service.js      # Contact import & grouping
│   │   ├── message.service.js      # Message logging & queue
│   │   ├── whatsapp.service.js     # Meta API integration
│   │   ├── rate-limiter.service.js # Rate limiting logic
│   │   └── dashboard.service.js    # Analytics & stats
│   │
│   ├── middleware/                  # Express middlewares
│   │   ├── auth.middleware.js      # JWT verification
│   │   ├── error-handler.js        # Global error handler
│   │   └── validator.js            # Input validation
│   │
│   ├── queues/                      # Job queue processors
│   │   └── message.queue.js        # Bull queue: async message sending
│   │
│   ├── constants/
│   │   └── index.js                # App constants & status enums
│   │
│   ├── utils/                       # Helper functions
│   │   ├── logger.js               # Winston logging setup
│   │   ├── response.js             # Standardized API responses
│   │   ├── validators.js           # Joi validation schemas
│   │   └── helpers.js              # Utility functions
│   │
│   ├── app.js                       # Express app setup
│   └── index.js                     # Entry point & server start
│
├── prisma/                          # Database management
│   ├── schema.prisma               # Database schema definition
│   └── seed.js                     # Database seeding script
│
├── uploads/                        # File uploads directory
├── logs/                           # Application logs
│   ├── combined.log               # All logs
│   └── error.log                  # Error logs only
│
├── .env.example                   # Environment template
├── .gitignore                     # Git ignore rules
├── Dockerfile                     # Docker image definition
├── docker-compose.yml             # Docker compose setup
├── package.json                   # Dependencies
├── package-lock.json              # Locked versions
├── README.md                      # Full documentation
└── STRUCTURE.md                   # This file
```

## 🔄 Flow Data & Arsitektur

### 1. Authentication Flow
```
Request Login
    ↓
auth.controller.login()
    ↓
auth.service.login()
    ↓
[bcrypt.compare password]
    ↓
[jwt.sign token]
    ↓
Response: { token, user }
```

### 2. Campaign Creation Flow
```
Request: POST /api/v1/campaigns
    ↓
authMiddleware (verify JWT)
    ↓
campaignController.createCampaign()
    ↓
Validate input (Joi)
    ↓
campaignService.createCampaign()
    ↓
prisma.campaign.create()
    ↓
Response: { campaign data }
```

### 3. Message Sending Flow
```
Campaign Started
    ↓
Get all contacts in campaign
    ↓
For each contact:
    ├─ Create message log (pending)
    ├─ Queue message job
    │   ↓
    │   messageQueue.add()
    │   ↓
    │   messageQueue processor
    │   ├─ Check rate limit
    │   ├─ Call Meta WhatsApp API
    │   ├─ Get messageId from Meta
    │   └─ Update message status
    │
    └─ messageLog updated (sent/delivered/failed)
```

### 4. Contact Import Flow
```
Request: POST /api/v1/contacts/import
    ↓
Validate phone numbers
    ↓
Format to international format
    ↓
prisma.contact.createMany() [skip duplicates]
    ↓
Update contact group count
    ↓
Response: { imported, invalid, total }
```

## 🗄️ Database Tables

### users
- Admin dan operator yang mengelola campaigns

### campaigns
- Menyimpan data campaign, status, dan statistik

### templates
- Template pesan yang sudah diapprove Meta

### contacts
- Data mahasiswa/calon mahasiswa

### contact_groups
- Grup kontak dari CSV import

### campaign_contacts
- Relasi many-to-many antara campaign dan contacts

### message_logs
- Log setiap pesan yang dikirim (sent/delivered/read/failed)

## 🚀 Fitur Utama

### 1. Authentication (auth.service.js)
- ✅ Login dengan username/password
- ✅ JWT token generation (8 hours expiry)
- ✅ Password hashing (bcrypt)
- ✅ Token refresh

### 2. Campaign Management (campaign.service.js)
- ✅ CRUD campaign
- ✅ Start/Pause/Resume
- ✅ Status tracking
- ✅ Progress monitoring

### 3. Template Management (template.service.js)
- ✅ Create template dengan variables {{nama}}, {{program}}
- ✅ Extract template variables automatically
- ✅ Status: pending, approved, rejected
- ✅ Sync dengan Meta (future)

### 4. Contact Management (contact.service.js)
- ✅ Create contact groups
- ✅ Import contacts dari CSV
- ✅ Validate WhatsApp numbers (Indonesia format)
- ✅ Format to international format (62...)
- ✅ Bulk assign to campaign

### 5. Message Queue (message.queue.js)
- ✅ Bull Queue dengan Redis
- ✅ Async message processing
- ✅ Automatic retry (5 attempts)
- ✅ Exponential backoff
- ✅ Job persistence

### 6. Rate Limiting (rate-limiter.service.js)
- ✅ 60 messages per minute (1 per second)
- ✅ Redis-based tracking
- ✅ Per-campaign rate limit bucket
- ✅ Automatic reset setiap menit

### 7. WhatsApp Integration (whatsapp.service.js)
- ✅ Send text message via Meta API
- ✅ Send template message
- ✅ Get message status
- ✅ Create template in Meta
- ✅ Get template list

### 8. Dashboard Analytics (dashboard.service.js)
- ✅ Overall statistics (campaigns, contacts, messages)
- ✅ Delivery rate calculation
- ✅ Campaign metrics breakdown
- ✅ 7-day message trends

## 🔧 Configuration

### Environment Variables (.env)
```env
# Server
NODE_ENV=development
PORT=5000
API_BASE_URL=http://localhost:5000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/whatsapp_blast_upj

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRY=8h

# Meta WhatsApp
META_WHATSAPP_API_VERSION=v18.0
META_WHATSAPP_BASE_URL=https://graph.facebook.com

# CORS
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=60

# File Upload
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads

# Logging
LOG_LEVEL=info
```

## 📡 API Endpoints Summary

```
Authentication:
  POST   /api/v1/auth/login           - Login
  POST   /api/v1/auth/logout          - Logout
  POST   /api/v1/auth/refresh         - Refresh token
  GET    /api/v1/auth/me              - Get current user

Campaigns:
  POST   /api/v1/campaigns            - Create campaign
  GET    /api/v1/campaigns            - List campaigns
  GET    /api/v1/campaigns/:id        - Get campaign detail
  PATCH  /api/v1/campaigns/:id        - Update campaign
  POST   /api/v1/campaigns/:id/start  - Start campaign
  POST   /api/v1/campaigns/:id/pause  - Pause campaign
  POST   /api/v1/campaigns/:id/resume - Resume campaign
  DELETE /api/v1/campaigns/:id        - Delete campaign

Templates:
  POST   /api/v1/templates            - Create template
  GET    /api/v1/templates            - List templates
  GET    /api/v1/templates/:id        - Get template detail
  PATCH  /api/v1/templates/:id        - Update template
  POST   /api/v1/templates/:id/approve - Approve template
  POST   /api/v1/templates/:id/reject - Reject template
  DELETE /api/v1/templates/:id        - Delete template

Contacts:
  POST   /api/v1/contacts/groups      - Create group
  GET    /api/v1/contacts/groups      - List groups
  GET    /api/v1/contacts/groups/:id  - Get group detail
  DELETE /api/v1/contacts/groups/:id  - Delete group
  POST   /api/v1/contacts/import      - Import contacts
  POST   /api/v1/contacts/add-to-campaign - Add to campaign
  GET    /api/v1/contacts             - List contacts

Messages:
  GET    /api/v1/messages             - Get message logs
  GET    /api/v1/messages/campaign/:id/stats - Campaign stats
  GET    /api/v1/messages/queue/stats - Queue stats

Dashboard:
  GET    /api/v1/dashboard/stats      - Overall stats
  GET    /api/v1/dashboard/campaign/:id/metrics - Campaign metrics
  GET    /api/v1/dashboard/campaign/:id/trends - Message trends
```

## 🔐 Security Features

1. **JWT Authentication**
   - Token expiry: 8 hours
   - Stored in Authorization header
   - Verified on every protected route

2. **Password Security**
   - bcrypt hashing (10 salt rounds)
   - Never stored in plain text
   - Compared securely

3. **Rate Limiting**
   - 60 messages per minute per campaign
   - Redis-based counter
   - Automatic retry logic

4. **Input Validation**
   - Joi schema validation
   - Phone number format validation
   - Email validation

5. **Error Handling**
   - Global error middleware
   - Standardized error responses
   - No sensitive data exposure

## 📊 Logging

Winston logger configured untuk:
- **Development**: Console output (colorized)
- **Production**: File output (combined.log, error.log)
- **Format**: JSON dengan timestamp
- **Levels**: info, warn, error, debug

## 🐳 Docker Deployment

```bash
# Build image
docker build -t whatsapp-blast-api .

# Run with compose
docker-compose up -d

# Database migration
docker exec whatsapp_blast_api npm run prisma:migrate

# Seed database
docker exec whatsapp_blast_api npm run seed
```

## 🔄 Queue System Details

**Bull Queue** configuration:
- Redis storage
- 5 max attempts per job
- Exponential backoff:
  - 2s → 4s → 8s → ...
- Job completed removal
- Worker pattern matching

**Rate Limiter**:
- Redis key: `ratelimit:{campaignId}`
- Window: 60 seconds
- Max: 60 messages
- Auto-expire after window

## 📈 Performance

- Async message processing
- Database connection pooling
- Redis caching
- Pagination (default 10 items/page)
- Index optimization

## 🛠️ Development

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Run migrations
npm run prisma:migrate

# Seed database
npm run seed

# Start dev server
npm run dev

# Prisma Studio (visual DB editor)
npm run prisma:studio
```

## 📝 Database Migrations

```bash
# Create new migration
npx prisma migrate dev --name migration_name

# View schema
npm run prisma:studio

# Generate Prisma client
npm run prisma:generate
```

---

**Architecture**: Clean Architecture dengan separation of concerns  
**Pattern**: MVC + Service Layer + Repository  
**Principle**: DRY, SOLID, Single Responsibility  
**Last Updated**: April 2024
