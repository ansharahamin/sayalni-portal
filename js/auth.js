
import { supabase } from './supabase.js';

/**
 * Auth Module - Handles authentication and session management
 */

// Check if user is authenticated, redirect to index.html if not
export async function protectRoute() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        window.location.href = 'index.html';
        return null;
    }
    return session;
}

// Sign Up
export async function signUp(email, password, metadata = {}) {
    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: metadata
            }
        });

        if (error) throw error;

        // Create user profile
        if (data.user) {
            try {
                await supabase.from('profiles').insert([
                    {
                        id: data.user.id,
                        role: metadata.role || 'student',
                        full_name: metadata.full_name || ''
                    }
                ]);
            } catch (profileError) {
                console.warn('Profile creation warning:', profileError);
                // Don't fail signup if profile creation fails
            }
        }

        return { success: true, user: data.user, message: 'Account created! Please check your email to confirm.' };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

// Login
export async function signIn(email, password) {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;
        return { success: true, user: data.user, session: data.session };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

// Logout
export async function signOut() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
    }
}

// Get current session
export async function getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
}

// Get current user
export async function getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

// Setup auth listeners and protect routes on app pages
export function setupAuthListeners() {
    // Don't protect index.html
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        return;
    }

    // Protect all other pages
    protectRoute().catch(error => {
        console.error('Auth protection error:', error);
        window.location.href = 'index.html';
    });

    // Listen for auth state changes
    supabase.auth.onAuthStateChange((event, session) => {
        console.log('Auth event:', event);

        if (event === 'SIGNED_OUT') {
            window.location.href = 'index.html';
        }
    });

    // Setup logout buttons
    const logoutBtns = document.querySelectorAll('#logoutBtn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            await signOut();
        });
    });

    // Setup user email display
    getSession().then(session => {
        if (session) {
            const emailElements = document.querySelectorAll('#userEmail');
            emailElements.forEach(el => {
                el.textContent = session.user.email;
            });
        }
    });

    // Import and setup role-based redirect after a small delay
    setTimeout(() => {
        import('./role.js').then(roleModule => {
            roleModule.redirectByRole();
        }).catch(error => {
            console.warn('Role module load warning:', error);
        });
    }, 500);
}

// Auto-setup when script loads (except on index.html)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAuthListeners);
} else {
    setupAuthListeners();
}
