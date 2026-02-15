## 🔐 Admin Setup Guide - Configure Your Admin Accounts

This guide explains how to set up admin email and password credentials that are the ONLY way to access the admin dashboard.

---

## 📋 Key Concept

**Only specific email addresses (that you add to the `admins` table) can access admin features.**

- Students can NEVER see or access admin panel
- Admin panel is completely hidden from students
- Only way to be admin is to have your email in the `admins` table with a password
- Regular signup does NOT create admin accounts

---

## 🚀 Step 1: Add Admin Emails to Database

### Method 1: Using Supabase SQL Editor (RECOMMENDED)

1. Open **Supabase Dashboard** → Your Project
2. Go to **SQL Editor**
3. Create new query
4. Copy-paste this:

```sql
-- Add your admin accounts (replace with your desired emails & passwords)
insert into admins (email, admin_password, full_name) values
  ('your-email@saylani.com', 'your-password-here', 'Your Full Name');

-- Add more admins as needed:
-- insert into admins (email, admin_password, full_name) values
--   ('second-admin@saylani.com', 'admin-password-2', 'Admin Name 2');
```

5. Replace:
   - `your-email@saylani.com` with your actual admin email
   - `your-password-here` with your desired admin password
   - `Your Full Name` with your name
6. Click **Run** button

---

## 📝 Default Admin (From SQL Setup)

When you ran `supabase_setup.sql`, a default admin was created:

```
Email: admin@saylani.com
Password: admin12345
Name: System Administrator
```

**⚠️ IMPORTANT:** Change this immediately! Update in Supabase:

```sql
DELETE FROM admins WHERE email = 'admin@saylani.com';

insert into admins (email, admin_password, full_name) values
  ('your-actual-admin@saylani.com', 'your-secure-password', 'Your Name');
```

---

## 🧑‍💼 How Admin Login Works

### Admin Login Flow:

1. Open `index.html`
2. Click "Log In" tab
3. Enter **admin email** (from `admins` table)
4. Enter **admin password** (from `admins` table)
5. Click "Login"
6. System checks: **Is this email in admins table?**
   - ✅ YES → User is admin → Redirect to `admin-dashboard.html`
   - ❌ NO → User is student → Redirect to `dashboard.html`

### Student Never Sees Admin Panel:

```
Students:
├── See: Dashboard, Lost & Found, Complaints, Volunteers, Notifications
└── Cannot see: Any admin options or admin dashboard

Admins:
├── See: Different dashboard with system-wide management
├── Can: View all data, update statuses, manage records
└── Can: See all complaints, all items, all volunteers
```

---

## 🔑 Managing Admin Accounts

### View All Admin Accounts:

```sql
SELECT email, full_name, created_at FROM admins;
```

### Add New Admin:

```sql
insert into admins (email, admin_password, full_name) values
  ('newadmin@saylani.com', 'admin-password', 'Admin Name');
```

### Update Admin Password:

```sql
UPDATE admins 
SET admin_password = 'new-password'
WHERE email = 'admin@saylani.com';
```

### Remove Admin Access:

```sql
DELETE FROM admins WHERE email = 'admin@saylani.com';
```

---

## 🧪 Test Admin Access

### Test 1: Admin Login

1. Go to `index.html`
2. Login as: `admin@saylani.com` / `admin12345`
3. Check: Does it redirect to `admin-dashboard.html`?
   - ✅ YES → Admin setup working!
   - ❌ NO → Check email is in `admins` table

### Test 2: Student Can't See Admin Options

1. Create student account (regular signup)
2. After login, notice:
   - ✅ NO admin menu in sidebar
   - ✅ Can only see: Dashboard, Lost & Found, Complaints, Volunteers
   - ✅ Admin Dashboard link doesn't exist
3. If student manually tries to access `admin-dashboard.html`:
   - ✅ Gets redirected to `dashboard.html` automatically

### Test 3:  Verify Admin Email Only:

1. Try logging in with student email (e.g., `student@test.com`)
2. Even if you use an admin password:
   - ✅ System checks email first
   - ✅ If email not in `admins` table → treated as student
   - ✅ Redirects to `dashboard.html`

---

## 💡 Best Practices

### Password Security:
- Use strong passwords (12+ characters)
- Use mix of letters, numbers, special characters
- Don't reuse passwords
- Change default admin password immediately

### Email Organization:
- Use organizational emails (e.g., `admin@saylani.com`)
- Keep admin emails separate from student emails
- Document which admin has which responsibilities
- Archive old admin emails when they leave

### Access Management:
- Only add necessary person as admins
- Review admin list quarterly
- Remove access when no longer needed
- Keep audit log of who was admin and when

---

## 🔍 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Email not found" on login | Check email is in `admins` table: `SELECT * FROM admins` |
| Admin redirects to student dashboard | Email is NOT in `admins` table; add it via SQL |
| Can't add admin email | Check email is unique (no duplicate emails) |
| Forgot admin password | Use SQL to update it or delete and re-add |
| Admin sees "Pending" status everywhere | This is normal - check specific item statuses |
| Student can somehow access admin panel | Check they're not using an admin email; use different email |

---

## 📊 Admin Table Structure

In Supabase, the `admins` table looks like:

| Column | Type | Example |
|--------|------|---------|
| id | uuid | `550e8400-e29b-41d4-a716-446655440000` |
| email | text (unique) | `admin@saylani.com` |
| admin_password | text | `admin12345` |
| full_name | text | `System Administrator` |
| created_at | timestamp | `2024-02-15 10:30:00` |

---

## 🎯 Summary

✅ **Admin emails are in `admins` table**
✅ **ONLY email + password match = admin access**
✅ **Students automatically get student role**
✅ **Admin dashboard completely hidden from students**
✅ **Role is determined at login time, not signup time**

---

**Ready?**

1. Run `supabase_setup.sql` to create `admins` table
2. Update default admin or add your own
3. Test login with admin email
4. Verify student can't access admin features
5. You're done! 🎉

---

**Version**: 1.0
**Last Updated**: February 2026
