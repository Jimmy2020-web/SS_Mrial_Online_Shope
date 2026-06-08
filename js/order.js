/**
 * Order Page Module
 * Handles order form, calculations, and submission to Google Sheets
 */

const SHIPPING_CHARGE = 150;

let allProducts = [];
let selectedProduct = null;
let orderData = {
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    productId: '',
    productName: '',
    productPrice: 0,
    quantity: 1,
    totalPrice: 0,
    orderNotes: ''
};

/**
 * Initialize Order Page
 */
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Order Page Initializing...');

    // Load products
    await loadProducts();

    // Populate product select
    populateProductSelect();

    // Initialize event listeners
    initializeEventListeners();

    // Check for pre-selected product from URL
    const params = API.getQueryParams();
    if (params.productId) {
        selectProduct(params.productId);
        if (params.quantity) {
            document.getElementById('quantity').value = params.quantity;
            updateTotalPrice();
        }
    }
});

/**
 * Load All Products
 */
async function loadProducts() {
    try {
        // Check cache first
        const cachedProducts = API.getCachedProducts();
        if (cachedProducts) {
            allProducts = cachedProducts;
            console.log('Products loaded from cache');
        } else {
            // Fetch from API
            allProducts = await API.fetchProducts();
            if (allProducts.length > 0) {
                API.cacheProducts(allProducts);
                console.log('Products loaded from API');
            }
        }
    } catch (error) {
        console.error('Load Products Error:', error);
        API.showToast('Failed to load products', 'error');
    }
}

/**
 * Populate Product Select
 */
function populateProductSelect() {
    const select = document.getElementById('productSelect');
    if (!select) return;

    select.innerHTML = '<option value="">-- Choose a product --</option>' +
        allProducts.map(p => `
            <option value="${p['ID']}" data-price="${p['Price']}" data-stock="${p['Stock']}">
                ${p['Product Name']} - ${formatCurrency(parseFloat(p['Price']) || 0)}
            </option>
        `).join('');

    // Add change event listener
    select.addEventListener('change', (e) => {
        if (e.target.value) {
            selectProduct(e.target.value);
        } else {
            clearProductSelection();
        }
    });
}

/**
 * Select Product
 */
function selectProduct(productId) {
    const product = allProducts.find(p => p['ID'] == productId);
    if (!product) return;

    selectedProduct = product;
    orderData.productId = product['ID'];
    orderData.productName = product['Product Name'];
    orderData.productPrice = parseFloat(product['Price']) || 0;

    // Update form fields
    document.getElementById('productSelect').value = productId;
    document.getElementById('productPrice').value = formatCurrency(orderData.productPrice);
    document.getElementById('quantity').value = 1;
    orderData.quantity = 1;

    // Update summary
    updateOrderSummary();
    updateTotalPrice();

    // Show product in summary
    document.getElementById('summaryProduct').style.display = 'block';
}

/**
 * Clear Product Selection
 */
function clearProductSelection() {
    selectedProduct = null;
    document.getElementById('productPrice').value = '';
    document.getElementById('quantity').value = 1;
    document.getElementById('summaryProduct').style.display = 'none';
    updateOrderSummary();
}

/**
 * Initialize Event Listeners
 */
function initializeEventListeners() {
    // Quantity controls
    const decrementBtn = document.getElementById('decrementQty');
    const incrementBtn = document.getElementById('incrementQty');
    const quantityInput = document.getElementById('quantity');

    if (decrementBtn) {
        decrementBtn.addEventListener('click', () => {
            let qty = parseInt(quantityInput.value) || 1;
            if (qty > 1) {
                qty--;
                quantityInput.value = qty;
                updateTotalPrice();
            }
        });
    }

    if (incrementBtn) {
        incrementBtn.addEventListener('click', () => {
            let qty = parseInt(quantityInput.value) || 1;
            const maxStock = selectedProduct ? parseInt(selectedProduct['Stock']) : 1000;
            if (qty < maxStock) {
                qty++;
                quantityInput.value = qty;
                updateTotalPrice();
            }
        });
    }

    if (quantityInput) {
        quantityInput.addEventListener('change', updateTotalPrice);
    }

    // Form submission
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmission);
    }
}

/**
 * Update Total Price
 */
function updateTotalPrice() {
    const quantity = parseInt(document.getElementById('quantity').value) || 1;
    orderData.quantity = quantity;

    if (selectedProduct) {
        orderData.totalPrice = orderData.productPrice * quantity;
        document.getElementById('totalPrice').value = formatCurrency(orderData.totalPrice);
        updateOrderSummary();
    }
}

/**
 * Update Order Summary
 */
function updateOrderSummary() {
    const summaryProduct = document.getElementById('summaryProduct');
    const summaryProductName = document.getElementById('summaryProductName');
    const summaryQuantityText = document.getElementById('summaryQuantityText');
    const summaryProductTotal = document.getElementById('summaryProductTotal');
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryTax = document.getElementById('summaryTax');
    const summaryTotal = document.getElementById('summaryTotal');

    if (!selectedProduct) {
        summaryProduct.style.display = 'none';
        summarySubtotal.textContent = formatCurrency(0);
        summaryTax.textContent = formatCurrency(0);
        summaryTotal.textContent = formatCurrency(0);
        return;
    }

    summaryProductName.textContent = orderData.productName;
    summaryQuantityText.textContent = `Quantity: ${orderData.quantity}`;
    summaryProductTotal.textContent = formatCurrency(orderData.totalPrice);
    summarySubtotal.textContent = formatCurrency(orderData.totalPrice);
    summaryShipping.textContent = formatCurrency(SHIPPING_CHARGE);

    // Calculate tax (e.g., 0%)
    const taxRate = 0.00;
    const tax = orderData.totalPrice * taxRate;
    summaryTax.textContent = formatCurrency(tax);

    const totalWithTaxAndShipping = orderData.totalPrice + tax + SHIPPING_CHARGE;
    summaryTotal.textContent = formatCurrency(totalWithTaxAndShipping);
}

/**
 * Validate Form
 */
function validateOrderForm() {
    const errors = [];

    // Validate customer name
    const customerName = document.getElementById('customerName').value.trim();
    if (!customerName) {
        errors.push('name');
        document.getElementById('customerNameError').classList.remove('d-none');
    } else {
        document.getElementById('customerNameError').classList.add('d-none');
    }

    // Validate phone
    const customerPhone = document.getElementById('customerPhone').value.trim();
    if (!customerPhone || !API.validatePhone(customerPhone)) {
        errors.push('phone');
        document.getElementById('customerPhoneError').classList.remove('d-none');
    } else {
        document.getElementById('customerPhoneError').classList.add('d-none');
    }

    // Validate address
    const customerAddress = document.getElementById('customerAddress').value.trim();
    if (!customerAddress) {
        errors.push('address');
        document.getElementById('customerAddressError').classList.remove('d-none');
    } else {
        document.getElementById('customerAddressError').classList.add('d-none');
    }

    // Validate product
    const productSelect = document.getElementById('productSelect').value;
    if (!productSelect) {
        errors.push('product');
        document.getElementById('productError').classList.remove('d-none');
    } else {
        document.getElementById('productError').classList.add('d-none');
    }

    // Validate quantity
    const quantity = parseInt(document.getElementById('quantity').value) || 0;
    if (!quantity || quantity < 1) {
        errors.push('quantity');
        document.getElementById('quantityError').classList.remove('d-none');
    } else {
        document.getElementById('quantityError').classList.add('d-none');
    }

    // Validate terms
    const agreeTerms = document.getElementById('agreeTerms').checked;
    if (!agreeTerms) {
        errors.push('terms');
        document.getElementById('termsError').classList.remove('d-none');
    } else {
        document.getElementById('termsError').classList.add('d-none');
    }

    return errors.length === 0;
}

/**
 * Handle Order Submission
 */
async function handleOrderSubmission(e) {
    e.preventDefault();

    // Validate form
    if (!validateOrderForm()) {
        API.showToast('Please fill all required fields', 'warning');
        return;
    }

    // Collect form data
    orderData.customerName = document.getElementById('customerName').value.trim();
    orderData.customerPhone = document.getElementById('customerPhone').value.trim();
    orderData.customerEmail = document.getElementById('customerEmail').value.trim();
    orderData.customerAddress = document.getElementById('customerAddress').value.trim();
    orderData.orderNotes = document.getElementById('orderNotes').value.trim();

    // Show loading state
    const submitBtn = document.getElementById('submitOrderBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
    submitBtn.disabled = true;

    try {
        // Generate order ID
        const orderId = API.generateOrderId();

        // Prepare data for submission
        const taxRate = 0.00;
        const tax = orderData.totalPrice * taxRate;
        const totalAmount = orderData.totalPrice + SHIPPING_CHARGE + tax;

        const submissionData = {
            orderId: orderId,
            date: new Date().toISOString(),
            customerName: orderData.customerName,
            customerPhone: orderData.customerPhone,
            customerEmail: orderData.customerEmail,
            customerAddress: orderData.customerAddress,
            productId: orderData.productId,
            productName: orderData.productName,
            productPrice: orderData.productPrice,
            quantity: orderData.quantity,
            shippingCharge: SHIPPING_CHARGE,
            tax: tax,
            totalPrice: orderData.totalPrice,
            totalAmount: totalAmount,
            orderNotes: orderData.orderNotes
        };

        // Submit to Google Sheets via API
        const result = await API.submitOrder(submissionData);

        if (result.success) {
            // Save locally as backup
            API.saveOrderToLocalStorage(submissionData);

            // Show success modal
            showSuccessModal(result.orderId || orderId);

            // Reset form
            document.getElementById('orderForm').reset();
            clearProductSelection();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Order Submission Error:', error);
        API.showToast(error.message || 'Failed to submit order. Please try again.', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

/**
 * Show Success Modal
 */
function showSuccessModal(orderId) {
    document.getElementById('orderIdDisplay').textContent = orderId;
    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
}

// Export functions for global access
window.OrderModule = {
    selectProduct,
    clearProductSelection,
    updateTotalPrice,
    updateOrderSummary,
    validateOrderForm,
    handleOrderSubmission,
    showSuccessModal
};
