import { supabase } from './supabase.js';
import { protectRoute, getSession } from './auth.js';

/**
 * Lost & Found Module - Manage lost and found items
 */

export class LostFound {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        // Protect this route
        const session = await protectRoute();
        if (!session) return;

        this.currentUser = session.user;

        // Setup form submission
        this.setupFormHandlers();

        // Load items
        await this.loadItems();

        // Setup realtime updates
        this.setupRealtime();
    }

    setupFormHandlers() {
        const form = document.getElementById('reportForm');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.submitReport();
            });
        }
    }

    async submitReport() {
        const itemName = document.getElementById('itemName').value;
        const category = document.getElementById('category').value;
        const description = document.getElementById('description').value;
        const location = document.getElementById('location').value;
        const imageInput = document.getElementById('imageInput');

        if (!itemName || !category || !description || !location) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            let imageUrl = null;

            // Upload image if provided
            if (imageInput.files && imageInput.files[0]) {
                const file = imageInput.files[0];
                const fileName = `${Date.now()}_${file.name}`;
                const filePath = `lost-found/${this.currentUser.id}/${fileName}`;

                const { data, error: uploadError } = await supabase.storage
                    .from('lost-found-images')
                    .upload(filePath, file);

                if (uploadError) {
                    console.warn('Image upload warning (storage might not be configured):', uploadError);
                    // Continue without image
                } else {
                    // Get public URL
                    const { data: urlData } = supabase.storage
                        .from('lost-found-images')
                        .getPublicUrl(filePath);
                    imageUrl = urlData?.publicUrl;
                }
            }

            // Insert into database
            const { data, error } = await supabase
                .from('lost_found_items')
                .insert({
                    user_id: this.currentUser.id,
                    item_name: itemName,
                    category: category,
                    description: description,
                    location: location,
                    image_url: imageUrl,
                    status: 'Pending'
                });

            if (error) throw error;

            // Reset form
            document.getElementById('reportForm').reset();

            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('reportModal'));
            if (modal) modal.hide();

            // Reload items
            await this.loadItems();

            alert('Lost item reported successfully!');

        } catch (error) {
            console.error('Error submitting report:', error);
            alert('Error: ' + error.message);
        }
    }

    async loadItems() {
        try {
            const tbody = document.getElementById('itemsTable');
            if (!tbody) return;

            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Loading...</td></tr>';

            const { data: items, error } = await supabase
                .from('lost_found_items')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!items || items.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No items reported yet</td></tr>';
                return;
            }

            tbody.innerHTML = items.map(item => `
                <tr>
                    <td>${item.item_name}</td>
                    <td>${item.category}</td>
                    <td>${item.location}</td>
                    <td>${this.getStatusBadge(item.status)}</td>
                    <td>${new Date(item.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary" onclick="window.lostFoundInstance.editItem('${item.id}')">Edit</button>
                        <button class="btn btn-sm btn-outline-danger" onclick="window.lostFoundInstance.deleteItem('${item.id}')">Delete</button>
                    </td>
                </tr>
            `).join('');

        } catch (error) {
            console.error('Error loading items:', error);
        }
    }

    getStatusBadge(status) {
        const colors = {
            'Pending': '<span class="badge bg-warning">Pending</span>',
            'Matching': '<span class="badge bg-info">Matching</span>',
            'Found': '<span class="badge bg-success">Found</span>'
        };
        return colors[status] || '<span class="badge bg-secondary">' + status + '</span>';
    }

    async editItem(itemId) {
        // Simple status update (can be enhanced with a full edit form)
        const newStatus = prompt('Enter new status (Pending, Matching, Found):');
        if (!newStatus) return;

        try {
            const { error } = await supabase
                .from('lost_found_items')
                .update({ status: newStatus })
                .eq('id', itemId)
                .eq('user_id', this.currentUser.id);

            if (error) throw error;

            await this.loadItems();
            alert('Item updated!');

        } catch (error) {
            alert('Error: ' + error.message);
        }
    }

    async deleteItem(itemId) {
        if (!confirm('Are you sure you want to delete this item?')) return;

        try {
            const { error } = await supabase
                .from('lost_found_items')
                .delete()
                .eq('id', itemId)
                .eq('user_id', this.currentUser.id);

            if (error) throw error;

            await this.loadItems();
            alert('Item deleted!');

        } catch (error) {
            alert('Error: ' + error.message);
        }
    }

    setupRealtime() {
        const channel = supabase.channel('lostfound_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'lost_found_items',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                () => this.loadItems()
            )
            .subscribe();

        console.log('Lost & Found realtime subscribed');
    }
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.lostFoundInstance = new LostFound();
    });
} else {
    window.lostFoundInstance = new LostFound();
}
