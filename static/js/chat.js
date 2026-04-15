document.addEventListener('DOMContentLoaded', () => {
    const mainContent = document.getElementById('main-content');
    
    // Cache the original slider HTML to easily return to Module 1
    let originalSliderHTML = mainContent.innerHTML;
    let cachedFormData = null;

    const optionsMatrix = {
        'women_safety': {
            title: "Women & Child Safety",
            options: [
                "Blackmail / Threat",
                "Harassment",
                "Fake Profile",
                "Account Hacked",
                "Other (type manually)"
            ]
        },
        'financial': {
            title: "Online Financial Fraud",
            options: [
                "OTP Shared",
                "UPI Fraud (GPay / PhonePe / Paytm)",
                "Fake KYC Link",
                "Suspicious SMS / Email",
                "Job Scam Payment",
                "Other"
            ]
        },
        'other': {
            title: "Other Cyber Crimes",
            options: [
                "Social Media Hacked",
                "Fake Job Offer",
                "Impersonation",
                "Suspicious Call",
                "Unknown Link Clicked",
                "Other"
            ]
        }
    };

    window.openModule2 = (categoryKey) => {
        const catData = optionsMatrix[categoryKey];
        if (!catData) return;

        let optionsHtml = catData.options.map(opt => `
            <button class="wizard-btn" onclick="window.handleOptionSelect('${opt}')">
                <span>${opt}</span> <i class="fas fa-chevron-right"></i>
            </button>
        `).join('');

        let module2Html = `
            <div class="wizard-container">
                <button class="back-link" onclick="window.resetToHome()"><i class="fas fa-arrow-left"></i> Back</button>
                <h2 class="wizard-title">${catData.title}</h2>
                <p class="wizard-subtitle">Please select your issue:</p>
                <div class="options-grid">
                    ${optionsHtml}
                </div>
            </div>
        `;

        mainContent.innerHTML = module2Html;
        window.scrollTo(0,0);
    };

    window.resetToHome = () => {
        mainContent.innerHTML = originalSliderHTML;
        window.scrollTo(0,0);
    };

    window.handleOptionSelect = (optionText) => {
        if (optionText.includes("Other")) {
            let manualHtml = `
                <div class="wizard-container">
                    <button class="back-link" onclick="window.resetToHome()"><i class="fas fa-arrow-left"></i> Back to Home</button>
                    <h2 class="wizard-title">Describe Your Issue</h2>
                    <p class="wizard-subtitle">Please type your specific issue below so I can understand better.</p>
                    <div class="manual-input-box">
                        <input type="text" id="manual-issue-input" placeholder="E.g., I received a weird link..." onkeypress="if(event.key === 'Enter') window.submitManualIssue()">
                        <button class="primary-btn" onclick="window.submitManualIssue()">Submit</button>
                    </div>
                </div>
            `;
            mainContent.innerHTML = manualHtml;
            setTimeout(() => {
                const input = document.getElementById('manual-issue-input');
                if(input) input.focus();
            }, 50);
            return;
        }
        
        fetchAIResponse(optionText);
    };

    window.submitManualIssue = () => {
        const input = document.getElementById('manual-issue-input');
        if(!input) return;
        const text = input.value.trim();
        if (!text) return;
        fetchAIResponse(text);
    };

    const fetchAIResponse = async (text) => {
        mainContent.innerHTML = `
            <div class="wizard-container loading-container">
                <div class="typing-indicator"><span></span><span></span><span></span></div>
                <p class="loading-text">Analyzing your situation securely...</p>
            </div>
        `;

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });

            const data = await response.json();

            if (data.type === 'match') {
                let html = `
                    <div class="wizard-container final-result-container">
                        <button class="back-link" onclick="window.resetToHome()"><i class="fas fa-arrow-left"></i> Start Over</button>
                        
                        <div class="empathy-banner">
                            <i class="fas fa-hand-holding-heart"></i>
                            <p>I understand this may be stressful. Don't worry — I am here to help you.</p>
                        </div>
                        
                        <div class="final-result-card">
                            <h4 class="result-heading">🧠 Understanding Your Situation:</h4>
                            <p class="result-text">${data.understanding}</p>
                            
                            <h4 class="result-heading warning-heading">📌 Why this happens:</h4>
                            <ul class="result-list">
                                ${data.why_this_happens.map(reason => `<li>${reason}</li>`).join('')}
                            </ul>
                            
                            <h4 class="result-heading danger-heading">🚨 What you should do immediately:</h4>
                            <ol class="result-list danger-list">
                                ${data.immediate_actions.map(action => `<li>${action}</li>`).join('')}
                            </ol>

                            <h4 class="result-heading success-heading">🛡️ Prevent Further Loss:</h4>
                            <ul class="result-list">
                                ${data.prevent_loss.map(step => `<li>${step}</li>`).join('')}
                            </ul>

                            <h4 class="result-heading accent-heading">📄 How to file a complaint:</h4>
                            <ul class="result-list">
                                ${data.file_complaint.map(step => `<li>${step}</li>`).join('')}
                            </ul>
                            
                            <div class="smart-tip-box">
                                <p>💡 <strong>Smart Tip:</strong> ${data.smart_tip}</p>
                            </div>
                        </div>
                        
                        <!-- Complaint Generator Button -->
                        <button class="primary-btn generate-complaint-btn" onclick="window.openComplaintForm('${data.category}', '${text.replace(/'/g, "\\'")}')">
                            <i class="fas fa-file-pdf"></i> Generate Formal Complaint Report
                        </button>
                    </div>
                `;
                mainContent.innerHTML = html;
                window.scrollTo(0,0);
            } else {
                mainContent.innerHTML = `
                    <div class="wizard-container">
                        <div class="empathy-banner">
                            <i class="fas fa-hand-holding-heart"></i>
                            <p>${data.message}</p>
                        </div>
                        <div class="manual-input-box" style="margin-top:20px;">
                            <input type="text" id="manual-issue-input" placeholder="Type here..." onkeypress="if(event.key === 'Enter') window.submitManualIssue()">
                            <button class="primary-btn" onclick="window.submitManualIssue()">Submit</button>
                        </div>
                        <button class="back-link" style="margin-top:30px;" onclick="window.resetToHome()"><i class="fas fa-arrow-left"></i> Start Over</button>
                    </div>
                `;
            }
        } catch (error) {
            mainContent.innerHTML = `
                <div class="wizard-container">
                    <p class="error-msg">Sorry, I'm having trouble connecting to the safety servers. Please try again.</p>
                    <button class="primary-btn" style="margin-top:20px;" onclick="window.resetToHome()">Go Back</button>
                </div>
            `;
        }
    };

    // FORM LOGIC
    window.openComplaintForm = (category, issueDesc) => {
        const isFinancial = category.includes("Financial");
        
        let financialFields = isFinancial ? `
            <div class="form-group">
                <label>Amount Lost (₹)</label>
                <input type="text" id="cf-amount" placeholder="e.g. 5000">
            </div>
            <div class="form-group">
                <label>Transaction ID / UTR</label>
                <input type="text" id="cf-transaction" placeholder="e.g. 1290381023">
            </div>
            <div class="form-group">
                <label>Payment Method</label>
                <input type="text" id="cf-payment" placeholder="e.g. UPI, Paytm, Debit Card">
            </div>
        ` : '';

        let formHtml = `
            <div class="wizard-container">
                <button class="back-link" onclick="window.resetToHome()"><i class="fas fa-arrow-left"></i> Start Over</button>
                <h2 class="wizard-title">Complaint Details</h2>
                <p class="wizard-subtitle">Fill out the incident details to instantly generate a formal complaint structure.</p>
                
                <input type="hidden" id="cf-category" value="${category}">
                <input type="hidden" id="cf-incident" value="${issueDesc}">

                <div class="complaint-form">
                    <div class="form-group">
                        <label>Your Name *</label>
                        <input type="text" id="cf-name" required>
                    </div>
                    <div class="form-group">
                        <label>Your Phone Number *</label>
                        <input type="text" id="cf-phone" required>
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="cf-email">
                    </div>
                    <div class="form-group">
                        <label>City / Location</label>
                        <input type="text" id="cf-location">
                    </div>
                    <div class="form-group">
                        <label>Date of Incident</label>
                        <input type="date" id="cf-date">
                    </div>
                    <div class="form-group">
                        <label>Suspect Details (Phone / Account Link)</label>
                        <input type="text" id="cf-suspect" placeholder="Who contacted you?">
                    </div>
                    
                    ${financialFields}
                    
                    <div class="form-group">
                        <label>Evidence Available?</label>
                        <div style="display:flex; gap:10px; align-items:center;">
                            <input type="checkbox" id="cf-evidence" style="width:auto;"> Yes, I have screenshots or files
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Additional Description</label>
                        <textarea id="cf-desc" rows="4">${issueDesc}</textarea>
                    </div>

                    <button class="primary-btn" style="width: 100%; margin-top:20px; padding: 14px;" onclick="window.processForm()">
                        Process Complaint
                    </button>
                </div>
            </div>
        `;
        
        mainContent.innerHTML = formHtml;
        window.scrollTo(0,0);
    };

    window.processForm = async () => {
        // Collect form data
        cachedFormData = {
            category: document.getElementById('cf-category').value,
            incident_type: document.getElementById('cf-incident').value,
            name: document.getElementById('cf-name').value,
            phone: document.getElementById('cf-phone').value,
            email: document.getElementById('cf-email').value,
            location: document.getElementById('cf-location').value,
            date: document.getElementById('cf-date').value,
            suspect: document.getElementById('cf-suspect').value,
            evidence: document.getElementById('cf-evidence').checked,
            description: document.getElementById('cf-desc').value,
        };

        if (document.getElementById('cf-amount')) {
            cachedFormData.amount = document.getElementById('cf-amount').value;
            cachedFormData.transaction_id = document.getElementById('cf-transaction').value;
            cachedFormData.payment_method = document.getElementById('cf-payment').value;
        }

        if (!cachedFormData.name || !cachedFormData.phone) {
            alert("Name and Phone Number are required.");
            return;
        }

        // Show loading
        mainContent.innerHTML = `
            <div class="wizard-container loading-container">
                <div class="typing-indicator"><span></span><span></span><span></span></div>
                <p class="loading-text">Generating official complaint format...</p>
            </div>
        `;

        try {
            const response = await fetch('/generate_complaint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cachedFormData)
            });

            const data = await response.json();
            
            if (data.success) {
                renderViewMode(data.report);
            }
        } catch(e) {
            alert("Format failure");
        }
    };

    const renderViewMode = (textReport) => {
        let viewHtml = `
            <div class="wizard-container" style="max-width: 900px;">
                <button class="back-link" onclick="window.resetToHome()"><i class="fas fa-arrow-left"></i> Start Over</button>
                <div class="complaint-view-header">
                    <h2>📋 Complaint Draft Review</h2>
                    <p>Review the formal breakdown below before downloading.</p>
                </div>
                
                <div class="complaint-preview" style="background:#f8fafc; padding:24px; border-radius:12px; border:1px solid #e2e8f0; font-family:monospace; line-height:1.6; font-size:14px; white-space:pre-wrap; margin-bottom:30px; box-shadow:inset 0 2px 4px rgba(0,0,0,0.02);">${textReport}</div>

                <button class="primary-btn" style="width: 100%; padding: 16px; font-size:1.1rem; background: var(--danger); box-shadow: 0 4px 15px rgba(220,38,38,0.2);" onclick="window.downloadPDF()">
                    <i class="fas fa-file-pdf"></i> Download Official PDF
                </button>
            </div>
        `;
        mainContent.innerHTML = viewHtml;
        window.scrollTo(0,0);
    };

    window.downloadPDF = async () => {
        if (!cachedFormData) return;
        
        // Use window.fetch to trigger download natively
        try {
            const response = await fetch('/download_pdf', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cachedFormData)
            });

            if (!response.ok) throw new Error("Network error");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = 'Formal_Complaint_SafeNetAI.pdf';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (e) {
            alert("Failed to download PDF. Please try again.");
        }
    };
});
