import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("civic_agent.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS complaints (
    id TEXT PRIMARY KEY,
    timestamp INTEGER,
    type TEXT,
    content TEXT,
    imageUrl TEXT,
    audioUrl TEXT,
    lat REAL,
    lng REAL,
    address TEXT,
    category TEXT,
    department TEXT,
    priority TEXT,
    status TEXT,
    summary TEXT,
    problemDetected TEXT,
    solution TEXT,
    aiReasoning TEXT,
    supportCount INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    points INTEGER DEFAULT 0,
    avatar TEXT,
    totalReports INTEGER DEFAULT 0,
    verifiedReports INTEGER DEFAULT 0,
    impactScore REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS redemptions (
    id TEXT PRIMARY KEY,
    userId TEXT,
    itemId TEXT,
    timestamp INTEGER,
    cost INTEGER,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS user_badges (
    userId TEXT,
    badgeId TEXT,
    name TEXT,
    icon TEXT,
    description TEXT,
    PRIMARY KEY(userId, badgeId),
    FOREIGN KEY(userId) REFERENCES users(id)
  );
`);

// Seed initial contributors if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const seedUsers = [
    { id: 'u1', name: 'Sarah Jenkins', points: 2450, avatar: 'https://picsum.photos/seed/sarah/100/100', totalReports: 45, verifiedReports: 42, impactScore: 850 },
    { id: 'u2', name: 'Michael Chen', points: 1820, avatar: 'https://picsum.photos/seed/michael/100/100', totalReports: 32, verifiedReports: 30, impactScore: 620 },
    { id: 'u3', name: 'Priya Sharma', points: 1540, avatar: 'https://picsum.photos/seed/priya/100/100', totalReports: 28, verifiedReports: 25, impactScore: 510 },
    { id: 'u4', name: 'David Miller', points: 980, avatar: 'https://picsum.photos/seed/david/100/100', totalReports: 15, verifiedReports: 14, impactScore: 320 },
    { id: 'u5', name: 'Elena Rodriguez', points: 720, avatar: 'https://picsum.photos/seed/elena/100/100', totalReports: 12, verifiedReports: 10, impactScore: 240 },
  ];

  const insertUser = db.prepare("INSERT INTO users (id, name, points, avatar, totalReports, verifiedReports, impactScore) VALUES (?, ?, ?, ?, ?, ?, ?)");
  seedUsers.forEach(u => insertUser.run(u.id, u.name, u.points, u.avatar, u.totalReports, u.verifiedReports, u.impactScore));
  
  // Seed some badges
  const insertBadge = db.prepare("INSERT INTO user_badges (userId, badgeId, name, icon, description) VALUES (?, ?, ?, ?, ?)");
  insertBadge.run('u1', 'b1', 'City Guardian', '🛡️', 'First verified report submitted.');
  insertBadge.run('u1', 'b2', 'Neighborhood Watcher', '👁️', '5 reports submitted in one month.');
  insertBadge.run('u1', 'b3', 'Urban Hero', '🦸', '10 verified high-priority reports.');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/complaints", (req, res) => {
    try {
      const complaints = db.prepare("SELECT * FROM complaints ORDER BY timestamp DESC").all();
      const formattedComplaints = complaints.map((c: any) => ({
        ...c,
        location: c.lat ? { lat: c.lat, lng: c.lng, address: c.address } : undefined
      }));
      res.json(formattedComplaints);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      res.status(500).json({ error: "Failed to fetch complaints" });
    }
  });

  app.post("/api/complaints", (req, res) => {
    try {
      const c = req.body;
      const stmt = db.prepare(`
        INSERT INTO complaints (
          id, timestamp, type, content, imageUrl, audioUrl, 
          lat, lng, address, category, department, priority, 
          status, summary, problemDetected, solution, aiReasoning
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        c.id,
        c.timestamp,
        c.type,
        c.content,
        c.imageUrl || null,
        c.audioUrl || null,
        c.location?.lat || null,
        c.location?.lng || null,
        c.location?.address || null,
        c.category,
        c.department,
        c.priority,
        c.status,
        c.summary,
        c.problemDetected || null,
        c.solution,
        c.aiReasoning
      );

      // Update user stats (assuming a default user 'me' for now)
      const userId = 'me';
      const userExists = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
      if (!userExists) {
        db.prepare("INSERT INTO users (id, name, points, avatar) VALUES (?, ?, ?, ?)").run(userId, 'Citizen User', 0, 'https://picsum.photos/seed/me/100/100');
      }

      let earnedPoints = 20;
      if (c.priority === 'high') earnedPoints += 30;
      if (c.priority === 'medium') earnedPoints += 10;

      db.prepare(`
        UPDATE users 
        SET points = points + ?, 
            totalReports = totalReports + 1, 
            verifiedReports = verifiedReports + 1,
            impactScore = impactScore + ?
        WHERE id = ?
      `).run(earnedPoints, earnedPoints / 2, userId);

      res.status(201).json({ success: true, earnedPoints });
    } catch (error) {
      console.error("Error saving complaint:", error);
      res.status(500).json({ error: "Failed to save complaint" });
    }
  });

  app.post("/api/complaints/:id/support", (req, res) => {
    try {
      const { id } = req.params;
      const userId = 'me'; // Default user

      const transaction = db.transaction(() => {
        // Increment support count on complaint
        db.prepare("UPDATE complaints SET supportCount = supportCount + 1 WHERE id = ?").run(id);
        
        // Award points to the supporter
        const earnedPoints = 10;
        db.prepare(`
          UPDATE users 
          SET points = points + ?, 
              impactScore = impactScore + ?
          WHERE id = ?
        `).run(earnedPoints, earnedPoints / 2, userId);
      });

      transaction();
      res.json({ success: true, earnedPoints: 10 });
    } catch (error) {
      console.error("Error supporting complaint:", error);
      res.status(500).json({ error: "Failed to support complaint" });
    }
  });

  app.get("/api/users/:id", (req, res) => {
    try {
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id) as any;
      if (!user) return res.status(404).json({ error: "User not found" });
      
      const badges = db.prepare("SELECT * FROM user_badges WHERE userId = ?").all(req.params.id);
      const redemptions = db.prepare("SELECT * FROM redemptions WHERE userId = ?").all(req.params.id);
      
      res.json({
        ...user,
        badges,
        redemptionHistory: redemptions
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.get("/api/leaderboard", (req, res) => {
    try {
      const users = db.prepare("SELECT * FROM users ORDER BY points DESC LIMIT 10").all();
      const usersWithBadges = users.map((u: any) => ({
        ...u,
        badges: db.prepare("SELECT * FROM user_badges WHERE userId = ?").all(u.id)
      }));
      res.json(usersWithBadges);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  app.post("/api/redeem", (req, res) => {
    try {
      const { userId, itemId, cost } = req.body;
      const user = db.prepare("SELECT points FROM users WHERE id = ?").get(userId) as any;
      
      if (!user || user.points < cost) {
        return res.status(400).json({ error: "Insufficient points" });
      }

      const transaction = db.transaction(() => {
        db.prepare("UPDATE users SET points = points - ? WHERE id = ?").run(cost, userId);
        db.prepare("INSERT INTO redemptions (id, userId, itemId, timestamp, cost) VALUES (?, ?, ?, ?, ?)")
          .run(Math.random().toString(36).substr(2, 9), userId, itemId, Date.now(), cost);
      });
      
      transaction();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to redeem" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
