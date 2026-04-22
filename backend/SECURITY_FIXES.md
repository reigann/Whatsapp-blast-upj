# 🔧 Quick Security Fixes Guide

## Step 1: Generate Strong JWT Secret

```powershell
# In PowerShell, generate a secure random secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Example output:** `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f`

Then copy this and paste in `.env`:
```env
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f
```

---

## Step 2: Change Database Password

```bash
# Connect to PostgreSQL
psql -U postgres

# Change password
ALTER USER postgres WITH PASSWORD 'new_strong_password_123!@#';
```

Then update `.env`:
```env
DATABASE_URL=postgresql://postgres:new_strong_password_123!@#@localhost:5432/whatsapp_blast_upj
```

---

## Step 3: Set Production Environment

Change `.env`:
```env
NODE_ENV=production  # from 'development'
```

---

## Step 4: Reduce File Upload Limit

Change `.env`:
```env
MAX_FILE_SIZE=10485760  # from 52428800 (50MB to 10MB)
```

---

## Step 5: Enable Redis Authentication

Generate Redis password:
```powershell
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

Update `.env`:
```env
REDIS_PASSWORD=generated_password_here
```

Then restart Redis with authentication.

---

## Step 6: Add Express Rate Limiting

Create file: `src/middleware/rate-limiter.middleware.js`

```javascript
import rateLimit from 'express-rate-limit';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per window
  message: 'Too many requests to this API, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
```

Update `src/routes/auth.routes.js`:
```javascript
import { loginLimiter } from '../middleware/rate-limiter.middleware.js';

router.post('/login', loginLimiter, authController.login);
```

Update `src/app.js`:
```javascript
import { apiLimiter } from './middleware/rate-limiter.middleware.js';

// Add after CORS
app.use('/api/', apiLimiter);
```

---

## Step 7: Add Input Sanitization

```bash
npm install xss-clean
```

Update `src/app.js`:
```javascript
import mongoSanitize from 'xss-clean';

// Add after body parser
app.use(mongoSanitize());
```

---

## Step 8: Update Password Validation

Update `src/utils/validators.js`:

```javascript
export const validateLogin = (data) => {
  const schema = Joi.object({
    username: Joi.string().required(),
    password: Joi.string()
      .min(8)
      .pattern(/[A-Z]/)    // At least one uppercase
      .pattern(/[a-z]/)    // At least one lowercase
      .pattern(/[0-9]/)    // At least one number
      .pattern(/[\W_]/)    // At least one special character
      .required()
      .messages({
        'string.pattern.base': 'Password must include uppercase, lowercase, number, and special character',
        'string.min': 'Password must be at least 8 characters'
      }),
  });
  return schema.validate(data);
};
```

---

## Step 9: Disable Prisma Debug Logging in Production

Update `src/config/database.js`:

```javascript
const logLevel = process.env.NODE_ENV === 'production' ? [] : [
  {
    emit: 'event',
    level: 'query',
  },
  {
    emit: 'stdout',
    level: 'error',
  },
  {
    emit: 'stdout',
    level: 'warn',
  },
];

const prisma = new PrismaClient({
  log: logLevel,
});
```

---

## Step 10: Add Login Attempt Tracking

Create file: `src/services/login-attempt.service.js`

```javascript
import redis from '../config/redis.js';

const FAILED_LOGIN_KEY = 'failed_login:';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;

export const trackFailedLogin = async (username) => {
  const key = `${FAILED_LOGIN_KEY}${username}`;
  const attempts = await redis.incr(key);
  
  if (attempts === 1) {
    await redis.expire(key, LOCKOUT_MINUTES * 60);
  }
  
  return attempts >= MAX_ATTEMPTS;
};

export const getFailedLoginAttempts = async (username) => {
  const key = `${FAILED_LOGIN_KEY}${username}`;
  const attempts = await redis.get(key);
  return parseInt(attempts) || 0;
};

export const clearFailedLogin = async (username) => {
  const key = `${FAILED_LOGIN_KEY}${username}`;
  await redis.del(key);
};
```

Update `src/services/auth.service.js`:

```javascript
import { trackFailedLogin, getFailedLoginAttempts, clearFailedLogin } from './login-attempt.service.js';

export const login = async (username, password) => {
  try {
    // Check if account is locked
    const failedAttempts = await getFailedLoginAttempts(username);
    if (failedAttempts >= 5) {
      const error = new Error('Account locked. Try again in 30 minutes.');
      error.statusCode = 429;
      throw error;
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      await trackFailedLogin(username);
      const error = new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
      error.statusCode = 401;
      throw error;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      await trackFailedLogin(username);
      const error = new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
      error.statusCode = 401;
      throw error;
    }

    // Clear failed attempts on successful login
    await clearFailedLogin(username);

    // ... rest of login logic
  } catch (error) {
    logger.error('Login error:', error);
    throw error;
  }
};
```

---

## Verification Checklist

After making changes, test with:

```powershell
# Test health endpoint
(Invoke-WebRequest -Uri http://localhost:5000/api/v1/health -UseBasicParsing).Content

# Test login with new requirements
$body = @{
  username = "admin"
  password = "NewPassword123!@#"  # Now requires complexity
} | ConvertTo-Json

(Invoke-WebRequest -Uri http://localhost:5000/api/v1/auth/login -Method POST -Body $body -ContentType "application/json" -UseBasicParsing).Content
```

---

**Priority:** Complete all 10 steps before production deployment!
