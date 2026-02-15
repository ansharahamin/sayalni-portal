
import { supabase } from './supabase.js';
import { protectRoute, getSession } from './auth.js';

/**
 * Dashboard Module - Displays summary statistics and recent activity
 */

export class Dashboard {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        // Protect this route
        const session = await protectRoute();
        if (!session) return;

        this.currentUser = session.user;

        // Load dashboard data
        await this.loadStats();
        await this.loadRecentActivity();

        // Setup realtime updates
        this.setupRealtime();
    }

    async loadStats() {
        try {
            // Get total lost & found items count
            const { count: totalReports } = await supabase
                .from('lost_found_items')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', this.currentUser.id);

            // Get active complaints (not resolved)
            const { count: activeComplaints } = await supabase
                .from('complaints')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', this.currentUser.id)
                .neq('status', 'Resolved');

            // Get items matched
            const { count: itemsMatched } = await supabase
                .from('lost_found_items')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', this.currentUser.id)
                .eq('status', 'Found');

            // Get events registered (volunteer count)
            const { count: eventsRegistered } = await supabase
                .from('volunteers')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', this.currentUser.id);

            // Update UI
            document.getElementById('totalReports').textContent = totalReports || 0;
            document.getElementById('activeComplaints').textContent = activeComplaints || 0;
            document.getElementById('itemsMatched').textContent = itemsMatched || 0;
            document.getElementById('eventsRegistered').textContent = eventsRegistered || 0;

        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async loadRecentActivity() {
        try {
            const tbody = document.getElementById('recentActivityTable');
            if (!tbody) return;
            tbody.innerHTML = '';

            // Get recent complaints
            const { data: complaints } = await supabase
                .from('complaints')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .order('created_at', { ascending: false })
                .limit(3);

            // Get recent lost items
            const { data: items } = await supabase
                .from('lost_found_items')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .order('created_at', { ascending: false })
                .limit(3);

            // Combine and sort by date
            const activities = [];

            if (complaints) {
                complaints.forEach(c => {
                    activities.push({
                        type: 'Complaint',
                        title: c.title,
                        status: c.status,
                        date: c.created_at,
                        id: c.id
                    });
                });
            }

            if (items) {
                items.forEach(i => {
                    activities.push({
                        type: 'Lost Item',
                        title: i.item_name,
                        status: i.status,
                        date: i.created_at,
                        id: i.id
                    });
                });
            }

            // Sort by date descending
            activities.sort((a, b) => new Date(b.date) - new Date(a.date));

            // Display top 5
            if (activities.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No recent activity</td></tr>';
                return;
            }

            activities.slice(0, 5).forEach(activity => {
                const badgeColor = this.getStatusBadgeColor(activity.status);
                const row = `
                    <tr>
                        <td><span class="badge bg-secondary">${activity.type}</span></td>
                        <td>${activity.title}</td>
                        <td><span class="badge ${badgeColor}">${activity.status}</span></td>
                        <td>${new Date(activity.date).toLocaleDateString()}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary">View</button>
                        </td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });

        } catch (error) {
            console.error('Error loading recent activity:', error);
        }
    }

    getStatusBadgeColor(status) {
        const colors = {
            'Pending': 'bg-warning',
            'Found': 'bg-success',
            'Matching': 'bg-info',
            'Submitted': 'bg-primary',
            'In Progress': 'bg-warning',
            'Resolved': 'bg-success'
        };
        return colors[status] || 'bg-secondary';
    }

    setupRealtime() {
        // Listen for changes to complaints and lost items
        const channel = supabase.channel('db-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'complaints',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                () => this.loadStats()
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'lost_found_items',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                () => this.loadStats()
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'volunteers',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                () => this.loadStats()
            )
            .subscribe();

        console.log('Realtime subscribed');
    }
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new Dashboard();
    });
} else {
    new Dashboard();
}
