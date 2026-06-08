/**
 * Admin Orders Management Module
 * Handles fetching, displaying, and managing orders from Google Sheets
 */

let allOrders = [];
let filteredOrders = [];
let currentOrderId = null;

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    initializeEventListeners();
    loadOrders();
});

/**
 * Check if user is authenticated as admin
 */
function checkAdminAuth() {
    const adminToken = sessionStorage.getItem('admin_token');
    if (adminToken !== 'authenticated') {
        showToast('Please login first', 'warning');
        window.location.href = 'login.html';
    }
}

/**
 * Initialize all event listeners
 */
function initializeEventListeners() {
    // Search and filter
    document.getElementById('searchOrderId').addEventListener('input', applyFilters);
    document.getElementById('statusFilter').addEventListener('change', applyFilters);
    document.getElementById('dateFilter').addEventListener('change', applyFilters);
    document.getElementById('resetFilters').addEventListener('click', resetFilters);

    // Action buttons
    document.getElementById('refreshBtn').addEventListener('click', loadOrders);
    document.getElementById('exportBtn').addEventListener('click', exportOrders);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('updateStatusBtn').addEventListener('click', updateOrderStatus);
    document.getElementById('printReceiptBtn').addEventListener('click', () => {
        if (currentOrderId) {
            printDeliveryReceipt(currentOrderId);
        }
    });
}

/**
 * Load orders from Google Apps Script API
 */
async function loadOrders() {
    try {
        // Show loading state
        showLoadingState(true);

        // Fetch from Google Apps Script
        const response = await fetch(`${API_CONFIG.BASE_URL}?action=getOrders`, {
            method: 'GET',
            mode: 'cors'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        if (data.success && data.orders) {
            allOrders = data.orders;
            filteredOrders = [...allOrders];
            displayOrders(filteredOrders);
            showToast('Orders loaded successfully', 'success');
        } else {
            // If API doesn't have getOrders, use localStorage as fallback
            loadOrdersFromLocalStorage();
        }
    } catch (error) {
        console.error('Load Orders Error:', error);
        loadOrdersFromLocalStorage();
        showToast('Using cached orders data', 'info');
    } finally {
        showLoadingState(false);
    }
}

/**
 * Load orders from localStorage (fallback)
 */
function loadOrdersFromLocalStorage() {
    try {
        const orders = JSON.parse(localStorage.getItem('ss_orders')) || [];
        allOrders = orders;
        filteredOrders = [...allOrders];
        displayOrders(filteredOrders);
    } catch (error) {
        console.error('LocalStorage Error:', error);
        allOrders = [];
        filteredOrders = [];
        showEmptyState();
    }
}

/**
 * Display orders in table
 */
function displayOrders(orders) {
    const tableBody = document.getElementById('ordersTableBody');
    const ordersTable = document.getElementById('ordersTable');
    const emptyState = document.getElementById('emptyState');
    const orderCount = document.getElementById('orderCount');
    console.log('Displaying orders:', orders);

    if (orders.length === 0) {
        ordersTable.style.display = 'none';
        emptyState.style.display = 'block';
        orderCount.textContent = '0 orders';
        return;
    }

    // Clear previous rows
    tableBody.innerHTML = '';

    // Add rows for each order
    orders.forEach(order => {
        const row = createOrderRow(order);
        tableBody.appendChild(row);
    });

    // Show table
    ordersTable.style.display = 'table';
    emptyState.style.display = 'none';
    orderCount.textContent = `${orders.length} order${orders.length !== 1 ? 's' : ''}`;
}

/**
 * Create a table row for an order
 */
function createOrderRow(order) {
    const row = document.createElement('tr');
    const amount = order.totalPrice ? formatCurrency(order.totalPrice) : 'N/A';
    const status = order.status || 'pending';
    const statusBadgeClass = getStatusBadgeClass(status);
console.log('Creating row for order:', order);
    const date = order.timestamp 
        ? formatDate(new Date(order.timestamp)) 
        : 'N/A';
    row.innerHTML = `
        <td>
            <strong>${order.orderId || 'N/A'}</strong>
        </td>
        <td>${order.customerName || 'N/A'}</td>
        <td>${order.customerAddress || 'N/A'}</td>
        <td>${"0" + (order.customerPhone || 'N/A')}</td>
        <td><strong>${amount}</strong></td>
        <td>
            <span class="badge ${statusBadgeClass}">
                ${capitalizeString(status)}
            </span>
        </td>
        <td>${date}</td>
        <td>
            <button class="btn btn-sm btn-info me-1" onclick="viewOrderDetails('${order.orderId}')">
                <i class="fas fa-eye"></i> View
            </button>
        </td>
    `;

    return row;
}

/**
 * Get status badge color class
 */
function getStatusBadgeClass(status) {
    const statusMap = {
        'pending': 'bg-warning',
        'confirmed': 'bg-info',
        'shipped': 'bg-primary',
        'delivered': 'bg-success',
        'cancelled': 'bg-danger'
    };
    return statusMap[status] || 'bg-secondary';
}

/**
 * View order details in modal
 */
function viewOrderDetails(orderId) {
    const order = allOrders.find(o => o.orderId === orderId);
    if (!order) return;

    currentOrderId = orderId;
    const content = document.getElementById('orderDetailsContent');

    const orderProducts = Array.isArray(order.products)
        ? order.products
        : order.productName
            ? [{
                productName: order.productName,
                quantity: order.quantity || 1,
                productPrice: order.productPrice || 0
            }]
            : [];

    const productsHTML = orderProducts.length > 0
        ? orderProducts.map(p => `
            <tr>
                <td>${p.productName || 'N/A'}</td>
                <td>${p.quantity || 0}</td>
                <td>${formatCurrency(p.productPrice || 0)}</td>
                <td>${formatCurrency((p.productPrice || 0) * (p.quantity || 0))}</td>
            </tr>
        `).join('')
        : '<tr><td colspan="4" class="text-center text-muted">No products</td></tr>';

    content.innerHTML = `
        <div class="row mb-3">
            <div class="col-md-6">
                <h6>Customer Information</h6>
                <p><strong>Name:</strong> ${order.customerName || 'N/A'}</p>
                <p><strong>Email:</strong> ${order.note || 'N/A'}</p>
                <p><strong>Phone:</strong> ${"0"+order.customerPhone || 'N/A'}</p>
            </div>
            <div class="col-md-6">
                <h6>Order Information</h6>
                <p><strong>Order ID:</strong> ${order.orderId || 'N/A'}</p>
                <p><strong>Status:</strong> <span class="badge ${getStatusBadgeClass(order.status || 'pending')}">${capitalizeString(order.status || 'pending')}</span></p>
                <p><strong>Date:</strong> ${order.timestamp ? formatDate(new Date(order.timestamp)) : 'N/A'}</p>
            </div>
        </div>

        <h6>Shipping Address</h6>
        <p>
            ${order.customerAddress || 'N/A'}<br>
            ${order.city || ''} ${order.postal || ''}<br>
            ${order.country || ''}
        </p>

        <h6>Products</h6>
        <table class="table table-sm">
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${productsHTML}
            </tbody>
        </table>

        <div class="alert alert-light">
            <div class="d-flex justify-content-between align-items-center">
                <strong>Total Amount:</strong>
                <h5 class="mb-0">${formatCurrency(order.totalPrice || 0)}</h5>
            </div>
        </div>

        ${order.notes ? `<div class="alert alert-info"><strong>Notes:</strong> ${order.notes}</div>` : ''}
    `;

    // Update status select
    const statusUpdate = document.getElementById('statusUpdate');
    statusUpdate.value = order.status || 'pending';

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
    modal.show();
}

/**
 * Print delivery/receive receipt for an order
 */
function printDeliveryReceipt(orderId) {
    const order = allOrders.find(o => o.orderId === orderId);
    if (!order) {
        showToast('Order not found for printing', 'warning');
        return;
    }

    const shippingAddress = [
        order.customerAddress || 'N/A',
        order.city || '',
        order.postal || '',
        order.country || ''
    ].filter(Boolean).join(', ');

    const deliveryNote = order.note || order.notes || 'No additional note';

    const printWindow = window.open('', '_blank', 'width=900,height=700');

    if (!printWindow) {
        showToast('Please allow popups to print the receipt', 'warning');
        return;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8" />
            <title>Courier Delivery Slip - ${order.orderId || 'Order'}</title>
            <style>
                body { font-family: Arial, sans-serif; color: #111; margin: 24px; line-height: 1.4; }
                .page { max-width: 800px; margin: 0 auto; border: 2px solid #111; border-radius: 12px; padding: 18px; }
                .header { text-align: center; border-bottom: 2px dashed #111; padding-bottom: 10px; margin-bottom: 14px; }
                .row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 12px; }
                .box { border: 1px solid #ddd; border-radius: 8px; padding: 10px; background: #fff; }
                .label { font-size: 12px; color: #666; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; }
                .value { font-size: 14px; font-weight: 600; }
                .address { white-space: pre-line; }
                .summary { border-top: 1px dashed #111; margin-top: 14px; padding-top: 10px; font-size: 13px; }
                .badge { display: inline-block; padding: 4px 8px; border-radius: 999px; background: #f2f2f2; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="page">
                <div class="header">
                    <h2 style="margin: 0 0 4px 0;">SS Material Courier Delivery Slip</h2>
                    <div style="font-size: 13px; color: #444;">Order ID: ${order.orderId || 'N/A'}</div>
                </div>

                <div class="row">
                    <div class="box">
                        <div class="label">Customer</div>
                        <div class="value">${order.customerName || 'N/A'}</div>
                        <div style="font-size: 13px; margin-top: 4px;">Phone: ${"0" + (order.customerPhone || 'N/A')}</div>
                    </div>
                    <div class="box">
                        <div class="label">Order Summary</div>
                        <div class="value">${formatCurrency(order.totalPrice || 0)}</div>
                        <div style="font-size: 13px; margin-top: 4px;">Status: <span class="badge">${capitalizeString(order.status || 'pending')}</span></div>
                    </div>
                </div>

                <div class="box">
                    <div class="label">Shipping Address</div>
                    <div class="address">${shippingAddress || 'N/A'}</div>
                </div>

                <div class="summary">
                    <strong>Delivery Note:</strong> ${deliveryNote}<br />
                    <strong>Date:</strong> ${order.timestamp ? formatDate(new Date(order.timestamp)) : 'N/A'}
                </div>

                <div class="summary" style="text-align: right; color: #555; font-size: 12px;">
                    Prepared on ${new Date().toLocaleString()}
                </div>
            </div>
        </body>
        </html>
    `);

    printWindow.document.close();
    setTimeout(() => {
        printWindow.focus();
        printWindow.print();
    }, 300);
}

/**
 * Update order status
 */
async function updateOrderStatus() {
    const newStatus = document.getElementById('statusUpdate').value;
    
    if (!newStatus || !currentOrderId) {
        showToast('Please select a status', 'warning');
        return;
    }

    try {
        // Update in localStorage first
        const orderIndex = allOrders.findIndex(o => o.orderId === currentOrderId);
        if (orderIndex !== -1) {
            allOrders[orderIndex].status = newStatus;
            localStorage.setItem('ss_orders', JSON.stringify(allOrders));
            filteredOrders = [...allOrders];
            displayOrders(filteredOrders);
            
            // Try to sync with Google Apps Script API
            try {
                const response = await fetch(API_CONFIG.BASE_URL, {
                    method: 'POST',
                    mode: 'cors',
                    headers: {
                        "Content-Type": "text/plain",
                    },
                    body: JSON.stringify({
                        action: 'updateOrderStatus',
                        data: {
                            orderId: currentOrderId,
                            status: newStatus
                        }
                    })
                });

                if (response.ok) {
                    const result = await response.json();
                    if (result.success) {
                        console.log('Order status updated in Google Sheet');
                    }
                }
            } catch (apiError) {
                console.warn('Failed to sync with Google Sheet, but local update succeeded:', apiError);
            }
            
            showToast('Order status updated successfully', 'success');
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('orderDetailsModal')).hide();
        }
    } catch (error) {
        console.error('Update Status Error:', error);
        showToast('Failed to update order status', 'error');
    }
}

/**
 * Apply filters to orders
 */
function applyFilters() {
    const searchOrderId = document.getElementById('searchOrderId').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;

    filteredOrders = allOrders.filter(order => {
        // Search filter
        if (searchOrderId && !order.orderId.toLowerCase().includes(searchOrderId)) {
            return false;
        }

        // Status filter
        if (statusFilter && (order.status || 'pending') !== statusFilter) {
            return false;
        }

        // Date filter
        if (dateFilter) {
            const orderDate = new Date(order.timestamp).toISOString().split('T')[0];
            if (orderDate !== dateFilter) {
                return false;
            }
        }

        return true;
    });

    displayOrders(filteredOrders);
}

/**
 * Reset all filters
 */
function resetFilters() {
    document.getElementById('searchOrderId').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('dateFilter').value = '';
    
    filteredOrders = [...allOrders];
    displayOrders(filteredOrders);
    showToast('Filters cleared', 'info');
}

/**
 * Export orders to CSV
 */
function exportOrders() {
    if (filteredOrders.length === 0) {
        showToast('No orders to export', 'warning');
        return;
    }

    const headers = ['Order ID', 'Customer Name', 'Shipping Address', 'Phone', 'Total Amount', 'Status', 'Date'];
    const rows = filteredOrders.map(order => [
        order.orderId,
        order.customerName,
        order.customerAddress,
        order.customerPhone,
        order.totalPrice,
        order.status || 'pending',
        order.timestamp ? new Date(order.timestamp).toLocaleString() : ''
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `orders-${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Orders exported successfully', 'success');
}

/**
 * Handle logout
 */
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('admin_token');
        sessionStorage.removeItem('admin_username');
        sessionStorage.removeItem('admin_login_time');
        showToast('Logged out successfully', 'info');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

/**
 * Show loading state
 */
function showLoadingState(isLoading) {
    const spinner = document.getElementById('loadingSpinner');
    const table = document.getElementById('ordersTable');
    
    if (isLoading) {
        spinner.style.display = 'block';
        table.style.display = 'none';
    } else {
        spinner.style.display = 'none';
    }
}

/**
 * Show empty state
 */
function showEmptyState() {
    document.getElementById('ordersTable').style.display = 'none';
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('orderCount').textContent = '0 orders';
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
        month: 'short',
        day: 'numeric'
    }).format(date);
}

/**
 * Capitalize String
 */
function capitalizeString(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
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
