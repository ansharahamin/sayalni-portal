import { supabase } from './supabase.js';
import { protectRoute } from './auth.js';
import { getUserRole } from './role.js';

/**
 * Notifications Module - Realtime notifications for status updates
 * Role-aware: Users get personal updates, Admins get system notifications
 */

export class Notifications {
    constructor() {
        this.currentUser = null;
        this.currentRole = null;
        this.notifications = [];
        this.init();
    }

    async init() {
        const session = await protectRoute();
        if (!session) return;

        this.currentUser = session.user;
        this.currentRole = await getUserRole();

        // Setup realtime listeners based on role
        this.setupRealtimeListeners();

        // Setup UI event listeners
        this.setupUIListeners();
    }

    setupUIListeners() {
        const markAllReadBtn = document.getElementById('markAllReadBtn');
        const clearAllBtn = document.getElementById('clearAllBtn');

        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', () => this.markAllAsRead());
        }

        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => this.clearAll());
        }
    }

    setupRealtimeListeners() {
        if (this.currentRole === 'admin') {
            this.setupAdminNotifications();
        } else {
            this.setupUserNotifications();
        }
    }

    // Notifications for regular users (students)
    setupUserNotifications() {
        // Listen for user's complaint status changes
        supabase.channel('user-notifications')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'complaints',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                (payload) => {
                    if (payload.new.status !== payload.old.status) {
                        this.addNotification({
                            type: 'complaint_update',
                            title: 'Complaint Status Updated',
                            message: `Your complaint "${payload.new.title}" is now <strong>${payload.new.status}</strong>`,
                            icon: 'bi-exclamation-circle',
                            color: 'info'
                        });
                    }
                }
            )
            // Listen for user's lost item status changes
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'lost_found_items',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                (payload) => {
                    if (payload.new.status === 'Found' && payload.old.status !== 'Found') {
                        this.addNotification({
                            type: 'item_found',
                            title: '🎉 Item Found!',
                            message: `Good news! Your lost item <strong>"${payload.new.item_name}"</strong> has been found!`,
                            icon: 'bi-check-circle-fill',
                            color: 'success'
                        });
                    } else if (payload.new.status === 'Matching' && payload.old.status !== 'Matching') {
                        this.addNotification({
                            type: 'item_matching',
                            title: '🔍 Possible Match',
                            message: `There's a possible match for "<strong>${payload.new.item_name}</strong>"`,
                            icon: 'bi-search',
                            color: 'warning'
                        });
                    }
                }
            )
            .subscribe();

        console.log('User notifications listeners setup');
    }

    // Notifications for admin users
    setupAdminNotifications() {
        // Admin gets notified when new complaints are submitted
        supabase.channel('admin-complaints')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'complaints'
                },
                (payload) => {
                    this.addNotification({
                        type: 'new_complaint',
                        title: '⚠️ New Complaint Submitted',
                        message: `New complaint: <strong>"${payload.new.title}"</strong> - Urgency: <strong>${payload.new.urgency}</strong>`,
                        icon: 'bi-exclamation-triangle',
                        color: 'danger'
                    });
                }
            )
            // Admin gets notified when new items are reported
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'lost_found_items'
                },
                (payload) => {
                    this.addNotification({
                        type: 'new_item',
                        title: '📍 New Item Reported',
                        message: `New lost item reported: <strong>"${payload.new.item_name}"</strong> in <strong>${payload.new.location}</strong>`,
                        icon: 'bi-search',
                        color: 'info'
                    });
                }
            )
            // Admin gets notified when new volunteers register
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'volunteers'
                },
                (payload) => {
                    this.addNotification({
                        type: 'new_volunteer',
                        title: '👤 New Volunteer Registration',
                        message: `<strong>${payload.new.full_name}</strong> registered for event: <strong>"${payload.new.event_name}"</strong>`,
                        icon: 'bi-person-plus',
                        color: 'success'
                    });
                }
            )
            // Admin gets notified when complaint status is updated
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'complaints'
                },
                (payload) => {
                    if (payload.new.status !== payload.old.status) {
                        this.addNotification({
                            type: 'complaint_update',
                            title: '📝 Complaint Status Updated',
                            message: `Complaint "${payload.new.title}" changed from ${payload.old.status} to <strong>${payload.new.status}</strong>`,
                            icon: 'bi-pencil-square',
                            color: 'primary'
                        });
                    }
                }
            )
            .subscribe();

        console.log('Admin notifications listeners setup');
    }

    addNotification(notification) {
        // Add timestamp
        notification.timestamp = new Date();
        notification.read = false;
        notification.id = Date.now();

        // Add to array
        this.notifications.unshift(notification);

        // Update UI
        this.renderNotifications();

        // Show toast/alert
        this.showNotificationAlert(notification);
    }

    showNotificationAlert(notification) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${notification.color || 'info'} alert-dismissible fade show`;
        alertDiv.setAttribute('role', 'alert');
        alertDiv.innerHTML = `
            <i class="bi ${notification.icon}"></i>
            <strong>${notification.title}</strong> — ${notification.message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        // Find or create alert container
        let alertContainer = document.querySelector('.alert-container');
        if (!alertContainer) {
            alertContainer = document.createElement('div');
            alertContainer.className = 'alert-container';
            alertContainer.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                max-width: 400px;
            `;
            document.body.appendChild(alertContainer);
        }

        alertContainer.appendChild(alertDiv);

        // Auto remove after 5 seconds
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }

    renderNotifications() {
        const container = document.getElementById('notificationsList');
        if (!container) return;

        if (this.notifications.length === 0) {
            container.innerHTML = `
                <div class="text-center text-muted py-5">
                    <i class="bi bi-bell" style="font-size: 3rem;"></i>
                    <p class="mt-3">No notifications yet</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.notifications.map(notif => `
            <div class="card mb-2 notification-item ${notif.read ? 'read' : 'unread'}">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="card-title mb-1">
                                <i class="bi ${notif.icon}"></i>
                                ${notif.title}
                            </h6>
                            <p class="card-text small mb-1">${notif.message}</p>
                            <small class="text-muted">${this.formatTime(notif.timestamp)}</small>
                        </div>
                        <button class="btn btn-sm btn-close" onclick="window.notificationsInstance.deleteNotification(${notif.id})"></button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    formatTime(date) {
        const now = new Date();
        const diff = now - date;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);

        if (seconds < 60) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return date.toLocaleDateString();
    }

    markAllAsRead() {
        this.notifications.forEach(n => n.read = true);
        this.renderNotifications();
    }

    deleteNotification(id) {
        this.notifications = this.notifications.filter(n => n.id !== id);
        this.renderNotifications();
    }

    clearAll() {
        if (confirm('Clear all notifications?')) {
            this.notifications = [];
            this.renderNotifications();
        }
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.notificationsInstance = new Notifications();
    });
} else {
    window.notificationsInstance = new Notifications();
}
