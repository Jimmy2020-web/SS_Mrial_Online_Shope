/**
 * Product View/Details Page Module
 * Handles product details, image gallery, specifications, and related products
 */

let allProducts = [];
let currentProduct = null;
let quantity = 1;

/**
 * Initialize Product View Page
 */
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Product View Page Initializing...');

    // Load products
    await loadProducts();

    // Get product ID from URL
    const params = API.getQueryParams();
    const productId = params.id;

    if (productId) {
        loadProductDetails(productId);
    } else {
        API.showToast('Product not found', 'error');
        setTimeout(() => window.location.href = 'products.html', 2000);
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
        API.showToast('পণ্য লোড করতে ব্যর্থ হয়েছে', 'error');
    }
}

/**
 * Load Product Details
 */
function loadProductDetails(productId) {
    currentProduct = allProducts.find(p => p['ID'] == productId);

    if (!currentProduct) {
        API.showToast('Product not found', 'error');
        setTimeout(() => window.location.href = 'products.html', 2000);
        return;
    }

    displayProductDetails();
    displayRelatedProducts();
    initializeEventListeners();
}

/**
 * Display Product Details
 */
function displayProductDetails() {
    if (!currentProduct) return;

    const price = parseFloat(currentProduct['Price']) || 0;
    const stock = parseInt(currentProduct['Stock']) || 0;
    const image = currentProduct['Image URL'] || 'https://via.placeholder.com/600x600?text=No+Image';

    // Update breadcrumb
    document.getElementById('breadcrumbProduct').textContent = currentProduct['Product Name'];

    // Main image
    document.getElementById('mainImage').src = image;
    document.getElementById('mainImage').alt = currentProduct['Product Name'];

    // Thumbnail gallery (using same image for now, can be extended for multiple images)
    const thumbnailGallery = document.getElementById('thumbnailGallery');
    thumbnailGallery.innerHTML = `
        <img src="${image}" alt="Product thumbnail" class="img-thumbnail rounded cursor-pointer" 
             style="width: 80px; height: 80px; object-fit: cover;" 
             onclick="changeMainImage(this.src)" title="Click to view">
    `;

    // Category
    document.getElementById('productCategory').textContent = currentProduct['Category'];

    // Product name
    document.getElementById('productName').textContent = currentProduct['Product Name'];

    // Price
    document.getElementById('productPrice').textContent = price.toFixed(2);

    // Description
    document.getElementById('productDescription').textContent = currentProduct['Description'] || 'Premium quality product';
    document.getElementById('fullDescription').textContent = currentProduct['Description'] || 'Premium quality product';

    // Stock status
    const stockStatus = document.getElementById('stockStatus');
    const stockText = document.getElementById('stockText');
    if (stock > 0) {
        stockStatus.className = 'alert alert-success mb-4 d-flex align-items-center';
        stockText.textContent = `${stock} items in stock`;
    } else {
        stockStatus.className = 'alert alert-danger mb-4 d-flex align-items-center';
        stockText.textContent = 'স্টক শেষ';
    }

    // Availability
    document.getElementById('availableStock').textContent = stock;

    // Specifications
    displaySpecifications();

    // Set initial quantity
    quantity = 1;
    document.getElementById('quantityInput').value = 1;
    document.getElementById('quantityInput').max = stock || 1;
    updateTotalPrice();
}

/**
 * Display Specifications
 */
function displaySpecifications() {
    if (!currentProduct) return;

    const specsContainer = document.getElementById('specifications');
    const fullSpecsContainer = document.getElementById('fullSpecifications');

    // Create specs from product data
    const specs = [
        { label: 'Product ID', value: currentProduct['ID'] },
        { label: 'Category', value: currentProduct['Category'] },
        { label: 'উপলব্ধতা', value: parseInt(currentProduct['Stock']) > 0 ? 'স্টকে আছে' : 'স্টক শেষ' },
        { label: 'Stock Quantity', value: currentProduct['Stock'] + ' units' },
    ];

    const specsHTML = specs.map(spec => `
        <div class="spec-item">
            <span class="spec-label">${spec.label}</span>
            <span class="spec-value">${spec.value}</span>
        </div>
    `).join('');

    specsContainer.innerHTML = specsHTML;
    fullSpecsContainer.innerHTML = `<div class="specs-list">${specsHTML}</div>`;
}

/**
 * Display Related Products
 */
function displayRelatedProducts() {
    if (!currentProduct) return;

    const container = document.getElementById('relatedProducts');
    if (!container) return;

    // Get related products (same category, different product)
    const relatedProducts = allProducts.filter(p => 
        p['Category'] === currentProduct['Category'] && 
        p['ID'] != currentProduct['ID']
    ).slice(0, 4);

    if (relatedProducts.length === 0) {
        container.innerHTML = '<p class="col-12 text-center text-muted">কোনো সম্পর্কিত পণ্য পাওয়া যায়নি</p>';
        return;
    }

    container.innerHTML = relatedProducts.map(product => `
        <div class="col-md-6 col-lg-3">
            <div class="product-card" onclick="redirectToProduct(${product['ID']})">
                <div class="product-image-container">
                    <img src="${product['Image URL'] || 'https://via.placeholder.com/250x250?text=No+Image'}" 
                         alt="${product['Product Name']}" class="w-100 h-100 object-fit-cover" 
                         onerror="this.src='https://via.placeholder.com/250x250?text=No+Image'">
                </div>
                <div class="product-body">
                    <p class="product-category">${product['Category']}</p>
                    <h6 class="product-name">${product['Product Name']}</h6>
                    <h5 class="product-price">${formatCurrency(parseFloat(product['Price']) || 0)}</h5>
                    <button class="btn btn-primary btn-sm w-100">
                        <i class="fas fa-eye me-2"></i>বিস্তারিত দেখুন
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * Initialize Event Listeners
 */
function initializeEventListeners() {
    // Quantity controls
    const decrementBtn = document.getElementById('decrementQty');
    const incrementBtn = document.getElementById('incrementQty');
    const quantityInput = document.getElementById('quantityInput');

    if (decrementBtn) {
        decrementBtn.addEventListener('click', () => {
            if (quantity > 1) {
                quantity--;
                quantityInput.value = quantity;
                updateTotalPrice();
            }
        });
    }

    if (incrementBtn) {
        incrementBtn.addEventListener('click', () => {
            const maxStock = parseInt(currentProduct['Stock']) || 1;
            if (quantity < maxStock) {
                quantity++;
                quantityInput.value = quantity;
                updateTotalPrice();
            }
        });
    }

    if (quantityInput) {
        quantityInput.addEventListener('change', (e) => {
            let value = parseInt(e.target.value) || 1;
            const maxStock = parseInt(currentProduct['Stock']) || 1;
            
            if (value < 1) value = 1;
            if (value > maxStock) value = maxStock;
            
            quantity = value;
            quantityInput.value = quantity;
            updateTotalPrice();
        });
    }

    // Order button
    const orderBtn = document.getElementById('orderNowBtn');
    if (orderBtn) {
        orderBtn.addEventListener('click', () => {
            redirectToOrder(currentProduct['ID']);
        });
    }

    // Share button
    const shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
        shareBtn.addEventListener('click', () => {
            shareProduct();
        });
    }

    // Image zoom
    const mainImage = document.getElementById('mainImage');
    if (mainImage) {
        mainImage.addEventListener('click', () => {
            showImageZoom(mainImage.src);
        });
    }
}

/**
 * Update Total Price
 */
function updateTotalPrice() {
    if (!currentProduct) return;

    const price = parseFloat(currentProduct['Price']) || 0;
    const total = price * quantity;

    // Update quantity input
    const quantityInput = document.getElementById('quantityInput');
    if (quantityInput) {
        quantityInput.value = quantity;
    }
}

/**
 * Change Main Image
 */
function changeMainImage(src) {
    const mainImage = document.getElementById('mainImage');
    if (mainImage) {
        mainImage.src = src;
    }
}

/**
 * Show Image Zoom Modal
 */
function showImageZoom(imageSrc) {
    const modal = document.getElementById('imageZoomModal');
    if (!modal) return;

    document.getElementById('zoomImage').src = imageSrc;
    const bs = new bootstrap.Modal(modal);
    bs.show();
}

/**
 * Share Product
 */
function shareProduct() {
    const productName = currentProduct['Product Name'];
    const productUrl = window.location.href;
    
    // Copy link to clipboard
    API.copyToClipboard(productUrl);
    
    // Share via WhatsApp
    const whatsappText = `Check out this product: ${productName} - ${productUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
    
    // Show options
    const options = confirm('Product link copied! Open WhatsApp to share?');
    if (options) {
        window.open(whatsappUrl, '_blank');
    }
}

/**
 * Redirect to Order Page
 */
function redirectToOrder(productId) {
    window.location.href = `order.html?productId=${productId}&quantity=${quantity}`;
}

/**
 * Redirect to Another Product
 */
function redirectToProduct(productId) {
    window.location.href = `product-view.html?id=${productId}`;
}

// Export functions for global access
window.ProductViewModule = {
    loadProductDetails,
    displayProductDetails,
    displayRelatedProducts,
    changeMainImage,
    showImageZoom,
    shareProduct,
    redirectToOrder,
    redirectToProduct,
    updateTotalPrice
};
