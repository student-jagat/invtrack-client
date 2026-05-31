-- ===========================================================================
-- DATABASE SEED SCRIPT (INVTRACK)
-- Target Database: PostgreSQL 12+
-- Description: Inserts mock products, customers, and orders matching the
--              exact UI dashboard and recent statistics.
-- ===========================================================================

-- 1. SEED PRODUCTS
-- Inserts in-stock, low-stock, and standard hardware equipment.
INSERT INTO products (name, sku, price, quantity) VALUES
('Mechanical Keyboard', 'KB-MC-007', 3499.00, 24),
('USB-C Cable 2m', 'USB-2M-01', 499.00, 3),
('Wireless Mouse', 'MSE-WL-09', 1299.00, 5)
ON CONFLICT (sku) DO NOTHING;

-- 2. SEED CUSTOMERS
-- Inserts standard user accounts with pre-validated contact phone formats.
INSERT INTO customers (name, email, phone) VALUES
('Riya Sharma', 'riya@email.com', '+91 98765 43210'),
('Arjun Patel', 'arjun@email.com', '+91 98123 45678'),
('Priya Nair', 'priya@email.com', '+91 98456 78901')
ON CONFLICT (email) DO NOTHING;

-- 3. SEED ORDERS
-- Links customer IDs to product IDs. Inserts transactions matching the UI table.
-- We query the seeded keys to avoid assumptions about incremental start index states.
INSERT INTO orders (customer_id, product_id, quantity, total_amount, created_at) VALUES
(
  (SELECT id FROM customers WHERE email = 'riya@email.com'),
  (SELECT id FROM products WHERE sku = 'KB-MC-007'),
  2,
  6998.00,
  CURRENT_TIMESTAMP - INTERVAL '3 days'
),
(
  (SELECT id FROM customers WHERE email = 'arjun@email.com'),
  (SELECT id FROM products WHERE sku = 'USB-2M-01'),
  5,
  2495.00,
  CURRENT_TIMESTAMP - INTERVAL '2 days'
),
(
  (SELECT id FROM customers WHERE email = 'priya@email.com'),
  (SELECT id FROM products WHERE sku = 'MSE-WL-09'),
  1,
  1299.00,
  CURRENT_TIMESTAMP - INTERVAL '1 day'
);
