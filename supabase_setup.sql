-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 0. Create 'admins' table (authorized admin emails and passwords)
create table if not exists admins (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  admin_password text not null,
  full_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for admins
alter table admins enable row level security;

-- Anyone can read admin emails for login verification
create policy if not exists "Anyone can read admin emails" on admins
  for select using (true);

-- 0b. Create 'profiles' table (for role system)
create table if not exists profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  role text check (role in ('student', 'admin')) default 'student',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
alter table profiles enable row level security;

-- Profile policies
create policy if not exists "Users can view their own profile" on profiles
  for select using (auth.uid() = id);

create policy if not exists "Users can update their own profile" on profiles
  for update using (auth.uid() = id);

create policy if not exists "Admin can view all profiles" on profiles
  for select using (
    (select role from profiles where id = auth.uid()) = 'admin'
  );

-- 1. Create 'lost_found_items' table
create table if not exists lost_found_items (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  item_name text not null,
  category text not null,
  description text not null,
  location text not null,
  image_url text,
  status text check (status in ('Pending', 'Matching', 'Found')) default 'Pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create 'complaints' table
create table if not exists complaints (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  title text not null,
  category text not null,
  description text not null,
  location text not null,
  urgency text check (urgency in ('Low', 'Medium', 'High')) default 'Medium',
  status text check (status in ('Submitted', 'In Progress', 'Resolved')) default 'Submitted',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create 'volunteers' table
create table if not exists volunteers (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  full_name text not null,
  event_name text not null,
  availability text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table lost_found_items enable row level security;
alter table complaints enable row level security;
alter table volunteers enable row level security;

-- Policies for 'lost_found_items'
-- Anyone can view items (public Lost & Found)
create policy if not exists "Anyone can view lost items" on lost_found_items
  for select using (true);

-- Authenticated users can insert their own items
create policy if not exists "Users can insert their own items" on lost_found_items
  for insert with check (auth.uid() = user_id);

-- Users can update their own items
create policy if not exists "Users can update their own items" on lost_found_items
  for update using (auth.uid() = user_id);

-- Admin can update any item
create policy if not exists "Admin can update any item" on lost_found_items
  for update using (auth.jwt()->'email' in (select email from admins));

-- Admin can view all items
create policy if not exists "Admin can view all items" on lost_found_items
  for select using (auth.jwt()->'email' in (select email from admins));

-- Policies for 'complaints'
-- Users can view their own complaints
create policy if not exists "Users can view own complaints" on complaints
  for select using (auth.uid() = user_id);

-- Admin can view all complaints
create policy if not exists "Admin can view all complaints" on complaints
  for select using (auth.jwt()->'email' in (select email from admins));

-- Users can insert their own complaints
create policy if not exists "Users can submit complaints" on complaints
  for insert with check (auth.uid() = user_id);

-- Admin can update complaints
create policy if not exists "Admin can update complaints" on complaints
  for update using (auth.jwt()->'email' in (select email from admins));

-- Policies for 'volunteers'
-- Users can view their own registrations
create policy if not exists "Users can view own registrations" on volunteers
  for select using (auth.uid() = user_id);

-- Admin can view all volunteers
create policy if not exists "Admin can view all volunteers" on volunteers
  for select using (auth.jwt()->'email' in (select email from admins));

-- Users can register themselves
create policy if not exists "Users can register as volunteer" on volunteers
  for insert with check (auth.uid() = user_id);

-- Admin can delete volunteer registrations
create policy if not exists "Admin can delete volunteers" on volunteers
  for delete using (auth.jwt()->'email' in (select email from admins));

-- Storage Setup (You need to create a bucket named 'images' in Supabase Dashboard)
-- Policy to allow authenticated users to upload images
-- (This effectively needs to be done in the Storage UI or via these SQL commands if Storage extensions are enabled)
-- For simplicity, ensure a public bucket named 'images' exists.

-- REALTIME SETUP
-- Enable realtime for all tables
alter publication supabase_realtime add table lost_found_items;
alter publication supabase_realtime add table complaints;
alter publication supabase_realtime add table volunteers;
alter publication supabase_realtime add table admins;

-- ADD ADMIN ACCOUNTS (Update with your actual admin credentials)
-- ⚠️ IMPORTANT: Replace these with your desired admin email and password
insert into admins (email, admin_password, full_name) values
  ('admin@saylani.com', 'admin12345', 'System Administrator')
on conflict(email) do nothing;

-- You can add more admin accounts by running the insert statement multiple times with different emails
-- Example:
-- insert into admins (email, admin_password, full_name) values ('admin2@saylani.com', 'admin54321', 'Co-Administrator');
