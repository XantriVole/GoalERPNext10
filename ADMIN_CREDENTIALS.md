# Admin Login Credentials

## Default Admin Account

**Username:** admin  
**Password:** admin123

## User Management Features

### Admin Capabilities:
- ✅ Create new users with specific roles
- ✅ View all user profiles and activity logs
- ✅ Change user roles dynamically
- ✅ Deactivate/Delete users
- ✅ View and manage permissions system
- ✅ Initialize default role permissions

### Available Roles:
1. **Admin** - Full system access with all permissions
2. **Project Manager** - Manage projects, view reports, handle purchases
3. **Inventory Manager** - Handle inventory, items, stock movements
4. **Dispatcher** - Manage concrete orders and dispatches
5. **Driver** - View assigned concrete deliveries
6. **Supplier** - View purchases and inventory
7. **Accountant** - Financial reports, payroll, purchasing approvals

### Permission System:
- 29 granular permissions across all modules
- Role-based access control (RBAC)
- Permission checks on API endpoints
- Activity logging for audit trails

### User Profile Pages:
- View user information and permissions
- Edit profile details (admin or self)
- Track user activity history
- See role-specific capabilities

## How to Use:

1. **Login**: Navigate to `/login` or root `/` 
2. **User Management**: Click "User Management" in sidebar
3. **Create User**: Click "Create User" button
4. **View Profile**: Click "View" on any user
5. **Change Role**: Use dropdown in user table (admin only)

## API Endpoints:

- `POST /api/auth/register` - Create new user
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user profile
- `PATCH /api/users/:id` - Update user
- `PATCH /api/users/:id/role` - Change user role (admin only)
- `DELETE /api/users/:id` - Delete user (admin only)
- `GET /api/permissions` - List all permissions
- `GET /api/permissions/role/:role` - Get permissions for role
- `GET /api/activity-logs` - View activity logs
- `POST /api/permissions/initialize` - Initialize permission system
