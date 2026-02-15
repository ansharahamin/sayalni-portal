import { supabase } from './supabase.js';
import { protectRoute, getSession } from './auth.js';
import { getUserRole } from './role.js';

/**
 * Admin Dashboard Module - System-wide management and overview
 * Only accessible by admin users
 */

export default class AdminDashboard {
    constructor() {
        this.currentUser = null;
        this.currentRole = null;
    }

    async init() {
        try {
            // Protect route
            const session = await protectRoute();
            if (!session) return;

            // Check if user is admin
            this.currentRole = await getUserRole();
            if (this.currentRole !== 'admin') {
                window.location.href = 'dashboard.html';
                return;
            }

            this.currentUser = session.user;
            await this.loadStats();
            await this.loadAllComplaints();
            await this.loadAllItems();
            await this.loadAllVolunteers();
            await this.setupRealtime();
        } catch (error) {
            console.error('Admin dashboard init error:', error);
        }
    }

    // Load system-wide statistics
    async loadStats() {
        try {
            // Total users (count profiles)
            const { count: totalUsers, error: usersError } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });

            // Total complaints
            const { count: totalComplaints, error: complaintsError } = await supabase
                .from('complaints')
                .select('*', { count: 'exact', head: true });

            // Pending complaints
            const { count: pendingComplaints, error: pendingError } = await supabase
                .from('complaints')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'Submitted');

            // Active volunteers
            const { count: activeVolunteers, error: volunteerError } = await supabase
                .from('volunteers')
                .select('*', { count: 'exact', head: true });

            // Update UI
            document.getElementById('totalUsers').textContent = totalUsers || 0;
            document.getElementById('totalComplaints').textContent = totalComplaints || 0;
            document.getElementById('pendingComplaints').textContent = pendingComplaints || 0;
            document.getElementById('activeVolunteers').textContent = activeVolunteers || 0;
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    // Load all complaints (admin can see all)
    async loadAllComplaints() {
        try {
            const { data: complaints, error } = await supabase
                .from('complaints')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            const tableBody = document.getElementById('adminComplaintsTable');
            if (!tableBody) return;

            tableBody.innerHTML = complaints.map(complaint => `
                <tr>
                    <td>#${complaint.id.slice(0, 8)}</td>
                    <td><strong>${complaint.title}</strong></td>
                    <td>${complaint.category}</td>
                    <td>${this.getUrgencyBadge(complaint.urgency)}</td>
                    <td>${this.getStatusBadge(complaint.status, 'complaint')}</td>
                    <td>${new Date(complaint.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="adminDashboard.updateComplaintStatus('${complaint.id}')">
                            <i class="bi bi-pencil"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            console.error('Error loading complaints:', error);
        }
    }

    // Load all lost & found items
    async loadAllItems() {
        try {
            const { data: items, error } = await supabase
                .from('lost_found_items')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            const tableBody = document.getElementById('adminItemsTable');
            if (!tableBody) return;

            tableBody.innerHTML = items.map(item => `
                <tr>
                    <td>#${item.id.slice(0, 8)}</td>
                    <td><strong>${item.item_name}</strong></td>
                    <td>${item.category}</td>
                    <td>${this.getStatusBadge(item.status, 'item')}</td>
                    <td>${item.location}</td>
                    <td>${new Date(item.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="adminDashboard.updateItemStatus('${item.id}')">
                            <i class="bi bi-pencil"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            console.error('Error loading items:', error);
        }
    }

    // Load all volunteers
    async loadAllVolunteers() {
        try {
            const { data: volunteers, error } = await supabase
                .from('volunteers')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            const tableBody = document.getElementById('adminVolunteersTable');
            if (!tableBody) return;

            tableBody.innerHTML = volunteers.map(volunteer => `
                <tr>
                    <td>#${volunteer.id.slice(0, 8)}</td>
                    <td><strong>${volunteer.full_name}</strong></td>
                    <td>${volunteer.event_name}</td>
                    <td>${volunteer.availability}</td>
                    <td>${new Date(volunteer.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="adminDashboard.deleteVolunteer('${volunteer.id}')">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            console.error('Error loading volunteers:', error);
        }
    }

    // Update complaint status
    async updateComplaintStatus(complaintId) {
        try {
            const newStatus = prompt('Enter new status (Submitted/In Progress/Resolved):', 'In Progress');
            if (!newStatus) return;

            const validStatuses = ['Submitted', 'In Progress', 'Resolved'];
            if (!validStatuses.includes(newStatus)) {
                alert('Invalid status. Use: Submitted, In Progress, or Resolved');
                return;
            }

            const { error } = await supabase
                .from('complaints')
                .update({ status: newStatus, updated_at: new Date().toISOString() })
                .eq('id', complaintId);

            if (error) throw error;

            alert('Status updated successfully');
            await this.loadAllComplaints();
            await this.loadStats();
        } catch (error) {
            console.error('Error updating complaint:', error);
            alert('Failed to update complaint: ' + error.message);
        }
    }

    // Update item status
    async updateItemStatus(itemId) {
        try {
            const newStatus = prompt('Enter new status (Pending/Matching/Found):', 'Matching');
            if (!newStatus) return;

            const validStatuses = ['Pending', 'Matching', 'Found'];
            if (!validStatuses.includes(newStatus)) {
                alert('Invalid status. Use: Pending, Matching, or Found');
                return;
            }

            const { error } = await supabase
                .from('lost_found_items')
                .update({ status: newStatus, updated_at: new Date().toISOString() })
                .eq('id', itemId);

            if (error) throw error;

            alert('Status updated successfully');
            await this.loadAllItems();
            await this.loadStats();
        } catch (error) {
            console.error('Error updating item:', error);
            alert('Failed to update item: ' + error.message);
        }
    }

    // Delete volunteer
    async deleteVolunteer(volunteerId) {
        try {
            if (!confirm('Are you sure you want to delete this volunteer registration?')) return;

            const { error } = await supabase
                .from('volunteers')
                .delete()
                .eq('id', volunteerId);

            if (error) throw error;

            alert('Volunteer removed successfully');
            await this.loadAllVolunteers();
        } catch (error) {
            console.error('Error deleting volunteer:', error);
            alert('Failed to delete volunteer: ' + error.message);
        }
    }

    // Get status badge HTML
    getStatusBadge(status, type) {
        let color = 'secondary';

        if (type === 'complaint') {
            if (status === 'Resolved') color = 'success';
            else if (status === 'In Progress') color = 'warning';
            else color = 'danger';
        } else if (type === 'item') {
            if (status === 'Found') color = 'success';
            else if (status === 'Matching') color = 'warning';
            else color = 'info';
        }

        return `<span class="badge bg-${color}">${status}</span>`;
    }

    // Get urgency badge HTML
    getUrgencyBadge(urgency) {
        let color = 'secondary';
        if (urgency === 'High') color = 'danger';
        else if (urgency === 'Medium') color = 'warning';
        else color = 'success';

        return `<span class="badge bg-${color}">${urgency}</span>`;
    }

    // Setup realtime subscriptions
    async setupRealtime() {
        try {
            // Subscribe to all complaints changes
            supabase
                .channel('admin-complaints')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'complaints' }, () => {
                    console.log('Complaints updated');
                    this.loadAllComplaints();
                    this.loadStats();
                })
                .subscribe();

            // Subscribe to all items changes
            supabase
                .channel('admin-items')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'lost_found_items' }, () => {
                    console.log('Items updated');
                    this.loadAllItems();
                    this.loadStats();
                })
                .subscribe();

            // Subscribe to all volunteers changes
            supabase
                .channel('admin-volunteers')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'volunteers' }, () => {
                    console.log('Volunteers updated');
                    this.loadAllVolunteers();
                    this.loadStats();
                })
                .subscribe();
        } catch (error) {
            console.error('Error setting up realtime:', error);
        }
    }
}
