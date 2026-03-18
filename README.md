# 🏠 PropFix – Property Maintenance Ticketing System

A production-quality full-stack SaaS application for managing property maintenance tickets. Built with the MERN stack (MongoDB, Express, React, Node.js).

---

## ✨ Features

### Role-Based Access Control
| Feature | Tenant | Manager | Contractor |
|---|---|---|---|
| Create tickets | ✅ | ✅ | ❌ |
| Upload photos | ✅ | ✅ | ✅ |
| View own tickets | ✅ | — | — |
| View all tickets | ❌ | ✅ | — |
| View assigned tickets | ❌ | — | ✅ |
| Assign contractors | ❌ | ✅ | ❌ |
| Change priority | ❌ | ✅ | ❌ |
| Update status | ❌ | ✅ | ✅ |
| Analytics dashboard | ❌ | ✅ | ❌ |
| Manage properties | ❌ | ✅ | ❌ |
| Manage users | ❌ | ✅ | ❌ |

### Core Capabilities
- **JWT Authentication** — Secure login with bcrypt password hashing
- **Image Uploads** — Drag & drop via Cloudinary (5 images per ticket)
- **Ticket Timeline** — Full audit trail of every status change
- **Comments** — Thread-based comments with internal notes for staff
- **Analytics** — Charts for status & priority distribution
- **Advanced Filters** — Filter by status, priority, property, and search
- **Pagination** — Server-side pagination for all list views
- **Responsive** — Mobile-first design, works on all screen sizes
- **Docker Ready** — Full containerization with docker-compose

---

## 🗂️ Project Structure

```
propfix/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── cloudinary.js      # Multer + Cloudinary setup
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── ticketController.js
│   │   ├── propertyController.js
│   │   ├── userController.js
│   │   └── commentController.js
│   ├── middlewares/
│   │   ├── auth.js            # JWT protect + restrictTo
│   │   ├── errorHandler.js    # Global error handler
│   │   └── notFound.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Property.js
│   │   ├── Ticket.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── ticketRoutes.js
│   │   ├── propertyRoutes.js
│   │   ├── userRoutes.js
│   │   └── commentRoutes.js
│   ├── utils/
│   │   ├── AppError.js        # Custom error class
│   │   ├── apiResponse.js     # Standard response helpers
│   │   └── logger.js          # Winston logger
│   ├── seed.js                # Database seeder
│   ├── server.js              # Express app entry point
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/        # Shared UI components
│   │   │   └── tickets/       # Ticket-specific components
│   │   ├── hooks/
│   │   │   └── useQueries.js  # React Query hooks
│   │   ├── layouts/
│   │   │   ├── AuthLayout.jsx
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── auth/          # Login, Signup
│   │   │   ├── tenant/        # Tenant dashboard + create ticket
│   │   │   ├── manager/       # Manager dashboard, properties, users
│   │   │   ├── contractor/    # Contractor dashboard
│   │   │   └── tickets/       # Ticket list + detail
│   │   ├── services/
│   │   │   └── api.js         # Axios instance + all API calls
│   │   ├── store/
│   │   │   └── authStore.js   # Zustand auth store (persisted)
│   │   └── utils/
│   │       └── helpers.js     # Formatters, constants
│   ├── nginx.conf             # Nginx config for production
│   └── Dockerfile
└── docker-compose.yml
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+ (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

Required variables:
```env
MONGO_URI=mongodb://localhost:27017/propfix
JWT_SECRET=your_secret_min_32_chars
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> 💡 **Cloudinary** is free for development. Sign up at [cloudinary.com](https://cloudinary.com) and get your credentials from the dashboard.

### 3. Seed the Database

```bash
cd backend
node seed.js
```

This creates demo accounts:
| Role | Email | Password |
|---|---|---|
| Manager | manager@propfix.dev | password123 |
| Tenant | tenant@propfix.dev | password123 |
| Contractor | contractor@propfix.dev | password123 |

### 4. Run Development Servers

**Terminal 1 – Backend:**
```bash
cd backend
npm run dev
# API running at http://localhost:5000
```

**Terminal 2 – Frontend:**
```bash
cd frontend
npm run dev
# App running at http://localhost:5173
```

---

## 🐳 Docker Deployment

### Using Docker Compose

```bash
# Copy and configure environment
cp backend/.env.example .env

# Edit .env with production values
nano .env

# Build and start all services
docker-compose up -d --build

# Check logs
docker-compose logs -f

# Seed the database (first run)
docker-compose exec backend node seed.js
```

Services:
- **Frontend**: http://localhost (port 80)
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

### Stop services
```bash
docker-compose down

# Remove volumes too
docker-compose down -v
```

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Private | Get current user |
| PATCH | `/api/auth/me` | Private | Update profile |
| PATCH | `/api/auth/change-password` | Private | Change password |

### Tickets

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/tickets` | Private | Get tickets (role-filtered) |
| POST | `/api/tickets` | Tenant/Manager | Create ticket |
| GET | `/api/tickets/analytics` | Manager | Get analytics data |
| GET | `/api/tickets/:id` | Private | Get single ticket |
| PATCH | `/api/tickets/:id` | Private | Update ticket |
| DELETE | `/api/tickets/:id` | Manager | Delete ticket |

**Query params for GET /tickets:**
- `status` — open | in_progress | resolved | closed | on_hold
- `priority` — low | medium | high | urgent
- `category` — plumbing | electrical | hvac | structural | ...
- `propertyId` — filter by property (manager only)
- `search` — full-text search on title/description
- `page`, `limit` — pagination
- `sortBy`, `sortOrder` — sorting

### Properties

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/properties` | Private | Get properties |
| POST | `/api/properties` | Manager | Create property |
| GET | `/api/properties/:id` | Private | Get single property |
| PATCH | `/api/properties/:id` | Manager | Update property |
| POST | `/api/properties/:id/tenants` | Manager | Add tenant |
| DELETE | `/api/properties/:id/tenants/:tenantId` | Manager | Remove tenant |

### Users

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/users` | Manager | Get all users |
| GET | `/api/users/contractors` | Manager | Get contractors only |
| GET | `/api/users/:id` | Manager | Get single user |
| PATCH | `/api/users/:id` | Manager | Update user |

### Comments

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/comments/:ticketId` | Private | Get ticket comments |
| POST | `/api/comments/:ticketId` | Private | Add comment |
| DELETE | `/api/comments/:id` | Owner/Manager | Delete comment |

---

## 🔒 Security Features

- **bcrypt** password hashing (12 rounds)
- **JWT** tokens with expiry (7 days default)
- **Helmet** HTTP security headers
- **CORS** with whitelist
- **Rate limiting** — 100 req/15min global, 10 req/15min on auth routes
- **Role-based middleware** on all protected routes
- **Input validation** via Mongoose schema validators
- **Error normalization** — never exposes stack traces in production
- **Non-root Docker** user

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | TailwindCSS 3 |
| State | Zustand (persisted) |
| Data fetching | TanStack React Query v5 |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| HTTP | Axios |
| Routing | React Router v6 |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Images | Cloudinary + Multer |
| Logging | Winston |
| Runtime | Docker + Nginx |

---

## 🧑‍💻 Development Tips

### Adding a new role permission
1. Add role check in `backend/middlewares/auth.js` `restrictTo()`
2. Add nav items to `frontend/src/layouts/DashboardLayout.jsx` `NAV` object
3. Add routes to `frontend/src/App.jsx`

### Adding a new ticket category
1. Add to `Ticket.js` model enum
2. Add to `CATEGORY_ICONS` in `frontend/src/utils/helpers.js`
3. Add to select options in `CreateTicketPage.jsx`

### Environment variables for production
```env
NODE_ENV=production
JWT_SECRET=<min-32-char-random-string>
MONGO_URI=<mongodb-atlas-connection-string>
CLOUDINARY_CLOUD_NAME=<your-cloud>
CLOUDINARY_API_KEY=<your-key>
CLOUDINARY_API_SECRET=<your-secret>
CLIENT_URL=https://yourdomain.com
```

---

## 📄 License

MIT — free to use, modify, and deploy.
