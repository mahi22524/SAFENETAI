document.addEventListener('DOMContentLoaded', () => {
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const tipsBtn = document.getElementById('tips-btn');

    const addMessage = (content, isUser = false) => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
        messageDiv.innerHTML = content;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return messageDiv;
    };

    const addLoadingIndicator = () => {
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message ai-message loading';
        loadingDiv.innerHTML = `
            <div class="typing-indicator">
                <span></span><span></span><span></span>
            </div>
        `;
        chatMessages.appendChild(loadingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return loadingDiv;
    };

    const handleSend = async () => {
        const text = userInput.value.trim();
        if (!text) return;

        // Clear input and add user message
        userInput.value = '';
        addMessage(text, true);

        // Add loading indicator
        const loadingIndicator = addLoadingIndicator();

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });

            const data = await response.json();
            loadingIndicator.remove();

            if (data.type === 'match') {
                let html = `
                    <div class="result-card">
                        <h4 style="color: var(--text-primary); font-weight: 700; margin-bottom: 8px; font-size: 1.05rem;">
                            🧠 Understanding Your Situation:
                        </h4>
                        <p style="margin-bottom: 15px;">${data.understanding}</p>
                        
                        <h4 style="font-size: 0.95rem; margin-bottom: 8px; color: var(--warning); font-weight: 600;">
                            📌 ${data.category === "Other Cyber Crimes" ? "Possible Risk:" : data.category === "Women & Children Safety" ? "Why this happens:" : "Why this is risky:"}
                        </h4>
                        <ul style="margin-bottom: 20px; padding-left: 20px; font-size: 0.9rem;">
                            ${data.why_this_happens.map(reason => `<li>${reason}</li>`).join('')}
                        </ul>
                        
                        <h4 style="font-size: 0.95rem; margin-bottom: 10px; color: var(--danger); font-weight: 700;">
                            🚨 What you should do immediately:
                        </h4>
                        <ol style="margin-bottom: 20px; padding-left: 20px; font-size: 0.9rem;">
                            ${data.immediate_actions.map(action => `<li style="margin-bottom: 4px;">${action}</li>`).join('')}
                        </ol>

                        <h4 style="font-size: 0.95rem; margin-bottom: 10px; color: var(--success); font-weight: 600;">
                            🛡️ Prevent Further Loss / Protect Yourself:
                        </h4>
                        <ul style="margin-bottom: 20px; padding-left: 20px; font-size: 0.9rem;">
                            ${data.prevent_loss.map(step => `<li>${step}</li>`).join('')}
                        </ul>

                        <h4 style="font-size: 0.95rem; margin-bottom: 10px; color: var(--accent); font-weight: 600;">
                            📄 How to file a complaint:
                        </h4>
                        <ul style="margin-bottom: 20px; padding-left: 20px; font-size: 0.9rem;">
                            ${data.file_complaint.map(step => `<li>${step}</li>`).join('')}
                        </ul>
                        
                        <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--border);">
                            <p style="font-size: 0.9rem; color: var(--text-primary); font-weight: 500;">
                                💡 <strong>Smart Tip:</strong> ${data.smart_tip}
                            </p>
                        </div>
                    </div>
                `;
                addMessage(html);
            }
 else {
                addMessage(data.message);
            }
        } catch (error) {
            loadingIndicator.remove();
            addMessage("I'm sorry, I'm having trouble connecting to my brain. Please try again later.");
            console.error(error);
        }
    };

    const handleTips = async () => {
        const loadingIndicator = addLoadingIndicator();
        try {
            const response = await fetch('/tips');
            const tips = await response.json();
            loadingIndicator.remove();

            let tipsHtml = `
                <p>🛡️ <strong>Cyber Safety Tips for You:</strong></p>
                <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 12px;">
                    ${tips.map(tip => `
                        <div class="result-card" style="border-left-color: var(--success); margin-top: 0;">
                            <h4 style="font-size: 0.9rem; margin-bottom: 4px; display: flex; align-items: center; gap: 8px;">
                                <i class="fas ${tip.icon}" style="color: var(--success);"></i>
                                ${tip.title}
                            </h4>
                            <p style="font-size: 0.8rem; color: var(--text-secondary);">${tip.content}</p>
                        </div>
                    `).join('')}
                </div>
            `;
            addMessage(tipsHtml);
        } catch (error) {
            loadingIndicator.remove();
            addMessage("I couldn't fetch safety tips right now. Please try again later.");
        }
    };

    sendBtn.addEventListener('click', handleSend);
    tipsBtn.addEventListener('click', handleTips);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });

    window.sendCategory = (text) => {
        userInput.value = text;
        handleSend();
    };
});
