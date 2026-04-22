# WhatsApp Blast UPJ - Backend API

Backend REST API untuk sistem WhatsApp Blast UPJ dengan fitur campaign management, message queue, dan rate limiting.

## 🏗️ Struktur Folder

```
backend/
├── src/
│   ├── config/              # Configuration files (database, redis, env)
│   ├── routes/              # API endpoints
│   ├── controllers/         # Request handlers
│   ├── services/            # Business logic
│   ├── middleware/          # Express middlewares
│   ├── queues/              # Bull queue processors
│   ├── constants/           # Application constants
│   ├── utils/               # Helper utilities
│   ├── app.js               # Express app setup
│   └── index.js             # Entry point
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── seed.js              # Database seeding
├── docker-compose.yml       # Docker setup
├── package.json             # Dependencies
├── .env.example             # Environment template
└── README.md               # This file
```

## 📦 Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Database**: PostgreSQL + Prisma ORM
- **Cache/Queue**: Redis + Bull
- **Authentication**: JWT + bcrypt
- **File Upload**: Multer
- **External API**: Meta WhatsApp Cloud API
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting

## 🚀 Setup & Running

### Prerequisites
- Node.js 18+
- PostgreSQL 13+
- Redis 6+
- Npm or Yarn

### Installation

1. **Copy environment file**:
```bash
cp .env.example .env
```

2. **Edit `.env` dengan konfigurasi Anda**:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/whatsapp_blast_upj
REDIS_HOST=localhost
JWT_SECRET=your-secret-key-here
```

3. **Install dependencies**:
```bash
npm install
```

4. **Setup database**:
```bash
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

5. **Start development server**:
```bash
npm run dev
```

Server akan berjalan di http://localhost:5000

### Docker Setup

```bash
docker-compose up -d
```

## 📚 API Documentation

### Authentication

#### Login
```
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "...",
      "username": "admin",
      "email": "admin@upj.com",
      "fullName": "Administrator",
      "role": "admin"
    }
  }
}
```

#### Get Current User
```
GET /api/v1/auth/me
Authorization: Bearer {token}
```

### Campaigns

#### Create Campaign
```
POST /api/v1/campaigns
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Campaign Maba 2024",
  "description": "Welcome campaign for new students",
  "templateId": "template-id-here",
  "startTime": "2024-04-15T10:00:00Z",
  "templateVars": {
    "program": "Teknik Informatika"
  }
}
```

#### Get All Campaigns
```
GET /api/v1/campaigns?page=1&limit=10&status=running&search=campaign
Authorization: Bearer {token}
```

#### Start Campaign
```
POST /api/v1/campaigns/{id}/start
Authorization: Bearer {token}
```

#### Pause Campaign
```
POST /api/v1/campaigns/{id}/pause
Authorization: Bearer {token}
```

#### Resume Campaign
```
POST /api/v1/campaigns/{id}/resume
Authorization: Bearer {token}
```

### Templates

#### Create Template
```
POST /api/v1/templates
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Template Selamat Datang",
  "body": "Halo {{nama}}, selamat datang di UPJ!",
  "headerText": "Penerimaan Mahasiswa Baru",
  "footerText": "UPJ 2024"
}
```

#### Get Templates
```
GET /api/v1/templates?page=1&limit=10&status=approved
Authorization: Bearer {token}
```

#### Approve Template
```
POST /api/v1/templates/{id}/approve
Authorization: Bearer {token}
```

### Contacts

#### Create Contact Group
```
POST /api/v1/contacts/groups
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Maba 2024 Batch 1",
  "campaignId": "campaign-id-optional"
}
```

#### Import Contacts
```
POST /api/v1/contacts/import
Authorization: Bearer {token}
Content-Type: application/json

{
  "groupId": "group-id-here",
  "contacts": [
    {
      "phoneNumber": "62812345678",
      "name": "John Doe",
      "email": "john@example.com",
      "program": "Teknik Informatika"
    },
    {
      "phoneNumber": "62812345679",
      "name": "Jane Smith",
      "program": "Manajemen"
    }
  ]
}
```

#### Add Contacts to Campaign
```
POST /api/v1/contacts/add-to-campaign
Authorization: Bearer {token}
Content-Type: application/json

{
  "campaignId": "campaign-id",
  "contactGroupId": "group-id"
}
```

### Messages & Monitoring

#### Get Message Logs
```
GET /api/v1/messages?page=1&limit=20&campaignId={id}&status=delivered
Authorization: Bearer {token}
```

#### Get Campaign Message Stats
```
GET /api/v1/messages/campaign/{campaignId}/stats
Authorization: Bearer {token}
```

#### Get Queue Stats
```
GET /api/v1/messages/queue/stats
Authorization: Bearer {token}
```

### Dashboard

#### Get Dashboard Stats
```
GET /api/v1/dashboard/stats
Authorization: Bearer {token}

Response:
{
  "campaigns": {
    "total": 10,
    "active": 2
  },
  "contacts": {
    "total": 5000
  },
  "messages": {
    "sent": 3000,
    "delivered": 2900,
    "read": 2500,
    "failed": 100,
    "pending": 500,
    "total": 3000
  },
  "metrics": {
    "deliveryRate": 96.67
  }
}
```

#### Get Campaign Metrics
```
GET /api/v1/dashboard/campaign/{campaignId}/metrics
Authorization: Bearer {token}
```

#### Get Message Trends
```
GET /api/v1/dashboard/campaign/{campaignId}/trends?days=7
Authorization: Bearer {token}
```

## 🔐 Keamanan

- **JWT Token**: Expires dalam 8 jam
- **Password Hashing**: bcrypt dengan 10 salt rounds
- **Rate Limiting**: 60 pesan per menit per campaign
- **CORS**: Configured untuk frontend origin
- **Helmet**: Security headers
- **Input Validation**: Joi schema validation

## 📋 Default Admin User

Setelah menjalankan `npm run seed`:

- **Username**: `admin`
- **Password**: `admin123`
- **Email**: `admin@upj.com`

⚠️ Ubah password ini di production!

## 🔄 Message Queue System

System uses **Bull Queue** dengan Redis untuk:
- Memproses pesan secara async
- Automatic retry dengan exponential backoff
- Rate limiting (60 msg/min)
- Job persistence
- Real-time status tracking

Job retry delays:
- Attempt 1: Immediate
- Attempt 2: 2 detik
- Attempt 3: ...exponential backoff
- Max 5 attempts

## 📊 Database Schema

### Users
- id, username, password, email, fullName, role, isActive, createdAt, updatedAt

### Campaigns
- id, name, description, templateId, status, startTime, endTime, totalContacts, sentCount, deliveredCount, readCount, failedCount, createdBy, createdAt, updatedAt

### Templates
- id, name, body, headerText, footerText, metaTemplateId, status, rejectionReason, createdBy, createdAt, updatedAt

### Contacts
- id, phoneNumber, name, email, program, groupId, createdAt

### ContactGroups
- id, name, campaignId, totalCount, importedAt

### MessageLogs
- id, campaignId, contactId, metaMessageId, message, status, errorMessage, sentAt, deliveredAt, readAt, failedAt, createdAt, updatedAt

## 🐛 Error Handling

API returns standardized error responses:

```json
{
  "success": false,
  "message": "Error message",
  "errors": null,
  "timestamp": "2024-04-15T10:30:00Z"
}
```

Status codes:
- 200: Success
- 201: Created
- 400: Bad Request (validation error)
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Server Error

## 📝 Logging

Logs disimpan di:
- `logs/combined.log`: Semua logs
- `logs/error.log`: Error logs only

Format: JSON dengan timestamp, level, service name

## 🔗 Integration dengan Frontend

Frontend berkomunikasi via:
- Base URL: `http://localhost:5000/api/v1`
- Header: `Authorization: Bearer {token}`
- Content-Type: `application/json`

## 📞 Support

Untuk pertanyaan atau issues, hubungi tim development UPJ.

---

**Last Updated**: April 2024
**Version**: 1.0.0
