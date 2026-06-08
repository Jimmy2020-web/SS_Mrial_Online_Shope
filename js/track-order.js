function normalizePhone(phone) {
    return String(phone || '').replace(/\D/g, '');
}

function getOrderField(order, ...keys) {
    for (const key of keys) {
        if (order && order[key] !== undefined && order[key] !== null && order[key] !== '') {
            return order[key];
        }
    }
    return '';
}

function getOrderPhone(order) {
    return getOrderField(order, 'customerPhone', 'Mobile', 'phone', 'customer_mobile');
}

function getOrderId(order) {
    return getOrderField(order, 'orderId', 'Order ID', 'id');
}

function showTrackMessage(message, type = 'info') {
    const messageBox = document.getElementById('trackMessage');
    if (!messageBox) return;
    messageBox.className = `alert alert-${type} mt-4`;
    messageBox.textContent = message;
    messageBox.classList.remove('d-none');
}

function hideTrackMessage() {
    const messageBox = document.getElementById('trackMessage');
    if (!messageBox) return;
    messageBox.classList.add('d-none');
}

function clearResult() {
    const trackResult = document.getElementById('trackResult');
    if (trackResult) trackResult.classList.add('d-none');
    hideTrackMessage();
}

function populateResult(order, source) {
    const trackResult = document.getElementById('trackResult');
    if (!trackResult || !order) return;


    document.getElementById('resultOrderId').textContent = getOrderId(order) || 'N/A';
    document.getElementById('resultCustomerName').textContent = getOrderField(order, 'customerName', 'Customer Name', 'name') || 'N/A';
    document.getElementById('resultPhone').textContent = getOrderPhone(order) || 'N/A';
    document.getElementById('resultProductName').textContent = getOrderField(order, 'productName', 'Product', 'itemName') || 'N/A';
    document.getElementById('resultQuantity').textContent = getOrderField(order, 'quantity', 'Quantity') || 'N/A';
    document.getElementById('resultSubtotal').textContent = order.totalPrice != null ? API.formatCurrency(order.totalPrice) : 'N/A';
    document.getElementById('resultShipping').textContent = order.shippingCharge != null ? API.formatCurrency(order.shippingCharge) : '৳0.00';
    document.getElementById('resultTax').textContent = order.tax != null ? API.formatCurrency(order.tax) : '৳0.00';
    document.getElementById('resultTotalAmount').textContent = order.totalAmount != null ? API.formatCurrency(order.totalAmount) : 'N/A';
    document.getElementById('resultStatus').textContent = order.status || 'Pending';
    document.getElementById('resultTimestamp').textContent = order.timestamp ? API.formatDate(order.timestamp) : 'N/A';
    document.getElementById('resultSource').textContent = `Source: ${source}`;

    trackResult.classList.remove('d-none');
}

async function fetchOrders() {
    return API.fetchOrders();
}

function findOrder(orders, orderId, phone) {
    const normalizedPhone = normalizePhone(phone);
    return orders.find(order => {
        const sameOrderId = String(getOrderId(order) || '').trim().toUpperCase() === String(orderId || '').trim().toUpperCase();
        const orderPhone = normalizePhone(getOrderPhone(order));
        return sameOrderId && orderPhone === normalizedPhone;
    });
}

async function handleTrackOrder(event) {
    event.preventDefault();
    clearResult();

    const orderId = document.getElementById('trackOrderId').value.trim();
    const phone = document.getElementById('trackPhone').value.trim();
    const orderIdError = document.getElementById('trackOrderIdError');
    const phoneError = document.getElementById('trackPhoneError');

    orderIdError.classList.add('d-none');
    phoneError.classList.add('d-none');

    if (!orderId) {
        orderIdError.classList.remove('d-none');
        return;
    }

    if (!phone) {
        phoneError.classList.remove('d-none');
        return;
    }

    showTrackMessage('Searching for your order, please wait...', 'info');

    const orders = await fetchOrders();
    if (!orders || orders.length === 0) {
        showTrackMessage('No order records available at the moment. Please try again later.', 'warning');
        return;
    }

    const order = findOrder(orders, orderId, phone);
    if (!order) {
        showTrackMessage('Order not found. Please verify your Order ID and phone number.', 'danger');
        return;
    }

    populateResult(order, 'Local Search');
}

function initializeTrackOrderPage() {
    const form = document.getElementById('trackOrderForm');
    if (form) {
        form.addEventListener('submit', handleTrackOrder);
    }
}

document.addEventListener('DOMContentLoaded', initializeTrackOrderPage);
