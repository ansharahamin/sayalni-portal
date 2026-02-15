import { supabase } from './supabase.js';
import { protectRoute } from './auth.js';
import { getUserRole } from './role.js';

/**
 * Admin Module - Admin panel for viewing all records
 * ⭐ ONLY ADMINS (emails in admins table) can access this
 */

export class Admin {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        const session = await protectRoute();
        if (!session) return;

        this.currentUser = session.user;

        // ⭐ CHECK IF USER IS ADMIN - CRITICAL SECURITY CHECK
        const userRole = await getUserRole();
        if (userRole !== 'admin') {
            alert('❌ Access Denied! Only admins can access this panel.');
            window.location.href = 'dashboard.html';
            return;
        }

        // Load admin statistics
        await this.loadStats();

        // Load all data
        await this.loadAllComplaints();
        await this.loadAllVolunteers();
        await this.loadAllItems();

        // Setup realtime updates
        this.setupRealtime();
    }

    async loadStats() {
        try {
            // Get total users count
            const users = await supabase.auth.admin.listUsers();
            const totalUsers = users.data?.users?.length || 0;

            // Get total complaints
            const { count: totalComplaints } = await supabase
                .from('complaints')
                .select('*', { count: 'exact', head: true });

            // Get total lost & found items
            const { count: totalItems } = await supabase
                .from('lost_found_items')
                .select('*', { count: 'exact', head: true });

            // Get total volunteers
            const { count: totalVolunteers } = await supabase
                .from('volunteers')
                .select('*', { count: 'exact', head: true });

            // Update UI
            document.getElementById('totalUsers').textContent = totalUsers;
            document.getElementById('totalComplaints').textContent = totalComplaints || 0;
            document.getElementById('totalItems').textContent = totalItems || 0;
            document.getElementById('totalVolunteers').textContent = totalVolunteers || 0;

        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async loadAllComplaints() {
        try {
            const tbody = document.getElementById('adminComplaintsTable');
            if (!tbody) return;

            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Loading...</td></tr>';

            // Admin can see ALL complaints from all users
            const { data: complaints, error } = await supabase
                .from('complaints')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!complaints || complaints.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No complaints found</td></tr>';
                return;
            }

            // Get user data for email display
            const userMap = await this.getUserEmails();

            tbody.innerHTML = complaints.map(complaint => `
                <tr>
                    <td><small>${userMap[complaint.user_id] || 'Unknown'}</small></td>
                    <td>${complaint.title}</td>
                    <td>${complaint.category}</td>
                    <td>${this.getUrgencyBadge(complaint.urgency)}</td>
                    <td>${this.getStatusBadge(complaint.status)}</td>
                    <td>${new Date(complaint.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary" onclick="window.adminInstance.updateComplaintStatus('${complaint.id}')">Update</button>
                    </td>
                </tr>
            `).join('');

        } catch (error) {
            console.error('Error loading complaints:', error);
        }
    }

    async loadAllVolunteers() {
        try {
            const tbody = document.getElementById('adminVolunteersTable');
            if (!tbody) return;

            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Loading...</td></tr>';

            // Admin can see ALL volunteer registrations from all users
            const { data: volunteers, error } = await supabase
                .from('volunteers')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!volunteers || volunteers.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No volunteers found</td></tr>';
                return;
            }

            // Get user data for email display
            const userMap = await this.getUserEmails();

            tbody.innerHTML = volunteers.map(volunteer => `
                <tr>
                    <td><small>${userMap[volunteer.user_id] || 'Unknown'}</small></td>
                    <td>${volunteer.full_name}</td>
                    <td>${volunteer.event_name}</td>
                    <td>${volunteer.availability}</td>
                    <td>${new Date(volunteer.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger" onclick="window.adminInstance.deleteVolunteer('${volunteer.id}')">Delete</button>
                    </td>
                </tr>
            `).join('');

        } catch (error) {
            console.error('Error loading volunteers:', error);
        }
    }

    async loadAllItems() {
        try {
            const tbody = document.getElementById('adminItemsTable');
            if (!tbody) return;

            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Loading...</td></tr>';

            // Admin can see ALL lost & found items from all users
            const { data: items, error } = await supabase
                .from('lost_found_items')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!items || items.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No items found</td></tr>';
                return;
            }

            // Get user data for email display
            const userMap = await this.getUserEmails();

            tbody.innerHTML = items.map(item => `
                <tr>
                    <td><small>${userMap[item.user_id] || 'Unknown'}</small></td>
                    <td>${item.item_name}</td>
                    <td>${item.category}</td>
                    <td>${item.location}</td>
                    <td>${this.getItemStatusBadge(item.status)}</td>
                    <td>${new Date(item.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary" onclick="window.adminInstance.updateItemStatus('${item.id}')">Update</button>
                    </td>
                </tr>
            `).join('');

        } catch (error) {
            console.error('Error loading items:', error);
        }
    }

    getUrgencyBadge(urgency) {
        const colors = {
            'Low': 'bg-success',
            'Medium': 'bg-warning',
            'High': 'bg-danger'
        };
        return `<span class="badge ${colors[urgency] || 'bg-secondary'}">${urgency}</span>`;
    }

    getStatusBadge(status) {
        const colors = {
            'Submitted': 'bg-primary',
            'In Progress': 'bg-warning',
            'Resolved': 'bg-success'
        };
        return `<span class="badge ${colors[status] || 'bg-secondary'}">${status}</span>`;
    }

    getItemStatusBadge(status) {
        const colors = {
            'Pending': 'bg-warning',
            'Matching': 'bg-info',
            'Found': 'bg-success'
        };
        return `<span class="badge ${colors[status] || 'bg-secondary'}">${status}</span>`;
    }

    async getUserEmails() {
        try {
            // Get all users from auth.users table using admin API
            const users = await supabase.auth.admin.listUsers();
            const userMap = {};
            
            users.data?.users.forEach(user => {
                userMap[user.id] = user.email;
            });
            
            return userMap;
        } catch (error) {
            console.warn('Could not fetch user emails:', error);
            return {};
        }
    }

    async updateComplaintStatus(complaintId) {
        const newStatus = prompt('Enter new status (Submitted, In Progress, Resolved):');
        if (!newStatus) return;

        try {
            const { error } = await supabase
                .from('complaints')
                .update({ status: newStatus })
                .eq('id', complaintId);

            if (error) throw error;

            await this.loadAllComplaints();
            alert('Complaint status updated!');

        } catch (error) {
            alert('Error: ' + error.message);
        }
    }

    async updateItemStatus(itemId) {
        const newStatus = prompt('Enter new status (Pending, Matching, Found):');
        if (!newStatus) return;

        try {
            const { error } = await supabase
                .from('lost_found_items')
                .update({ status: newStatus })
                .eq('id', itemId);

            if (error) throw error;

            await this.loadAllItems();
            alert('Item status updated!');

        } catch (error) {
            alert('Error: ' + error.message);
        }
    }

    async deleteVolunteer(volunteerId) {
        if (!confirm('Delete this volunteer registration?')) return;

        try {
            const { error } = await supabase
                .from('volunteers')
                .delete()
                .eq('id', volunteerId);

            if (error) throw error;

            await this.loadAllVolunteers();
            alert('Volunteer deleted!');

        } catch (error) {
            alert('Error: ' + error.message);
        }
    }

    setupRealtime() {
        const channel = supabase.channel('admin_changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'complaints' },
                () => {
                    this.loadAllComplaints();
                    this.loadStats();
                }
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'volunteers' },
                () => {
                    this.loadAllVolunteers();
                    this.loadStats();
                }
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'lost_found_items' },
                () => {
                    this.loadAllItems();
                    this.loadStats();
                }
            )
            .subscribe();

        console.log('Admin realtime subscribed');
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.adminInstance = new Admin();
    });
} else {
    window.adminInstance = new Admin();
}
