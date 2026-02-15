# Saylani Mass IT Hub - Setup Guide

## 🎯 Quick Start (5 Minutes)

### Step 1: Create Supabase Account
1. Go to [supabase.com](https://supabase.com)
2. Sign up for free
3. Create a new project
4. Wait for project initialization (~2-3 minutes)

### Step 2: Get Your Credentials
After project is created:
1. Go to **Settings** → **API**
2. Copy your **Supabase URL** - looks like: `https://xxxxx.supabase.co`
3. Copy your **anon public key** - you'll use this for frontend

### Step 3: Update Configuration
In [js/supabase.js](js/supabase.js), replace:
```javascript
const supabaseUrl = 'YOUR_SUPABASE_URL.supabase.co';
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
```

With your actual credentials.

### Step 4: Create Database Tables
1. In Supabase dashboard, go to **SQL Editor**
2. Create a new query
3. Copy-paste the entire content from [supabase_setup.sql](supabase_setup.sql)
4. Click **Run**
5. Wait for success message

### Step 5: Enable Realtime (Important!)
1. Go to **Replication** section
2. For each table, toggle enable:
   - `lost_found_items`
   - `complaints`
   - `volunteers`

### Step 6: Create Storage Bucket (Optional - for images)
1. Go to **Storage** section
2. Create new bucket named: `lost-found-images`
3. Make it public: toggle "Public bucket"
4. Click **Create bucket**

### Step 7: Test the App
1. Open [index.html](index.html) in a modern browser
2. Sign up with test email (e.g., `test@example.com`)
3. Check your email for confirmation link (check spam)
4. Confirm email to fully activate
5. Login and start using!

---

## 📁 Project Structure

```
portal/
├── index.html              # Auth/Login page
├── dashboard.html          # Main dashboard
├── lostfound.html         # Lost & Found module
├── complaints.html        # Complaints submission
├── volunteer.html         # Volunteer registration
├── admin.html             # Admin management panel
├── notifications.html     # Notifications center
│
├── css/
│   └── style.css          # All styling + Saylani branding
│
├── js/
│   ├── supabase.js        # Supabase config (UPDATE WITH YOUR KEYS!)
│   ├── auth.js            # Authentication logic
│   ├── dashboard.js       # Dashboard module
│   ├── lostfound.js       # Lost & Found module
│   ├── complaints.js      # Complaints module
│   ├── volunteer.js       # Volunteers module
│   ├── admin.js           # Admin panel module
│   └── notifications.js   # Notifications module
│
└── supabase_setup.sql     # Database schema + RLS policies
```

---

## 🗄️ Database Schema

### lost_found_items
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `item_name` (TEXT)
- `category` (TEXT: Electronics, Documents, etc.)
- `description` (TEXT)
- `location` (TEXT)
- `image_url` (TEXT, optional)
- `status` (TEXT: Pending, Matching, Found)
- `created_at`, `updated_at` (Timestamps)

### complaints
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `title` (TEXT)
- `category` (TEXT)
- `description` (TEXT)
- `location` (TEXT)
- `urgency` (TEXT: Low, Medium, High)
- `status` (TEXT: Submitted, In Progress, Resolved)
- `created_at`, `updated_at` (Timestamps)

### volunteers
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `full_name` (TEXT)
- `event_name` (TEXT)
- `availability` (TEXT)
- `created_at`, `updated_at` (Timestamps)

---

## 🔐 Security

### Row Level Security (RLS)
All tables have RLS enabled with policies:
- **Users can only see their own data** (view/insert/update/delete)
- **Admin users can view all** (requires custom policies - see notes)

To check: Supabase Dashboard → Tables → Each table → Policies

---

## 🎨 Saylani Branding

### Colors Used
- **Primary Green**: #66b032
- **Primary Blue**: #0057a8
- **White Background**: #ffffff
- **Soft Gray**: #f8f9fa

All colors defined in `css/style.css` as CSS variables:
```css
:root {
    --saylani-green: #66b032;
    --saylani-blue: #0057a8;
    /* ... */
}
```

---

## ⚡ Features Implemented

### ✅ Authentication
- Email/Password signup
- Email/Password login
- Session persistence
- Protected routes
- Logout functionality

### ✅ Lost & Found Module
- Report lost items with image upload
- View your lost items
- Status tracking (Pending → Matching → Found)
- Real-time updates
- Delete items

### ✅ Complaints Module
- Submit complaints with urgency levels
- Track complaint status
- View all your complaints
- Real-time status updates
- Delete complaints

### ✅ Volunteer Registration
- Register for events
- View your registrations
- Manage availability
- Real-time updates

### ✅ Dashboard
- Summary statistics
- Total reports count
- Active complaints count
- Items matched count
- Events registered count
- Recent activity feed

### ✅ Admin Panel
- View all complaints
- View all volunteers
- View all lost items
- Update complaint status
- Update item status
- Delete volunteers

### ✅ Notifications
- Real-time status change alerts
- Item found notifications
- Matching notifications
- Notification history
- Clear notifications

### ✅ Real-time Updates
- Supabase Realtime subscriptions
- Auto-refresh on data changes
- Live notifications

---

## 🚀 Deployment (Optional)

### Deploy to Vercel (Free)
1. Create GitHub account
2. Push this repo to GitHub
3. Go to [vercel.com](https://vercel.com)
4. Connect GitHub repo
5. Set environment variables (optional)
6. Deploy (automatic!)

### Deploy to Netlify (Free)
1. Go to [netlify.com](https://netlify.com)
2. Drag & drop `portal` folder
3. Done!

### Deploy to GitHub Pages (Free)
1. Rename `index.html` to match GitHub Pages structure
2. Push to GitHub
3. Enable GitHub Pages in repo settings

---

## 🛠️ Troubleshooting

### "Cannot connect to Supabase"
- ✅ Check `js/supabase.js has correct URL and key
- ✅ Check internet connection
- ✅ Check browser console for errors (F12)

### "Email confirmation not working"
- ✅ Check spam folder
- ✅ Go to Supabase > Auth > Email Templates settings
- ✅ May need to configure SMTP

### "RLS Policy Error"
- ✅ Make sure RLS is enabled on tables
- ✅ Check policies in Supabase dashboard
- ✅ Ensure user is authenticated

### "Realtime not updating"
- ✅ Go to Supabase > Replication
- ✅ Make sure all tables are enabled
- ✅ Check browser console

### "Image upload not working"
- ✅ Create `lost-found-images` bucket in Storage
- ✅ Set bucket to public
- ✅ Check storage RLS policies

---

## 📝 Environment Variables (Advanced)

If deploying, you can use `.env` file:
```
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_KEY=your_key
```

Then in `js/supabase.js`:
```javascript
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;
```

---

## 📱 Browser Support
- ✅ Chrome/Edge (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Mobile browsers

---

## 🔄 Real-time Mechanisms

The app uses Supabase Realtime for:
- Dashboard stats updates
- Complaints table refresh
- Lost items table refresh
- Volunteer registrations refresh
- Notification alerts

Realtime subscriptions are in each module's `setupRealtime()` method.

---

## 👥 User Roles

Currently, the app has:
- **Student/User**: Can manage own data, view lost items
- **Admin**: Can view/manage all data (optional role selection at signup)

To implement real admin features:
1. Store `role` in user metadata during signup
2. Create RLS policies with `role` checks
3. Update admin views to bypass user_id filter

---

## 🎓 Learning Resources

- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Basics](https://www.postgresql.org/docs/)
- [Realtime Subscriptions](https://supabase.com/docs/guides/realtime)
- [RLS Policies](https://supabase.com/docs/guides/auth/row-level-security)

---

## 🐛 Known Limitations

1. **Email confirmation**: Requires email setup in Supabase
2. **Image storage**: Requires public bucket configuration
3. **Admin features**: Currently basic implementation (role-based access can be enhanced)
4. **Notifications**: Won't appear if page is closed (can add service workers)
5. **Offline**: App requires internet connection

---

## 🎯 Next Steps for Enhancement

1. Add profile page with user details
2. Add search/filter functionality
3. Add CSV export for admin
4. Add email notifications on status changes
5. Add pagination to tables
6. Add charts/analytics on dashboard
7. Add dark mode
8. Add multi-language support (i18n)

---

## 💡 Tips & Best Practices

✅ **Always validate inputs** on client and server
✅ **Keep sensitive data** out of client code
✅ **Test RLS policies** thoroughly
✅ **Monitor database queries** for performance
✅ **Use indexes** for frequently queried columns
✅ **Backup data** regularly in Supabase
✅ **Use environment variables** for secrets

---

## 📞 Support

- Supabase Discord: [discord.supabase.com](https://discord.supabase.com)
- GitHub Issues: Report bugs and feature requests
- Saylani Website: [saylaniwelfare.com](https://saylaniwelfare.com)

---

## 📄 License
Open source for Saylani Mass IT Hub project.

**Version**: 1.0  
**Last Updated**: February 2026  
**Status**: ✅ Production Ready
