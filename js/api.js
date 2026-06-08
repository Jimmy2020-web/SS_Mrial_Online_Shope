/**
 * API Service Module
 * Handles all communication with Google Sheets API
 * 
 * Replace YOUR_GOOGLE_APPS_SCRIPT_DEPLOYMENT_URL with your actual Google Apps Script Web App URL
 */

// Configuration
const API_CONFIG = {
    // Replace this with your Google Apps Script Web App deployment URL
    BASE_URL: 'https://script.google.com/macros/s/AKfycbzPa71iSynXW-t3eVVFJv3YHvlEBvltP1sbu8a3_pAfjWO0bLZztLGCCpDxG_8hcJgR9A/exec',
    TIMEOUT: 15000
};

/**
 * Fetch Products from Google Sheets
 */
async function fetchProducts() {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}?action=getProducts`, {
            method: 'GET',
            mode: 'cors'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success) {
            return data.products || [];
        } else {
            console.error('API Error:', data.error);
            showToast('পণ্য আনতে সমস্যা হয়েছে', 'error');
            return [];
        }
    } catch (error) {
        console.error('Fetch Error:', error);
        showToast('পণ্য লোড করতে ব্যর্থ হয়েছে। আবার চেষ্টা করুন।', 'error');
        return [];
    }
}

/**
 * Submit Order to Google Sheets
 */
function normalizeOrders(payload) {
    if (!payload) return [];

    if (Array.isArray(payload)) return payload;

    if (Array.isArray(payload.orders)) return payload.orders;
    if (Array.isArray(payload.data)) return payload.data;
    if (Array.isArray(payload.result)) return payload.result;

    const hasOrderColumns = Object.prototype.hasOwnProperty.call(payload, 'Order ID') ||
        Object.prototype.hasOwnProperty.call(payload, 'Customer Name') ||
        Object.prototype.hasOwnProperty.call(payload, 'Mobile');

    return hasOrderColumns ? [payload] : [];
}

async function fetchOrders() {
    try {
        const response = await fetch(`${API_CONFIG.BASE_URL}?action=getOrders`, {
            method: 'GET',
            mode: 'cors'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const normalized = normalizeOrders(data);

        if (normalized.length > 0) {
            return normalized;
        }

        if (data && data.error) {
            console.warn('Order fetch response error:', data.error);
        }
    } catch (error) {
        console.warn('Order fetch failed, falling back to local storage:', error);
    }

    return getOrdersFromLocalStorage();
}

async function submitOrder(orderData) {
    try {
        const response = await fetch(API_CONFIG.BASE_URL, {
            method: 'POST',
            mode: 'cors',
            headers: {
                "Content-Type": "text/plain",
            },
            body: JSON.stringify({
                action: 'submitOrder',
                data: orderData
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.success) {
            return {
                success: true,
                orderId: result.orderId || generateOrderId(),
                message: result.message || 'Order submitted successfully'
            };
        } else {
            throw new Error(result.error || 'Failed to submit order');
        }
    } catch (error) {
        console.error('Order Submission Error:', error);
        return {
            success: false,
            message: error.message || 'Failed to submit order. Please try again.'
        };
    }
}

/**
 * Generate Order ID (Format: SS-YYYYMMDD-XXXXXX)
 */
function generateOrderId() {
    const now = new Date();
    const date = now.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `SS-${date}-${random}`;
}

/**
 * Save Order to LocalStorage (Backup)
 */
function saveOrderToLocalStorage(order) {
    try {
        const orders = JSON.parse(localStorage.getItem('ss_orders')) || [];
        orders.push({
            ...order,
            id: generateOrderId(),
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('ss_orders', JSON.stringify(orders));
        return true;
    } catch (error) {
        console.error('LocalStorage Error:', error);
        return false;
    }
}

/**
 * Get orders from LocalStorage
 */
function getOrdersFromLocalStorage() {
    try {
        return JSON.parse(localStorage.getItem('ss_orders')) || [];
    } catch (error) {
        console.error('LocalStorage Error:', error);
        return [];
    }
}

/**
 * Cache products in LocalStorage
 */
function cacheProducts(products) {
    try {
        const cache = {
            products: products,
            timestamp: new Date().getTime()
        };
        localStorage.setItem('ss_products_cache', JSON.stringify(cache));
        return true;
    } catch (error) {
        console.error('Cache Error:', error);
        return false;
    }
}

/**
 * Get cached products
 */
function getCachedProducts() {
    try {
        const cache = JSON.parse(localStorage.getItem('ss_products_cache'));
        if (cache && cache.products) {
            // Cache for 1 hour
            const cacheExpiry = 500;
            if (new Date().getTime() - cache.timestamp < cacheExpiry) {
                return cache.products;
            }
        }
        return null;
    } catch (error) {
        console.error('Cache Error:', error);
        return null;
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

/**
 * Validate Email
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Validate Phone
 */
function validatePhone(phone) {
    const re = /^[0-9\s\-\+\(\)]+$/;
    return phone.length >= 10 && re.test(phone);
}

/**
 * Format Currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-BD', {
        style: 'currency',
        currency: 'BDT',
        currencyDisplay: 'symbol'
    }).format(amount);
}

/**
 * Format Date
 */
function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(new Date(date));
}

/**
 * Debounce function for search
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Get URL Query Parameters
 */
function getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const result = {};
    for (let [key, value] of params.entries()) {
        result[key] = value;
    }
    return result;
}

/**
 * Set URL Query Parameters
 */
function setQueryParams(params) {
    const queryString = new URLSearchParams(params).toString();
    window.history.replaceState({}, '', `?${queryString}`);
}

/**
 * Share Product on Social Media
 */
function shareProduct(productName, productUrl) {
    const shareText = `Check out this amazing product: ${productName}`;
    const encodedText = encodeURIComponent(shareText);
    const encodedUrl = encodeURIComponent(productUrl);

    const whatsappUrl = `https://wa.me/01761293854?text=${encodedText}%20${encodedUrl}`;
    window.open(whatsappUrl, '_blank');
}

/**
 * Copy to Clipboard
 */
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(err => {
        console.error('Copy Error:', err);
        showToast('Failed to copy', 'error');
    });
}

/**
 * Back to Top Functionality
 */
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', throttle(() => {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    }, 100));

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/**
 * Initialize Common Features
 */
document.addEventListener('DOMContentLoaded', () => {
    initBackToTop();
});

// Export for use in other modules
window.API = {
    fetchProducts,
    fetchOrders,
    submitOrder,
    generateOrderId,
    saveOrderToLocalStorage,
    getOrdersFromLocalStorage,
    cacheProducts,
    getCachedProducts,
    showToast,
    validateEmail,
    validatePhone,
    formatCurrency,
    formatDate,
    debounce,
    throttle,
    getQueryParams,
    setQueryParams,
    shareProduct,
    copyToClipboard
};
