import { supabase } from './supabase.js';
import { protectRoute } from './auth.js';

/**
 * Volunteer Module - Manage volunteer registrations
 */

export class Volunteer {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        const session = await protectRoute();
        if (!session) return;

        this.currentUser = session.user;
        this.setupFormHandlers();
        await this.loadVolunteers();
        this.setupRealtime();
    }

    setupFormHandlers() {
        const form = document.getElementById('volunteerForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.registerVolunteer();
            });
        }
    }

    async registerVolunteer() {
        const fullName = document.getElementById('fullName').value;
        const eventName = document.getElementById('eventName').value;
        const availability = document.getElementById('availability').value;

        if (!fullName || !eventName || !availability) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            const { error } = await supabase
                .from('volunteers')
                .insert({
                    user_id: this.currentUser.id,
                    full_name: fullName,
                    event_name: eventName,
                    availability: availability
                });

            if (error) throw error;

            document.getElementById('volunteerForm').reset();
            const modal = bootstrap.Modal.getInstance(document.getElementById('volunteerModal'));
            if (modal) modal.hide();

            await this.loadVolunteers();
            alert('Registered successfully!');

        } catch (error) {
            console.error('Error registering:', error);
            alert('Error: ' + error.message);
        }
    }

    async loadVolunteers() {
        try {
            const tbody = document.getElementById('volunteersTable');
            if (!tbody) return;

            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Loading...</td></tr>';

            const { data: volunteers, error } = await supabase
                .from('volunteers')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!volunteers || volunteers.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Not registered for any events yet</td></tr>';
                return;
            }

            tbody.innerHTML = volunteers.map(volunteer => `
                <tr>
                    <td>${volunteer.full_name}</td>
                    <td>${volunteer.event_name}</td>
                    <td>${volunteer.availability}</td>
                    <td>${new Date(volunteer.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger" onclick="window.volunteerInstance.deleteRegistration('${volunteer.id}')">Remove</button>
                    </td>
                </tr>
            `).join('');

        } catch (error) {
            console.error('Error loading volunteers:', error);
        }
    }

    async deleteRegistration(registrationId) {
        if (!confirm('Are you sure you want to cancel this registration?')) return;

        try {
            const { error } = await supabase
                .from('volunteers')
                .delete()
                .eq('id', registrationId)
                .eq('user_id', this.currentUser.id);

            if (error) throw error;

            await this.loadVolunteers();
            alert('Registration cancelled!');

        } catch (error) {
            alert('Error: ' + error.message);
        }
    }

    setupRealtime() {
        const channel = supabase.channel('volunteer_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'volunteers',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                () => this.loadVolunteers()
            )
            .subscribe();

        console.log('Volunteer realtime subscribed');
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.volunteerInstance = new Volunteer();
    });
} else {
    window.volunteerInstance = new Volunteer();
}
