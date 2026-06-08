/**
 * Products Page Module
 * Handles product listing, filtering, searching, and pagination
 */

let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
const itemsPerPage = 12;
let currentFilters = {
    search: '',
    category: '',
    maxPrice: 10000,
    sort: 'newest'
};

/**
 * Initialize Products Page
 */
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Products Page Initializing...');

    // Load products
    await loadProducts();

    // Initialize filters and search
    initializeFilters();

    // Display initial products
    applyFilters();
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

        updateMaxPrice();
    } catch (error) {
        console.error('Load Products Error:', error);
        API.showToast('পণ্য লোড করতে ব্যর্থ হয়েছে', 'error');
    }
}

/**
 * Initialize Filters and Event Listeners
 */
function initializeFilters() {
    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', API.debounce((e) => {
            currentFilters.search = e.target.value.toLowerCase();
            currentPage = 1;
            applyFilters();
        }, 300));
    }

    // Category filter
    populateCategoryFilter();

    // Price range filter
    const priceRange = document.getElementById('priceRange');
    if (priceRange) {
        priceRange.addEventListener('input', (e) => {
            currentFilters.maxPrice = parseFloat(e.target.value);
            document.getElementById('priceValue').textContent = currentFilters.maxPrice;
            currentPage = 1;
            applyFilters();
        });
    }

    // Sort filter
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            currentFilters.sort = e.target.value;
            currentPage = 1;
            applyFilters();
        });
    }

    // Clear filters
    const clearBtn = document.getElementById('clearFilters');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearAllFilters);
    }

    // Check for category from URL
    const params = API.getQueryParams();
    if (params.category) {
        currentFilters.category = params.category;
        document.getElementById('searchInput').value = '';
    }
}

/**
 * Populate Category Filter
 */
function populateCategoryFilter() {
    const container = document.getElementById('categoryFilter');
    if (!container) return;

    const categories = [...new Set(allProducts.map(p => p['Category']).filter(c => c))];

    container.innerHTML = `
        <div class="form-check mb-2">
            <input class="form-check-input" type="radio" name="category" id="categoryAll" value="" checked>
            <label class="form-check-label" for="categoryAll">
                All Categories (${allProducts.length})
            </label>
        </div>
        ${categories.map((cat, idx) => {
            const count = allProducts.filter(p => p['Category'] === cat).length;
            return `
                <div class="form-check mb-2">
                    <input class="form-check-input" type="radio" name="category" id="category_${idx}" value="${cat}">
                    <label class="form-check-label" for="category_${idx}">
                        ${cat} (${count})
                    </label>
                </div>
            `;
        }).join('')}
    `;

    // Add event listeners
    document.querySelectorAll('input[name="category"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentFilters.category = e.target.value;
            currentPage = 1;
            applyFilters();
        });

        // Set initial category if from URL
        if (radio.value === currentFilters.category) {
            radio.checked = true;
        }
    });
}

/**
 * Update Max Price Based on Products
 */
function updateMaxPrice() {
    if (allProducts.length === 0) return;

    const maxPrice = Math.max(...allProducts.map(p => parseFloat(p['Price']) || 0));
    const priceRange = document.getElementById('priceRange');
    if (priceRange) {
        priceRange.max = maxPrice;
        priceRange.value = maxPrice;
        currentFilters.maxPrice = maxPrice;
        document.getElementById('priceValue').textContent = maxPrice.toFixed(0);
    }
}

/**
 * Apply Filters to Products
 */
function applyFilters() {
    // Start with all products
    filteredProducts = allProducts.filter(product => {
        // Search filter
        if (currentFilters.search) {
            const searchText = currentFilters.search;
            const matches = 
                product['Product Name'].toLowerCase().includes(searchText) ||
                product['Description'].toLowerCase().includes(searchText) ||
                product['Category'].toLowerCase().includes(searchText);
            if (!matches) return false;
        }

        // Category filter
        if (currentFilters.category && product['Category'] !== currentFilters.category) {
            return false;
        }

        // Price filter
        const price = parseFloat(product['Price']) || 0;
        if (price > currentFilters.maxPrice) {
            return false;
        }

        return true;
    });

    // Sort products
    sortProducts();

    // Reset pagination
    currentPage = 1;

    // Display products
    displayProducts();
    updatePagination();
}

/**
 * Sort Products
 */
function sortProducts() {
    switch (currentFilters.sort) {
        case 'price-low':
            filteredProducts.sort((a, b) => parseFloat(a['Price']) - parseFloat(b['Price']));
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => parseFloat(b['Price']) - parseFloat(a['Price']));
            break;
        case 'name':
            filteredProducts.sort((a, b) => a['Product Name'].localeCompare(b['Product Name']));
            break;
        case 'newest':
        default:
            // Keep original order (newest last)
            break;
    }
}

/**
 * Display Products on Current Page
 */
function displayProducts() {
    const container = document.getElementById('productsGrid');
    const noProducts = document.getElementById('noProducts');
    const productCount = document.getElementById('productCount');

    if (!container) return;

    if (filteredProducts.length === 0) {
        container.innerHTML = '';
        noProducts.style.display = 'block';
        productCount.textContent = '0';
        return;
    }

    noProducts.style.display = 'none';
    productCount.textContent = filteredProducts.length;

    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsOnPage = filteredProducts.slice(startIndex, endIndex);

    // Generate HTML
    container.innerHTML = productsOnPage.map(product => createProductCard(product)).join('');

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
                const product = filteredProducts.find(p => p['ID'] == card.dataset.productId);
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

    // Scroll to products
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Create Product Card HTML
 */
function createProductCard(product) {
    const price = parseFloat(product['Price']) || 0;
    const stock = parseInt(product['Stock']) || 0;
    const image = product['Image URL'] || 'https://via.placeholder.com/250x250?text=No+Image';

    return `
        <div class="col-md-6 col-lg-4">
            <div class="product-card" data-product-id="${product['ID']}">
                <div class="product-image-container">
                    <img src="${image}" alt="${product['Product Name']}" class="w-100 h-100 object-fit-cover" onerror="this.src='https://via.placeholder.com/250x250?text=No+Image'">
                    ${product['Featured'] === 'TRUE' || product['Featured'] === true ? '<span class="product-badge featured">বাছাই করা</span>' : ''}
                </div>
                <div class="product-body">
                    <p class="product-name">${product['Product Name']}</p>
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
    const image = product['Image URL'] || 'https://via.placeholder.com/400x400?text=No+Image';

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
 * Update Pagination Controls
 */
function updatePagination() {
    const paginationContainer = document.getElementById('paginationContainer');
    if (!paginationContainer) return;

    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    if (totalPages <= 1) {
        paginationContainer.style.display = 'none';
        return;
    }

    paginationContainer.style.display = 'block';

    const ul = paginationContainer.querySelector('.pagination');
    ul.innerHTML = '';

    // Previous button
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${currentPage - 1}); return false;">Previous</a>`;
    ul.appendChild(prevLi);

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            const li = document.createElement('li');
            li.className = `page-item ${i === currentPage ? 'active' : ''}`;
            li.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${i}); return false;">${i}</a>`;
            ul.appendChild(li);
        } else if (i === 2 && currentPage > 3) {
            const li = document.createElement('li');
            li.className = 'page-item disabled';
            li.innerHTML = '<span class="page-link">...</span>';
            ul.appendChild(li);
        }
    }

    // Next button
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${currentPage + 1}); return false;">Next</a>`;
    ul.appendChild(nextLi);
}

/**
 * Go to Page
 */
function goToPage(pageNum) {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (pageNum >= 1 && pageNum <= totalPages) {
        currentPage = pageNum;
        displayProducts();
        updatePagination();
    }
}

/**
 * Clear All Filters
 */
function clearAllFilters() {
    currentFilters = {
        search: '',
        category: '',
        maxPrice: 10000,
        sort: 'newest'
    };

    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';

    const categoryAll = document.getElementById('categoryAll');
    if (categoryAll) categoryAll.checked = true;

    const priceRange = document.getElementById('priceRange');
    if (priceRange) {
        const maxPrice = Math.max(...allProducts.map(p => parseFloat(p['Price']) || 0));
        priceRange.value = maxPrice;
        document.getElementById('priceValue').textContent = maxPrice;
    }

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) sortSelect.value = 'newest';

    currentPage = 1;
    applyFilters();
    API.showToast('ফিল্টার পরিষ্কার করা হয়েছে', 'info');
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

// Export functions for global access
window.ProductsModule = {
    applyFilters,
    goToPage,
    clearAllFilters,
    redirectToProductDetails,
    redirectToOrder
};
