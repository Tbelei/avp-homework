-- Dialect: PostgreSQL (syntax reviewed for PG 12+; not executed in CI here)
-- Table: customers (id, first_name, last_name, email, created_at)
--   created_at: typically timestamptz or timestamp

-- 1. Ten most recently onboarded customers
--    NULLS LAST: rows without created_at do not appear before real timestamps
SELECT id, first_name, last_name, email, created_at
FROM customers
ORDER BY created_at DESC NULLS LAST
LIMIT 10;

-- 2. All customers with Gmail addresses (case-insensitive; suffix @gmail.com)
SELECT id, first_name, last_name, email, created_at
FROM customers
WHERE email ILIKE '%@gmail.com';

-- 3. Number of customers created per month in 2025 (calendar months, server TZ for ::date)
SELECT
  DATE_TRUNC('month', created_at) AS month,
  COUNT(*) AS customer_count
FROM customers
WHERE created_at >= DATE '2025-01-01'
  AND created_at < DATE '2026-01-01'
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month;

-- 4. Email addresses that appear more than once
SELECT email, COUNT(*) AS occurrences
FROM customers
GROUP BY email
HAVING COUNT(*) > 1;

-- 5. Customers whose first name starts with 'A' (case-insensitive)
SELECT id, first_name, last_name, email, created_at
FROM customers
WHERE first_name ILIKE 'A%';
