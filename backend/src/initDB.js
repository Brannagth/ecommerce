const db = require('./db');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initDB() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(100) DEFAULT 'Other',
      description TEXT,
      price DECIMAL(10,2) NOT NULL,
      emoji VARCHAR(10) DEFAULT '📦',
      stock INT DEFAULT 0,
      stock_status ENUM('in_stock','out_of_stock','on_demand') DEFAULT 'in_stock',
      active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS product_images (
      id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      filename VARCHAR(255) NOT NULL,
      sort_order INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      total DECIMAL(10,2) NOT NULL,
      shipping DECIMAL(10,2) DEFAULT 0,
      status ENUM('pending','paid','shipped','done') DEFAULT 'pending',
      customer VARCHAR(255) DEFAULT '',
      email VARCHAR(255) DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      product_id INT NOT NULL,
      name VARCHAR(255),
      price DECIMAL(10,2),
      quantity INT DEFAULT 1,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )
  `);

  const [existing] = await db.execute('SELECT id FROM admins WHERE email = ?', [process.env.ADMIN_EMAIL]);
  if (existing.length === 0) {
    const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await db.execute('INSERT INTO admins (email, password) VALUES (?, ?)', [process.env.ADMIN_EMAIL, hashed]);
  }

  const [prods] = await db.execute('SELECT COUNT(*) as cnt FROM products');
  if (prods[0].cnt === 0) {
    const samples = [
      ['Summit Pro Jacket', 'Jackets', 'Waterproof shell jacket, 3-layer membrane.', 89990, '🧥', 8, 'in_stock'],
      ['Alpine Fleece Hoodie', 'Thermals', 'Midlayer fleece with thumb holes.', 49990, '🧤', 5, 'in_stock'],
      ['Trail Trekking Pants', 'Trekking', 'Stretch fabric, quick-dry.', 59990, '🥾', 3, 'in_stock'],
      ['Snow Bib Pants', 'Snow Gear', 'Insulated bib pants for skiing.', 79990, '❄️', 0, 'out_of_stock'],
      ['Merino Base Layer', 'Thermals', 'Ultra-fine merino wool.', 39990, '🌡️', 6, 'in_stock'],
      ['Custom Team Jacket', 'Jackets', 'Custom embroidered jacket.', 120000, '🏔️', 0, 'on_demand']
    ];
    for (const s of samples) {
      await db.execute('INSERT INTO products (name, category, description, price, emoji, stock, stock_status) VALUES (?,?,?,?,?,?,?)', s);
    }
  }
}

module.exports = initDB;