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

    // Show a small notification
    showNotification('🛒 Item added to cart!');
}

// ── NOTIFICATION TOAST ──
function showNotification(message) {
    // Remove existing toast if any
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

    // Remove after 2.5 seconds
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

// ── PASSWORD TOGGLE (Login & Register) ──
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

// ── PRICE RANGE SLIDER (Products page) ──
const priceRange = document.getElementById('priceRange');
const priceValue = document.getElementById('priceValue');

if (priceRange && priceValue) {
    priceRange.addEventListener('input', function () {
        priceValue.textContent = '$' + this.value;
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

// ── NAVBAR SCROLL EFFECT ──
window.addEventListener('scroll', function () {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)';
        } else {
            navbar.style.boxShadow = 'none';
        }
    }
});

// ── TOAST ANIMATION ──
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
`;
document.head.appendChild(style);