import { pool } from "./db";
import Database from 'better-sqlite3';
import { PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from "./permissions";
import bcrypt from "bcryptjs";

async function initAllTables() {
  console.log("🔧 Initializing all database tables...");
  
  const db = pool as Database.Database;

  try {
    // Create users table
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT,
        role TEXT NOT NULL DEFAULT 'project_manager',
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create permissions table
    db.exec(`
      CREATE TABLE IF NOT EXISTS permissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        module TEXT NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create role_permissions table
    db.exec(`
      CREATE TABLE IF NOT EXISTS role_permissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role TEXT NOT NULL,
        permission_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
      )
    `);

    // Create activity_logs table
    db.exec(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        action TEXT NOT NULL,
        module TEXT NOT NULL,
        details TEXT,
        ip_address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // Create projects table
    db.exec(`
      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        name_ar TEXT,
        description TEXT,
        location TEXT NOT NULL,
        client_name TEXT NOT NULL,
        client_phone TEXT,
        start_date DATETIME NOT NULL,
        end_date DATETIME,
        budget REAL,
        actual_cost REAL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'planning',
        manager_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (manager_id) REFERENCES users(id)
      )
    `);

    // Create tasks table
    db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        title_ar TEXT,
        description TEXT,
        assigned_to INTEGER,
        status TEXT NOT NULL DEFAULT 'pending',
        priority INTEGER NOT NULL DEFAULT 3,
        due_date DATETIME,
        completed_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (assigned_to) REFERENCES users(id)
      )
    `);

    // Create suppliers table
    db.exec(`
      CREATE TABLE IF NOT EXISTS suppliers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        name_ar TEXT,
        contact_person TEXT,
        phone TEXT NOT NULL,
        email TEXT,
        address TEXT,
        tax_id TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create items table
    db.exec(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        name_ar TEXT,
        sku TEXT UNIQUE,
        category TEXT NOT NULL,
        unit TEXT NOT NULL,
        unit_price REAL,
        description TEXT,
        reorder_level INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("✅ All tables created successfully");

    // Insert admin user if doesn't exist
    const existingAdmin = db.prepare("SELECT * FROM users WHERE username = 'admin'").get();
    
    if (!existingAdmin) {
      const hashedAdminPass = await bcrypt.hash("admin123", 10);
      db.prepare(`
        INSERT INTO users (username, password, full_name, email, phone, role)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run("admin", hashedAdminPass, "System Administrator", "admin@construction.com", "+966501234567", "admin");
      
      console.log("✅ Admin user created (username: admin, password: admin123)");
    } else {
      console.log("ℹ️  Admin user already exists");
    }

    // Insert all permissions
    const permissionsList = Object.values(PERMISSIONS);
    const permissionMap = new Map<string, number>();

    for (const permName of permissionsList) {
      const [module, ...actionParts] = permName.split('_');
      
      try {
        const result = db.prepare(`
          INSERT OR IGNORE INTO permissions (name, module, description)
          VALUES (?, ?, ?)
        `).run(
          permName,
          module,
          `Permission to ${actionParts.join(' ')} ${module}`
        );
        
        const permission = db.prepare("SELECT id FROM permissions WHERE name = ?").get(permName) as any;
        if (permission) {
          permissionMap.set(permName, permission.id);
        }
      } catch (error) {
        console.log(`Permission ${permName} might already exist`);
      }
    }

    console.log(`✅ ${permissionMap.size} permissions created`);

    // Assign permissions to roles
    let assignmentCount = 0;
    for (const [role, perms] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
      for (const permName of perms) {
        const permId = permissionMap.get(permName);
        if (permId) {
          try {
            db.prepare(`
              INSERT OR IGNORE INTO role_permissions (role, permission_id)
              VALUES (?, ?)
            `).run(role, permId);
            assignmentCount++;
          } catch (error) {
            // Assignment might already exist
          }
        }
      }
    }

    console.log(`✅ ${assignmentCount} role-permission assignments created`);

    // Insert sample data
    const projectCount = db.prepare("SELECT COUNT(*) as count FROM projects").get() as any;
    
    if (projectCount.count === 0) {
      console.log("📊 Inserting sample data...");
      
      // Sample projects
      db.prepare(`
        INSERT INTO projects (name, name_ar, description, location, client_name, start_date, status, manager_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        "Downtown Tower Construction",
        "برج وسط المدينة",
        "30-story residential tower",
        "Riyadh Downtown",
        "Al-Noor Development",
        "2025-01-01",
        "active",
        1
      );

      db.prepare(`
        INSERT INTO projects (name, name_ar, description, location, client_name, start_date, status, manager_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        "Airport Extension",
        "توسعة المطار",
        "Terminal expansion project",
        "King Khalid Airport",
        "Saudi Infrastructure",
        "2025-02-01",
        "planning",
        1
      );

      console.log("✅ Sample projects created");
    }

    console.log("✅ Database initialization completed successfully!");
    console.log("\n📝 Admin credentials:");
    console.log("   Username: admin");
    console.log("   Password: admin123");

  } catch (error) {
    console.error("❌ Initialization failed:", error);
    throw error;
  }
}

initAllTables()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .then(() => {
    process.exit(0);
  });
