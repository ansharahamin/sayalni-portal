import { supabase } from './supabase.js';
import { protectRoute } from './auth.js';

/**
 * Complaints Module - Submit and track complaints
 */

export class Complaints {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        const session = await protectRoute();
        if (!session) return;

        this.currentUser = session.user;
        this.setupFormHandlers();
        await this.loadComplaints();
        this.setupRealtime();
    }

    setupFormHandlers() {
        const form = document.getElementById('complaintForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.submitComplaint();
            });
        }
    }

    async submitComplaint() {
        const title = document.getElementById('complaintTitle').value;
        const category = document.getElementById('complaintCategory').value;
        const description = document.getElementById('complaintDescription').value;
        const location = document.getElementById('complaintLocation').value;
        const urgency = document.querySelector('input[name="urgency"]:checked').value;

        if (!title || !category || !description || !location) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            const { error } = await supabase
                .from('complaints')
                .insert({
                    user_id: this.currentUser.id,
                    title: title,
                    category: category,
                    description: description,
                    location: location,
                    urgency: urgency,
                    status: 'Submitted'
                });

            if (error) throw error;

            document.getElementById('complaintForm').reset();
            const modal = bootstrap.Modal.getInstance(document.getElementById('complaintModal'));
            if (modal) modal.hide();

            await this.loadComplaints();
            alert('Complaint submitted successfully!');

        } catch (error) {
            console.error('Error submitting complaint:', error);
            alert('Error: ' + error.message);
        }
    }

    async loadComplaints() {
        try {
            const tbody = document.getElementById('complaintsTable');
            if (!tbody) return;

            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Loading...</td></tr>';

            const { data: complaints, error } = await supabase
                .from('complaints')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!complaints || complaints.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No complaints submitted yet</td></tr>';
                return;
            }

            tbody.innerHTML = complaints.map(complaint => `
                <tr>
                    <td>${complaint.title}</td>
                    <td>${complaint.category}</td>
                    <td>${this.getUrgencyBadge(complaint.urgency)}</td>
                    <td>${this.getStatusBadge(complaint.status)}</td>
                    <td>${new Date(complaint.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary" onclick="window.complaintsInstance.viewComplaint('${complaint.id}')">View</button>
                        <button class="btn btn-sm btn-outline-danger" onclick="window.complaintsInstance.deleteComplaint('${complaint.id}')">Delete</button>
                    </td>
                </tr>
            `).join('');

        } catch (error) {
            console.error('Error loading complaints:', error);
        }
    }

    getUrgencyBadge(urgency) {
        const colors = {
            'Low': '<span class="badge bg-success">Low</span>',
            'Medium': '<span class="badge bg-warning">Medium</span>',
            'High': '<span class="badge bg-danger">High</span>'
        };
        return colors[urgency] || '<span class="badge bg-secondary">' + urgency + '</span>';
    }

    getStatusBadge(status) {
        const colors = {
            'Submitted': '<span class="badge bg-primary">Submitted</span>',
            'In Progress': '<span class="badge bg-warning">In Progress</span>',
            'Resolved': '<span class="badge bg-success">Resolved</span>'
        };
        return colors[status] || '<span class="badge bg-secondary">' + status + '</span>';
    }

    async viewComplaint(complaintId) {
        const complaint = await supabase
            .from('complaints')
            .select('*')
            .eq('id', complaintId)
            .single();

        if (complaint.data) {
            alert(`Title: ${complaint.data.title}\nStatus: ${complaint.data.status}\nDescription: ${complaint.data.description}`);
        }
    }

    async deleteComplaint(complaintId) {
        if (!confirm('Are you sure you want to delete this complaint?')) return;

        try {
            const { error } = await supabase
                .from('complaints')
                .delete()
                .eq('id', complaintId)
                .eq('user_id', this.currentUser.id);

            if (error) throw error;

            await this.loadComplaints();
            alert('Complaint deleted!');

        } catch (error) {
            alert('Error: ' + error.message);
        }
    }

    setupRealtime() {
        const channel = supabase.channel('complaints_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'complaints',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                () => this.loadComplaints()
            )
            .subscribe();

        console.log('Complaints realtime subscribed');
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.complaintsInstance = new Complaints();
    });
} else {
    window.complaintsInstance = new Complaints();
}
