/**
 * Main App Module - Home Page & Common Features
 */

let allProducts = [];
const productsPerPage = 4;

/**
 * Initialize App
 */
document.addEventListener('DOMContentLoaded', async () => {
    console.log('App Initializing...');

    // Load products
    await loadProducts();

    // Initialize event listeners
    initEventListeners();
});

/**
 * Load All Products
 */
async function loadProducts() {
    try {
        showLoadingState();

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

        // Display products on home page
        displayFeaturedProducts();
        displayNewArrivals();
        displayCategories();

        hideLoadingState();
    } catch (error) {
        console.error('Load Products Error:', error);
        API.showToast('পণ্য লোড করতে ব্যর্থ হয়েছে', 'error');
        hideLoadingState();
    }
}

/**
 * Display Featured Products
 */
function displayFeaturedProducts() {
    const container = document.getElementById('featuredProducts');
    if (!container) return;

    const featured = allProducts.filter(p => p['Featured'] === 'TRUE' || p['Featured'] === true).slice(0, 4);

    if (featured.length === 0) {
        container.innerHTML = '<p class="col-12 text-center text-muted">কোনো বাছাই করা পণ্য পাওয়া যায়নি</p>';
        return;
    }

    container.innerHTML = featured.map(product => createProductCard(product)).join('');

    // Add event listeners
    container.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('button')) {
                const productId = card.dataset.productId;
                redirectToProductDetails(productId);
            }
        });

        const quickViewBtn = card.querySelector('.btn-quick-view');
        if (quickViewBtn) {
            quickViewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const product = allProducts.find(p => p['ID'] == card.dataset.productId);
                if (product) {
                    showQuickView(product);
                }
            });
        }

        const orderBtn = card.querySelector('.btn-order');
        if (orderBtn) {
            orderBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const productId = card.dataset.productId;
                redirectToOrder(productId);
            });
        }
    });
}

/**
 * Display New Arrivals
 */
function displayNewArrivals() {
    const container = document.getElementById('newArrivals');
    if (!container) return;

    // Sort by recent (assuming last items are newest)
    const recent = allProducts.slice(-4).reverse();

    if (recent.length === 0) {
        container.innerHTML = '<p class="col-12 text-center text-muted">কোনো পণ্য পাওয়া যায়নি</p>';
        return;
    }

    container.innerHTML = recent.map(product => createProductCard(product)).join('');

    // Add event listeners
    container.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('button')) {
                const productId = card.dataset.productId;
                redirectToProductDetails(productId);
            }
        });

        const quickViewBtn = card.querySelector('.btn-quick-view');
        if (quickViewBtn) {
            quickViewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const product = allProducts.find(p => p['ID'] == card.dataset.productId);
                if (product) {
                    showQuickView(product);
                }
            });
        }

        const orderBtn = card.querySelector('.btn-order');
        if (orderBtn) {
            orderBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const productId = card.dataset.productId;
                redirectToOrder(productId);
            });
        }
    });
}

/**
 * Display Categories
 */
function displayCategories() {
    const container = document.getElementById('categories');
    if (!container) return;

    // Get unique categories
    const categories = [...new Set(allProducts.map(p => p['Category']).filter(c => c))];

    if (categories.length === 0) {
        container.innerHTML = '<p class="col-12 text-center text-muted">No categories available</p>';
        return;
    }

    container.innerHTML = categories.slice(0, 8).map(category => `
        <div class="col-md-6 col-lg-3">
            <div class="category-card p-4 bg-gradient rounded text-center text-white cursor-pointer" 
                 onclick="filterByCategory('${category}')">
                <div class="category-icon mb-3">
                    <i class="fas fa-tag fa-2x"></i>
                </div>
                <h5 class="mb-2">${category}</h5>
                <p class="mb-0 text-white-50">${allProducts.filter(p => p['Category'] === category).length} টি পণ্য</p>
            </div>
        </div>
    `).join('');

    // Add CSS for category cards
    if (!document.querySelector('#categoryCss')) {
        const style = document.createElement('style');
        style.id = 'categoryCss';
        style.textContent = `
            .category-card {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
                transition: all 0.3s ease;
                cursor: pointer;
            }
            .category-card:hover {
                transform: translateY(-10px);
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            }
        `;
        document.head.appendChild(style);
    }
}

/**
 * Create Product Card HTML
 */
function createProductCard(product) {
    const price = parseFloat(product['Price']) || 0;
    const stock = parseInt(product['Stock']) || 0;
    const image = product['Image URL'] || 'https://via.placeholder.com/250x250?text=No+Image';

    return `
        <div class="col-md-6 col-lg-3">
            <div class="product-card" data-product-id="${product['ID']}">
                <div class="product-image-container">
                    <img src="${image}" alt="${product['Product Name']}" class="w-100 h-100 object-fit-cover" onerror="this.src='https://via.placeholder.com/250x250?text=No+Image'">
                    ${product['Featured'] === 'TRUE' || product['Featured'] === true ? '<span class="product-badge featured">বাছাই করা</span>' : ''}
                </div>
                <div class="product-body">
                    <h6 class="product-name">${product['Product Name']}</h6>
                    <p class="product-description">${product['Description'] || 'উচ্চমানের পণ্য'}</p>
                    <h5 class="product-price">${formatCurrency(price)}</h5>
                    <div class="product-actions">
                        <button class="btn btn-outline-primary btn-sm btn-quick-view" title="দ্রুত দেখুন">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-primary btn-sm btn-order" title="এখন অর্ডার করুন" ${stock === 0 ? 'disabled' : ''}>
                            <i class="fas fa-shopping-cart"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Show Quick View Modal
 */
function showQuickView(product) {
    const modal = document.getElementById('quickViewModal');
    if (!modal) return;

    const price = parseFloat(product['Price']) || 0;
    const stock = parseInt(product['Stock']) || 0;
    const image = product['Image URL'] || './assets/images/profile.png';

    document.getElementById('quickViewImage').src = image;
    document.getElementById('quickViewName').textContent = product['Product Name'];
    document.getElementById('quickViewCategory').textContent = product['Category'];
    document.getElementById('quickViewPrice').textContent = price.toFixed(2);
    document.getElementById('quickViewDescription').textContent = product['Description'] || 'উচ্চমানের পণ্য';
    
    const stockBadge = document.getElementById('quickViewStock');
    if (stock > 0) {
        stockBadge.className = 'badge bg-success';
        stockBadge.textContent = `স্টকে আছে (${stock}টি)`;
    } else {
        stockBadge.className = 'badge bg-danger';
        stockBadge.textContent = 'স্টক শেষ';
    }

    // Handle order button
    const orderBtn = document.getElementById('quickViewOrderBtn');
    orderBtn.onclick = () => {
        redirectToProductDetails(product['ID']);
        const bs = bootstrap.Modal.getInstance(modal);
        if (bs) bs.hide();
    };

    const bs = new bootstrap.Modal(modal);
    bs.show();
}

/**
 * Initialize Event Listeners
 */
function initEventListeners() {
    // Newsletter subscription
    const subscribeBtn = document.getElementById('subscribeBtn');
    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', handleNewsletterSubscription);
    }

    // Smooth scroll on anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}

/**
 * Handle Newsletter Subscription
 */
function handleNewsletterSubscription() {
    const emailInput = document.getElementById('newsletterEmail');
    if (!emailInput) return;

    const email = emailInput.value.trim();

    if (!email) {
        API.showToast('অনুগ্রহ করে ইমেইল লিখুন', 'warning');
        return;
    }

    if (!API.validateEmail(email)) {
        API.showToast('অনুগ্রহ করে বৈধ ইমেইল লিখুন', 'warning');
        return;
    }

    // Save to local storage
    const newsletters = JSON.parse(localStorage.getItem('ss_newsletters')) || [];
    if (!newsletters.includes(email)) {
        newsletters.push(email);
        localStorage.setItem('ss_newsletters', JSON.stringify(newsletters));
    }

    API.showToast('ধন্যবাদ! আপনি সফলভাবে সাবস্ক্রাইব করেছেন।', 'success');
    emailInput.value = '';
}

/**
 * Redirect to Product Details Page
 */
function redirectToProductDetails(productId) {
    window.location.href = `product-view.html?id=${productId}`;
}

/**
 * Redirect to Order Page with Product
 */
function redirectToOrder(productId) {
    window.location.href = `order.html?productId=${productId}`;
}

/**
 * Filter by Category (redirect to products page)
 */
function filterByCategory(category) {
    window.location.href = `products.html?category=${encodeURIComponent(category)}`;
}

/**
 * Show Loading State
 */
function showLoadingState() {
    // Can add loading spinner or skeleton screens here
    console.log('Loading...');
}

/**
 * Hide Loading State
 */
function hideLoadingState() {
    // Can remove loading spinner or skeleton screens here
    console.log('Loading complete');
}

// Export functions for global access
window.AppModule = {
    loadProducts,
    displayFeaturedProducts,
    displayNewArrivals,
    displayCategories,
    showQuickView,
    redirectToProductDetails,
    redirectToOrder,
    filterByCategory
};
