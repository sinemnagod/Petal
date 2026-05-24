// ── CART COUNTER ──
let cartCount = 0;

function updateCartCount() {
    const badges = document.querySelectorAll('#cartCount');
    badges.forEach(badge => {
        badge.textContent = cartCount;
    });
}

function addToCart() {
    cartCount++;
    updateCartCount();
    showNotification('🛒 Item added to cart!');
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

    updateSummary();
}

function removeItem(itemId) {
    const row = document.getElementById(itemId);
    if (row) {
        row.style.transition = 'opacity 0.3s';
        row.style.opacity = '0';
        setTimeout(() => {
            row.remove();
            updateSummary();

            // Show empty cart message if no items left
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

    const selectedCategories = [];
    document.querySelectorAll('.filter-check input[type="checkbox"]:checked').forEach(cb => {
        selectedCategories.push(cb.id.toLowerCase());
    });

    document.querySelectorAll('.product-card').forEach(card => {
        const priceEl = card.querySelector('.price-new');
        if (!priceEl) return;

        const price = parseFloat(priceEl.textContent.replace('$', ''));
        const show = price <= maxPrice;

        card.closest('.col-6').style.display = show ? '' : 'none';
    });
}

// Filter checkboxes
document.querySelectorAll('.filter-check input').forEach(cb => {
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