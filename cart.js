// Simple cart implementation using localStorage
const CART_KEY = 'ckd_cart_v1';

function getCart(){
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}
function saveCart(cart){
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatPrice(p){
    return '$' + Number(p).toFixed(2);
}

function renderCart(){
    const container = document.getElementById('cart-items');
    const empty = document.getElementById('cart-empty');
    const cart = getCart();
    container.innerHTML = '';
    if(cart.length === 0){
        empty.style.display = 'block';
        document.getElementById('cart-summary').style.display = 'none';
        return;
    }
    empty.style.display = 'none';
    document.getElementById('cart-summary').style.display = 'flex';

    cart.forEach(item => {
        const el = document.createElement('div');
        el.className = 'box';
        el.style.display = 'flex';
        el.style.gap = '12px';
        el.style.alignItems = 'center';
        el.innerHTML = `
            <div style="width:120px;flex:0 0 120px;"><img src="${item.img}" alt="${item.name}" style="width:100%;border-radius:12px;"></div>
            <div style="flex:1;">
                <h3>${item.name}</h3>
                <p style="color:var(--other_color); font-weight:600;">${formatPrice(item.price)}</p>
                <div style="display:flex; gap:8px; align-items:center; margin-top:8px;">
                    <button class="row-btn qty-btn" data-id="${item.id}" data-delta="-1">-</button>
                    <span id="qty-${item.id}">${item.qty}</span>
                    <button class="row-btn qty-btn" data-id="${item.id}" data-delta="1">+</button>
                    <button class="row-btn remove-btn" data-id="${item.id}" style="margin-left:12px;">Remove</button>
                </div>
            </div>
        `;
        container.appendChild(el);
    });

    updateTotal();
}

function updateTotal(){
    const cart = getCart();
    const total = cart.reduce((s,i)=> s + i.price * i.qty, 0);
    document.getElementById('total-price').textContent = formatPrice(total);
}

function addToCart(product){
    const cart = getCart();
    const idx = cart.findIndex(i=> i.id === product.id);
    if(idx > -1){
        cart[idx].qty += 1;
    } else {
        cart.push({...product, qty:1});
    }
    saveCart(cart);
    renderCart();
}

function changeQty(id, delta){
    const cart = getCart();
    const idx = cart.findIndex(i=> i.id === id);
    if(idx === -1) return;
    cart[idx].qty += delta;
    if(cart[idx].qty <= 0) cart.splice(idx,1);
    saveCart(cart);
    renderCart();
}

function removeItem(id){
    let cart = getCart();
    cart = cart.filter(i=> i.id !== id);
    saveCart(cart);
    renderCart();
}

document.addEventListener('click', e=>{
    const add = e.target.closest('.add-to-cart');
    if(add){
        e.preventDefault();
        const id = add.dataset.id;
        addToCart({
            id,
            name: add.dataset.name,
            price: Number(add.dataset.price),
            img: add.dataset.img
        });
        // if the button requests redirect, go to cart page
        if(add.dataset.redirect === 'true'){
            window.location.href = 'cart.html';
        }
        return;
    }

    const qtyBtn = e.target.closest('.qty-btn');
    if(qtyBtn){
        const id = qtyBtn.dataset.id;
        const delta = Number(qtyBtn.dataset.delta);
        changeQty(id, delta);
        return;
    }

    const remove = e.target.closest('.remove-btn');
    if(remove){
        const id = remove.dataset.id;
        removeItem(id);
        return;
    }

    if(e.target.id === 'clear-cart'){
        localStorage.removeItem(CART_KEY);
        renderCart();
        return;
    }

    if(e.target.id === 'checkout'){
        const cart = getCart();
        if(!cart || cart.length === 0){
            alert('Your cart is empty.');
            return;
        }

        const total = cart.reduce((s,i)=> s + i.price * i.qty, 0);
        const orderId = 'ORD' + Date.now();

        const msgEl = document.getElementById('checkout-message');
        const rows = cart.map(i=> `<div style="display:flex;justify-content:space-between;margin:6px 0;"><span>${i.name} x${i.qty}</span><span>${formatPrice(i.price * i.qty)}</span></div>`).join('');

        const html = `
            <div style="padding:18px;background:#f7f9fb;border-radius:12px;">
                <h3 style="margin-top:0;">Thank you — order placed</h3>
                <p>Order ID: <strong>${orderId}</strong></p>
                <div style="margin-top:8px;">${rows}</div>
                <hr style="margin:12px 0;">
                <div style="display:flex;justify-content:space-between;font-weight:700;"><span>Total:</span><span>${formatPrice(total)}</span></div>
                <p style="margin-top:12px;"><a href="index.html" class="row-btn">Continue Shopping</a></p>
            </div>
        `;

        if(msgEl){
            msgEl.innerHTML = html;
            msgEl.style.display = 'block';
            msgEl.scrollIntoView({behavior:'smooth'});
        } else {
            alert(`Order ${orderId} placed — Total: ${formatPrice(total)}`);
        }

        // clear cart
        localStorage.removeItem(CART_KEY);
        renderCart();
        return;
    }
});

// initialise (only run renderCart on pages that have the cart elements)
if(document.getElementById('cart-items')){
    renderCart();
}
