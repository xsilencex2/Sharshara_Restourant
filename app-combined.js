// ========== data.js ==========
const initialMenuItems = [
    { id: 1, name: "Плов 'Шаршара'", description: "Традиционный таджикский плов с говядиной и желтой морковью", price: 55.00, category: "Основные блюда", image: "plov.png" },
    { id: 2, name: "Манты с говядиной", description: "Сочные манты на пару, подаются с йогуртом и зеленью", price: 40.00, category: "Основные блюда", image: "manty.png" },
    { id: 3, name: "Шашлык из баранины", description: "Нежный шашлык, приготовленный на углях по фирменному рецепту", price: 75.00, category: "Гриль", image: "shashlyk.png" },
    { id: 4, name: "Салат 'Восторг'", description: "Свежие овощи, сыр фета и фирменный гранатовый соус", price: 30.00, category: "Салаты", image: "salad.png" },
    { id: 5, name: "Зеленый чай", description: "Тонизирующий напиток, подается в пиале", price: 15.00, category: "Напитки", image: "tea.png" },
];

const aboutData = {
    services: [
        "Традиционная Восточная кухня",
        "Банкетный зал до 150 человек",
        "Доставка еды по городу",
        "Кейтеринг для мероприятий",
        "Живая музыка по вечерам"
    ],
    address: "ул. Центральная, 10, Город",
    phone: "+992 555 123 456",
    workingHours: "Ежедневно: 10:00 - 23:00",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?controls=0"
};

// ========== AppState.js ==========
const ADMIN_PHONE = '400040444';

class AppState {
    constructor() {
        this._theme = localStorage.getItem('theme') || 'dark';
        this._menu = this._loadMenu();
        this._cart = this._loadCart();
        this._orders = this._loadOrders();
        this._cartMeta = this._loadCartMeta();
        this._userPhone = localStorage.getItem('sharshara_user_phone') || '';
        this._isAdmin = this._userPhone === ADMIN_PHONE;
        this._subscribers = new Set();
    }

    _loadMenu() {
        const storedMenu = localStorage.getItem('sharshara_menu');
        if (storedMenu) {
            return JSON.parse(storedMenu);
        }
        localStorage.setItem('sharshara_menu', JSON.stringify(initialMenuItems));
        return initialMenuItems;
    }
    
    _saveMenu() {
        localStorage.setItem('sharshara_menu', JSON.stringify(this._menu));
    }

    _loadCart() {
        try {
            return JSON.parse(localStorage.getItem('sharshara_cart')) || [];
        } catch (e) {
            console.error("Failed to load cart:", e);
            return [];
        }
    }

    _saveCart() {
        localStorage.setItem('sharshara_cart', JSON.stringify(this._cart));
    }

    _loadCartMeta() {
        try { return JSON.parse(localStorage.getItem('sharshara_cart_meta')) || { utensilsQty: 0 }; }
        catch { return { utensilsQty: 0 }; }
    }
    _saveCartMeta() { localStorage.setItem('sharshara_cart_meta', JSON.stringify(this._cartMeta)); }

    _loadOrders() {
        try { return JSON.parse(localStorage.getItem('sharshara_orders')) || []; }
        catch { return []; }
    }
    _saveOrders() { localStorage.setItem('sharshara_orders', JSON.stringify(this._orders)); }

    subscribe(callback) {
        this._subscribers.add(callback);
    }

    _notify() {
        const state = this.getState();
        this._subscribers.forEach(callback => callback(state));
    }

    getState() {
        return {
            menu: this._menu,
            cart: this._cart,
            cartMeta: this._cartMeta,
            orders: this._orders,
            userPhone: this._userPhone,
            isAdmin: this._isAdmin,
            theme: this._theme
        };
    }

    // Theme actions
    toggleTheme() {
        this._theme = this._theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', this._theme);
        document.body.className = this._theme;
        this._notify();
    }

    // Cart actions
    addItemToCart(item, quantity = 1) {
        const itemCopy = { ...item };
        const existingItem = this._cart.find(i => i.id === itemCopy.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this._cart.push({ 
                id: itemCopy.id,
                name: itemCopy.name,
                price: itemCopy.price,
                image: itemCopy.image,
                quantity 
            });
        }
        this._saveCart();
        this._notify();
    }
    
    updateCartItemQuantity(itemId, quantity) {
        const item = this._cart.find(i => i.id === itemId);
        if (item) {
            item.quantity = Math.max(0, quantity);
            if (item.quantity === 0) {
                this.removeItemFromCart(itemId);
                return;
            }
            this._saveCart();
            this._notify();
        }
    }

    removeItemFromCart(itemId) {
        this._cart = this._cart.filter(i => i.id !== itemId);
        this._saveCart();
        this._notify();
    }

    clearCart() {
        this._cart = [];
        this._saveCart();
        this._notify();
    }

    // Admin/Menu actions
    addItem(item) {
        const newId = this._menu.length > 0 ? Math.max(...this._menu.map(i => i.id)) + 1 : 1;
        this._menu.push({ ...item, id: newId, price: parseFloat(item.price) });
        this._saveMenu();
        this._notify();
    }
    
    deleteItem(itemId) {
        this._menu = this._menu.filter(item => item.id != itemId);
        this._saveMenu();
        this._notify();
    }

    setUtensilsQty(qty) {
        this._cartMeta.utensilsQty = Math.max(0, parseInt(qty||0,10));
        this._saveCartMeta(); this._notify();
    }

    setUserPhone(phone) {
        this._userPhone = phone; 
        this._isAdmin = phone === ADMIN_PHONE;
        localStorage.setItem('sharshara_user_phone', phone); this._notify();
    }

    addOrder(order) {
        const id = Date.now().toString();
        const full = { id, status: 'new', createdAt: new Date().toISOString(), ...order };
        this._orders.unshift(full); this._saveOrders(); this._notify();
        return full;
    }

    updateOrderStatus(id, status) {
        const o = this._orders.find(o=>o.id===id); if (o) { o.status = status; this._saveOrders(); this._notify(); }
    }
}

const appState = new AppState();

// ========== Header.js ==========
function showLoginModal() {
    const overlay = document.createElement('div');
    overlay.className = 'checkout-overlay'; 
    overlay.innerHTML = `
        <div class="checkout-modal login-modal" style="max-width: 400px;">
            <h2>Войти / Идентификация</h2>
            <p>Введите ваш номер телефона, чтобы отслеживать заказы или получить доступ к админ панели.</p>
            <form id="login-form">
                <label>Номер телефона</label>
                <input type="tel" id="login-phone" placeholder="+992 40 XX XX XX" required style="width:100%;padding:10px;border-radius:6px;border:1px solid var(--secondary-color);background:var(--bg-color);color:var(--text-color);margin-top:6px;">
                <button type="submit" class="btn btn-primary" style="margin-top: 15px; width: 100%;">Войти</button>
            </form>
            <button id="close-login-modal" class="btn btn-secondary" style="margin-top: 10px; width: 100%;">Закрыть</button>
        </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('#login-phone').value = appState.getState().userPhone || '';
    overlay.querySelector('#close-login-modal').addEventListener('click', () => overlay.remove());
    
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.remove();
    });

    overlay.querySelector('#login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const phone = e.target.elements['login-phone'].value.trim();
        if (phone) {
            appState.setUserPhone(phone);
            overlay.remove();
            
            if (phone === ADMIN_PHONE) {
                navigate('/admin');
            }
        }
    });
}

function showUserInfo() {
    const state = appState.getState();
    const overlay = document.createElement('div');
    overlay.className = 'checkout-overlay';
    overlay.innerHTML = `
        <div class="checkout-modal login-modal" style="max-width: 400px;">
            <h2>Аккаунт</h2>
            <p>Вы вошли как: <strong>${state.userPhone}</strong></p>
            ${state.isAdmin ? '<p style="color:var(--color-primary);font-weight:bold;">Вы Администратор. Вы можете управлять меню и заказами.</p>' : ''}
            
            <button id="logout-btn" class="btn btn-secondary" style="margin-top: 15px; width: 100%;">Выйти</button>
            <button id="close-info-modal" class="btn btn-primary" style="margin-top: 10px; width: 100%;">Закрыть</button>
        </div>
    `;
    
    document.body.appendChild(overlay);
    overlay.querySelector('#close-info-modal').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.remove();
    });
    
    overlay.querySelector('#logout-btn').addEventListener('click', () => {
        appState.setUserPhone('');
        overlay.remove();
        
        if (window.location.pathname === '/admin' || (window.location.pathname === '/orders' && !appState.getState().userPhone)) {
            navigate('/');
        }
    });
}

function renderHeader(container, currentPath, appState) {
    const state = appState.getState();
    const { cart, theme, userPhone, isAdmin } = state;
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const isDark = theme === 'dark';
    
    container.innerHTML = `
        <div class="header-content">
            <a href="/" class="logo" data-link>
                <img src="logo.png" alt="Sharshara Logo" class="logo-img">
                <span class="logo-text">Шаршара</span>
            </a>
            <nav class="main-nav">
                <a href="/" data-link class="${currentPath === '/' ? 'active' : ''}">Меню</a>
                <a href="/about" data-link class="${currentPath === '/about' ? 'active' : ''}">О нас</a>
                ${isAdmin ? `<a href="/admin" data-link id="admin-link" class="${currentPath === '/admin' ? 'active' : ''}">Админ</a>` : ''}
                ${userPhone && !isAdmin ? `<a href="/orders" data-link id="orders-link" class="${currentPath === '/orders' ? 'active' : ''}">Заказы</a>` : ''}
            </nav>
            <div class="header-controls">
                ${!userPhone 
                    ? '<button id="login-toggle" class="control-button" title="Войти/Идентифицироваться"><i class="fas fa-sign-in-alt"></i></button>' 
                    : `<button id="user-info" class="control-button" title="Ваш аккаунт"><i class="fas fa-user"></i> ${userPhone.slice(-4)}</button>`}
                <button id="theme-toggle" class="control-button" title="Переключить тему">
                    <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}"></i>
                </button>
                <a href="/cart" data-link class="control-button cart-button ${currentPath === '/cart' ? 'active' : ''}" title="Корзина">
                    <i class="fas fa-shopping-cart"></i>
                    <span id="cart-count" class="cart-count">${cartCount}</span>
                </a>
            </div>
        </div>
    `;
    
    container.querySelector('#theme-toggle').addEventListener('click', () => {
        appState.toggleTheme();
    });
    
    const loginBtn = container.querySelector('#login-toggle');
    const userInfoBtn = container.querySelector('#user-info');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', showLoginModal);
    } else if (userInfoBtn) {
         userInfoBtn.addEventListener('click', showUserInfo);
    }
}

// ========== Pages ==========

// About.js
function createFooter() {
    const footer = document.createElement('footer');
    footer.className = 'app-footer';
    footer.innerHTML = `
        <div class="container footer-grid">
            <div class="footer-col">
                <div>Адрес 1: ул. Центральная, 10</div>
                <div>Адрес 2: пр-т Свободы, 25</div>
                <div class="footer-social">
                    <a href="#"><i class="fab fa-instagram"></i></a>
                    <a href="#"><i class="fab fa-facebook"></i></a>
                    <a href="#"><i class="fab fa-telegram"></i></a>
                </div>
            </div>
            <img src="logo.png" alt="Sharshara" class="footer-logo">
            <div class="footer-col right">
                <div>Телефон: +992 555 123 456</div>
                <div>Ежедневно: 10:00 - 23:00</div>
            </div>
        </div>
    `;
    return footer;
}

function AboutPage(state) {
    const page = document.createElement('div');
    page.className = 'about-page';
    
    page.innerHTML = `
        <section class="section about-intro about-fade">
            <h2>О нас — Ресторан "Шаршара"</h2>
            <p>Мы предлагаем вам погрузиться в мир изысканной Восточной кухни. Наша миссия — сохранить традиции, используя только свежайшие продукты, и подарить незабываемые гастрономические впечатления в элегантной обстановке.</p>
        </section>

        <section class="section services-location about-fade">
            <div class="services-block">
                <h3>Наши услуги</h3>
                <ul>
                    ${aboutData.services.map(s => `<li><i class="fas fa-check-circle"></i> ${s}</li>`).join('')}
                </ul>
            </div>
            <div class="location-block">
                <h3>Место и Контакты</h3>
                <p><strong>Адрес:</strong> ${aboutData.address}</p>
                <p><strong>Телефон:</strong> <a href="tel:${aboutData.phone.replace(/\s/g, '')}">${aboutData.phone}</a></p>
                <p><strong>Часы работы:</strong> ${aboutData.workingHours}</p>
                <img src="restaurant_interior.png" alt="Интерьер ресторана Шаршара" class="restaurant-photo">
            </div>
        </section>

        <section class="section video-section about-fade">
            <h3>Почувствуйте атмосферу</h3>
            <div class="video-container">
                <iframe 
                    src="${aboutData.videoUrl}" 
                    title="Ресторан Шаршара" 
                    frameborder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowfullscreen>
                </iframe>
            </div>
            <p class="video-caption">Видео о том, как мы создаем идеальные блюда для вас!</p>
        </section>

        ${createFooter().outerHTML}
    `;

    const io = new IntersectionObserver(es=> es.forEach(e=> e.isIntersecting && e.target.classList.add('in') ), { threshold:.1 });
    page.querySelectorAll('.about-fade').forEach(el=> io.observe(el));

    return page;
}

// Home.js
function createMenuItem(item) {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'menu-item';
    
    const delay = ((item.id % 6) * 0.1) || 0;
    itemDiv.style.animationDelay = `${delay}s`;
    
    itemDiv.innerHTML = `
        <div class="item-image-container">
            <img src="${item.image}" alt="${item.name}" class="item-image">
            <div class="hover-overlay">
                <button class="add-to-cart-btn" data-id="${item.id}">Заказать</button>
            </div>
        </div>
        <div class="item-details">
            <h3>${item.name}</h3>
            <p class="item-description">${item.description}</p>
            <p class="item-price">${item.price.toFixed(2)} TJS</p>
        </div>
    `;
    
    itemDiv.querySelector('.add-to-cart-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        
        const overlay = itemDiv.querySelector('.hover-overlay');
        if (overlay.querySelector('.qty-pop')) return;

        const wrap = document.createElement('div');
        wrap.className = 'qty-pop';
        wrap.innerHTML = `<button class="qty-btn">-</button><span class="qty">1</span><button class="qty-btn">+</button><button class="confirm">Добавить</button>`;
        
        overlay.innerHTML = '';
        overlay.appendChild(wrap);
        
        let q=1; 
        const [minus, qtyEl, plus, ok] = wrap.children;
        
        minus.addEventListener('click', ()=>{ q=Math.max(1,q-1); qtyEl.textContent=q; });
        plus.addEventListener('click', ()=>{ q++; qtyEl.textContent=q; });
        
        ok.addEventListener('click', ()=>{ 
            appState.addItemToCart(item, q); 
            overlay.innerHTML = `<button class="add-to-cart-btn" data-id="${item.id}">Заказать</button>`;
        });
    });

    return itemDiv;
}

function HomePage(state) {
    const { menu } = state;
    const page = document.createElement('div');
    page.className = 'home-page';

    const categoriesMap = menu.reduce((acc, item) => {
        if (!acc[item.category]) {
            acc[item.category] = { items: [], image: item.image, active: false };
        }
        acc[item.category].items.push(item);
        return acc;
    }, {});
    const categoryNames = Object.keys(categoriesMap);
    
    let activeCategory = categoryNames[0] || null;

    const heroSection = document.createElement('section');
    heroSection.className = 'hero-section';
    heroSection.style.backgroundImage = 'url("hero_background.png")';
    heroSection.innerHTML = `
        <div class="hero-content">
            <h1>Шаршара</h1>
            <h2>Шаршара: <span id="typer"></span><span class="cursor"></span></h2>
            <p>Испытайте гармонию вкусов в нашей уютной атмосфере.</p>
            <a href="#menu-start" class="btn btn-primary scroll-down-btn">Наше Меню</a>
        </div>
    `;
    setTimeout(() => {
        const phrases = ['Ресторан "Шаршара"','Традиционный вкус Востока','Изысканная кухня','Тёплая атмосфера'];
        const el = heroSection.querySelector('#typer'); 
        if (el) { 
             let i=0, j=0, del=false;
             function tick(){
                 const cur = phrases[i%phrases.length];
                 el.textContent = cur.slice(0, j);
                 if(!del && j < cur.length){ j++; setTimeout(tick, 100); }
                 else if(!del && j === cur.length){ del=true; setTimeout(tick, 1500); }
                 else if(del && j > 0){ j--; setTimeout(tick, 70); }
                 else { del=false; i++; setTimeout(tick, 400); }
             } 
             tick();
        }
    }, 0);
    page.appendChild(heroSection);

    const menuSection = document.createElement('section');
    menuSection.id = 'menu-start';
    menuSection.className = 'section menu-section';
    menuSection.innerHTML = `<h2>Наше Меню</h2>`;

    const categorySelectorContainer = document.createElement('div');
    categorySelectorContainer.className = 'container category-selector-container';
    
    const slider = document.createElement('div');
    slider.className = 'category-slider';
    slider.id = 'category-slider';

    const prevBtn = document.createElement('button');
    prevBtn.id = 'prev-category';
    prevBtn.className = 'category-nav-button';
    prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
    
    const nextBtn = document.createElement('button');
    nextBtn.id = 'next-category';
    nextBtn.className = 'category-nav-button';
    nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';

    const menuItemsContainer = document.createElement('div');
    menuItemsContainer.className = 'category-menu-items container';
    menuItemsContainer.id = 'menu-items-container';
    menuItemsContainer.innerHTML = '<div class="menu-grid"></div>';

    let currentGrid = menuItemsContainer.querySelector('.menu-grid');
    
    function renderCategoryItems(category) {
        if (!currentGrid) return;
        
        const items = categoriesMap[category]?.items || [];
        
        currentGrid.style.opacity = 0;
        
        setTimeout(() => {
             currentGrid.innerHTML = '';
             if (items.length === 0) {
                 currentGrid.innerHTML = '<p style="text-align:center; opacity:.7;">В этой категории пока нет блюд.</p>';
             } else {
                 items.forEach(item => {
                     currentGrid.appendChild(createMenuItem(item));
                 });
             }
             
             currentGrid.style.opacity = 1;
        }, 300);
    }
    
    function selectCategory(categoryName, center=true) {
        if (activeCategory === categoryName && activeCategory !== null) return;
        activeCategory = categoryName;
        renderCategoryItems(categoryName);
        
        slider.querySelectorAll('.category-card').forEach(card => {
            card.classList.toggle('active', card.dataset.category === categoryName);
        });
        
        if (center) {
             const selectedCard = slider.querySelector(`.category-card[data-category="${categoryName}"]`);
             if (selectedCard) {
                 const sliderRect = slider.getBoundingClientRect();
                 const cardRect = selectedCard.getBoundingClientRect();
                 const scrollPosition = selectedCard.offsetLeft - (sliderRect.width / 2) + (cardRect.width / 2);
                 slider.scrollTo({ left: scrollPosition, behavior: 'smooth' });
             }
        }
    }

    categoryNames.forEach(name => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.dataset.category = name;
        card.style.backgroundImage = `url("${categoriesMap[name].image}")`;
        card.innerHTML = `<div class="category-overlay"><span class="category-name">${name}</span></div>`;
        
        card.addEventListener('click', () => selectCategory(name));
        slider.appendChild(card);
    });
    
    prevBtn.addEventListener('click', () => {
        slider.scrollBy({ left: -300, behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
        slider.scrollBy({ left: 300, behavior: 'smooth' });
    });

    categorySelectorContainer.appendChild(prevBtn);
    categorySelectorContainer.appendChild(slider);
    menuSection.appendChild(categorySelectorContainer);
    categorySelectorContainer.appendChild(nextBtn);

    menuSection.appendChild(menuItemsContainer);
    page.appendChild(menuSection);
    
    if (activeCategory) {
        selectCategory(activeCategory, false); 
    } else {
        menuItemsContainer.innerHTML = '<p style="text-align:center; opacity:.7;">Меню пусто.</p>';
    }
    
    page.appendChild(createFooter());

    return page;
}

// Cart.js
function renderCartContent(cartItems) {
    const cartContent = document.createElement('div');
    cartContent.className = 'cart-content';

    if (cartItems.length === 0) {
        cartContent.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket fa-5x"></i>
                <h2>Ваша корзина пуста</h2>
                <p>Начните свой заказ, выбрав блюда из меню.</p>
                <a href="/" data-link class="btn btn-primary">К Меню</a>
            </div>
        `;
        return cartContent;
    }

    const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const cartList = document.createElement('ul');
    cartList.className = 'cart-list';

    cartItems.forEach(item => {
        const listItem = document.createElement('li');
        listItem.className = 'cart-item-detail';
        listItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>${item.price.toFixed(2)} TJS / шт</p>
            </div>
            <div class="item-controls">
                <button class="qty-btn decrease-qty" data-id="${item.id}">-</button>
                <span class="item-qty">${item.quantity}</span>
                <button class="qty-btn increase-qty" data-id="${item.id}">+</button>
            </div>
            <div class="item-subtotal">
                <p>Итого: ${(item.price * item.quantity).toFixed(2)} TJS</p>
            </div>
            <button class="remove-item-btn" data-id="${item.id}"><i class="fas fa-times"></i></button>
        `;
        
        listItem.querySelector('.increase-qty').addEventListener('click', () => {
            appState.updateCartItemQuantity(item.id, item.quantity + 1);
        });
        listItem.querySelector('.decrease-qty').addEventListener('click', () => {
            appState.updateCartItemQuantity(item.id, item.quantity - 1);
        });
        listItem.querySelector('.remove-item-btn').addEventListener('click', () => {
            appState.removeItemFromCart(item.id);
        });

        cartList.appendChild(listItem);
    });

    cartContent.appendChild(cartList);
    
    const summary = document.createElement('div');
    summary.className = 'cart-summary';
    summary.innerHTML = `
        <h3>Сводка заказа</h3>
        <div class="summary-line">
            <span>Одноразовые приборы</span>
            <span><label><input id="utensils-on" type="checkbox"> +2 TJS/набор</label></span>
        </div>
        <div class="summary-line" id="utensils-qty-line" style="display:none;">
            <span>Количество наборов</span>
            <span><input id="utensils-qty" type="number" min="1" style="width:80px;"></span>
        </div>
        <div class="summary-line total-price">
            <span>Общая стоимость:</span>
            <span id="cart-total">${total.toFixed(2)} TJS</span>
        </div>
        <a href="/checkout" data-link id="checkout-btn" class="btn btn-primary">Перейти к оформлению</a>
        <button id="clear-cart-btn" class="btn btn-secondary">Очистить корзину</button>
    `;
    const utOn = summary.querySelector('#utensils-on');
    const utQtyLine = summary.querySelector('#utensils-qty-line');
    const utQty = summary.querySelector('#utensils-qty');
    const totalEl = summary.querySelector('#cart-total');
    const meta = appState.getState().cartMeta; utOn.checked = meta.utensilsQty>0; utQty.value = meta.utensilsQty || Math.max(1, cartItems.reduce((s,i)=>s+i.quantity,0));
    function recalc(){ const ut = utOn.checked ? (parseInt(utQty.value||'1',10)*2) : 0; totalEl.textContent = (total+ut).toFixed(2)+' TJS'; }
    utOn.addEventListener('change', ()=>{ utQtyLine.style.display = utOn.checked?'flex':'none'; if(!utOn.checked) utQty.value=1; appState.setUtensilsQty(utOn.checked?utQty.value:0); recalc(); });
    utQty.addEventListener('input', ()=>{ appState.setUtensilsQty(utQty.value); recalc(); });
    utQtyLine.style.display = utOn.checked?'flex':'none'; recalc();
    
    summary.querySelector('#clear-cart-btn').addEventListener('click', () => {
        if (confirm("Вы уверены, что хотите очистить корзину?")) {
            appState.clearCart();
        }
    });

    cartContent.appendChild(summary);

    return cartContent;
}

function CartPage(state) {
    const page = document.createElement('div');
    page.className = 'cart-page section';
    
    page.innerHTML = '<h1>Ваша Корзина</h1>';
    
    const wrapper = document.createElement('div');
    wrapper.appendChild(renderCartContent(state.cart));
    
    page.appendChild(wrapper);
    page.appendChild(createFooter());

    return page;
}

// Admin.js
function renderMenuList(menu, listContainer) {
    if (!listContainer) return; 
    listContainer.innerHTML = '';
    
    menu.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="admin-item-thumbnail">
            <div>
                <strong>${item.name}</strong> (${item.category})
                <p class="admin-item-desc">${item.description.substring(0, 70)}${item.description.length > 70 ? '...' : ''}</p>
            </div>
            <span class="admin-item-price">${item.price.toFixed(2)} TJS</span>
            <button class="delete-item-btn" data-id="${item.id}">Удалить</button>
        `;
        listContainer.appendChild(li);

        li.querySelector('.delete-item-btn').addEventListener('click', () => {
            if (confirm(`Вы уверены, что хотите удалить блюдо "${item.name}" (ID: ${item.id})?`)) {
                appState.deleteItem(item.id);
            }
        });
    });
}

function renderOrders(state, ordersList) {
    if (!ordersList) return;
    ordersList.innerHTML='';
    state.orders.forEach(o=>{
        const total = (o.totals.goods + (o.totals.utensils || 0)).toFixed(2);
        const li=document.createElement('li');
        li.style.flexWrap = 'wrap';
        li.style.alignItems = 'flex-start';
        li.innerHTML = `
            <div style="flex: 1 1 100%; margin-bottom: 8px; border-bottom: 1px solid var(--secondary-color); padding-bottom: 8px;">
                <strong>Заказ #${o.id.slice(-6)}</strong> 
                <span style="float: right; font-size: 0.9em; opacity: 0.8;">${new Date(o.createdAt).toLocaleString()}</span>
            </div>
            
            <div class="order-details-info">
                <p><i class="fas fa-phone-alt"></i> <strong>Телефон:</strong> <a href="tel:${o.contact.phone}">${o.contact.phone}</a></p>
                <p><i class="fas fa-map-marker-alt"></i> <strong>Адрес:</strong> ${o.contact.address} (${o.contact.branch})</p>
                <p><i class="fas fa-credit-card"></i> <strong>Оплата:</strong> ${o.contact.pay}</p>
                <p><i class="fas fa-clock"></i> <strong>Время доставки:</strong> ${o.contact.when}</p>
                <p class="admin-item-desc" style="margin-top: 10px;">
                    <strong>Состав:</strong> ${o.items.map(i=>`${i.name}×${i.quantity}`).join(', ')}${o.utensilsQty?`, приборы×${o.utensilsQty} (+${(o.utensilsQty*2).toFixed(2)} TJS)`:''}
                </p>
            </div>

            <div class="order-status-controls">
                <span class="admin-item-price" style="font-size: 1.6em;">${total} TJS</span>
                <select data-id="${o.id}">
                    ${['new','cooking','on_the_way','done','cancelled'].map(s=>`<option value="${s}" ${o.status===s?'selected':''}>${s}</option>`).join('')}
                </select>
                <span style="font-weight: bold; color: var(--color-primary); margin-top: 5px;">Статус: ${o.status}</span>
            </div>
        `;
        ordersList.appendChild(li);
    });
    ordersList.querySelectorAll('select').forEach(sel=> sel.addEventListener('change', ()=> appState.updateOrderStatus(sel.dataset.id, sel.value)));
}

function AdminPage(state) {
    const page = document.createElement('div');
    page.className = 'admin-page section';
    page.innerHTML = `
        <h1>Административная панель</h1>
        <div class="admin-tabs" style="display:flex;gap:10px;justify-content:center;margin-bottom:20px;">
            <button class="btn btn-primary" data-tab="add">Добавить товар</button>
            <button class="btn btn-secondary" data-tab="menu">Просмотр меню</button>
            <button class="btn btn-secondary" data-tab="orders">Заказы (${state.orders.length})</button>
        </div>
        <section class="admin-form-section" data-pane="add">
            <h2>Добавить новое блюдо</h2>
            <form id="add-item-form" class="item-form">
                <label for="name">Название:</label>
                <input type="text" id="name" name="name" required>

                <label for="description">Описание:</label>
                <textarea id="description" name="description" required></textarea>
                
                <label for="price">Цена (TJS):</label>
                <input type="number" id="price" name="price" step="0.01" required min="0">

                <label for="category">Категория:</label>
                <input type="text" id="category" name="category" required>
                
                <label for="image">Изображение (URL или Asset name):</label>
                <input type="text" id="image" name="image" value="plov.png" required>
                
                <button type="submit" class="btn btn-primary">Добавить блюдо</button>
            </form>
        </section>
        <section class="admin-menu-list" data-pane="menu" style="display:none;">
            <h2>Текущее меню</h2>
            <ul id="current-menu-list" class="menu-list-admin"></ul>
        </section>
        <section class="admin-menu-list" data-pane="orders" style="display:none;">
            <h2>Заказы</h2>
            <ul id="orders-list" class="menu-list-admin"></ul>
        </section>
    `;

    const form = page.querySelector('#add-item-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newItem = {
            name: form.name.value,
            description: form.description.value,
            price: parseFloat(form.price.value),
            category: form.category.value,
            image: form.image.value,
        };
        
        if (isNaN(newItem.price) || newItem.price <= 0) {
             alert('Пожалуйста, введите корректную цену.');
             return;
        }

        appState.addItem(newItem);
        
        const menuListContainer = page.querySelector('#current-menu-list');
        renderMenuList(appState.getState().menu, menuListContainer); 

        alert(`Блюдо "${newItem.name}" успешно добавлено!`);
        form.reset();
        form.image.value = "plov.png";
    });
    
    const menuListContainer = page.querySelector('#current-menu-list');
    renderMenuList(state.menu, menuListContainer);

    const tabs = page.querySelector('.admin-tabs');
    const panes = page.querySelectorAll('[data-pane]');
    const ordersList = page.querySelector('#orders-list');
    
    tabs.addEventListener('click',(e)=>{ 
        const b=e.target.closest('button'); 
        if(!b) return; 
        const t=b.dataset.tab; 
        
        panes.forEach(p=>p.style.display = p.dataset.pane===t?'block':'none'); 
        
        tabs.querySelectorAll('button').forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        });
        b.classList.add('btn-primary');
        b.classList.remove('btn-secondary');

        if (t === 'orders') renderOrders(appState.getState(), ordersList);
        if (t === 'menu') renderMenuList(appState.getState().menu, menuListContainer);
    });
    
    renderOrders(state, ordersList);

    page.appendChild(createFooter());
    return page;
}

// Checkout.js
function CheckoutPage(state) {
    const overlay = document.createElement('div');
    overlay.className = 'checkout-overlay';

    const totalItems = state.cart.reduce((s,i)=>s+i.quantity,0);
    const goodsTotal = state.cart.reduce((s,i)=>s+i.price*i.quantity,0);
    let utensilsAdded = false; let utensilsQty = 0; const utensilsPrice = 2;

    overlay.innerHTML = `
        <div class="checkout-modal">
            <h2>Оформление заказа</h2>
            <div class="checkout-grid">
                <div>
                    <h3>Ваши данные</h3>
                    <label>Телефон<input id="ch-phone" type="tel" placeholder="+992 XXX XX XX XX" style="width:100%;padding:10px;border-radius:6px;border:1px solid var(--secondary-color);background:var(--bg-color);color:var(--text-color);margin-top:6px;"></label>
                    <label style="display:block;margin-top:12px;">Адрес доставки<input id="ch-address" type="text" placeholder="Город, улица, дом, подъезд" style="width:100%;padding:10px;border-radius:6px;border:1px solid var(--secondary-color);background:var(--bg-color);color:var(--text-color);margin-top:6px;"></label>
                    <label style="display:block;margin-top:12px;">Способ оплаты</label>
                    <div id="pay" class="payment-choices">
                        ${[
                            {v:'cash', t:'Наличные при получении', h:'Оплата курьеру'},
                            {v:'card_on_delivery', t:'Перевод на карту', h:'Карта при получении'},
                            {v:'dc', t:'DC Кошелёк', h:'+992400040444'},
                            {v:'eskhata', t:'Эсхата Online', h:'+992400040444'}
                        ].map(p=>`<div class="pay-card" data-val="${p.v}"><div class="label">${p.t}</div><div class="hint">${p.h}</div></div>`).join('')}
                    </div>
                    <label style="display:block;margin-top:16px;"><input id="deliver-now" type="checkbox" checked> Доставить сразу</label>
                    <div id="time-wrap" style="margin-top:8px;display:none;">
                        <label>Время доставки<input id="ch-time" type="time" style="width:100%;padding:10px;border-radius:6px;border:1px solid var(--secondary-color);background:var(--bg-color);color:var(--text-color);margin-top:6px;"></label>
                    </div>
                    <label style="display:block;margin-top:16px;">Ресторан-отправитель</label>
                    <select id="branch" style="width:100%;padding:10px;border-radius:6px;border:1px solid var(--secondary-color);background:var(--bg-color);color:var(--text-color);margin-top:6px;">
                        <option value="">Выберите...</option>
                        <option value="addr1">Адрес 1</option>
                        <option value="addr2">Адрес 2</option>
                    </select>
                    <div id="branch-info" class="warning-box" style="display:none;margin-top:12px;"></div>
                </div>
                <div>
                    <h3>Итоги заказа</h3>
                    <ul style="list-style:none;padding:0;margin:0 0 10px 0;">
                        ${state.cart.map(i=>`<li style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--secondary-color);">
                            <span>${i.name} × ${i.quantity}</span><strong>${(i.price*i.quantity).toFixed(2)} TJS</strong></li>`).join('')}
                    </ul>
                    <div class="warning-box" style="margin-top:14px;">
                        Внимание: Стоимость услуги такси может быть уточнена оператором, в зависимости от удаленности адреса. Цена в корзине не является окончательной.
                    </div>
                    <div style="margin-top:14px;display:flex;justify-content:space-between;font-weight:bold;">
                        <span>Итого к оплате:</span>
                        <span id="grand-total">${state.cart.reduce((s,i)=>s+i.price*i.quantity,0).toFixed(2)} TJS</span>
                    </div>
                    <div class="checkout-actions">
                        <button id="place-order" class="btn btn-primary">Оформить заказ</button>
                        <button id="clear-cart" class="btn btn-secondary">Очистить корзину</button>
                        <a href="/cart" data-link class="btn btn-secondary">Отмена</a>
                    </div>
                </div>
            </div>
        </div>
    `;

    const deliverNow = overlay.querySelector('#deliver-now');
    const timeWrap = overlay.querySelector('#time-wrap');
    deliverNow.addEventListener('change', ()=>{ timeWrap.style.display = deliverNow.checked ? 'none' : 'block'; });

    const payWrap = overlay.querySelector('#pay'); let pay='cash';
    function selectPay(val){ pay=val; [...payWrap.children].forEach(c=>c.classList.toggle('selected', c.dataset.val===val)); }
    payWrap.addEventListener('click',(e)=>{ const card=e.target.closest('.pay-card'); if(card) selectPay(card.dataset.val); });
    selectPay('cash');

    const branch = overlay.querySelector('#branch');
    const branchInfo = overlay.querySelector('#branch-info');
    branch.addEventListener('change', ()=>{
        if (branch.value) {
            branchInfo.style.display = 'block';
            branchInfo.innerHTML = `
                Для оплаты через DC Кошелёк или Эсхата Online, пожалуйста, выберите способ оплаты "DC Кошелёк" или "Эсхата Online" и переведите средства на номер:<br><strong>+992400040444</strong><br><br>
                После перевода средств, ожидайте звонка оператора для подтверждения.
            `;
        } else {
            branchInfo.style.display = 'none';
            branchInfo.textContent = '';
        }
    });

    overlay.querySelector('#clear-cart').addEventListener('click', ()=>{
        if (confirm('Очистить корзину?')) {
            appState.clearCart(); history.back();
        }
    });
    overlay.querySelector('#place-order').addEventListener('click', ()=>{
        const phone = overlay.querySelector('#ch-phone').value.trim();
        const addr = overlay.querySelector('#ch-address').value.trim();
        if (!phone || !addr || !branch.value) { alert('Пожалуйста, заполните телефон, адрес и выберите ресторан.'); return; }
        const when = deliverNow.checked ? 'Сразу' : `В ${overlay.querySelector('#ch-time').value || 'уточнить'}`;
        const stateNow = appState.getState();
        const order = {
            items: stateNow.cart, utensilsQty: stateNow.cartMeta.utensilsQty,
            totals: {
                goods: stateNow.cart.reduce((s,i)=>s+i.price*i.quantity,0),
                utensils: (stateNow.cartMeta.utensilsQty||0)*2
            },
            contact: { phone, address: addr, branch: branch.options[branch.selectedIndex].text, pay, when }
        };
        appState.setUserPhone(phone);
        const saved = appState.addOrder(order);
        appState.clearCart();
        const done = document.createElement('div');
        done.className='checkout-overlay'; done.innerHTML = `<div class="checkout-modal"><div class="checkmark-wrap"><div class="checkmark"></div><div>Заказ №${saved.id.slice(-6)} оформлен!</div></div></div>`;
        document.body.appendChild(done);
        setTimeout(()=>{ history.pushState({}, '/orders', '/orders'); window.dispatchEvent(new PopStateEvent('popstate')); done.remove(); }, 1200);
    });

    return overlay;
}

// Orders.js
function OrdersPage(state){
    const page = document.createElement('div');
    page.className='section container';
    const phone = state.userPhone;
    const my = phone ? state.orders.filter(o=>o.contact.phone===phone) : [];
    page.innerHTML = `<h1 style="color:var(--color-primary);text-align:center;">Мои заказы</h1>
    ${!phone?'<p>Укажите телефон при оформлении заказа, чтобы видеть историю.</p>':''}
    <ul class="menu-list-admin">` + (my.length? my.map(o=>`
        <li>
            <div><strong>#${o.id.slice(-6)}</strong> — ${new Date(o.createdAt).toLocaleString()} — <em>${o.status}</em><br>
            <span class="admin-item-desc">${o.items.map(i=>`${i.name}×${i.quantity}`).join(', ')}${o.utensilsQty?`, приборы×${o.utensilsQty}`:''}</span></div>
            <span class="admin-item-price">${(o.totals.goods + (o.totals.utensils||0)).toFixed(2)} TJS</span>
        </li>`).join('') : '<li class="admin-item-desc" style="padding:16px;">Пока нет заказов.</li>') + `</ul>`;
    return page;
}

// ========== Router.js ==========
const routes = {
    '/': HomePage,
    '/about': AboutPage,
    '/cart': CartPage,
    '/admin': AdminPage,
    '/checkout': CheckoutPage,
    '/orders': OrdersPage,
};

const appContainer = document.getElementById('app');
const headerContainer = document.getElementById('header');

function navigate(path) {
    if (path !== window.location.pathname) {
        window.history.pushState({}, path, path);
    }
    handleLocation();
}

function renderApp(path, state) {
    const pageComponent = routes[path] || routes['/'];
    
    renderHeader(headerContainer, path, appState);

    appContainer.innerHTML = '';
    if (pageComponent) {
        appContainer.appendChild(pageComponent(state));
    } else {
        appContainer.innerHTML = `
            <section class="section error-page">
                <h2>404</h2>
                <p>Страница не найдена.</p>
                <a href="/" data-link class="btn btn-primary">Вернуться на главную</a>
            </section>
        `;
    }
    
    document.body.className = state.theme;
}

function handleLocation(skipScroll = false) {
    let path = window.location.pathname;
    const state = appState.getState();
    
    if (path === '/admin' && !state.isAdmin) {
        if (path !== '/') {
            history.replaceState({}, '/', '/');
            path = '/';
        }
    }
    
    renderApp(path, state);
    if (!skipScroll) window.scrollTo(0, 0);
}

document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-link]');
    if (target) {
        e.preventDefault();
        const href = target.getAttribute('href');
        navigate(href);
    }
});

window.addEventListener('popstate', handleLocation);

appState.subscribe((newState) => {
    if (window.location.pathname === '/admin' && !newState.isAdmin) {
        navigate('/');
        return; 
    }
    
    handleLocation(true); 
});

// ========== app.js ==========
document.addEventListener('DOMContentLoaded', () => {
    handleLocation();
});

console.log('Sharshara Restaurant App Initialized.');