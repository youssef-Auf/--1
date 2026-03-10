// --- Configuration ---
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbymFKmv1YhiWD9lCg0oAmDLhN89z0NmPFWT58q2RzAC9azE_zgzyinyDy34GSfxK4oD/exec';

// --- Data Initialization from LocalStorage ---
const _defaultProducts = [
    {
        id: 't1',
        type: 't-shirt',
        name: 'The Essential White Tee',
        price: 450,
        sizes: { 'S': 25, 'M': 25, 'L': 25, 'XL': 25 },
        images: [
            'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1780&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=2574&auto=format&fit=crop'
        ],
        caption: 'Premium heavyweight cotton. A wardrobe staple.'
    },
    {
        id: 't2',
        type: 't-shirt',
        name: 'Midnight Black Crew',
        price: 450,
        sizes: { 'S': 10, 'M': 20, 'L': 15, 'XL': 5 },
        images: [
            'https://images.unsplash.com/photo-1503342394128-c104d54dba01?q=80&w=2574&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1618354691438-25bc04584c23?q=80&w=2015&auto=format&fit=crop'
        ],
        caption: 'Sleek, slimming, and effortlessly cool.'
    },
    {
        id: 't3',
        type: 't-shirt',
        name: 'Navy Polo Classic',
        price: 550,
        sizes: { 'S': 5, 'M': 10, 'L': 10, 'XL': 5 },
        images: [
            'https://images.unsplash.com/photo-1620799140408-ed5341cd2431?q=80&w=2000&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1593030761757-71bd90dbe3e4?q=80&w=2000&auto=format&fit=crop'
        ],
        caption: 'Refined picket cotton for a smart casual look.'
    },
    {
        id: 't4',
        type: 't-shirt',
        name: 'Heather Grey Henley',
        price: 500,
        sizes: { 'S': 10, 'M': 5, 'L': 5, 'XL': 5 },
        images: [
            'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=2015&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?q=80&w=2671&auto=format&fit=crop'
        ],
        caption: 'Soft, lived-in feel with button detail.'
    },
    {
        id: 'p1',
        type: 'pant',
        name: 'Tailored Chino - Sand',
        price: 750,
        sizes: { 'S': 10, 'M': 20, 'L': 20, 'XL': 10 },
        images: [
            'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=2697&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?q=80&w=2574&auto=format&fit=crop'
        ],
        caption: 'Perfect for office or casual Fridays.'
    },
    {
        id: 'p2',
        type: 'pant',
        name: 'Slim Fit Black Denim',
        price: 850,
        sizes: { 'S': 15, 'M': 10, 'L': 10, 'XL': 5 },
        images: [
            'https://images.unsplash.com/photo-1582552938357-32b906df40cb?q=80&w=2000&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=2000&auto=format&fit=crop'
        ],
        caption: 'Deep black dye that lasts. Stretchy comfort.'
    },
    {
        id: 'p3',
        type: 'pant',
        name: 'Slate Grey Trousers',
        price: 900,
        sizes: { 'S': 0, 'M': 5, 'L': 5, 'XL': 5 },
        images: [
            'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?q=80&w=2000&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=2697&auto=format&fit=crop'
        ],
        caption: 'Sharp lines for a sophisticated look.'
    },
    {
        id: 'p4',
        type: 'pant',
        name: 'Utility Cargo Pants',
        price: 800,
        sizes: { 'S': 5, 'M': 5, 'L': 5, 'XL': 5 },
        images: [
            'https://images.unsplash.com/photo-1517445312882-5632f777d074?q=80&w=2669&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?q=80&w=2574&auto=format&fit=crop'
        ],
        caption: 'Functional pockets with a modern tapered fit.'
    }
];

if (!localStorage.getItem('admin_products')) {
    localStorage.setItem('admin_products', JSON.stringify(_defaultProducts));
}

let PRODUCTS = JSON.parse(localStorage.getItem('admin_products')) || [];

// Migrate old data if necessary
let migrated = false;
PRODUCTS.forEach(p => {
    if (!p.sizes) {
        let def = Math.floor((p.qty || 0) / 4);
        p.sizes = { 'S': def, 'M': def, 'L': def, 'XL': def };
        migrated = true;
    }
});
if (migrated) localStorage.setItem('admin_products', JSON.stringify(PRODUCTS));

// Track visit
if (!localStorage.getItem('admin_visits')) {
    localStorage.setItem('admin_visits', '0');
}
if (!sessionStorage.getItem('visited')) {
    let visits = parseInt(localStorage.getItem('admin_visits')) || 0;
    localStorage.setItem('admin_visits', (visits + 1).toString());
    sessionStorage.setItem('visited', 'true');
}

// --- State ---
let cart = [];
let currentImageIndexes = {};

// --- DOM Elements ---
const tShirtGrid = document.getElementById('t-shirts-grid');
const pantsGrid = document.getElementById('pants-grid');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartFooter = document.getElementById('cart-footer');
const cartCountBadges = document.querySelectorAll('#cart-count, #cart-drawer-count');
const cartTotalEl = document.getElementById('cart-total');
const successModal = document.getElementById('success-modal');
const successBackdrop = document.getElementById('success-backdrop');
const successContent = document.getElementById('success-content');
const deliveryDateEl = document.getElementById('delivery-date');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
});

// --- Render Products ---
function renderProducts() {
    tShirtGrid.innerHTML = '';
    pantsGrid.innerHTML = '';

    PRODUCTS.forEach(product => {
        currentImageIndexes[product.id] = 0;

        const card = document.createElement('div');
        // LIGHT THEME CLASSES
        card.className = 'bg-white rounded-md overflow-hidden border border-gray-100 product-card relative group flex flex-col transition-all duration-300 hover:shadow-xl hover:-translate-y-1';

        card.innerHTML = `
            <!-- Image Slider -->
            <div class="relative h-[400px] w-full overflow-hidden bg-gray-100 group">
                <img src="${product.images[0]}" alt="${product.name}" id="img-${product.id}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
                
                <!-- Overlay -->
                <div class="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>

                <!-- Slider Controls -->
                ${product.images.length > 1 ? `
                <button onclick="changeImage('${product.id}', -1)" class="slider-btn absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 text-gray-900 shadow-md p-3 rounded-full transition-all duration-300 transform -translate-x-full group-hover:translate-x-0 hover:bg-white hover:scale-110">
                    <i class="fa-solid fa-chevron-left text-xs"></i>
                </button>
                <button onclick="changeImage('${product.id}', 1)" class="slider-btn absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 text-gray-900 shadow-md p-3 rounded-full transition-all duration-300 transform translate-x-full group-hover:translate-x-0 hover:bg-white hover:scale-110">
                    <i class="fa-solid fa-chevron-right text-xs"></i>
                </button>
                ` : ''}
                
                <div class="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-bold px-3 py-2 rounded-sm shadow-sm">
                    ${product.price} EGP
                </div>
            </div>

            <!-- Content -->
            <div class="p-6 flex flex-col flex-grow relative">
                <h3 class="text-lg font-heading font-bold mb-1 text-gray-900 group-hover:text-brand-accent transition-colors">${product.name}</h3>
                <p class="text-sm text-gray-500 mb-5 font-light leading-relaxed">${product.caption}</p>

                <!-- Size Selector -->
                <div class="mb-6">
                     <span class="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-3 block">Select Size</span>
                    <div class="flex gap-2" id="size-container-${product.id}">
                        ${['S', 'M', 'L', 'XL'].map(size => {
            let available = product.sizes && product.sizes[size] > 0;
            return `<button ${available ? `onclick="selectSize('${product.id}', '${size}')"` : ''} 
                                class="size-btn relative group/size w-10 h-10 rounded border flex items-center justify-center text-xs font-medium transition-all duration-200 
                                ${available ? 'border-gray-200 text-gray-600 hover:border-gray-900 cursor-pointer' : 'border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed'}" 
                                data-size="${size}" 
                                >
                                ${size}
                                ${!available ? `<span class="absolute -top-8 bg-gray-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover/size:opacity-100 whitespace-nowrap pointer-events-none transition-opacity">غير متاح الآن</span>` : ''}
                                </button>`;
        }).join('')}
                    </div>
                </div>

                <button onclick="addToCart('${product.id}')" class="mt-auto w-full bg-gray-900 text-white font-bold py-4 rounded-sm hover:bg-brand-accent transition-all duration-300 flex items-center justify-center gap-2 transform active:scale-[0.98]">
                    Add to Bag <i class="fa-solid fa-arrow-right text-xs"></i>
                </button>
            </div>
        `;

        if (product.type === 't-shirt') {
            tShirtGrid.appendChild(card);
        } else {
            pantsGrid.appendChild(card);
        }
    });
}

// --- Image Slider Logic ---
window.changeImage = function (productId, direction) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    let currentIndex = currentImageIndexes[productId];
    let newIndex = currentIndex + direction;

    if (newIndex < 0) newIndex = product.images.length - 1;
    if (newIndex >= product.images.length) newIndex = 0;

    currentImageIndexes[productId] = newIndex;

    // Update DOM
    const imgEl = document.getElementById(`img-${productId}`);
    if (imgEl) {
        imgEl.style.opacity = '0';
        setTimeout(() => {
            imgEl.src = product.images[newIndex];
            imgEl.onload = () => { imgEl.style.opacity = '1'; };
        }, 200);
    }
}

// --- Size Selection Logic ---
let selectedSizes = {};

window.selectSize = function (productId, size) {
    selectedSizes[productId] = size;

    // Visual update
    const container = document.getElementById(`size-container-${productId}`);
    const buttons = container.querySelectorAll('.size-btn');
    buttons.forEach(btn => {
        if (btn.innerText === size) {
            btn.classList.add('bg-gray-900', 'text-white', 'border-gray-900', 'shadow-md');
            btn.classList.remove('bg-transparent', 'text-gray-600', 'border-gray-200');
        } else {
            btn.classList.remove('bg-gray-900', 'text-white', 'border-gray-900', 'shadow-md');
            btn.classList.add('bg-transparent', 'text-gray-600', 'border-gray-200');
        }
    });
}

// --- Cart Logic ---
window.toggleCart = function () {
    cartDrawer.classList.toggle('translate-x-full');

    if (cartOverlay.classList.contains('hidden')) {
        cartOverlay.classList.remove('hidden');
        setTimeout(() => cartOverlay.classList.remove('opacity-0'), 10);
        document.body.style.overflow = 'hidden';
    } else {
        cartOverlay.classList.add('opacity-0');
        setTimeout(() => {
            cartOverlay.classList.add('hidden')
            document.body.style.overflow = '';
        }, 300);
    }
}

window.addToCart = function (productId) {
    const size = selectedSizes[productId];
    if (!size) {
        const container = document.getElementById(`size-container-${productId}`);
        container.classList.add('animate-pulse');
        setTimeout(() => container.classList.remove('animate-pulse'), 500);
        alert('Please select a size first.');
        return;
    }

    const product = PRODUCTS.find(p => p.id === productId);

    const existingItem = cart.find(item => item.id === productId && item.size === size);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            image: product.images[0],
            size: size,
            qty: 1
        });
    }

    updateCartUI();
    if (cartDrawer.classList.contains('translate-x-full')) {
        toggleCart();
    }
}

window.removeFromCart = function (index) {
    cart.splice(index, 1);
    updateCartUI();
}

window.updateQty = function (index, change) {
    const item = cart[index];
    item.qty += change;
    if (item.qty <= 0) {
        removeFromCart(index);
    } else {
        updateCartUI();
    }
}

function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const countBadge = document.getElementById('cart-count');
    const drawerCount = document.getElementById('cart-drawer-count');

    if (countBadge.innerText != totalCount) {
        countBadge.classList.add('scale-125');
        setTimeout(() => countBadge.classList.remove('scale-125'), 200);
    }

    if (totalCount > 0) {
        countBadge.innerText = totalCount;
        countBadge.classList.remove('hidden');
        drawerCount.innerText = `(${totalCount} items)`;
    } else {
        countBadge.classList.add('hidden');
        drawerCount.innerText = `(0 items)`;
    }

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-center text-gray-500 space-y-4 animate-fade-in">
                <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-3xl mb-2 text-gray-400">
                    <i class="fa-solid fa-basket-shopping"></i>
                </div>
                <div>
                    <p class="text-lg font-bold text-gray-900">Your bag is empty</p>
                    <p class="text-sm text-gray-500">Check out our new arrivals.</p>
                </div>
                <button onclick="toggleCart()" class="text-brand-accent font-semibold hover:underline">Start Shopping</button>
            </div>
        `;
        cartFooter.classList.add('hidden');
    } else {
        cartFooter.classList.remove('hidden');
        cartItemsContainer.innerHTML = '';
        let total = 0;

        cart.forEach((item, index) => {
            total += item.price * item.qty;
            const el = document.createElement('div');
            el.className = 'flex gap-4 bg-white p-4 rounded-lg border border-gray-100 relative group transition-colors animate-slide-up shadow-sm';
            el.innerHTML = `
                <div class="w-20 h-20 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                    <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">
                </div>
                <div class="flex-grow flex flex-col justify-between py-1">
                    <div>
                        <div class="flex justify-between items-start mb-1">
                            <h4 class="font-bold text-sm text-gray-900 line-clamp-1">${item.name}</h4>
                            <button onclick="removeFromCart(${index})" class="text-gray-400 hover:text-red-500 transition-colors">
                                <i class="fa-solid fa-trash-can text-sm"></i>
                            </button>
                        </div>
                        <p class="text-xs text-gray-500">Size: <span class="font-bold text-gray-900">${item.size}</span></p>
                    </div>
                    
                    <div class="flex items-center justify-between mt-2">
                        <div class="flex items-center bg-gray-100 rounded p-0.5">
                            <button onclick="updateQty(${index}, -1)" class="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-black hover:bg-white rounded shadow-sm transition-all"><i class="fa-solid fa-minus text-[10px]"></i></button>
                            <span class="w-8 text-center text-xs font-bold text-gray-900">${item.qty}</span>
                            <button onclick="updateQty(${index}, 1)" class="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-black hover:bg-white rounded shadow-sm transition-all"><i class="fa-solid fa-plus text-[10px]"></i></button>
                        </div>
                        <span class="font-bold text-gray-900 text-sm">${item.price * item.qty} EGP</span>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(el);
        });

        cartTotalEl.innerText = `${total} EGP`;
    }
}

// --- Checkout Logic ---
window.handleCheckout = function (e) {
    e.preventDefault();

    if (cart.length === 0) return;

    const btn = document.getElementById('confirm-btn');
    const originalBtnText = btn.innerHTML;

    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing...';
    btn.disabled = true;
    btn.classList.add('opacity-75', 'cursor-not-allowed');

    const formDataObj = new FormData(e.target);
    const itemsStr = cart.map(i => `${i.name} (${i.size}) x${i.qty}`).join(', ');

    formDataObj.append('items', itemsStr);
    formDataObj.append('total', cartTotalEl.innerText);
    formDataObj.append('order_date', new Date().toLocaleString());

    // Save to LocalStorage for Admin Dashboard
    let existingOrders = JSON.parse(localStorage.getItem('admin_orders')) || [];
    existingOrders.push({
        id: 'ord_' + Date.now(),
        name: formDataObj.get('fullName'),
        phone: formDataObj.get('phone'),
        governorate: formDataObj.get('governorate'),
        address: formDataObj.get('address'),
        items: itemsStr,
        itemsRaw: cart, // Pass raw cart object so we have image and details
        total: cartTotalEl.innerText,
        date: new Date().toISOString(),
        status: 'pending'
    });
    localStorage.setItem('admin_orders', JSON.stringify(existingOrders));

    // Update Stock in LocalStorage
    let updatedProducts = JSON.parse(localStorage.getItem('admin_products')) || PRODUCTS;
    cart.forEach(cartItem => {
        let prod = updatedProducts.find(p => p.id === cartItem.id);
        if (prod && prod.sizes && prod.sizes[cartItem.size] !== undefined) {
            prod.sizes[cartItem.size] -= cartItem.qty;
            if (prod.sizes[cartItem.size] < 0) prod.sizes[cartItem.size] = 0;
        }
    });
    localStorage.setItem('admin_products', JSON.stringify(updatedProducts));
    PRODUCTS = updatedProducts; // update memory
    renderProducts(); // refresh UI to disable out of stock sizes

    // Optional: Also save to Google Script if URL exists
    if (SCRIPT_URL && SCRIPT_URL.includes('script.google.com')) {
        fetch(SCRIPT_URL, {
            method: 'POST',
            body: formDataObj
        })
            .then(response => console.log('Successfully saved to Google Sheets', response))
            .catch(error => console.error('Error saving to Google Sheets!', error.message));
    }

    setTimeout(() => {
        showSuccessModal();
        cart = [];
        updateCartUI();
        e.target.reset();

        btn.innerHTML = originalBtnText;
        btn.disabled = false;
        btn.classList.remove('opacity-75', 'cursor-not-allowed');

        toggleCart();
    }, 1500);
}

// --- Success Modal Logic ---
function showSuccessModal() {
    const today = new Date();
    const deliveryDate = new Date(today);
    deliveryDate.setDate(today.getDate() + 3);

    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    deliveryDateEl.innerText = deliveryDate.toLocaleDateString('en-US', options);

    successModal.classList.remove('hidden');
    setTimeout(() => {
        successBackdrop.classList.remove('opacity-0');
        successContent.classList.remove('opacity-0', 'scale-90');
        successContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

window.closeSuccessModal = function () {
    successBackdrop.classList.add('opacity-0');
    successContent.classList.remove('opacity-100', 'scale-100');
    successContent.classList.add('opacity-0', 'scale-90');

    setTimeout(() => {
        successModal.classList.add('hidden');
    }, 300);
}
