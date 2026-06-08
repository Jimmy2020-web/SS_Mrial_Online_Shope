/**
 * Admin Login Module
 * Handles authentication for admin panel
 */

// Admin credentials (In production, use backend authentication)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: '019255'
};

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const rememberMe = document.getElementById('rememberMe');

    // Check if user is already logged in
    checkExistingLogin();

    // Handle form submission
    loginForm.addEventListener('submit', handleLogin);

    // Load saved credentials if "Remember me" was checked
    const savedUsername = localStorage.getItem('admin_username');
    if (savedUsername) {
        document.getElementById('username').value = savedUsername;
        rememberMe.checked = true;
    }
});

/**
 * Check if user is already logged in
 */
function checkExistingLogin() {
    const adminToken = sessionStorage.getItem('admin_token');
    if (adminToken && adminToken === 'authenticated') {
        window.location.href = 'orders.html';
    }
}

/**
 * Handle login form submission
 */
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Validate credentials (In production, send to backend for verification)
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Set session token
        sessionStorage.setItem('admin_token', 'authenticated');
        sessionStorage.setItem('admin_username', username);
        sessionStorage.setItem('admin_login_time', new Date().toISOString());

        // Remember username if checkbox is checked
        if (rememberMe) {
            localStorage.setItem('admin_username', username);
        } else {
            localStorage.removeItem('admin_username');
        }

        // Show success toast
        showToast('Login successful! Redirecting...', 'success');

        // Redirect to orders page
        setTimeout(() => {
            window.location.href = 'orders.html';
        }, 1500);
    } else {
        // Show error toast
        showToast('Invalid username or password', 'error');
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
    }
}

/**
 * Show Toast Notification
 */
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toastId = 'toast_' + Date.now();
    const iconMap = {
        success: 'fas fa-check-circle',
        error: 'fas fa-times-circle',
        warning: 'fas fa-exclamation-circle',
        info: 'fas fa-info-circle'
    };

    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast-notification ${type}`;
    toast.innerHTML = `
        <i class="toast-icon ${iconMap[type] || iconMap.info}"></i>
        <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => {
        const element = document.getElementById(toastId);
        if (element) {
            element.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => element.remove(), 300);
        }
    }, 4000);
}
