// ── CART COUNTER ──
let cartCount = 0;

function updateCartCount() {
    const badges = document.querySelectorAll('#cartCount');
    badges.forEach(badge => {
        badge.textContent = cartCount;
    });
}

function renderCart() {
    const tbody = document.getElementById('cartBody');
    if (!tbody) return;

    if (cartItems.length === 0) {
        tbody.innerHTML = `
            <tr id="emptyCartRow">
                <td colspan="5" class="empty-cart">
                    <div>
                        <p>🛒</p>
                        <p>Your cart is empty</p>
                        <a href="products.html" class="btn btn-primary-petal mt-2">Shop Now</a>
                    </div>
                </td>
            </tr>
        `;
        updateSummary();
        return;
    }

    tbody.innerHTML = cartItems.map(item => `
        <tr id="${item.id}">
            <td>
                <div class="cart-product">
                    <div class="cart-product-img">${item.emoji}</div>
                    <div class="cart-product-info">
                        <span class="cart-product-brand">${item.brand}</span>
                        <h6>${item.name}</h6>
                    </div>
                </div>
            </td>
            <td class="cart-price" data-price="${item.price}">$${item.price.toFixed(2)}</td>
            <td>
                <div class="cart-qty">
                    <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
                    <span class="qty-value">${item.qty}</span>
                    <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
                </div>
            </td>
            <td class="cart-total">$${(item.price * item.qty).toFixed(2)}</td>
            <td>
                <button class="cart-remove" onclick="removeItem('${item.id}')">
                    <i class="bi bi-x-lg"></i>
                </button>
            </td>
        </tr>
    `).join('');

    updateSummary();
}

// Load cart count from localStorage on every page
window.addEventListener('DOMContentLoaded', function() {
    const savedCount = localStorage.getItem('petalCartCount');
    const savedCart = localStorage.getItem('petalCart');

    if (savedCount) {
        cartCount = parseInt(savedCount);
        updateCartCount();
    }

    if (savedCart) {
        cartItems = JSON.parse(savedCart);
    }

    // If we are on cart page, render the items
    if (document.getElementById('cartBody')) {
        renderCart();
    }
});

// ── CART DATA ──
let cartItems = [];

function addToCart(name, brand, price, emoji) {
    // Check if item already exists in cart
    const existing = cartItems.find(item => item.name === name);

    if (existing) {
        existing.qty += 1;
    } else {
        cartItems.push({
            id: 'item' + Date.now(),
            name,
            brand,
            price,
            emoji,
            qty: 1
        });
    }

    cartCount++;
    updateCartCount();
    showNotification('🛒 ' + name + ' added to cart!');

    // Save to localStorage so cart.html can read it
    localStorage.setItem('petalCart', JSON.stringify(cartItems));
    localStorage.setItem('petalCartCount', cartCount);
}

// ── NOTIFICATION TOAST ──
function showNotification(message) {
    const existing = document.getElementById('petalToast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'petalToast';
    toast.innerHTML = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: var(--rose);
        color: white;
        padding: 12px 24px;
        border-radius: 25px;
        font-size: 0.88rem;
        font-family: 'Poppins', sans-serif;
        box-shadow: 0 4px 20px rgba(194, 96, 122, 0.4);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// ── QUANTITY SELECTOR (Product Detail) ──
function increaseQty() {
    const qty = document.getElementById('qty');
    if (qty) qty.textContent = parseInt(qty.textContent) + 1;
}

function decreaseQty() {
    const qty = document.getElementById('qty');
    if (qty && parseInt(qty.textContent) > 1) {
        qty.textContent = parseInt(qty.textContent) - 1;
    }
}

// ── CART PAGE FUNCTIONS ──
let couponApplied = false;

function getCartTotal() {
    let subtotal = 0;
    let itemCount = 0;

    document.querySelectorAll('#cartBody tr').forEach(row => {
        const price = parseFloat(row.querySelector('.cart-price').dataset.price);
        const qty = parseInt(row.querySelector('.qty-value').textContent);
        subtotal += price * qty;
        itemCount += qty;
    });

    return { subtotal, itemCount };
}

function updateSummary() {
    const { subtotal, itemCount } = getCartTotal();

    document.getElementById('subtotalDisplay').textContent = '$' + subtotal.toFixed(2);
    document.getElementById('itemCountLabel').textContent = `Subtotal (${itemCount} items)`;

    let total = subtotal;

    if (couponApplied) {
        const discount = subtotal * 0.2;
        document.getElementById('discountDisplay').textContent = '− $' + discount.toFixed(2);
        document.getElementById('discountRow').style.display = 'flex';
        total = subtotal - discount;
    } else {
        document.getElementById('discountRow').style.display = 'none';
    }

    document.getElementById('totalDisplay').textContent = '$' + total.toFixed(2);
}

function changeQty(itemId, change) {
    const row = document.getElementById(itemId);
    if (!row) return;

    const qtyEl = row.querySelector('.qty-value');
    const price = parseFloat(row.querySelector('.cart-price').dataset.price);
    let qty = parseInt(qtyEl.textContent) + change;

    if (qty < 1) qty = 1;

    qtyEl.textContent = qty;
    row.querySelector('.cart-total').textContent = '$' + (price * qty).toFixed(2);

    // Sync with cartItems
    const item = cartItems.find(i => i.id === itemId);
    if (item) {
        cartCount += (qty - item.qty);
        if (cartCount < 0) cartCount = 0;
        item.qty = qty;
        updateCartCount();
        localStorage.setItem('petalCart', JSON.stringify(cartItems));
        localStorage.setItem('petalCartCount', cartCount);
    }

    updateSummary();
}

function removeItem(itemId) {
    const row = document.getElementById(itemId);
    if (row) {
        row.style.transition = 'opacity 0.3s';
        row.style.opacity = '0';
        setTimeout(() => {
            // Remove from cartItems array
            const item = cartItems.find(i => i.id === itemId);
            if (item) {
                cartCount -= item.qty;
                if (cartCount < 0) cartCount = 0;
                updateCartCount();
            }
            cartItems = cartItems.filter(i => i.id !== itemId);
            localStorage.setItem('petalCart', JSON.stringify(cartItems));
            localStorage.setItem('petalCartCount', cartCount);

            row.remove();
            updateSummary();

            const tbody = document.getElementById('cartBody');
            if (tbody && tbody.querySelectorAll('tr').length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="5" class="empty-cart">
                            <div>
                                <p>🛒</p>
                                <p>Your cart is empty</p>
                                <a href="products.html" class="btn btn-primary-petal mt-2">Shop Now</a>
                            </div>
                        </td>
                    </tr>
                `;
            }
        }, 300);
        showNotification('🗑️ Item removed from cart');
    }
}

function applyCoupon() {
    const input = document.querySelector('.coupon-input input');
    if (!input) return;

    const code = input.value.trim().toUpperCase();

    if (code === 'GLOW20') {
        if (couponApplied) {
            showNotification('✅ Coupon already applied!');
            return;
        }
        couponApplied = true;
        updateSummary();
        showNotification('🎉 Coupon applied! 20% off');
        input.disabled = true;
    } else if (code === '') {
        showNotification('❌ Please enter a coupon code');
    } else {
        showNotification('❌ Invalid coupon code');
    }
}

// ── PASSWORD TOGGLE ──
const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('passwordInput');

if (togglePassword && passwordInput) {
    togglePassword.addEventListener('click', function () {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        this.classList.toggle('bi-eye');
        this.classList.toggle('bi-eye-slash');
    });
}

// ── PRICE RANGE SLIDER ──
const priceRange = document.getElementById('priceRange');
const priceValue = document.getElementById('priceValue');

if (priceRange && priceValue) {
    priceRange.addEventListener('input', function () {
        priceValue.textContent = '$' + this.value;
        filterProducts();
    });
}

// ── PRODUCT FILTERING ──
function filterProducts() {
    const maxPrice = priceRange ? parseInt(priceRange.value) : 100;

    // Get selected categories
    const selectedCategories = [];
    document.querySelectorAll('.filter-check input[id]:checked').forEach(cb => {
        selectedCategories.push(cb.id.toLowerCase());
    });

    // Get selected brands
    const selectedBrands = [];
    ['iunik', 'anua', 'joseon', 'medicube', 'barulab'].forEach(brand => {
        const cb = document.getElementById(brand);
        if (cb && cb.checked) selectedBrands.push(brand);
    });

    // Get selected skin types
    const selectedSkins = [];
    ['normal', 'dry', 'oily', 'combination', 'sensitive'].forEach(skin => {
        const cb = document.getElementById(skin);
        if (cb && cb.checked) selectedSkins.push(skin);
    });

    // Get selected categories from category checkboxes
    const selectedCats = [];
    ['cleansers', 'moisturizers', 'serums', 'sunscreen', 'masks'].forEach(cat => {
        const cb = document.getElementById(cat);
        if (cb && cb.checked) selectedCats.push(cat);
    });

    let visibleCount = 0;

    document.querySelectorAll('[data-category]').forEach(card => {
        const category = card.dataset.category;
        const brand = card.dataset.brand;
        const skin = card.dataset.skin;
        const price = parseFloat(card.dataset.price);

        const priceMatch = price <= maxPrice;
        const categoryMatch = selectedCats.length === 0 || selectedCats.includes(category);
        const brandMatch = selectedBrands.length === 0 || selectedBrands.includes(brand);
        const skinMatch = selectedSkins.length === 0 || selectedSkins.includes(skin) || skin === 'all';

        if (priceMatch && categoryMatch && brandMatch && skinMatch) {
            card.style.display = '';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });

    // Update results count
    const resultsCount = document.querySelector('.results-count');
    if (resultsCount) {
        resultsCount.innerHTML = `Showing <strong>${visibleCount}</strong> of 6 products`;
    }
}

// Filter checkboxes
document.querySelectorAll('.filter-check input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', filterProducts);
});

// ── SORT PRODUCTS ──
const sortSelect = document.querySelector('.sort-select');
if (sortSelect) {
    sortSelect.addEventListener('change', function () {
        const value = this.value;

        // Find the products grid more specifically
        const grid = document.querySelector('.col-12.col-lg-9 .row.g-4');
        if (!grid) return;

        const cards = Array.from(grid.querySelectorAll('.col-6'));
        if (cards.length === 0) return;

        cards.sort((a, b) => {
            const priceA = parseFloat(a.querySelector('.price-new')?.textContent.replace('$', '') || 0);
            const priceB = parseFloat(b.querySelector('.price-new')?.textContent.replace('$', '') || 0);
            const ratingA = a.querySelectorAll('.bi-star-fill').length;
            const ratingB = b.querySelectorAll('.bi-star-fill').length;

            if (value === 'Price: Low to High') return priceA - priceB;
            if (value === 'Price: High to Low') return priceB - priceA;
            if (value === 'Top Rated') return ratingB - ratingA;
            return 0;
        });

        // Remove and re-append in new order
        cards.forEach(card => grid.appendChild(card));
        showNotification('✅ Products sorted!');
    });
}

// ── WISHLIST TOGGLE ──
document.addEventListener('click', function (e) {
    if (e.target.closest('.wishlist-btn')) {
        const btn = e.target.closest('.wishlist-btn');
        const icon = btn.querySelector('i');
        icon.classList.toggle('bi-heart');
        icon.classList.toggle('bi-heart-fill');
        btn.style.color = icon.classList.contains('bi-heart-fill')
            ? '#C2607A'
            : '#aaa';

        if (icon.classList.contains('bi-heart-fill')) {
            showNotification('🤍 Added to wishlist!');
        }
    }
});

// ── FORM VALIDATION (Login) ──
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        showNotification('✅ Login successful! Welcome back.');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    });
}

// ── FORM VALIDATION (Register) ──
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const password = document.getElementById('passwordInput');
        const confirm = document.getElementById('confirmPassword');

        if (password && confirm && password.value !== confirm.value) {
            showNotification('❌ Passwords do not match!');
            return;
        }

        showNotification('✅ Account created! Welcome to Petal.');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    });
}

// ── SCROLL TO TOP BUTTON ──
const scrollBtn = document.createElement('button');
scrollBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
scrollBtn.id = 'scrollTopBtn';
scrollBtn.style.cssText = `
    position: fixed;
    bottom: 30px;
    left: 30px;
    background: var(--rose);
    color: white;
    border: none;
    border-radius: 50%;
    width: 45px;
    height: 45px;
    font-size: 1.1rem;
    cursor: pointer;
    display: none;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 15px rgba(194, 96, 122, 0.4);
    z-index: 999;
    transition: all 0.3s;
`;
document.body.appendChild(scrollBtn);

window.addEventListener('scroll', function () {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        navbar.style.boxShadow = window.scrollY > 50
            ? '0 2px 20px rgba(0,0,0,0.08)'
            : 'none';
    }

    scrollBtn.style.display = window.scrollY > 300 ? 'flex' : 'none';
});

scrollBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ── EMPTY CART CSS ──
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    .empty-cart {
        text-align: center;
        padding: 50px !important;
        color: #aaa;
        font-size: 0.9rem;
    }
    .empty-cart p:first-child {
        font-size: 3rem;
        margin-bottom: 10px;
    }
`;
document.head.appendChild(style);

// ── SEARCH BAR ──
const products = [
    { name: 'Vitamin C Serum', brand: 'IUNIK', price: '$29.99', emoji: '🧴', url: 'product-detail.html' },
    { name: 'Hydrating Moisturizer', brand: 'Anua', price: '$24.99', emoji: '💧', url: 'product-detail.html' },
    { name: 'Glow Sunscreen SPF 50', brand: 'Beauty of Joseon', price: '$19.99', emoji: '☀️', url: 'product-detail.html' },
    { name: 'Rose Clay Mask', brand: 'Medicube', price: '$34.99', emoji: '🌿', url: 'product-detail.html' },
    { name: 'Gentle Foam Cleanser', brand: 'Barulab', price: '$18.99', emoji: '🫧', url: 'product-detail.html' },
    { name: 'Propolis Synergy Serum', brand: 'IUNIK', price: '$27.99', emoji: '🌸', url: 'product-detail.html' },
];

function toggleSearch(e) {
    e.preventDefault();
    const searchBar = document.getElementById('searchBar');
    const searchInput = document.getElementById('searchInput');
    if (!searchBar) return;

    searchBar.classList.toggle('active');

    if (searchBar.classList.contains('active')) {
        setTimeout(() => searchInput.focus(), 100);
    } else {
        searchInput.value = '';
        document.getElementById('searchResults').classList.remove('active');
        document.getElementById('searchResults').innerHTML = '';
    }
}

function handleSearch(query) {
    const resultsEl = document.getElementById('searchResults');
    if (!resultsEl) return;

    if (query.trim() === '') {
        resultsEl.classList.remove('active');
        resultsEl.innerHTML = '';
        return;
    }

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.brand.toLowerCase().includes(query.toLowerCase())
    );

    resultsEl.classList.add('active');

    if (filtered.length === 0) {
        resultsEl.innerHTML = `<p class="search-no-results">No products found for "${query}" 😔</p>`;
        return;
    }

    resultsEl.innerHTML = filtered.map(p => `
        <a href="${p.url}" class="search-result-item">
            <div class="search-result-emoji">${p.emoji}</div>
            <div class="search-result-info">
                <strong>${p.name}</strong>
                <span>${p.brand} · ${p.price}</span>
            </div>
        </a>
    `).join('');
}

// ── CONTACT FORM ──
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        showNotification('✅ Message sent! We will get back to you soon.');
        contactForm.reset();
    });
}