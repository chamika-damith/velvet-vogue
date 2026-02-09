-- Velvet Vogue Database Setup
-- Drop database if exists and create fresh
DROP DATABASE IF EXISTS velvet_vogue;
CREATE DATABASE velvet_vogue;
USE velvet_vogue;

-- Users Table
CREATE TABLE users (
  userId INT AUTO_INCREMENT PRIMARY KEY,
  fullName VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  passwordHash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'customer',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE products (
  productId INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  description TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Variants Table
CREATE TABLE product_variants (
  variantId INT AUTO_INCREMENT PRIMARY KEY,
  productId INT NOT NULL,
  color VARCHAR(50),
  image VARCHAR(255),
  price DECIMAL(10,2) NOT NULL,
  sizes TEXT,
  stock INT DEFAULT 0,
  FOREIGN KEY (productId) REFERENCES products(productId) ON DELETE CASCADE
);

-- Orders Table
CREATE TABLE orders (
  orderId INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  total DECIMAL(10,2),
  status VARCHAR(50) DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fullName VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  paymentMethod VARCHAR(20) DEFAULT 'COD',
  FOREIGN KEY (userId) REFERENCES users(userId)
);

-- Order Items Table
CREATE TABLE order_items (
  orderItemId INT AUTO_INCREMENT PRIMARY KEY,
  orderId INT NOT NULL,
  productId INT NOT NULL,
  variantId INT,
  size VARCHAR(10),
  qty INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (orderId) REFERENCES orders(orderId) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(productId)
);

-- Cart Items Table
CREATE TABLE cart_items (
  cartItemId INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  productId INT NOT NULL,
  variantId INT NOT NULL,
  size VARCHAR(10) NOT NULL,
  qty INT DEFAULT 1,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_cart_item (userId, productId, variantId, size),
  FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(productId) ON DELETE CASCADE,
  FOREIGN KEY (variantId) REFERENCES product_variants(variantId) ON DELETE CASCADE
);

-- =============================================
-- INSERT SAMPLE DATA
-- =============================================

-- Insert Users (password for all: admin123 / customer123)
INSERT INTO users (fullName, email, passwordHash, role) VALUES
('Admin User', 'admin@velvetvogue.com', '$2y$12$0dSaSE7Lt5EISj5gEqoTyuga0eAYzIDfD4Cc0l0b9d5fkQzzNX1fy', 'admin'),
('John Doe', 'customer@test.com', '$2y$12$0dSaSE7Lt5EISj5gEqoTyuga0eAYzIDfD4Cc0l0b9d5fkQzzNX1fy', 'customer'),
('Jane Smith', 'jane@test.com', '$2y$12$0dSaSE7Lt5EISj5gEqoTyuga0eAYzIDfD4Cc0l0b9d5fkQzzNX1fy', 'customer');

-- Insert Products
INSERT INTO products (title, category, description) VALUES
('Classic Denim Jacket', 'Outerwear', 'A timeless denim jacket perfect for any season'),
('Cotton T-Shirt', 'Tops', 'Comfortable 100% cotton t-shirt'),
('Summer Dress', 'Dresses', 'Light and breezy summer dress'),
('Leather Jacket', 'Outerwear', 'Premium leather jacket for all seasons'),
('V-Neck Sweater', 'Sweaters', 'Comfortable v-neck sweater'),
('Running Shoes', 'Footwear', 'Lightweight running shoes'),
('Denim Jeans', 'Bottoms', 'Classic fit denim jeans'),
('Hoodie', 'Hoodies', 'Warm and comfortable hoodie');

-- Insert Product Variants
INSERT INTO product_variants (productId, color, image, price, sizes, stock) VALUES
-- Classic Denim Jacket
(1, 'Blue', 'jacket-blue.jpg', 89.99, 'S,M,L,XL', 50),
(1, 'Black', 'jacket-black.jpg', 89.99, 'S,M,L,XL', 30),

-- Cotton T-Shirt
(2, 'White', 'tshirt-white.jpg', 24.99, 'S,M,L,XL', 100),
(2, 'Black', 'tshirt-black.jpg', 24.99, 'S,M,L,XL', 80),
(2, 'Navy', 'tshirt-navy.jpg', 24.99, 'S,M,L,XL', 60),

-- Summer Dress
(3, 'Floral', 'dress-floral.jpg', 59.99, 'S,M,L', 45),
(3, 'Blue', 'dress-blue.jpg', 59.99, 'S,M,L', 35),

-- Leather Jacket
(4, 'Black', 'leather-black.jpg', 149.99, 'S,M,L,XL', 25),
(4, 'Brown', 'leather-brown.jpg', 149.99, 'S,M,L,XL', 18),

-- V-Neck Sweater
(5, 'Grey', 'sweater-grey.jpg', 45.99, 'S,M,L,XL', 30),
(5, 'Navy', 'sweater-navy.jpg', 45.99, 'S,M,L,XL', 22),
(5, 'Red', 'sweater-red.jpg', 49.99, 'S,M,L,XL', 15),

-- Running Shoes
(6, 'White', 'shoes-white.jpg', 79.99, '7,8,9,10,11', 40),
(6, 'Black', 'shoes-black.jpg', 79.99, '7,8,9,10,11', 35),

-- Denim Jeans
(7, 'Blue', 'jeans-blue.jpg', 69.99, '28,30,32,34,36', 55),
(7, 'Black', 'jeans-black.jpg', 69.99, '28,30,32,34,36', 45),

-- Hoodie
(8, 'Grey', 'hoodie-grey.jpg', 54.99, 'S,M,L,XL', 40),
(8, 'Black', 'hoodie-black.jpg', 54.99, 'S,M,L,XL', 35),
(8, 'Navy', 'hoodie-navy.jpg', 54.99, 'S,M,L,XL', 30);

-- Insert Sample Orders
INSERT INTO orders (userId, total, status, fullName, phone, address, paymentMethod) VALUES
(2, 89.99, 'PLACED', 'John Doe', '0771234567', '123 Main Street, Colombo', 'COD'),
(2, 149.98, 'SHIPPED', 'John Doe', '0771234567', '123 Main Street, Colombo', 'CARD'),
(3, 24.99, 'DELIVERED', 'Jane Smith', '0779876543', '456 Park Avenue, Kandy', 'COD');

-- Insert Order Items
INSERT INTO order_items (orderId, productId, variantId, size, qty, price) VALUES
-- Order 1
(1, 1, 1, 'M', 1, 89.99),

-- Order 2
(2, 4, 8, 'L', 1, 149.99),

-- Order 3
(3, 2, 3, 'M', 1, 24.99);

-- Insert Sample Cart Items
INSERT INTO cart_items (userId, productId, variantId, size, qty) VALUES
(2, 2, 3, 'L', 2),
(2, 3, 6, 'M', 1),
(3, 1, 1, 'M', 1);

-- =============================================
-- DISPLAY SUMMARY
-- =============================================
SELECT 'Database setup completed!' as Status;
SELECT COUNT(*) as total_users FROM users;
SELECT COUNT(*) as total_products FROM products;
SELECT COUNT(*) as total_variants FROM product_variants;
SELECT COUNT(*) as total_orders FROM orders;
SELECT COUNT(*) as total_cart_items FROM cart_items;
