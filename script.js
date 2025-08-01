// إعدادات النظام
const ADMIN_PASSWORD = "admin123"; // كلمة مرور المدير
let menuItems = [
    {
        id: 1,
        name: "برجر لحم",
        price: 25.00,
        description: "برجر لحم طازج مع الخضار والصوص الخاص"
    },
    {
        id: 2,
        name: "دجاج مشوي",
        price: 30.00,
        description: "قطع دجاج مشوية مع الأرز والسلطة"
    },
    {
        id: 3,
        name: "سلطة قيصر",
        price: 18.00,
        description: "سلطة خضراء طازجة مع صوص القيصر والجبن"
    },
    {
        id: 4,
        name: "عصير برتقال طازج",
        price: 8.00,
        description: "عصير برتقال طبيعي 100%"
    }
];

let currentOrder = [];
let tableNumber = "";

// وظائف التنقل بين الصفحات
function showPage(pageId) {
    // إخفاء جميع الصفحات
    const pages = ['userSelection', 'adminLogin', 'adminPanel', 'customerMenu', 'invoicePage'];
    pages.forEach(page => {
        document.getElementById(page).classList.add('hidden');
    });
    
    // إظهار الصفحة المطلوبة
    document.getElementById(pageId).classList.remove('hidden');
}

function showAdminLogin() {
    showPage('adminLogin');
    document.getElementById('adminPassword').focus();
}

function showCustomerMenu() {
    showTableNumberInput();
}

function showTableNumberInput() {
    const tableInput = `
        <div class="table-input">
            <h3>🏷️ رقم الطاولة</h3>
            <input type="number" id="tableNumberInput" placeholder="أدخل رقم الطاولة" min="1" max="50">
            <button class="btn btn-primary" onclick="setTableNumber()">تأكيد</button>
            <button class="btn btn-secondary" onclick="backToSelection()">رجوع</button>
        </div>
    `;
    
    document.getElementById('customerMenu').innerHTML = `
        <div class="header">
            <h2>🍽️ قائمة الطعام</h2>
        </div>
        ${tableInput}
    `;
    
    showPage('customerMenu');
    document.getElementById('tableNumberInput').focus();
}

function setTableNumber() {
    const input = document.getElementById('tableNumberInput');
    if (input.value && input.value > 0) {
        tableNumber = input.value;
        displayCustomerMenu();
    } else {
        alert('يرجى إدخال رقم طاولة صحيح');
    }
}

function backToSelection() {
    showPage('userSelection');
    // إعادة تعيين البيانات
    currentOrder = [];
    tableNumber = "";
    document.getElementById('adminPassword').value = '';
    document.getElementById('loginError').classList.add('hidden');
}

// وظائف المدير
function adminLogin() {
    const password = document.getElementById('adminPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    if (password === ADMIN_PASSWORD) {
        showPage('adminPanel');
        displayAdminMenu();
        document.getElementById('adminPassword').value = '';
        errorDiv.classList.add('hidden');
    } else {
        errorDiv.classList.remove('hidden');
        document.getElementById('adminPassword').value = '';
        document.getElementById('adminPassword').focus();
    }
}

function logout() {
    backToSelection();
}

function addMenuItem() {
    const name = document.getElementById('itemName').value.trim();
    const price = parseFloat(document.getElementById('itemPrice').value);
    const description = document.getElementById('itemDescription').value.trim();
    
    if (!name || !price || price <= 0) {
        alert('يرجى ملء جميع الحقول المطلوبة بشكل صحيح');
        return;
    }
    
    const newItem = {
        id: Date.now(), // استخدام الوقت كمعرف فريد
        name: name,
        price: price,
        description: description || 'لا يوجد وصف'
    };
    
    menuItems.push(newItem);
    
    // مسح النموذج
    document.getElementById('itemName').value = '';
    document.getElementById('itemPrice').value = '';
    document.getElementById('itemDescription').value = '';
    
    // تحديث عرض القائمة
    displayAdminMenu();
    
    alert('تم إضافة الصنف بنجاح!');
}

function deleteMenuItem(itemId) {
    if (confirm('هل أنت متأكد من حذف هذا الصنف؟')) {
        menuItems = menuItems.filter(item => item.id !== itemId);
        displayAdminMenu();
        alert('تم حذف الصنف بنجاح!');
    }
}

function displayAdminMenu() {
    const menuList = document.getElementById('adminMenuList');
    
    if (menuItems.length === 0) {
        menuList.innerHTML = '<p style="text-align: center; color: #7f8c8d;">لا توجد أصناف في القائمة</p>';
        return;
    }
    
    menuList.innerHTML = menuItems.map(item => `
        <div class="menu-item">
            <h4>${item.name}</h4>
            <p>${item.description}</p>
            <div class="menu-item-price">${item.price.toFixed(2)} ريال</div>
            <button class="delete-btn" onclick="deleteMenuItem(${item.id})">
                🗑️ حذف
            </button>
        </div>
    `).join('');
}

// وظائف الزبون
function displayCustomerMenu() {
    const menuContainer = `
        <div class="header">
            <h2>🍽️ قائمة الطعام - طاولة رقم ${tableNumber}</h2>
            <button class="btn btn-secondary" onclick="backToSelection()">رجوع</button>
        </div>
        
        <div class="menu-container">
            <div id="menuItems" class="menu-items"></div>
            
            <div class="order-summary">
                <h3>🛒 طلباتك</h3>
                <div id="orderItems" class="order-items"></div>
                <div class="total-section">
                    <div class="total-price">
                        المجموع الكلي: <span id="totalPrice">0.00</span> ريال
                    </div>
                    <button class="btn btn-primary" onclick="showInvoice()" id="checkoutBtn" disabled>
                        عرض الفاتورة
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('customerMenu').innerHTML = menuContainer;
    showPage('customerMenu');
    
    displayMenuItems();
    updateOrderSummary();
}

function displayMenuItems() {
    const menuItemsDiv = document.getElementById('menuItems');
    
    if (menuItems.length === 0) {
        menuItemsDiv.innerHTML = '<p style="text-align: center; color: #7f8c8d;">لا توجد أصناف متاحة حالياً</p>';
        return;
    }
    
    menuItemsDiv.innerHTML = menuItems.map(item => {
        const orderItem = currentOrder.find(orderItem => orderItem.id === item.id);
        const quantity = orderItem ? orderItem.quantity : 0;
        
        return `
            <div class="menu-item">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <div class="menu-item-price">${item.price.toFixed(2)} ريال</div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">-</button>
                    <span class="quantity-display">${quantity}</span>
                    <button class="quantity-btn" onclick="increaseQuantity(${item.id})">+</button>
                </div>
            </div>
        `;
    }).join('');
}

function increaseQuantity(itemId) {
    const existingItem = currentOrder.find(item => item.id === itemId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        const menuItem = menuItems.find(item => item.id === itemId);
        currentOrder.push({
            ...menuItem,
            quantity: 1
        });
    }
    
    updateDisplay();
}

function decreaseQuantity(itemId) {
    const existingItem = currentOrder.find(item => item.id === itemId);
    
    if (existingItem) {
        existingItem.quantity--;
        if (existingItem.quantity <= 0) {
            currentOrder = currentOrder.filter(item => item.id !== itemId);
        }
    }
    
    updateDisplay();
}

function updateDisplay() {
    displayMenuItems();
    updateOrderSummary();
}

function updateOrderSummary() {
    const orderItemsDiv = document.getElementById('orderItems');
    const totalPriceSpan = document.getElementById('totalPrice');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (currentOrder.length === 0) {
        orderItemsDiv.innerHTML = '<p style="text-align: center; color: #7f8c8d;">لم تختر أي أصناف بعد</p>';
        totalPriceSpan.textContent = '0.00';
        checkoutBtn.disabled = true;
        return;
    }
    
    let total = 0;
    orderItemsDiv.innerHTML = currentOrder.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        return `
            <div class="order-item">
                <div class="order-item-info">
                    <div class="order-item-name">${item.name}</div>
                    <div class="order-item-details">${item.quantity} × ${item.price.toFixed(2)} ريال</div>
                </div>
                <div class="order-item-total">${itemTotal.toFixed(2)} ريال</div>
            </div>
        `;
    }).join('');
    
    totalPriceSpan.textContent = total.toFixed(2);
    checkoutBtn.disabled = false;
}

// وظائف الفاتورة
function showInvoice() {
    if (currentOrder.length === 0) {
        alert('لا توجد أصناف في الطلب');
        return;
    }
    
    displayInvoice();
    showPage('invoicePage');
}

function displayInvoice() {
    // تحديث تاريخ الفاتورة
    const now = new Date();
    const dateString = now.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    document.getElementById('invoiceDate').textContent = dateString;
    document.getElementById('tableNumber').textContent = tableNumber;
    
    // عرض أصناف الفاتورة
    const invoiceItemsList = document.getElementById('invoiceItemsList');
    let subtotal = 0;
    
    invoiceItemsList.innerHTML = currentOrder.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        return `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${item.price.toFixed(2)} ريال</td>
                <td>${itemTotal.toFixed(2)} ريال</td>
            </tr>
        `;
    }).join('');
    
    // حساب الضريبة والمجموع النهائي
    const tax = subtotal * 0.15; // ضريبة القيمة المضافة 15%
    const finalTotal = subtotal + tax;
    
    document.getElementById('invoiceSubtotal').textContent = subtotal.toFixed(2) + ' ريال';
    document.getElementById('invoiceTax').textContent = tax.toFixed(2) + ' ريال';
    document.getElementById('invoiceFinalTotal').textContent = finalTotal.toFixed(2) + ' ريال';
}

function printInvoice() {
    window.print();
}

function newOrder() {
    currentOrder = [];
    tableNumber = "";
    showCustomerMenu();
}

function backToMenu() {
    displayCustomerMenu();
}

// تشغيل النظام عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // إضافة مستمع للضغط على Enter في حقل كلمة المرور
    document.getElementById('adminPassword').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            adminLogin();
        }
    });
    
    // إضافة مستمع للضغط على Enter في حقل رقم الطاولة
    document.addEventListener('keypress', function(e) {
        const tableInput = document.getElementById('tableNumberInput');
        if (tableInput && e.key === 'Enter') {
            setTableNumber();
        }
    });
});
