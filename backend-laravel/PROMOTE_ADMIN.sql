-- ============================================
-- PROMOTE USER TO ADMIN
-- Admin dashboard is HIDDEN by default
-- Only manually promoted users can access it
-- ============================================

-- View all users and their admin status
SELECT id, name, email, is_admin, created_at 
FROM users 
ORDER BY id;

-- ============================================
-- METHOD 1: Promote by Email
-- ============================================
-- UPDATE users SET is_admin = 1 WHERE email = 'admin@example.com';

-- ============================================
-- METHOD 2: Promote by User ID
-- ============================================
-- UPDATE users SET is_admin = 1 WHERE id = 1;

-- ============================================
-- METHOD 3: Promote by Name
-- ============================================
-- UPDATE users SET is_admin = 1 WHERE name = 'John Doe';

-- ============================================
-- Remove Admin Access
-- ============================================
-- UPDATE users SET is_admin = 0 WHERE email = 'user@example.com';

-- ============================================
-- Check Who Has Admin Access
-- ============================================
SELECT id, name, email, 
       CASE WHEN is_admin = 1 THEN '✓ ADMIN' ELSE 'User' END AS access_level,
       created_at
FROM users 
ORDER BY is_admin DESC, id;

-- ============================================
-- USAGE INSTRUCTIONS
-- ============================================
-- 1. Uncomment ONE of the UPDATE queries above
-- 2. Replace the email/id/name with actual user info
-- 3. Run the query in MySQL
-- 4. User needs to logout and login to see admin dashboard
-- 5. Run the CHECK query to verify

-- ============================================
-- SECURITY NOTES
-- ============================================
-- ✓ Users CANNOT self-promote to admin
-- ✓ Admin dashboard is completely hidden from regular users
-- ✓ Only database access can grant admin privileges
-- ✓ No UI exists for promoting users (by design)
-- ✓ All new registrations = regular user (is_admin = 0)
