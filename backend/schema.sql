-- Ejecuta este script en tu MySQL para crear la base de datos

CREATE DATABASE IF NOT EXISTS ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecommerce_db;

CREATE TABLE IF NOT EXISTS products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255)   NOT NULL,
  category    VARCHAR(100)   NOT NULL DEFAULT 'General',
  description TEXT,
  price       DECIMAL(12, 2) NOT NULL,
  emoji       VARCHAR(10)    DEFAULT '📦',
  image_url   VARCHAR(500),
  stock       INT            DEFAULT 0,
  active      TINYINT(1)     DEFAULT 1,
  created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Productos de ejemplo
INSERT INTO products (name, category, description, price, emoji, stock) VALUES
  ('Camiseta Clásica',       'Ropa',         'Algodón 100%, cómoda y duradera para el día a día.', 12990, '👕', 50),
  ('Auriculares Bluetooth',  'Electrónica',  'Sonido de alta fidelidad con 20h de batería.',       49990, '🎧', 20),
  ('Mochila Urbana',         'Accesorios',   'Diseño moderno con espacio para laptop hasta 15".',  29990, '🎒', 30),
  ('Zapatillas Runner',      'Calzado',      'Suela antideslizante, perfectas para correr.',       59990, '👟', 15);




-- crear la base de datos
CREATE DATABASE ecommerce;

USE ecommerce;

-- Tabla de productos
CREATE TABLE products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255)   NOT NULL,
  category    VARCHAR(100)   DEFAULT 'General',
  description TEXT,
  price       DECIMAL(10,2)  NOT NULL,
  emoji       VARCHAR(10)    DEFAULT '📦',
  image_url   VARCHAR(500)   DEFAULT '',
  stock       INT            DEFAULT 0,
  active      TINYINT(1)     DEFAULT 1,
  created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de admins
CREATE TABLE admins (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de órdenes
CREATE TABLE orders (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  total      DECIMAL(10,2) NOT NULL,
  shipping   DECIMAL(10,2) DEFAULT 0,
  status     ENUM('pending','paid','shipped','done') DEFAULT 'pending',
  customer   VARCHAR(255) DEFAULT '',
  email      VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de items por orden
CREATE TABLE order_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  name       VARCHAR(255),
  price      DECIMAL(10,2),
  quantity   INT DEFAULT 1,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);