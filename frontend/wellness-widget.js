(function() {
    // 1. INJECT EMBEDDED STYLES
    const styles = `
        #sw-chat-window {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            background: transparent;
            font-family: 'Outfit', system-ui, sans-serif;
            border-top: 1px solid rgba(255, 255, 255, 0.06);
        }
        #sw-messages {
            flex-grow: 1;
            padding: 20px 30px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 12px;
            height: 250px; /* Base height, flex-grow will stretch it */
        }
        /* Custom Scrollbar for chat */
        #sw-messages::-webkit-scrollbar { width: 6px; }
        #sw-messages::-webkit-scrollbar-track { background: transparent; }
        #sw-messages::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        
        .sw-msg {
            max-width: 90%;
            padding: 12px 16px;
            border-radius: 14px;
            font-size: 0.95rem;
            line-height: 1.5;
        }
        .sw-msg-user {
            background-color: rgba(56, 189, 248, 0.1);
            color: #38bdf8;
            align-self: flex-end;
            border-bottom-right-radius: 4px;
            border: 1px solid rgba(56, 189, 248, 0.2);
        }
        .sw-msg-bot {
            background-color: rgba(255, 255, 255, 0.03);
            color: #f8fafc;
            align-self: flex-start;
            border-bottom-left-radius: 4px;
            border: 1px solid rgba(255, 255, 255, 0.06);
        }
        .sw-input-area {
            display: flex;
            padding: 20px 30px 30px 30px;
            background: transparent;
        }
        #sw-input {
            flex-grow: 1;
            padding: 12px 18px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            background: rgba(11, 17, 32, 0.5);
            color: #f8fafc;
            border-radius: 20px;
            outline: none;
            font-size: 0.95rem;
            transition: border-color 0.3s;
        }
        #sw-input:focus {
            border-color: #38bdf8;
        }
        #sw-send {
            background: #38bdf8;
            color: #0b1120;
            border: none;
            padding: 0 20px;
            margin-left: 12px;
            border-radius: 20px;
            cursor: pointer;
            font-weight: 600;
            transition: transform 0.2s, background 0.2s;
        }
        #sw-send:hover:not(:disabled) {
            transform: scale(1.05);
            background: #7dd3fc;
        }
        #sw-send:disabled {
            background: #475569;
            color: #94a3b8;
            cursor: not-allowed;
            transform: none;
        }
    `;

    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);

    // 2. INJECT HTML INTO THE DEDICATED CONTAINER
    const targetContainer = document.getElementById("wellness-embedded-container");
    
    // Safety check: Only load if the container actually exists on this page
    if (!targetContainer) return;

    targetContainer.innerHTML = `
        <div id="sw-chat-window">
            <div id="sw-messages">
                <div class="sw-msg sw-msg-bot">Hello! I'm here to support your wellness on campus. How are you feeling today?</div>
            </div>
            <div class="sw-input-area">
                <input type="text" id="sw-input" placeholder="Type a message..." autocomplete="off"/>
                <button id="sw-send">Send</button>
            </div>
        </div>
    `;

    // 3. WIDGET LOGIC
    const sendBtn = document.getElementById('sw-send');
    const inputField = document.getElementById('sw-input');
    const messagesContainer = document.getElementById('sw-messages');

    let chatHistory = [];

    const sendMessage = async () => {
        const text = inputField.value.trim();
        if (!text) return;

        appendMessage(text, 'user');
        inputField.value = '';
        sendBtn.disabled = true;

        const loadingId = appendMessage('...', 'bot');

        try {
            const response = await fetch('/api/v1/prabandhan_ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    history: chatHistory
                })
            });

            if (!response.ok) throw new Error("Network error");
            
            const data = await response.json();
            document.getElementById(loadingId).innerText = data.reply;

            chatHistory.push({ role: "user", content: text });
            chatHistory.push({ role: "assistant", content: data.reply });

        } catch (error) {
            console.error("Chat Error:", error);
            document.getElementById(loadingId).innerText = "Connection error. Please try again.";
        } finally {
            sendBtn.disabled = false;
            inputField.focus();
        }
    };

    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `sw-msg sw-msg-${sender}`;
        msgDiv.innerText = text;
        const msgId = 'msg-' + Math.random().toString(36).substr(2, 9);
        msgDiv.id = msgId;
        messagesContainer.appendChild(msgDiv);
        
        // Auto-scroll to the newest message smoothly
        messagesContainer.scrollTo({
            top: messagesContainer.scrollHeight,
            behavior: 'smooth'
        });
        
        return msgId;
    }

    sendBtn.addEventListener('click', sendMessage);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

})();