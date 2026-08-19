const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

let pool = null;
let sqliteDb = null;
let isSQLite = false;

async function initDB() {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'resume_matcher_db';
  const port = parseInt(process.env.DB_PORT || '3306');

  try {
    // Attempt MySQL connection pool initialization
    pool = mysql.createPool({
      host,
      user,
      password,
      database,
      port,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    const conn = await pool.getConnection();
    console.log(`[DB] Connected successfully to MySQL database "${database}" at ${host}:${port}`);
    conn.release();
    return;
  } catch (err) {
    console.warn(`[DB Warning] MySQL connection failed (${err.message}).`);
    console.log('[DB Fallback] Initializing SQLite file-based database for zero-config local execution...');
    isSQLite = true;
    
    const dbDir = path.join(__dirname, '../data');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    const dbPath = path.join(dbDir, 'resume_matcher.sqlite');

    sqliteDb = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('[DB Error] Failed to create SQLite database:', err.message);
      } else {
        console.log(`[DB] SQLite Database active at ${dbPath}`);
        setupSQLiteTables();
      }
    });
  }
}

function setupSQLiteTables() {
  if (!sqliteDb) return;
  sqliteDb.serialize(() => {
    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT DEFAULT 'candidate',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS candidate_profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        location TEXT,
        headline TEXT,
        education TEXT,
        skills TEXT,
        experience TEXT,
        projects TEXT,
        certifications TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS resumes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        filename TEXT NOT NULL,
        original_filename TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        mime_type TEXT NOT NULL,
        parsed_text TEXT,
        parsed_skills TEXT,
        parsed_education TEXT,
        parsed_experience TEXT,
        parsed_projects TEXT,
        parsed_certifications TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT NOT NULL,
        job_type TEXT DEFAULT 'Full-Time',
        experience_level TEXT DEFAULT 'Mid-Level',
        salary_range TEXT,
        description TEXT NOT NULL,
        requirements TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS job_skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id INTEGER NOT NULL,
        skill_name TEXT NOT NULL,
        is_required INTEGER DEFAULT 1,
        FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
      )
    `);

    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS candidate_skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        candidate_id INTEGER NOT NULL,
        skill_name TEXT NOT NULL,
        proficiency_level TEXT DEFAULT 'Intermediate',
        FOREIGN KEY(candidate_id) REFERENCES candidate_profiles(id) ON DELETE CASCADE
      )
    `);

    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS match_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        resume_id INTEGER NOT NULL,
        job_id INTEGER NOT NULL,
        match_score INTEGER NOT NULL,
        experience_match TEXT DEFAULT 'Moderate',
        education_match TEXT DEFAULT 'Strong',
        summary TEXT,
        matched_skills_json TEXT,
        missing_skills_json TEXT,
        rag_context_used TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
        FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
      )
    `);

    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS recommendations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id INTEGER NOT NULL,
        recommendation_text TEXT NOT NULL,
        category TEXT DEFAULT 'Skill Improvement',
        priority TEXT DEFAULT 'Medium',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(match_id) REFERENCES match_results(id) ON DELETE CASCADE
      )
    `);

    // Seed default sample jobs if empty
    sqliteDb.get("SELECT COUNT(*) as count FROM jobs", (err, row) => {
      if (!err && row && row.count === 0) {
        console.log('[DB Seed] Seeding default sample jobs into SQLite...');
        const stmt = sqliteDb.prepare(`
          INSERT INTO jobs (title, company, location, job_type, experience_level, salary_range, description, requirements)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        stmt.run(
          'Senior Full-Stack Engineer',
          'Nexus Tech Solutions',
          'San Francisco, CA (Hybrid)',
          'Full-Time',
          'Senior Level',
          '$130,000 - $160,000',
          'We are looking for a Senior Full-Stack Engineer to architect high-performance applications in React.js, Express, Node.js, and MySQL. Containerization experience with Docker is preferred.',
          'React.js, Node.js, Express.js, REST APIs, MySQL, Git, Docker, Kubernetes'
        );
        stmt.run(
          'AI / ML Engineer (RAG & LLM)',
          'Cognitive AI Labs',
          'Remote',
          'Full-Time',
          'Mid-Senior Level',
          '$140,000 - $175,000',
          'Join our core AI team building cutting-edge Retrieval-Augmented Generation (RAG) platforms with Python and OpenAI APIs.',
          'Python, RAG, OpenAI API, PyTorch, Vector Databases, Docker'
        );
        stmt.run(
          'Frontend Developer (React.js)',
          'PixelCraft Studios',
          'Austin, TX',
          'Full-Time',
          'Entry-Mid Level',
          '$90,000 - $115,000',
          'Seeking a creative Frontend Developer to craft beautiful responsive web apps in React.js and CSS3.',
          'HTML5, CSS3, JavaScript, React.js, REST APIs'
        );
        stmt.finalize();

        // Seed default job skills
        const skillStmt = sqliteDb.prepare(`INSERT INTO job_skills (job_id, skill_name, is_required) VALUES (?, ?, 1)`);
        ['React.js', 'Node.js', 'Express.js', 'REST APIs', 'MySQL', 'Git', 'Docker', 'Kubernetes'].forEach(s => skillStmt.run(1, s));
        ['Python', 'RAG', 'OpenAI API', 'PyTorch', 'Vector Databases', 'Docker'].forEach(s => skillStmt.run(2, s));
        ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'REST APIs'].forEach(s => skillStmt.run(3, s));
        skillStmt.finalize();
      }
    });
  });
}

// Unified Async Query Wrapper
async function query(sql, params = []) {
  if (!pool && !sqliteDb && !isSQLite) {
    await initDB();
  }

  if (isSQLite || !pool) {
    return new Promise((resolve, reject) => {
      // If query is SELECT or starts with RETURNING/PRAGMA
      const cleanSql = sql.trim();
      if (cleanSql.toUpperCase().startsWith('SELECT') || cleanSql.toUpperCase().startsWith('PRAGMA')) {
        sqliteDb.all(sql, params, (err, rows) => {
          if (err) return reject(err);
          resolve([rows]);
        });
      } else {
        sqliteDb.run(sql, params, function (err) {
          if (err) return reject(err);
          resolve([{ insertId: this.lastID, affectedRows: this.changes }]);
        });
      }
    });
  }

  // MySQL Execution
  const [rows] = await pool.execute(sql, params);
  return [rows];
}

initDB();

module.exports = {
  query,
  isSQLite: () => isSQLite
};
