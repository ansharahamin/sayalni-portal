# Saylani Mass IT Hub 🏛️

A complete, modern, responsive web application for campus community management built with **Supabase**, **Bootstrap 5**, and **Vanilla JavaScript**.

## ✨ Features

- **🔐 Authentication**: Email/Password login & signup with session persistence
- **📋 Lost & Found**: Report lost items with images, track status
- **⚠️ Complaints**: Submit complaints with urgency levels and track resolution
- **🤝 Volunteer Registration**: Register for events and manage availability
- **📊 Dashboard**: Real-time statistics and recently activity feed
- **🔔 Notifications**: Real-time alerts for status changes
- **⚙️ Admin Panel**: Manage all complaints, volunteers, and items
- **⚡ Real-time Updates**: Supabase Realtime subscriptions for instant updates
- **🎨 Beautiful UI**: Saylani branding, responsive design, soft shadows

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Supabase account (free at [supabase.com](https://supabase.com))

### Setup (5 minutes)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com) and create account
   - Create new project
   - Wait for initialization

2. **Get API Credentials**
   - Go to Settings > API
   - Copy your **Supabase URL** and **anon public key**

3. **Update Configuration**
   - Open `js/supabase.js`
   - Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` with your credentials

4. **Create Database Tables**
   - In Supabase, go to SQL Editor
   - Copy-paste entire content of `supabase_setup.sql`
   - Click Run

5. **Enable Realtime** (Important!)
   - Go to Replication section
   - Toggle ON for: `lost_found_items`, `complaints`, `volunteers`

6. **Open App**
   - Open `index.html` in browser
   - Sign up with test email
   - Start using!

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions.

## 📁 File Structure

```
portal/
├── index.html              # Login/Signup page
├── dashboard.html          # Main dashboard
├── lostfound.html         # Lost & Found reporting
├── complaints.html        # Complaint submission
├── volunteer.html         # Volunteer registration
├── admin.html             # Admin management panel
├── notifications.html     # Notifications center
├── SETUP_GUIDE.md         # Detailed setup instructions
│
├── css/
│   └── style.css          # All styling (Saylani colors)
│
├── js/
│   ├── supabase.js        # Configure with your keys!
│   ├── auth.js            # Authentication
│   ├── dashboard.js       # Dashboard module
│   ├── lostfound.js       # Lost & Found module
│   ├── complaints.js      # Complaints module
│   ├── volunteer.js       # Volunteers module
│   ├── admin.js           # Admin module
│   └── notifications.js   # Notifications system
│
└── supabase_setup.sql     # Database schema (run in Supabase)
```

## 🎨 Design

- **Saylani Green**: #66b032
- **Saylani Blue**: #0057a8
- **Framework**: Bootstrap 5 (responsive, mobile-first)
- **Components**: Custom cards, tables, forms, modals
- **Sideb Navigation**: Modern, sticky sidebar
- **Real-time**: Supabase Realtime subscriptions

## 🏗️ Architecture

```
Frontend (HTML + CSS + Vanilla JS)
    ↓
Supabase SDK (via CDN)
    ↓
Supabase Backend (PostgreSQL + Auth + Storage + Realtime)
```

### Zero Backend Required!
- No Node.js server
- No Express
- No Firebase
- Everything runs on the frontend with Supabase

## 🔐 Security

- **Row Level Security** (RLS): Users can only access their own data
- **Authentication**: Supabase Auth with email verification
- **Protected Routes**: Dashboard pages redirect to login if not authenticated
- **Public Policies**: Lost items are visible to all (for matching)

## 📊 Database Tables

| Table | Purpose | Visible to |
|-------|---------|-----------|
| `lost_found_items` | Report lost items | All users (discovery), Own data (management) |
| `complaints` | Submit complaints | Own data only |
| `volunteers` | Register for events | Own registrations + All for admin |

## ⚡ Real-time Features

- Dashboard stats update instantly
- Complaint status changes trigger notifications
- Lost items marked "Found" → user gets notified
- Volunteer registrations appear immediately
- No page refresh needed!

## 🎯 Module Overview

### Dashboard
- Total reports count
- Active complaints count
- Items matched count
- Events registered count
- Recent activity feed

### Lost & Found
- Report lost/found items
- Upload images
- Status tracking: Pending → Matching → Found
- View your reports
- Realtime subscriptions

### Complaints
- Submit complaints
- Select urgency (Low/Medium/High)
- Track status: Submitted → In Progress → Resolved
- View all your complaints
- Delete complaints

### Volunteers
- Register for events
- Manage availability
- View your registrations
- Cancel registrations

### Admin Panel
- View all complaints (with status update)
- View all volunteers (with delete)
- View all lost items (with status update)
- Manage records

### Notifications
- Real-time alerts
- Notification history
- Mark as read / Clear all

## 🚀 Deployment

### Free Options
- **Vercel**: Connect GitHub repo → auto-deploy
- **Netlify**: Drag & drop folder → deploy
- **GitHub Pages**: Push to gh-pages branch
- **Local**: Just open `index.html`

No backend deployment needed!

## 🧪 Testing

1. Sign up with test email
2. Check email for verification link
3. Confirm email
4. Login
5. Try each module:
   - Report a lost item
   - Submit a complaint
   - Register as volunteer
   - Check dashboard stats
   - View notifications

## 📱 Browser Support

✅ Chrome/Edge (latest)  
✅ Firefox (latest)  
✅ Safari (latest)  
✅ Mobile browsers  

## 🔧 Troubleshooting

**Can't connect to Supabase?**
- Check URL and key in `js/supabase.js`
- Check internet connection

**Email not confirming?**
- Check spam folder
- Go to Supabase > Auth > Email Templates

**Realtime not working?**
- Enable in Supabase > Replication
- Check browser console (F12)

**RLS Policy error?**
- Ensure RLS is enabled
- Check policies in Supabase dashboard

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for more solutions.

## 💡 Key Technologies

- **Frontend**: HTML5, CSS3, Bootstrap 5, Vanilla JavaScript (ES6)
- **Backend**: Supabase (PostgreSQL, Auth, Realtime, Storage)
- **CDN**: Supabase SDK via CDN
- **Icons**: Bootstrap Icons
- **No dependencies**: Pure vanilla JS, no npm required!

## 🎓 Learning Value

Perfect for learning:
- ✅ Supabase & PostgreSQL
- ✅ Realtime subscriptions
- ✅ Row Level Security (RLS)
- ✅ Authentication flows
- ✅ File uploading
- ✅ Responsive design
- ✅ Modern JavaScript (async/await, modules)
- ✅ Database schema design

## 🤝 Contributing

For improvements:
1. Fork the repository
2. Create feature branch
3. Make changes
4. Submit pull request

## 📄 License

Open source for Saylani Mass IT Hub project.

## 🙏 Credits

Built for Saylani Mass IT Hub  
Design inspired by modern SaaS applications  
Powered by Supabase  

---

**Ready to get started?**
→ Read [SETUP_GUIDE.md](SETUP_GUIDE.md) for step-by-step instructions

**Questions?**
- Check troubleshooting section
- Read Supabase docs
- Open an issue

**Status**: ✅ Production Ready  
**Version**: 1.0  
**Last Updated**: February 2026
