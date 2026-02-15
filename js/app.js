// /**
//  * Saylani Mass IT Hub - JavaScript Application
//  * Firebase Integration + All Modules
//  */

// // ============================================
// // Firebase Configuration
// // ============================================

// // NOTE: Replace these values with your Firebase project credentials
// // Get these from Firebase Console -> Project Settings -> General -> Your apps
// const firebaseConfig = {
//     apiKey: "YOUR_API_KEY",
//     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
//     projectId: "YOUR_PROJECT_ID",
//     storageBucket: "YOUR_PROJECT_ID.appspot.com",
//     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
//     appId: "YOUR_APP_ID"
// };

// // Initialize Firebase
// let app, auth, db;
// let currentUser = null;
// let unsubscribers = [];

// // ============================================
// // Utility Functions
// // ============================================

// function showLoading() {
//     document.getElementById('loadingSpinner').style.display = 'flex';
// }

// function hideLoading() {
//     document.getElementById('loadingSpinner').style.display = 'none';
// }

// function showAlert(message, type = 'info') {
//     const alertDiv = document.createElement('div');
//     alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
//     alertDiv.role = 'alert';
//     alertDiv.innerHTML = `
//         ${message}
//         <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
//     `;
    
//     const container = document.querySelector('.container');
//     container.insertBefore(alertDiv, container.firstChild);
    
//     setTimeout(() => alertDiv.remove(), 5000);
// }

// function formatDate(timestamp) {
//     if (!timestamp) return 'N/A';
//     const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
//     return date.toLocaleDateString('en-US', {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit'
//     });
// }

// function getStatusBadge(status, type = 'complaint') {
//     const statusClasses = {
//         'Pending': 'badge-pending',
//         'Submitted': 'badge-pending',
//         'In Progress': 'badge-progress',
//         'Resolved': 'badge-resolved',
//         'Found': 'badge-found'
//     };
//     const badgeClass = statusClasses[status] || 'badge-pending';
//     return `<span class="badge ${badgeClass}">${status}</span>`;
// }

// // ============================================
// // Authentication Functions
// // ============================================

// async function initializeFirebase() {
//     try {
//         if (!firebase.apps.length) {
//             app = firebase.initializeApp(firebaseConfig);
//         } else {
//             app = firebase.apps[0];
//         }
        
//         auth = firebase.auth();
//         db = firebase.firestore();
        
//         // Set up auth state listener
//         auth.onAuthStateChanged((user) => {
//             currentUser = user;
//             handleAuthStateChange(user);
//         });
        
//         console.log('Firebase initialized successfully');
//     } catch (error) {
//         console.error('Firebase initialization error:', error);
//         showAlert('Firebase initialization failed. Please check your configuration.', 'danger');
//     }
// }

// function handleAuthStateChange(user) {
//     if (user) {
//         // User is logged in
//         document.getElementById('authSection').style.display = 'none';
//         document.getElementById('mainContent').style.display = 'block';
//         document.getElementById('userEmail').textContent = user.email;
//         document.getElementById('userInitial').textContent = user.email.charAt(0).toUpperCase();
        
//         // Load user data
//         loadDashboardData();
//         loadLostFoundItems();
//         loadComplaints();
//         loadVolunteers();
//     } else {
//         // User is logged out
//         document.getElementById('authSection').style.display = 'block';
//         document.getElementById('mainContent').style.display = 'none';
        
//         // Clear all data
//         clearDashboardData();
//     }
// }

// async function handleSignup(event) {
//     event.preventDefault();
    
//     const email = document.getElementById('signupEmail').value;
//     const password = document.getElementById('signupPassword').value;
//     const confirmPassword = document.getElementById('signupConfirmPassword').value;
//     const name = document.getElementById('signupName').value;
    
//     if (password !== confirmPassword) {
//         showAlert('Passwords do not match!', 'danger');
//         return;
//     }
    
//     if (password.length < 6) {
//         showAlert('Password must be at least 6 characters!', 'danger');
//         return;
//     }
    
//     showLoading();
    
//     try {
//         const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        
//         // Save additional user data to Firestore
//         await db.collection('users').doc(userCredential.user.uid).set({
//             name: name,
//             email: email,
//             createdAt: firebase.firestore.FieldValue.serverTimestamp(),
//             role: 'user'
//         });
        
//         showAlert('Account created successfully!', 'success');
        
//         // Switch to login tab
//         document.getElementById('loginTab').click();
        
//     } catch (error) {
//         console.error('Signup error:', error);
//         showAlert(getErrorMessage(error.code), 'danger');
//     } finally {
//         hideLoading();
//     }
// }

// async function handleLogin(event) {
//     event.preventDefault();
    
//     const email = document.getElementById('loginEmail').value;
//     const password = document.getElementById('loginPassword').value;
    
//     showLoading();
    
//     try {
//         await auth.signInWithEmailAndPassword(email, password);
//         showAlert('Login successful!', 'success');
//     } catch (error) {
//         console.error('Login error:', error);
//         showAlert(getErrorMessage(error.code), 'danger');
//     } finally {
//         hideLoading();
//     }
// }

// async function handleLogout() {
//     try {
//         // Unsubscribe from all real-time listeners
//         unsubscribers.forEach(unsub => unsub());
//         unsubscribers = [];
        
//         await auth.signOut();
//         showAlert('Logged out successfully!', 'success');
//     } catch (error) {
//         console.error('Logout error:', error);
//         showAlert('Error logging out!', 'danger');
//     }
// }

// function getErrorMessage(errorCode) {
//     const messages = {
//         'auth/email-already-in-use': 'This email is already registered!',
//         'auth/invalid-email': 'Invalid email address!',
//         'auth/operation-not-allowed': 'Operation not allowed!',
//         'auth/weak-password': 'Password is too weak!',
//         'auth/user-disabled': 'This account has been disabled!',
//         'auth/user-not-found': 'No account found with this email!',
//         'auth/wrong-password': 'Incorrect password!',
//         'auth/invalid-credential': 'Invalid email or password!',
//         'auth/too-many-requests': 'Too many attempts. Please try again later!',
//         'auth/network-request-failed': 'Network error. Please check your connection!'
//     };
//     return messages[errorCode] || 'An error occurred. Please try again!';
// }

// // ============================================
// // Lost & Found Module
// // ============================================

// async function submitLostFoundItem(event) {
//     event.preventDefault();
    
//     const title = document.getElementById('itemTitle').value;
//     const description = document.getElementById('itemDescription').value;
//     const type = document.getElementById('itemType').value;
//     const imageFile = document.getElementById('itemImage').files[0];
    
//     showLoading();
    
//     try {
//         let imageUrl = '';
        
//         // Upload image if selected
//         if (imageFile) {
//             const storageRef = firebase.storage().ref();
//             const imageRef = storageRef.child(`lost_found/${Date.now()}_${imageFile.name}`);
//             const snapshot = await imageRef.put(imageFile);
//             imageUrl = await snapshot.ref.getDownloadURL();
//         }
        
//         // Save to Firestore
//         await db.collection('lost_found_items').add({
//             title: title,
//             description: description,
//             type: type,
//             imageUrl: imageUrl,
//             status: 'Pending',
//             userId: currentUser.uid,
//             userEmail: currentUser.email,
//             createdAt: firebase.firestore.FieldValue.serverTimestamp()
//         });
        
//         showAlert('Item posted successfully!', 'success');
        
//         // Reset form
//         document.getElementById('lostFoundForm').reset();
        
//         // Close modal
//         const modal = bootstrap.Modal.getInstance(document.getElementById('lostFoundModal'));
//         modal.hide();
        
//         // Reload items
//         loadLostFoundItems();
        
//     } catch (error) {
//         console.error('Error posting item:', error);
//         showAlert('Error posting item. Please try again!', 'danger');
//     } finally {
//         hideLoading();
//     }
// }

// async function loadLostFoundItems() {
//     const container = document.getElementById('lostFoundItems');
//     container.innerHTML = '<div class="text-center"><div class="spinner-border spinner-custom" role="status"></div></div>';
    
//     try {
//         // Real-time listener
//         const unsubscribe = db.collection('lost_found_items')
//             .orderBy('createdAt', 'desc')
//             .onSnapshot((snapshot) => {
//                 let html = '';
                
//                 if (snapshot.empty) {
//                     html = `
//                         <div class="empty-state">
//                             <i class="bi bi-inbox"></i>
//                             <h4>No items found</h4>
//                             <p>Be the first to post a lost or found item!</p>
//                         </div>
//                     `;
//                 } else {
//                     snapshot.forEach((doc) => {
//                         const item = doc.data();
//                         html += `
//                             <div class="col-md-6 col-lg-4">
//                                 <div class="card card-custom item-card">
//                                     ${item.imageUrl ? `<img src="${item.imageUrl}" class="card-img-top item-image" alt="${item.title}">` : ''}
//                                     <div class="card-body">
//                                         <div class="d-flex justify-content-between align-items-start mb-2">
//                                             <span class="badge ${item.type === 'Lost' ? 'bg-danger' : 'bg-success'}">${item.type}</span>
//                                             ${getStatusBadge(item.status, 'lost_found')}
//                                         </div>
//                                         <h5 class="card-title">${item.title}</h5>
//                                         <p class="card-text text-muted">${item.description}</p>
//                                         <small class="text-muted">Posted: ${formatDate(item.createdAt)}</small>
//                                         ${item.userId === currentUser?.uid ? `
//                                             <div class="mt-2">
//                                                 <button class="btn btn-sm btn-saylani" onclick="updateItemStatus('${doc.id}', 'Found')">
//                                                     Mark as Found
//                                                 </button>
//                                             </div>
//                                         ` : ''}
//                                     </div>
//                                 </div>
//                             </div>
//                         `;
//                     });
//                 }
                
//                 container.innerHTML = html ? `<div class="row">${html}</div>` : html;
//             });
        
//         unsubscribers.push(unsubscribe);
        
//     } catch (error) {
//         console.error('Error loading items:', error);
//         container.innerHTML = '<div class="alert alert-danger">Error loading items!</div>';
//     }
// }

// async function updateItemStatus(docId, newStatus) {
//     try {
//         await db.collection('lost_found_items').doc(docId).update({
//             status: newStatus
//         });
//         showAlert(`Item marked as ${newStatus}!`, 'success');
//     } catch (error) {
//         console.error('Error updating status:', error);
//         showAlert('Error updating status!', 'danger');
//     }
// }

// // ============================================
// // Complaints Module
// // ============================================

// async function submitComplaint(event) {
//     event.preventDefault();
    
//     const category = document.getElementById('complaintCategory').value;
//     const description = document.getElementById('complaintDescription').value;
//     const location = document.getElementById('complaintLocation').value;
    
//     showLoading();
    
//     try {
//         await db.collection('complaints').add({
//             category: category,
//             description: description,
//             location: location,
//             status: 'Submitted',
//             userId: currentUser.uid,
//             userEmail: currentUser.email,
//             createdAt: firebase.firestore.FieldValue.serverTimestamp(),
//             updatedAt: firebase.firestore.FieldValue.serverTimestamp()
//         });
        
//         showAlert('Complaint submitted successfully!', 'success');
        
//         // Reset form
//         document.getElementById('complaintForm').reset();
        
//         // Close modal
//         const modal = bootstrap.Modal.getInstance(document.getElementById('complaintModal'));
//         modal.hide();
        
//         // Reload complaints
//         loadComplaints();
        
//     } catch (error) {
//         console.error('Error submitting complaint:', error);
//         showAlert('Error submitting complaint. Please try again!', 'danger');
//     } finally {
//         hideLoading();
//     }
// }

// async function loadComplaints() {
//     const container = document.getElementById('complaintsList');
//     container.innerHTML = '<div class="text-center"><div class="spinner-border spinner-custom" role="status"></div></div>';
    
//     try {
//         // Real-time listener
//         const unsubscribe = db.collection('complaints')
//             .orderBy('createdAt', 'desc')
//             .onSnapshot((snapshot) => {
//                 let html = '';
                
//                 if (snapshot.empty) {
//                     html = `
//                         <div class="empty-state">
//                             <i class="bi bi-exclamation-circle"></i>
//                             <h4>No complaints</h4>
//                             <p>No complaints submitted yet.</p>
//                         </div>
//                     `;
//                 } else {
//                     snapshot.forEach((doc) => {
//                         const complaint = doc.data();
//                         const isOwner = complaint.userId === currentUser?.uid;
                        
//                         html += `
//                             <div class="card card-custom mb-3">
//                                 <div class="card-body">
//                                     <div class="d-flex justify-content-between align-items-start">
//                                         <div>
//                                             <h5 class="card-title">
//                                                 <i class="bi bi-tag"></i> ${complaint.category}
//                                             </h5>
//                                             <p class="card-text">${complaint.description}</p>
//                                             ${complaint.location ? `<p class="text-muted small"><i class="bi bi-geo-alt"></i> ${complaint.location}</p>` : ''}
//                                         </div>
//                                         ${getStatusBadge(complaint.status)}
//                                     </div>
//                                     <small class="text-muted">Submitted: ${formatDate(complaint.createdAt)}</small>
//                                     ${isOwner ? `
//                                         <div class="mt-2">
//                                             <button class="btn btn-sm btn-outline-danger" onclick="deleteComplaint('${doc.id}')">
//                                                 <i class="bi bi-trash"></i> Delete
//                                             </button>
//                                         </div>
//                                     ` : ''}
//                                 </div>
//                             </div>
//                         `;
//                     });
//                 }
                
//                 container.innerHTML = html;
//             });
        
//         unsubscribers.push(unsubscribe);
        
//     } catch (error) {
//         console.error('Error loading complaints:', error);
//         container.innerHTML = '<div class="alert alert-danger">Error loading complaints!</div>';
//     }
// }

// async function deleteComplaint(docId) {
//     if (!confirm('Are you sure you want to delete this complaint?')) return;
    
//     try {
//         await db.collection('complaints').doc(docId).delete();
//         showAlert('Complaint deleted!', 'success');
//     } catch (error) {
//         console.error('Error deleting complaint:', error);
//         showAlert('Error deleting complaint!', 'danger');
//     }
// }

// // ============================================
// // Volunteer Module
// // ============================================

// async function submitVolunteer(event) {
//     event.preventDefault();
    
//     const name = document.getElementById('volunteerName').value;
//     const eventName = document.getElementById('volunteerEvent').value;
//     const availability = document.getElementById('volunteerAvailability').value;
//     const phone = document.getElementById('volunteerPhone').value;
    
//     showLoading();
    
//     try {
//         await db.collection('volunteers').add({
//             name: name,
//             event: eventName,
//             availability: availability,
//             phone: phone,
//             userId: currentUser.uid,
//             userEmail: currentUser.email,
//             status: 'Active',
//             createdAt: firebase.firestore.FieldValue.serverTimestamp()
//         });
        
//         showAlert('Volunteer registration successful!', 'success');
        
//         // Reset form
//         document.getElementById('volunteerForm').reset();
        
//         // Close modal
//         const modal = bootstrap.Modal.getInstance(document.getElementById('volunteerModal'));
//         modal.hide();
        
//         // Reload volunteers
//         loadVolunteers();
        
//     } catch (error) {
//         console.error('Error registering volunteer:', error);
//         showAlert('Error registering. Please try again!', 'danger');
//     } finally {
//         hideLoading();
//     }
// }

// async function loadVolunteers() {
//     const userContainer = document.getElementById('myVolunteers');
//     const adminContainer = document.getElementById('allVolunteers');
    
//     userContainer.innerHTML = '<div class="text-center"><div class="spinner-border spinner-custom" role="status"></div></div>';
//     adminContainer.innerHTML = '<div class="text-center"><div class="spinner-border spinner-custom" role="status"></div></div>';
    
//     try {
//         // Load user's volunteers
//         const userUnsubscribe = db.collection('volunteers')
//             .where('userId', '==', currentUser.uid)
//             .orderBy('createdAt', 'desc')
//             .onSnapshot((snapshot) => {
//                 let html = '';
                
//                 if (snapshot.empty) {
//                     html = `
//                         <div class="empty-state">
//                             <i class="bi bi-person-plus"></i>
//                             <h4>Not registered</h4>
//                             <p>You haven't registered as a volunteer yet.</p>
//                         </div>
//                     `;
//                 } else {
//                     snapshot.forEach((doc) => {
//                         const volunteer = doc.data();
//                         html += `
//                             <div class="card card-custom mb-3">
//                                 <div class="card-body">
//                                     <div class="d-flex justify-content-between align-items-start">
//                                         <div>
//                                             <h5 class="card-title">${volunteer.name}</h5>
//                                             <p class="card-text"><strong>Event:</strong> ${volunteer.event}</p>
//                                             <p class="card-text"><strong>Availability:</strong> ${volunteer.availability}</p>
//                                             ${volunteer.phone ? `<p class="card-text"><strong>Phone:</strong> ${volunteer.phone}</p>` : ''}
//                                         </div>
//                                         <span class="badge bg-success">${volunteer.status}</span>
//                                     </div>
//                                     <small class="text-muted">Registered: ${formatDate(volunteer.createdAt)}</small>
//                                 </div>
//                             </div>
//                         `;
//                     });
//                 }
                
//                 userContainer.innerHTML = html;
//             });
        
//         // Load all volunteers (admin view)
//         const adminUnsubscribe = db.collection('volunteers')
//             .orderBy('createdAt', 'desc')
//             .onSnapshot((snapshot) => {
//                 let html = '';
                
//                 if (snapshot.empty) {
//                     html = '<div class="text-muted">No volunteers registered yet.</div>';
//                 } else {
//                     html = '<div class="table-responsive"><table class="table table-custom"><thead><tr><th>Name</th><th>Event</th><th>Availability</th><th>Phone</th><th>Email</th><th>Status</th></tr></thead><tbody>';
                    
//                     snapshot.forEach((doc) => {
//                         const volunteer = doc.data();
//                         html += `
//                             <tr>
//                                 <td>${volunteer.name}</td>
//                                 <td>${volunteer.event}</td>
//                                 <td>${volunteer.availability}</td>
//                                 <td>${volunteer.phone || 'N/A'}</td>
//                                 <td>${volunteer.userEmail}</td>
//                                 <td>${getStatusBadge(volunteer.status)}</td>
//                             </tr>
//                         `;
//                     });
                    
//                     html += '</tbody></table></div>';
//                 }
                
//                 adminContainer.innerHTML = html;
//             });
        
//         unsubscribers.push(userUnsubscribe, adminUnsubscribe);
        
//     } catch (error) {
//         console.error('Error loading volunteers:', error);
//         userContainer.innerHTML = '<div class="alert alert-danger">Error loading volunteers!</div>';
//     }
// }

// // ============================================
// // Dashboard & Notifications
// // ============================================

// async function loadDashboardData() {
//     try {
//         // Get counts for dashboard
//         const [lostFoundSnap, complaintsSnap, volunteersSnap] = await Promise.all([
//             db.collection('lost_found_items').get(),
//             db.collection('complaints').get(),
//             db.collection('volunteers').get()
//         ]);
        
//         // Update dashboard cards
//         document.getElementById('totalLostFound').textContent = lostFoundSnap.size;
//         document.getElementById('totalComplaints').textContent = complaintsSnap.size;
//         document.getElementById('totalVolunteers').textContent = volunteersSnap.size;
        
//         // Load recent activity
//         loadRecentActivity();
        
//         // Set up real-time notifications
//         setupNotifications();
        
//     } catch (error) {
//         console.error('Error loading dashboard:', error);
//     }
// }

// async function loadRecentActivity() {
//     const container = document.getElementById('recentActivity');
    
//     try {
//         const unsubscribe = db.collection('lost_found_items')
//             .orderBy('createdAt', 'desc')
//             .limit(5)
//             .onSnapshot((snapshot) => {
//                 let html = '';
                
//                 if (snapshot.empty) {
//                     html = '<div class="text-muted">No recent activity</div>';
//                 } else {
//                     snapshot.forEach((doc) => {
//                         const item = doc.data();
//                         html += `
//                             <div class="d-flex align-items-center mb-3">
//                                 <div class="flex-shrink-0">
//                                     <div class="bg-light rounded p-2">
//                                         <i class="bi bi-${item.type === 'Lost' ? 'search' : 'check-circle'}"></i>
//                                     </div>
//                                 </div>
//                                 <div class="flex-grow-1 ms-3">
//                                     <div class="fw-medium">${item.type}: ${item.title}</div>
//                                     <small class="text-muted">${formatDate(item.createdAt)}</small>
//                                 </div>
//                                 ${getStatusBadge(item.status)}
//                             </div>
//                         `;
//                     });
//                 }
                
//                 container.innerHTML = html;
//             });
        
//         unsubscribers.push(unsubscribe);
        
//     } catch (error) {
//         console.error('Error loading recent activity:', error);
//     }
// }

// function setupNotifications() {
//     // Monitor Lost & Found items
//     const lostFoundUnsubscribe = db.collection('lost_found_items')
//         .where('userId', '==', currentUser.uid)
//         .onSnapshot((snapshot) => {
//             snapshot.docChanges().forEach((change) => {
//                 if (change.type === 'modified') {
//                     const item = change.doc.data();
//                     if (item.status === 'Found') {
//                         showNotification('Item Found!', `Your item "${item.title}" has been marked as found!`);
//                     }
//                 }
//             });
//         });
    
//     // Monitor Complaints
//     const complaintsUnsubscribe = db.collection('complaints')
//         .where('userId', '==', currentUser.uid)
//         .onSnapshot((snapshot) => {
//             snapshot.docChanges().forEach((change) => {
//                 if (change.type === 'modified') {
//                     const complaint = change.doc.data();
//                     showNotification('Complaint Update!', `Your complaint about "${complaint.category}" is now ${complaint.status}`);
//                 }
//             });
//         });
    
//     unsubscribers.push(lostFoundUnsubscribe, complaintsUnsubscribe);
// }

// function showNotification(title, message) {
//     // Check if browser supports notifications
//     if ('Notification' in window && Notification.permission === 'granted') {
//         new Notification(title, { body: message });
//     }
    
//     // Also show in-app notification
//     const notificationHtml = `
//         <div class="alert alert-info alert-dismissible fade show" role="alert">
//             <strong>${title}</strong> ${message}
//             <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
//         </div>
//     `;
    
//     const container = document.querySelector('.container');
//     container.insertAdjacentHTML('afterbegin', notificationHtml);
    
//     // Auto-remove after 10 seconds
//     setTimeout(() => {
//         const alerts = document.querySelectorAll('.alert');
//         alerts.forEach(alert => alert.remove());
//     }, 10000);
// }

// async function requestNotificationPermission() {
//     if ('Notification' in window && Notification.permission === 'default') {
//         await Notification.requestPermission();
//     }
// }

// function clearDashboardData() {
//     document.getElementById('lostFoundItems').innerHTML = '';
//     document.getElementById('complaintsList').innerHTML = '';
//     document.getElementById('myVolunteers').innerHTML = '';
//     document.getElementById('allVolunteers').innerHTML = '';
//     document.getElementById('recentActivity').innerHTML = '';
//     document.getElementById('totalLostFound').textContent = '0';
//     document.getElementById('totalComplaints').textContent = '0';
//     document.getElementById('totalVolunteers').textContent = '0';
// }

// // ============================================
// // Navigation & Tab Management
// // ============================================

// function showSection(sectionId) {
//     // Hide all sections
//     document.querySelectorAll('.module-section').forEach(section => {
//         section.classList.remove('active');
//     });
    
//     // Show selected section
//     document.getElementById(sectionId).classList.add('active');
    
//     // Update nav links
//     document.querySelectorAll('.nav-link').forEach(link => {
//         link.classList.remove('active');
//     });
    
//     // Add active class to clicked nav link
//     event.target.classList.add('active');
// }

// // ============================================
// // Search & Filter Functions
// // ============================================

// function filterLostFound(type) {
//     // This function can be extended for client-side filtering
//     console.log('Filtering by type:', type);
// }

// function searchItems(query) {
//     // This function can be extended for client-side search
//     console.log('Searching for:', query);
// }

// // ============================================
// // Event Listeners
// // ============================================

// document.addEventListener('DOMContentLoaded', function() {
//     // Initialize Firebase
//     initializeFirebase();
    
//     // Request notification permission
//     requestNotificationPermission();
    
//     // Form submissions
//     const signupForm = document.getElementById('signupForm');
//     if (signupForm) {
//         signupForm.addEventListener('submit', handleSignup);
//     }
    
//     const loginForm = document.getElementById('loginForm');
//     if (loginForm) {
//         loginForm.addEventListener('submit', handleLogin);
//     }
    
//     const lostFoundForm = document.getElementById('lostFoundForm');
//     if (lostFoundForm) {
//         lostFoundForm.addEventListener('submit', submitLostFoundItem);
//     }
    
//     const complaintForm = document.getElementById('complaintForm');
//     if (complaintForm) {
//         complaintForm.addEventListener('submit', submitComplaint);
//     }
    
//     const volunteerForm = document.getElementById('volunteerForm');
//     if (volunteerForm) {
//         volunteerForm.addEventListener('submit', submitVolunteer);
//     }
    
//     // Logout button
//     const logoutBtn = document.getElementById('logoutBtn');
//     if (logoutBtn) {
//         logoutBtn.addEventListener('click', handleLogout);
//     }
    
//     console.log('Saylani Mass IT Hub initialized!');
// });

// // Scroll to top functionality
// window.onscroll = function() {
//     const scrollBtn = document.getElementById('scrollToTop');
//     if (scrollBtn) {
//         if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
//             scrollBtn.style.display = 'flex';
//         } else {
//             scrollBtn.style.display = 'none';
//         }
//     }
// };

// function scrollToTop() {
//     document.body.scrollTop = 0;
//     document.documentElement.scrollTop = 0;
// }
