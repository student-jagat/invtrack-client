-- ===========================================================================
-- INVENTORY & ORDER MANAGEMENT SYSTEM (INVTRACK) - DATABASE SCHEMA
-- Target Database: PostgreSQL 12+
-- Description: Raw DDL defining products, customers, and orders tables
--              with strong constraints and relational integrity rules.
-- ===========================================================================

-- 1. PRODUCTS TABLE
-- Keeps catalog metadata, tracking unit pricing and available inventory levels.
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0.00),
    quantity INTEGER NOT NULL,
    
    -- Constraint: Ensures physical inventory level is non-negative
    CONSTRAINT check_product_quantity CHECK (quantity >= 0)
);

-- 2. CUSTOMERS TABLE
-- Stores profile and contact information for the client database.
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50)
);

-- 3. ORDERS TABLE
-- Tracks transactional customer sales and automatically anchors constraints.
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL,
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0.00),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint: Quantities placed in an order must be positive (>= 1 item)
    CONSTRAINT check_order_quantity CHECK (quantity > 0)
);

-- Indexes to optimize foreign key queries and lookup latency
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_product_id ON orders(product_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
