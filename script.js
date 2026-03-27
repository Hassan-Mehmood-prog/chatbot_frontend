const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');

let firstMessage = true;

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

userInput.focus();
