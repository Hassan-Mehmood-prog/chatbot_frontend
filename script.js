const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');

let firstMessage = true;

// Cart Management
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(itemName, itemPrice) {
    const existingItem = cart.find(item => item.name.toLowerCase() === itemName.toLowerCase());
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: Date.now(),
            name: itemName,
            price: parseFloat(itemPrice),
            quantity: 1
        });
    }
    
    saveCart();
    updateCartUI();
    
    // Show confirmation
    const msg = `✅ Added "${itemName}" to cart!`;
    chatBox.appendChild(createMessageElement(msg, false));
    chatBox.scrollTop = chatBox.scrollHeight;
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    updateCartUI();
}

function updateQuantity(itemId, newQuantity) {
    const item = cart.find(item => item.id === itemId);
    if (item) {
        item.quantity = Math.max(1, newQuantity);
        saveCart();
        updateCartUI();
    }
}

function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const itemsContainer = document.getElementById('cartItemsContainer');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (cart.length === 0) {
        itemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        document.querySelector('.cart-summary').style.display = 'none';
    } else {
        itemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">−</button>
                    <span class="qty-display">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `).join('');
        document.querySelector('.cart-summary').style.display = 'block';
        calculateTotals();
    }
}

function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

function toggleCart() {
    const modal = document.getElementById('cartModal');
    modal.classList.toggle('active');
    updateCartUI();
}

function showBill() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    let billHTML = '<div>';
    billHTML += '<div style="text-align: center; margin-bottom: 20px; border-bottom: 2px solid #667eea; padding-bottom: 15px;">';
    billHTML += '<h3 style="margin: 0; color: #667eea;">Cheezy Bites</h3>';
    billHTML += '<p style="margin: 5px 0; color: #999; font-size: 12px;">Restaurant Invoice</p>';
    billHTML += '</div>';
    
    billHTML += '<div style="margin-bottom: 15px;">';
    cart.forEach(item => {
        billHTML += `
            <div class="bill-item">
                <div style="flex: 1;">
                    <span class="bill-item-desc">${item.name}</span>
                    <span class="bill-item-qty">× ${item.quantity}</span>
                </div>
                <span class="bill-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    billHTML += '</div>';
    
    billHTML += '<div class="bill-summary">';
    billHTML += `
        <div class="bill-summary-row">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div class="bill-summary-row">
            <span>Tax (10%):</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="bill-summary-row bill-total">
            <span>TOTAL:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
    billHTML += '</div>';
    billHTML += '</div>';
    
    document.getElementById('billDetails').innerHTML = billHTML;
    document.getElementById('billModal').classList.add('active');
}

function closeBill() {
    document.getElementById('billModal').classList.remove('active');
}

function printBill() {
    const billContent = document.getElementById('billDetails').innerHTML;
    const printWindow = window.open('', '', 'height=400,width=600');
    printWindow.document.write(`
        <html>
        <head>
            <title>Cheezy Bites - Bill</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h3 { text-align: center; color: #667eea; }
                .bill-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
                .bill-summary { border-top: 2px solid #667eea; margin-top: 15px; }
                .bill-summary-row { display: flex; justify-content: space-between; padding: 8px 0; }
                .bill-total { font-weight: bold; font-size: 16px; }
                .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999; }
            </style>
        </head>
        <body>
            <h3>🍽️ Cheezy Bites - Invoice</h3>
            ${billContent}
            <div class="footer">
                <p>Thank you for your order!</p>
                <p>Order Date: ${new Date().toLocaleString()}</p>
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

function confirmOrder() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    const orderSummary = `✅ Order Confirmed!\\n\\nItems: ${cart.length}\\nTotal Items: ${cart.reduce((sum, item) => sum + item.quantity, 0)}\\nTotal: $${total.toFixed(2)}\\n\\nThank you for your order!`;
    
    alert(orderSummary);
    
    // Add bot message
    const confirmMsg = `Great! Your order has been confirmed. Total: $${total.toFixed(2)}. Your order will be prepared shortly!`;
    chatBox.appendChild(createMessageElement(confirmMsg, false));
    chatBox.scrollTop = chatBox.scrollHeight;
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartUI();
    toggleCart();
}

function formatTime() {
    return new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit'
    });
}

function createMessageElement(text, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = text;
    
    if (!isUser) {
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'bot-avatar';
        avatarDiv.textContent = '🤖';
        messageDiv.appendChild(avatarDiv);
    }
    
    messageDiv.appendChild(contentDiv);
    
    const timeDiv = document.createElement('div');
    timeDiv.className = 'timestamp';
    timeDiv.textContent = formatTime();
    messageDiv.appendChild(timeDiv);
    
    return messageDiv;
}

function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot';
    messageDiv.id = 'typingIndicator';
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'bot-avatar';
    avatarDiv.textContent = '🤖';
    messageDiv.appendChild(avatarDiv);
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'typing-indicator';
    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.className = 'typing-dot';
        contentDiv.appendChild(dot);
    }
    messageDiv.appendChild(contentDiv);
    
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

async function sendMessage() {
    const msg = userInput.value.trim();
    
    if (!msg) return;

    if (firstMessage) {
        chatBox.innerHTML = '';
        firstMessage = false;
    }

    chatBox.appendChild(createMessageElement(msg, true));
    userInput.value = '';
    userInput.focus();
    chatBox.scrollTop = chatBox.scrollHeight;

    showTypingIndicator();

    try {
        const res = await fetch("http://localhost:8080/api/chat", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: msg })
        });

        const data = await res.json();
        removeTypingIndicator();
        
        chatBox.appendChild(createMessageElement(data.reply, false));
        chatBox.scrollTop = chatBox.scrollHeight;
    } catch (error) {
        removeTypingIndicator();
        const errorMsg = "Sorry, I couldn't connect to the server. Please try again.";
        chatBox.appendChild(createMessageElement(errorMsg, false));
        chatBox.scrollTop = chatBox.scrollHeight;
    }
}

userInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
});

// Close modals when clicking outside
document.getElementById('cartModal').addEventListener('click', function(event) {
    if (event.target === this) {
        toggleCart();
    }
});

document.getElementById('billModal').addEventListener('click', function(event) {
    if (event.target === this) {
        closeBill();
    }
});

// Load cart on page load
updateCartUI();

userInput.focus();
