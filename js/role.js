import { supabase } from './supabase.js';

/**
 * Role Module - Admin email-based access control
 * ⭐ ONLY emails in 'admins' table can access admin features
 * All other users are STUDENTS (cannot see admin panel)
 */

// Check if email is registered as admin
export async function isRegisteredAdmin(userEmail) {
    try {
        const { data } = await supabase
            .from('admins')
            .select('email')
            .eq('email', userEmail)
            .single();

        return !!data;
    } catch (error) {
        return false;
    }
}

// Get current user's role (checks ADMIN EMAIL LIST ONLY)
export async function getUserRole() {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        // ⭐ CHECK ADMIN EMAIL LIST - this is the ONLY way to be admin
        const isAdmin = await isRegisteredAdmin(user.email);

        if (isAdmin) {
            await createAdminProfile(user.id);
            return 'admin';
        } else {
            // Everyone else is student
            await createStudentProfile(user.id);
            return 'student';
        }
    } catch (error) {
        console.error('Error getting user role:', error);
        return 'student';
    }
}

// Create student profile
export async function createStudentProfile(userId) {
    try {
        const { data: existing } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', userId)
            .single();

        if (!existing) {
            await supabase.from('profiles').insert([{
                id: userId,
                role: 'student',
                full_name: ''
            }]);
        }
    } catch (error) {
        console.warn('Student profile:', error.message);
    }
}

// Create admin profile
export async function createAdminProfile(userId) {
    try {
        const { data: existing } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', userId)
            .single();

        if (existing && existing.role !== 'admin') {
            await supabase.from('profiles').update({ role: 'admin' }).eq('id', userId);
        } else if (!existing) {
            await supabase.from('profiles').insert([{
                id: userId,
                role: 'admin',
                full_name: ''
            }]);
        }
    } catch (error) {
        console.warn('Admin profile:', error.message);
    }
}

// Check if user is admin
export async function isAdmin() {
    const role = await getUserRole();
    return role === 'admin';
}

// Redirect based on role
export async function redirectByRole() {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const role = await getUserRole();
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';

        // ⭐ Use admin.html as the main admin page (not admin-dashboard.html)
        if (role === 'admin' && currentPage === 'dashboard.html') {
            window.location.href = 'admin.html';
            return;
        }

        if (role === 'student' && (currentPage === 'admin.html' || currentPage === 'admin-dashboard.html')) {
            window.location.href = 'dashboard.html';
            return;
        }
    } catch (error) {
        console.error('Redirect error:', error);
    }
}

// Setup role-based UI - HIDE admin menu from students
export async function setupRoleUI() {
    try {
        const role = await getUserRole();
        const adminMenuItems = document.querySelectorAll('[data-admin-only]');

        if (role === 'admin') {
            adminMenuItems.forEach(item => item.style.display = 'block');
            document.body.setAttribute('data-role', 'admin');
        } else {
            // Students CANNOT see admin menu at all
            adminMenuItems.forEach(item => item.style.display = 'none');
            document.body.setAttribute('data-role', 'student');
        }
    } catch (error) {
        console.error('Role UI setup error:', error);
    }
}

// Auto-setup on document load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupRoleUI);
} else {
    setupRoleUI();
}
