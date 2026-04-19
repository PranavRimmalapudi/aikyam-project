const db = require('../config/db');

const User = {
  findByEmail(email) {
    return db.get(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email]
    );
  },

  findById(id) {
    return db.get(
      'SELECT id, email, display_name, role, created_at, last_login FROM users WHERE id = ?',
      [id]
    );
  },

  create({ email, password_hash, display_name }) {
    const id = db.runInsert(
      'INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)',
      [email, password_hash, display_name]
    );
    return this.findById(id);
  },

  updateLastLogin(id) {
    db.run("UPDATE users SET last_login = datetime('now') WHERE id = ?", [id]);
  },
};

module.exports = User;
