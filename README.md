# Construction ERP System | نظام إدارة البناء المتكامل

A comprehensive ERP system for construction companies with advanced user management, role-based permissions, and full bilingual support (Arabic/English).

## ✨ Features

### 🔐 Authentication & User Management
- **Secure Login System** - Session-based authentication with bcrypt password hashing
- **User Profile Management** - Complete profile pages with edit capabilities
- **Role-Based Access Control (RBAC)** - 7 predefined roles with granular permissions
- **Activity Logging** - Track all user actions with IP addresses and timestamps
- **Admin Dashboard** - Create, edit, delete users and manage permissions

### 👥 User Roles
1. **Admin** - Full system access (all 29 permissions)
2. **Project Manager** - Manage projects, reports, and purchases
3. **Inventory Manager** - Handle inventory, stock, and items
4. **Dispatcher** - Manage concrete orders and deliveries
5. **Driver** - View assigned deliveries
6. **Supplier** - View purchases and inventory
7. **Accountant** - Financial reports, payroll, and approvals

### 📊 Core Modules
- **Projects Management** - Track construction projects with status, budget, and timeline
- **Inventory Control** - Manage materials, stock movements, and warehouses
- **Purchase Management** - Handle purchase orders and supplier relations
- **Concrete Module** - Ready-mix concrete orders and batch tracking
- **Fleet Management** - Truck tracking and dispatch
- **HR & Payroll** - Employee management, attendance, and payroll
- **Reports & Analytics** - Comprehensive reporting system

### 🌍 Bilingual Support
- Full Arabic and English support with RTL layout
- Translatable interface for all modules
- Arabic names for entities (projects, items, etc.)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or Bun
- SQLite (included with better-sqlite3)

### Installation

```bash
# Clone the repository
git clone https://github.com/IloriZethx/GoalERPNext7.git
cd GoalERPNext7

# Install dependencies
npm install

# Initialize database with sample data
npx tsx server/init-all-tables.ts

# Start development server
npm run dev
```

### Default Admin Credentials
```
Username: admin
Password: admin123
```

## 📚 Project Structure

```
GoalERPNext7/
├── client/                    # Frontend React application
│   └── src/
│       ├── components/        # Reusable UI components
│       ├── contexts/          # React contexts (Auth, Theme, Language)
│       ├── pages/             # Application pages
│       │   ├── Login.tsx      # Login page
│       │   ├── UserManagement.tsx
│       │   ├── UserProfile.tsx
│       │   ├── Projects.tsx
│       │   └── ...
│       └── lib/               # Utilities and configurations
├── server/                    # Backend Express server
│   ├── auth.ts               # Authentication logic
│   ├── permissions.ts        # Permission definitions
│   ├── routes.ts             # API routes
│   ├── routes-permissions.ts # User management routes
│   ├── storage.ts            # Database operations
│   └── init-all-tables.ts    # Database initialization
├── shared/                    # Shared types and schemas
│   └── schema.ts             # Database schema definitions
└── local.db                  # SQLite database (auto-created)
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Create new user (admin only)
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user info

### User Management
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user profile
- `PATCH /api/users/:id` - Update user profile
- `PATCH /api/users/:id/role` - Change user role (admin only)
- `DELETE /api/users/:id` - Delete user (admin only)

### Permissions
- `GET /api/permissions` - List all permissions
- `GET /api/permissions/role/:role` - Get permissions for role
- `GET /api/permissions/me` - Get current user's permissions
- `POST /api/permissions/initialize` - Initialize default permissions

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PATCH /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Activity Logs
- `GET /api/activity-logs` - Get all activity logs (admin only)
- `GET /api/activity-logs/me` - Get current user's activity logs

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Wouter** for client-side routing
- **TanStack Query** for data fetching
- **Tailwind CSS** for styling
- **Shadcn UI** component library
- **Framer Motion** for animations

### Backend
- **Express.js** with TypeScript
- **SQLite** with better-sqlite3
- **Drizzle ORM** for database operations
- **Passport.js** for authentication
- **Bcrypt** for password hashing
- **Express Session** for session management

### Development Tools
- **Vite** for fast development
- **TypeScript** for type safety
- **PM2** for process management

## 🔒 Security Features

- **Password Hashing** - Bcrypt with salt rounds
- **Session Management** - Secure HTTP-only cookies
- **CSRF Protection** - Session-based authentication
- **Role-Based Access Control** - Granular permission system
- **Activity Logging** - Audit trail for all actions
- **Input Validation** - Zod schema validation

## 📱 Screenshots

### Login Page
Beautiful login interface with admin credentials displayed for easy access.

### User Management
Complete user management dashboard with:
- Create new users with role assignment
- View user profiles and permissions
- Change roles dynamically
- Track user activity
- Delete/deactivate users

### Projects Dashboard
Project listing with:
- Status badges (planning, active, completed)
- Budget tracking
- Client information
- Manager assignment
- Bilingual project names

## 🌐 Deployment

The application uses Cloudflare Workers for deployment:

```bash
# Build the application
npm run build

# Deploy to production
# (Configure wrangler.toml with your Cloudflare settings)
```

## 📄 License

MIT License

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues or questions, please create an issue on GitHub.

---

Built with ❤️ using modern web technologies