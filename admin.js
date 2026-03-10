// Mock data initialization if not present
const defaultProducts = [
    {
        id: 't1',
        type: 't-shirt',
        name: 'The Essential White Tee',
        price: 450,
        qty: 100,
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1780&auto=format&fit=crop'],
        caption: 'Premium heavyweight cotton. A wardrobe staple.'
    },
    {
        id: 't2',
        type: 't-shirt',
        name: 'Midnight Black Crew',
        price: 450,
        qty: 50,
        images: ['https://images.unsplash.com/photo-1503342394128-c104d54dba01?q=80&w=2574&auto=format&fit=crop'],
        caption: 'Sleek, slimming, and effortlessly cool.'
    },
    {
        id: 't3',
        type: 't-shirt',
        name: 'Navy Polo Classic',
        price: 550,
        qty: 30,
        images: ['https://images.unsplash.com/photo-1620799140408-ed5341cd2431?q=80&w=2000&auto=format&fit=crop'],
        caption: 'Refined picket cotton for a smart casual look.'
    },
    {
        id: 't4',
        type: 't-shirt',
        name: 'Heather Grey Henley',
        price: 500,
        qty: 25,
        images: ['https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=2015&auto=format&fit=crop'],
        caption: 'Soft, lived-in feel with button detail.'
    },
    {
        id: 'p1',
        type: 'pant',
        name: 'Tailored Chino - Sand',
        price: 750,
        qty: 60,
        images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=2697&auto=format&fit=crop'],
        caption: 'Perfect for office or casual Fridays.'
    },
    {
        id: 'p2',
        type: 'pant',
        name: 'Slim Fit Black Denim',
        price: 850,
        qty: 40,
        images: ['https://images.unsplash.com/photo-1582552938357-32b906df40cb?q=80&w=2000&auto=format&fit=crop'],
        caption: 'Deep black dye that lasts. Stretchy comfort.'
    },
    {
        id: 'p3',
        type: 'pant',
        name: 'Slate Grey Trousers',
        price: 900,
        qty: 15,
        images: ['https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?q=80&w=2000&auto=format&fit=crop'],
        caption: 'Sharp lines for a sophisticated look.'
    },
    {
        id: 'p4',
        type: 'pant',
        name: 'Utility Cargo Pants',
        price: 800,
        qty: 20,
        images: ['https://images.unsplash.com/photo-1517445312882-5632f777d074?q=80&w=2669&auto=format&fit=crop'],
        caption: 'Functional pockets with a modern tapered fit.'
    }
];

if (!localStorage.getItem('admin_products')) {
    localStorage.setItem('admin_products', JSON.stringify(defaultProducts));
}
if (!localStorage.getItem('admin_orders')) {
    localStorage.setItem('admin_orders', JSON.stringify([]));
}
if (!localStorage.getItem('admin_visits')) {
    localStorage.setItem('admin_visits', '0');
}

// Access Control
function checkAdminPassword() {
    const pass = document.getElementById('admin-pass').value;
    if (pass === '1234') {
        sessionStorage.setItem('admin_login', 'true');
        document.getElementById('login-overlay').classList.add('hidden');
    } else {
        document.getElementById('login-error').classList.remove('hidden');
    }
}

if (sessionStorage.getItem('admin_login') === 'true') {
    document.addEventListener('DOMContentLoaded', () => {
        const overlay = document.getElementById('login-overlay');
        if (overlay) overlay.classList.add('hidden');
    });
}

// Initial Data Load
let products = JSON.parse(localStorage.getItem('admin_products')) || [];
let orders = JSON.parse(localStorage.getItem('admin_orders')) || [];
let visits = parseInt(localStorage.getItem('admin_visits')) || 0;

document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
});

function initDashboard() {
    // Top Tabs
    document.querySelectorAll('.tab-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = e.currentTarget.getAttribute('data-target');
            if (target) switchTab(target);
        });
    });

    // Calculate revenue
    let revenue = 0;
    orders.forEach(o => {
        let totalStr = o.total.replace(/\D/g, ''); // extract numbers
        revenue += parseInt(totalStr) || 0;
    });

    // Populate data
    document.getElementById('stat-visits').innerText = visits;
    document.getElementById('stat-orders').innerText = orders.length;
    document.getElementById('stat-products').innerText = products.length;

    // Add Revenue stat if not exists
    if (!document.getElementById('stat-revenue')) {
        const statsGrid = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-3');
        statsGrid.className = 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8'; // Make it 4 cols
        const revCard = document.createElement('div');
        revCard.className = 'bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4';
        revCard.innerHTML = `
            <div class="w-12 h-12 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600 shrink-0">
                <i class="fa-solid fa-money-bill-wave text-xl"></i>
            </div>
            <div>
                <p class="text-sm text-gray-500 font-medium">Total Revenue</p>
                <h3 class="text-2xl font-bold text-gray-900" id="stat-revenue">${revenue} EGP</h3>
            </div>
        `;
        statsGrid.appendChild(revCard);
    } else {
        document.getElementById('stat-revenue').innerText = revenue + ' EGP';
    }

    renderProductsTable();
    renderOrders();
}

function switchTab(tabId) {
    // Hide all contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
        content.classList.remove('block');
    });

    // Deactivate all links
    document.querySelectorAll('.tab-link').forEach(link => {
        link.classList.remove('bg-white/10', 'active');
    });

    // Activate selected
    document.getElementById(tabId).classList.remove('hidden');
    document.getElementById(tabId).classList.add('block');
    const activeLink = document.querySelector(`.tab-link[data-target="${tabId}"]`);
    if (activeLink) activeLink.classList.add('bg-white/10', 'active');

    // Title update
    const titleMap = {
        'dashboard': 'Dashboard Overview',
        'products': 'Manage Products',
        'orders': 'Recent Orders'
    };
    document.getElementById('page-title').innerText = titleMap[tabId];
}

// --- Products Management ---
function renderProductsTable() {
    const tbody = document.getElementById('admin-products-table');
    tbody.innerHTML = '';

    products.forEach((product, index) => {
        let totalQty = 0;
        let sizesHtml = `<div class="flex gap-1 flex-wrap mt-1">`;
        if (product.sizes) {
            for (let size in product.sizes) {
                totalQty += product.sizes[size];
                sizesHtml += `<span class="text-[10px] px-1.5 py-0.5 rounded border ${product.sizes[size] > 0 ? 'bg-gray-100 border-gray-200' : 'bg-red-50 text-red-400 border-red-100'}">${size}: ${product.sizes[size]}</span>`;
            }
        } else {
            totalQty = product.qty || 0;
        }
        sizesHtml += `</div>`;

        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-50 transition-colors border-b border-gray-100";
        tr.innerHTML = `
            <td class="p-4 flex items-center gap-4">
                <img src="${product.images[0]}" class="w-12 h-12 rounded object-cover">
                <div>
                    <p class="font-bold text-gray-900">${product.name}</p>
                    <p class="text-xs text-gray-400">ID: ${product.id}</p>
                </div>
            </td>
            <td class="p-4 text-gray-600 capitalize">${product.type}</td>
            <td class="p-4 text-gray-900 font-bold">${product.price}</td>
            <td class="p-4">
                <span class="px-2 py-1 rounded-full text-xs font-semibold ${totalQty > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} mb-2 inline-block">
                    Total: ${totalQty} left
                </span>
                ${sizesHtml}
            </td>
            <td class="p-4 text-right space-x-2">
                <button onclick="openEditModal(${index})" class="text-blue-500 hover:text-blue-700 p-2"><i class="fa-solid fa-pen"></i></button>
                <button onclick="removeProduct(${index})" class="text-red-500 hover:text-red-700 p-2"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('stat-products').innerText = products.length;
}

function removeProduct(index) {
    if (confirm('Are you sure you want to remove this product?')) {
        products.splice(index, 1);
        saveProducts();
        renderProductsTable();
    }
}

// Edit Modal
const modal = document.getElementById('edit-modal');
const modalContent = document.getElementById('edit-modal-content');
const editForm = document.getElementById('edit-product-form');

function openEditModal(index) {
    const product = products[index];
    document.getElementById('edit-id').value = index;
    document.getElementById('edit-price').value = product.price;

    // Make sure we have inputs for sizes in the modal dynamically
    const qtyContainer = document.getElementById('edit-qty').parentNode;
    if (product.sizes) {
        qtyContainer.innerHTML = `
            <label class="block text-sm text-gray-500 mb-1">Quantities by Size</label>
            <div class="grid grid-cols-2 gap-2">
                ${['S', 'M', 'L', 'XL'].map(s => `
                    <div class="flex items-center gap-2">
                        <span class="w-6 text-sm font-bold">${s}</span>
                        <input type="number" id="edit-size-${s}" value="${product.sizes[s] || 0}" class="w-full border border-gray-200 rounded p-1 text-sm focus:ring-2 focus:ring-brand-accent focus:outline-none">
                    </div>
                `).join('')}
            </div>
         `;
    } else {
        qtyContainer.innerHTML = `
            <label class="block text-sm text-gray-500 mb-1">Quantity/Stock</label>
            <input type="number" id="edit-qty-legacy" value="${product.qty || 0}" class="w-full border border-gray-200 rounded p-2 focus:ring-2 focus:ring-brand-accent focus:outline-none">
        `;
    }

    document.getElementById('modal-title').innerText = `Edit: ${product.name}`;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
        modalContent.classList.remove('scale-95');
        modalContent.classList.add('scale-100');
    }, 10);
}

function closeEditModal() {
    modalContent.classList.remove('scale-100');
    modalContent.classList.add('scale-95');
    setTimeout(() => {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
    }, 300);
}

editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const index = document.getElementById('edit-id').value;
    const newPrice = document.getElementById('edit-price').value;

    products[index].price = parseInt(newPrice);

    if (products[index].sizes) {
        ['S', 'M', 'L', 'XL'].forEach(s => {
            const input = document.getElementById(`edit-size-${s}`);
            if (input) {
                products[index].sizes[s] = parseInt(input.value) || 0;
            }
        });
    } else {
        const legacyInput = document.getElementById('edit-qty-legacy');
        if (legacyInput) {
            products[index].qty = parseInt(legacyInput.value) || 0;
        }
    }

    saveProducts();
    renderProductsTable();
    closeEditModal();
});

// --- Add Product Management ---
const addModal = document.getElementById('add-modal');
const addModalContent = document.getElementById('add-modal-content');
const addForm = document.getElementById('add-product-form');

function openAddModal() {
    addForm.reset();
    addModal.classList.remove('hidden');
    addModal.classList.add('flex');
    setTimeout(() => {
        addModalContent.classList.remove('scale-95');
        addModalContent.classList.add('scale-100');
    }, 10);
}

function closeAddModal() {
    addModalContent.classList.remove('scale-100');
    addModalContent.classList.add('scale-95');
    setTimeout(() => {
        addModal.classList.remove('flex');
        addModal.classList.add('hidden');
    }, 300);
}

if (addForm) {
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const newProduct = {
            id: document.getElementById('add-type').value.charAt(0) + Date.now(),
            type: document.getElementById('add-type').value,
            name: document.getElementById('add-name').value,
            price: parseInt(document.getElementById('add-price').value),
            caption: document.getElementById('add-caption').value,
            images: [document.getElementById('add-image').value],
            sizes: {
                'S': parseInt(document.getElementById('add-size-S').value) || 0,
                'M': parseInt(document.getElementById('add-size-M').value) || 0,
                'L': parseInt(document.getElementById('add-size-L').value) || 0,
                'XL': parseInt(document.getElementById('add-size-XL').value) || 0
            }
        };

        products.unshift(newProduct);
        saveProducts();
        renderProductsTable();
        closeAddModal();
    });
}

function saveProducts() {
    localStorage.setItem('admin_products', JSON.stringify(products));
}

// --- Orders Management ---
function renderOrders() {
    const container = document.getElementById('orders-container');
    container.innerHTML = '';

    if (orders.length === 0) {
        container.innerHTML = '<div class="p-8 text-center text-gray-500">No orders yet.</div>';
        return;
    }

    const table = document.createElement('table');
    table.className = "w-full text-left border-collapse text-sm";
    table.innerHTML = `
        <thead>
            <tr class="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th class="p-4 font-medium">Date</th>
                <th class="p-4 font-medium">Customer</th>
                <th class="p-4 font-medium">Location</th>
                <th class="p-4 font-medium">Items</th>
                <th class="p-4 font-medium">Total</th>
                <th class="p-4 font-medium text-center">Action</th>
            </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
        </tbody>
    `;

    const tbody = table.querySelector('tbody');

    // Sort orders recent first
    orders.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(order => {
        let itemsHtml = `<div class="text-xs text-gray-500">${order.items}</div>`;
        if (order.itemsRaw && Array.isArray(order.itemsRaw)) {
            itemsHtml = `<div class="flex flex-col gap-2">`;
            order.itemsRaw.forEach(item => {
                itemsHtml += `
                    <div class="flex items-center gap-2 bg-gray-50 p-1.5 rounded border border-gray-100">
                        <img src="${item.image}" class="w-8 h-8 object-cover rounded shadow-sm">
                        <div class="text-xs">
                            <span class="font-bold text-gray-900">${item.name}</span> <br>
                            Size: <span class="font-bold text-gray-800">${item.size}</span> | Qty: <span class="font-bold text-gray-800">${item.qty}</span>
                        </div>
                    </div>
                `;
            });
            itemsHtml += `</div>`;
        }

        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-50 transition-colors";
        tr.innerHTML = `
            <td class="p-4 whitespace-nowrap text-xs text-gray-500">${new Date(order.date).toLocaleString()}</td>
            <td class="p-4">
                <div class="font-bold text-gray-900">${order.name}</div>
                <div class="text-gray-500 text-xs">${order.phone}</div>
            </td>
            <td class="p-4">
                <div class="text-gray-900 text-sm">${order.governorate}</div>
                <div class="text-xs text-gray-500 max-w-[200px] truncate" title="${order.address}">${order.address}</div>
            </td>
            <td class="p-4 w-[250px]">${itemsHtml}</td>
            <td class="p-4 font-bold text-gray-900 whitespace-nowrap">${order.total}</td>
            <td class="p-4 text-center">
                ${order.status === 'delivered' ?
                `<button onclick="confirmDeleteOrder('${order.id}')" class="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded font-bold hover:bg-red-200" title="Delete Order"><i class="fa-solid fa-trash"></i></button>` :
                `<button onclick="markOrderDelivered('${order.id}')" class="text-xs bg-brand-accent text-white px-3 py-1.5 rounded font-bold hover:bg-gray-800"><i class="fa-solid fa-check mr-1"></i> Done</button>`
            }
            </td>
        `;
        tbody.appendChild(tr);
    });

    container.appendChild(table);
}

function markOrderDelivered(orderId) {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex > -1) {
        orders[orderIndex].status = 'delivered';
        localStorage.setItem('admin_orders', JSON.stringify(orders));
        renderOrders();
    }
}

function confirmDeleteOrder(orderId) {
    if (confirm('Are you sure you want to completely delete this delivered order?')) {
        const orderIndex = orders.findIndex(o => o.id === orderId);
        if (orderIndex > -1) {
            orders.splice(orderIndex, 1);
            localStorage.setItem('admin_orders', JSON.stringify(orders));
            renderOrders();

            // update revenue
            let revenue = 0;
            orders.forEach(o => {
                let totalStr = o.total.replace(/\D/g, '');
                revenue += parseInt(totalStr) || 0;
            });
            document.getElementById('stat-orders').innerText = orders.length;
            const revEl = document.getElementById('stat-revenue');
            if (revEl) revEl.innerText = revenue + ' EGP';
        }
    }
}
