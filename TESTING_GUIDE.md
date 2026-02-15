## 🧪 Testing Guide - Verify Tables Are Working Correctly

This guide will help you test if your Supabase tables, authentication, and realtime features are working properly.

---

## 📋 Pre-testing Checklist

Before testing, make sure:
- [ ] Supabase credentials are in `js/supabase.js`
- [ ] All 4 tables created: `profiles`, `lost_found_items`, `complaints`, `volunteers`
- [ ] Realtime is enabled for all 3 tables
- [ ] RLS policies are active
- [ ] Storage bucket `lost-found-images` created (optional for initial testing)

---

## 1️⃣ Test User Registration & Profiles Table

### Steps:
1. Open `index.html` in browser
2. Click "Sign Up" tab
3. Enter test email: `student1@test.com`
4. Enter password: `test1234`
5. Select role: **Student**
6. Click "Create Account"
7. Check your email for confirmation link (check spam folder too)
8. Confirm email
9. Return to page, login with same credentials

### Expected Results:
- ✅ Account created successfully
- ✅ Confirmation email received
- ✅ Can login after confirming email
- ✅ Redirects to `dashboard.html`

### How to Verify Tables:
Go to **Supabase Dashboard > SQL Editor** and run:
```sql
SELECT * FROM profiles WHERE id = 'YOUR_USER_ID';
SELECT * FROM auth.users WHERE email = 'student1@test.com';
```

**You should see:**
- New user in `auth.users` table
- New profile in `profiles` table with role = 'student'

---

## 2️⃣ Test Lost & Found Reporting (lost_found_items table)

### Steps:
1. Login as student (from Step 1)
2. Click "Lost & Found" in sidebar
3. Click "Report Lost Item" button
4. Fill form:
   - Item Name: `Red Backpack`
   - Category: `Bags`
   - Description: `Contains laptop and books`
   - Location: `Library, 2nd Floor`
5. Click "Submit Report"

### Expected Results:
- ✅ Modal closes
- ✅ Item appears in "My Lost Items" table
- ✅ Status shows "Pending"
- ✅ Created date shows today's date

### How to Verify:
```sql
SELECT * FROM lost_found_items WHERE user_id = 'YOUR_USER_ID';
```

**You should see:**
- One row with your report
- Columns: `item_name`, `category`, `description`, `location`, `status='Pending'`
- `user_id` matches your account

---

## 3️⃣ Test Complaints (complaints table)

### Steps:
1. Still logged in as student
2. Click "Complaints" in sidebar
3. Click "Submit Complaint" button
4. Fill form:
   - Title: `WiFi not working in dorm`
   - Category: `Technical`
   - Description: `Internet speed very slow`
   - Location: `Block A, Room 101`
   - Urgency: Select **High**
5. Click "Submit Complaint"

### Expected Results:
- ✅ Modal closes
- ✅ Complaint appears in "My Complaints" table
- ✅ Status shows "Submitted"
- ✅ Urgency shows "High" (with red badge)

### How to Verify:
```sql
SELECT * FROM complaints WHERE user_id = 'YOUR_USER_ID';
```

---

## 4️⃣ Test Volunteer Registration

### Steps:
1. Still logged in as student
2. Click "Volunteers" in sidebar
3. Click "Register as Volunteer" button
4. Fill form:
   - Full Name: `John Doe`
   - Event Name: `Tech Workshop`
   - Availability: `Weekends`
5. Click "Register"

### Expected Results:
- ✅ Modal closes
- ✅ Registration appears in table
- ✅ Your name shows in the list

### How to Verify:
```sql
SELECT * FROM volunteers WHERE user_id = 'YOUR_USER_ID';
```

---

## 5️⃣ Test RLS (Row-Level Security)

### Purpose:
Verify that users can ONLY see their own data, not other users' data.

### Steps:
1. Login as `student1@test.com`
2. Go to Complaints page
3. Create another test account:
   - Logout (click Logout button)
   - Click Sign Up with `student2@test.com`
   - Confirm email
   - Login as `student2@test.com`
4. Go to Complaints page

### Expected Results:
- ✅ Student1 sees only their own complaints
- ✅ Student2 sees only their own complaints
- ✅ Student2 does NOT see Student1's complaints

### How to Verify in Supabase:
```sql
-- Run this as student1_user_id
SELECT * FROM complaints WHERE user_id = 'student1_user_id';  -- Should work, returns data
SELECT * FROM complaints WHERE user_id = 'student2_user_id';  -- Should be empty (RLS blocks it)

-- Run this as student2_user_id
SELECT * FROM complaints;  -- Should only show student2's data
```

---

## 6️⃣ Test Admin Role & Redirect

### Steps:
1. Create new admin account:
   - Logout
   - Sign Up: `admin1@test.com` password `admin1234`
   - Select role: **Admin**
   - Confirm email
   - Login
2. After login, observe the page

### Expected Results:
- ✅ **Automatically redirects to `admin-dashboard.html`** (not `dashboard.html`)
- ✅ Sidebar shows different menu items (no "Volunteers" link, different layout)
- ✅ Dashboard shows **system-wide stats** not personal stats

### How to Verify Tables:
```sql
SELECT * FROM profiles WHERE id = 'admin_user_id';
-- Should show: role = 'admin'
```

---

## 7️⃣ Test Admin Can See All Data

### Steps:
1. Login as admin
2. Click sidebar (should see different options)
3. Check available tables/management options

### Expected Results:
- ✅ Can see ALL complaints (not just own)
- ✅ Can see ALL lost items
- ✅ Can see ALL volunteer registrations
- ✅ Can update status for any record
- ✅ Different stats: "Total Users", "Total Complaints", "Pending Complaints"

### How to Verify:
```sql
-- As admin, this should return ALL complaints:
SELECT COUNT(*) FROM complaints;

-- Check that admin RLS allows this
SELECT * FROM complaints;  -- Should show all records, not filtered
```

---

## 8️⃣ Test Realtime Updates (Dashboard Refresh)

### Purpose:
Verify that changes appear immediately without page refresh (real-time subscriptions).

### Steps:
1. **Open Dashboard in One Window/Tab**
   - Login as `student1@test.com`
   - Go to Dashboard
   - Note the stat card: "My Complaints: 1"

2. **Submit New Complaint in Another Tab**
   - Open new browser tab
   - Login as `student1@test.com`
   - Go to Complaints
   - Submit a new complaint

3. **Check First Dashboard Tab**

### Expected Results:
- ✅ Dashboard automatically updates (within 1-2 seconds)
- ✅ "My Complaints" stat increases from 1 to 2
- ✅ **NO page refresh needed**
- ✅ Changes appear automatically

### If It Doesn't Work:
- Check browser console (F12) for errors
- Verify Realtime is enabled in Supabase dashboard
- Refresh page manually and verify data is there

---

## 9️⃣ Test Notifications System

### Test User Notifications:

1. **First Tab: Notifications Page**
   - Login as student
   - Go to Notifications page
   - Should be empty initially

2. **Second Tab: Update Your Lost Item Status (Admin)**
   - Login as admin
   - Go to admin-dashboard.html
   - Find one of student's lost items
   - Click pencil icon → Change status to "Found"

3. **Back to First Tab: Notifications Page**

### Expected Results:
- ✅ New notification appears: "🎉 Item Found! - Your lost item has been found"
- ✅ Notification shows immediately (realtime)
- ✅ Toast alert appears in top-right corner
- ✅ Can close individual notifications

### Test Admin Notifications:

1. **First Tab: Admin Notifications**
   - Login as admin
   - Go to Notifications page

2. **Second Tab: Submit Complaint (As Student)**
   - Login as student
   - Submit new complaint

3. **Back to First Tab: Admin Notifications**

### Expected Results:
- ✅ Admin gets notification: "⚠️ New Complaint Submitted"
- ✅ Shows complaint title and urgency level
- ✅ Appears immediately

---

## 🔟 Test Image Upload (Lost & Found)

### Step Only if Storage Bucket Created:

1. Login as student
2. Go to Lost & Found
3. Click "Report Lost Item"
4. Fill all fields
5. **Select an image** from your computer
6. Submit

### Expected Results:
- ✅ Item created successfully
- ✅ Image displayed in table or item details
- ✅ No errors in browser console

### If Upload Fails:
- It's OK. App works without images initially.
- Create `lost-found-images` bucket in Supabase Storage
- Make it PUBLIC
- Try uploading again

---

## 📊 Quick SQL Verification Script

Run this in **Supabase > SQL Editor** to verify all tables and user data:

```sql
-- Check all users
SELECT id, email, created_at FROM auth.users LIMIT 10;

-- Check all profiles (roles)
SELECT id, role, created_at FROM profiles LIMIT 10;

-- Check lost items (all)
SELECT id, item_name, status, created_at FROM lost_found_items LIMIT 5;

-- Check complaints (all)
SELECT id, title, status, urgency, created_at FROM complaints LIMIT 5;

-- Check volunteers (all)
SELECT id, full_name, event_name, created_at FROM volunteers LIMIT 5;

-- Count by role
SELECT role, COUNT(*) as count FROM profiles GROUP BY role;

-- Count by status (complaints)
SELECT status, COUNT(*) as count FROM complaints GROUP BY status;

-- Count by status (items)
SELECT status, COUNT(*) as count FROM lost_found_items GROUP BY status;
```

---

## ✅ Verification Checklist

After completing all tests, mark these as complete:

### Database Tables
- [ ] `profiles` table has your users with correct roles
- [ ] `lost_found_items` table has your test reports
- [ ] `complaints` table has your test complaints
- [ ] `volunteers` table has your test registrations

### Authentication
- [ ] Can signup with student role
- [ ] Can signup with admin role
- [ ] Email confirmation works
- [ ] Can login after confirmation
- [ ] RLS blocks cross-user access

### Role-Based Functionality
- [ ] Students redirect to `dashboard.html`
- [ ] Admins redirect to `admin-dashboard.html`
- [ ] Admin sees system stats, students see personal stats
- [ ] Admin can manage all records

### Realtime
- [ ] Dashboard updates without refresh
- [ ] Notifications appear immediately
- [ ] Status changes broadcast in real-time

### Security
- [ ] Student can't see other student's data
- [ ] RLS policies are enforced
- [ ] Can't access admin features as student

---

## 🚨 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Relation doesn't exist" error | Run supabase_setup.sql again in SQL editor |
| Can't confirm email | Check spam folder, verify Supabase email settings |
| Realtime not updating | Enable Realtime in Supabase for the table; refresh page |
| Admin can't see all data | Verify RLS policies created correctly; check SQL |
| Lost items image won't upload | Create `lost-found-images` storage bucket and make it PUBLIC |
| Notifications not appearing | Check browser console for errors; verify profiles table has role |
| Login redirects back to login | verify profile was created; check RLS policies on profiles table |

---

## 📞 Final Confirmation

Once all 10 tests pass:
- ✅ Your app is **production-ready**
- ✅ Tables are working correctly
- ✅ Realtime is functional
- ✅ Security is in place
- ✅ Ready for judges/deployment!

**Congratulations! 🎉**

---

**Test Date**: ________________
**All Tests Passed**: YES / NO
**Issues Found**: ________________
