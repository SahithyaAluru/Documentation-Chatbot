// RINVOQ Q&A Chatbot Application
class RinvoqChatbot {
    constructor() {
        this.knowledgeBase = {
            "drug_name": "RINVOQ (upadacitinib)",
            "approval_year": "2019",
            "indications": {
                "rheumatoid_arthritis": {
                    "population": "adults with moderately to severely active rheumatoid arthritis",
                    "prerequisite": "inadequate response or intolerance to one or more TNF blockers",
                    "dosage": "15 mg once daily"
                },
                "psoriatic_arthritis": {
                    "population": "adults and pediatric patients 2 years of age and older",
                    "prerequisite": "inadequate response or intolerance to one or more TNF blockers",
                    "dosage": "15 mg once daily (adults)"
                },
                "atopic_dermatitis": {
                    "population": "adults and pediatric patients 12 years of age and older",
                    "prerequisite": "refractory, moderate to severe atopic dermatitis not adequately controlled with other systemic drugs",
                    "dosage": "15 mg once daily, may increase to 30 mg once daily"
                },
                "ulcerative_colitis": {
                    "population": "adults with moderately to severely active ulcerative colitis",
                    "prerequisite": "inadequate response or intolerance to one or more TNF blockers",
                    "dosage": "Induction: 45 mg once daily for 8 weeks, Maintenance: 15 mg once daily"
                },
                "crohns_disease": {
                    "population": "adults with moderately to severely active Crohn's disease",
                    "prerequisite": "inadequate response or intolerance to one or more TNF blockers",
                    "dosage": "Induction: 45 mg once daily for 12 weeks, Maintenance: 15 mg once daily"
                },
                "ankylosing_spondylitis": {
                    "population": "adults with active ankylosing spondylitis",
                    "prerequisite": "inadequate response or intolerance to one or more TNF blockers",
                    "dosage": "15 mg once daily"
                },
                "axial_spondyloarthritis": {
                    "population": "adults with active non-radiographic axial spondyloarthritis with objective signs of inflammation",
                    "prerequisite": "inadequate response or intolerance to TNF blocker therapy",
                    "dosage": "15 mg once daily"
                },
                "juvenile_arthritis": {
                    "population": "patients 2 years of age and older with active polyarticular juvenile idiopathic arthritis",
                    "prerequisite": "inadequate response or intolerance to one or more TNF blockers",
                    "dosage": "based on body weight"
                },
                "giant_cell_arteritis": {
                    "population": "adults with giant cell arteritis",
                    "prerequisite": "none specified",
                    "dosage": "15 mg once daily with corticosteroids"
                }
            },
            "safety_warnings": [
                "Serious infections including tuberculosis",
                "Higher rate of all-cause mortality",
                "Malignancies including lymphomas",
                "Major adverse cardiovascular events",
                "Thrombosis including pulmonary embolism"
            ],
            "contraindications": ["Known hypersensitivity to upadacitinib or excipients"],
            "common_side_effects": [
                "Upper respiratory tract infections",
                "Herpes zoster",
                "Herpes simplex",
                "Bronchitis",
                "Nausea",
                "Cough",
                "Pyrexia",
                "Acne",
                "Headache"
            ],
            "drug_interactions": {
                "cyp3a4_inhibitors": "Dosage modification required for some conditions",
                "cyp3a4_inducers": "Not recommended"
            },
            "limitations": "Not recommended with other JAK inhibitors, biologic DMARDs, or potent immunosuppressants"
        };
        
        this.conversationHistory = [];
        this.recentQueries = [];
        this.isTyping = false;
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Message input and send button
        const messageInput = document.getElementById('messageInput');
        const sendBtn = document.getElementById('sendBtn');
        
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        sendBtn.addEventListener('click', () => this.sendMessage());
        
        // Quick action buttons in sidebar
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const query = e.target.getAttribute('data-query');
                if (query) {
                    this.sendMessage(query);
                }
            });
        });
        
        // Help modal
        const helpBtn = document.getElementById('helpBtn');
        const helpModal = document.getElementById('helpModal');
        const closeHelpModal = document.getElementById('closeHelpModal');
        
        if (helpBtn && helpModal && closeHelpModal) {
            helpBtn.addEventListener('click', (e) => {
                e.preventDefault();
                helpModal.classList.remove('hidden');
            });
            
            closeHelpModal.addEventListener('click', (e) => {
                e.preventDefault();
                helpModal.classList.add('hidden');
            });
            
            // Close modal when clicking backdrop
            const modalBackdrop = helpModal.querySelector('.modal-backdrop');
            if (modalBackdrop) {
                modalBackdrop.addEventListener('click', () => {
                    helpModal.classList.add('hidden');
                });
            }
        }
        
        // Export chat
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.exportConversation();
            });
        }
        
        // Add click handlers for welcome message suggested questions
        this.addWelcomeMessageHandlers();
    }

    addWelcomeMessageHandlers() {
        // Add event listeners to any clickable elements in the welcome message
        setTimeout(() => {
            const welcomeQuestions = document.querySelectorAll('.suggested-questions li');
            welcomeQuestions.forEach(li => {
                li.style.cursor = 'pointer';
                li.style.color = '#047857';
                li.addEventListener('click', () => {
                    const questionText = li.textContent.replace(/["""]/g, '').trim();
                    this.sendMessage(questionText);
                });
            });
        }, 100);
    }

    sendMessage(predefinedQuery = null) {
        const messageInput = document.getElementById('messageInput');
        const query = predefinedQuery || messageInput.value.trim();
        
        if (!query || this.isTyping) return;
        
        // Add user message to chat
        this.addMessage(query, 'user');
        
        // Add to recent queries
        this.addToRecentQueries(query);
        
        // Clear input
        if (!predefinedQuery) {
            messageInput.value = '';
        }
        
        // Show typing indicator and process query
        this.showTypingIndicator();
        
        setTimeout(() => {
            const response = this.processQuery(query);
            this.hideTypingIndicator();
            this.addMessage(response.content, 'bot', response.source, response.followUp);
        }, 1500 + Math.random() * 1000); // Simulate processing time
    }

    processQuery(query) {
        const lowerQuery = query.toLowerCase();
        
        // Intent recognition based on keywords
        if (this.matchesIntent(lowerQuery, ['indication', 'used for', 'treat', 'condition', 'approve', 'what conditions', 'what is rinvoq'])) {
            return this.getIndicationsResponse();
        }
        
        if (this.matchesIntent(lowerQuery, ['dosage', 'dose', 'how much', 'mg', 'dosing'])) {
            return this.getDosageResponse(lowerQuery);
        }
        
        if (this.matchesIntent(lowerQuery, ['side effect', 'adverse', 'reaction', 'safety', 'main side effects'])) {
            return this.getSideEffectsResponse();
        }
        
        if (this.matchesIntent(lowerQuery, ['warning', 'precaution', 'boxed', 'black box'])) {
            return this.getWarningsResponse();
        }
        
        if (this.matchesIntent(lowerQuery, ['contraindication', 'cannot take', 'should not', 'avoid', 'who cannot'])) {
            return this.getContraindicationsResponse();
        }
        
        if (this.matchesIntent(lowerQuery, ['interaction', 'other medication', 'drug', 'together', 'jak inhibitor'])) {
            return this.getDrugInteractionsResponse();
        }
        
        if (this.matchesIntent(lowerQuery, ['jak inhibitor', 'biologic', 'combination'])) {
            return this.getLimitationsResponse();
        }
        
        // Default response for unrecognized queries
        return this.getDefaultResponse(query);
    }

    matchesIntent(query, keywords) {
        return keywords.some(keyword => query.includes(keyword));
    }

    getIndicationsResponse() {
        const indications = Object.entries(this.knowledgeBase.indications).map(([key, value]) => {
            const condition = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            return `• **${condition}**: ${value.population}`;
        }).join('\n');

        return {
            content: `RINVOQ (upadacitinib) is approved for the following indications:\n\n${indications}`,
            source: "Indications and Usage section",
            followUp: [
                "What is the dosage for rheumatoid arthritis?",
                "What are the prerequisites for treatment?",
                "Can RINVOQ be used in pediatric patients?"
            ]
        };
    }

    getDosageResponse(query) {
        let specificCondition = null;
        
        // Check for specific conditions mentioned
        if (query.includes('rheumatoid') || query.includes('ra')) {
            specificCondition = 'rheumatoid_arthritis';
        } else if (query.includes('ulcerative') || query.includes('uc')) {
            specificCondition = 'ulcerative_colitis';
        } else if (query.includes('crohn')) {
            specificCondition = 'crohns_disease';
        } else if (query.includes('atopic') || query.includes('dermatitis')) {
            specificCondition = 'atopic_dermatitis';
        } else if (query.includes('psoriatic')) {
            specificCondition = 'psoriatic_arthritis';
        }

        if (specificCondition && this.knowledgeBase.indications[specificCondition]) {
            const indication = this.knowledgeBase.indications[specificCondition];
            const conditionName = specificCondition.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            
            return {
                content: `**${conditionName} Dosing:**\n\n• **Population**: ${indication.population}\n• **Dosage**: ${indication.dosage}\n• **Prerequisites**: ${indication.prerequisite}`,
                source: "Dosage and Administration section",
                followUp: [
                    "What are the side effects?",
                    "Are there any drug interactions?",
                    "What are the warnings?"
                ]
            };
        }

        // General dosing information
        const dosages = Object.entries(this.knowledgeBase.indications).map(([key, value]) => {
            const condition = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            return `• **${condition}**: ${value.dosage}`;
        }).join('\n');

        return {
            content: `**RINVOQ Dosing by Indication:**\n\n${dosages}\n\n*Note: Dosing may require adjustment based on patient factors and concomitant medications.*`,
            source: "Dosage and Administration section",
            followUp: [
                "What is the dosage for ulcerative colitis?",
                "Are there any dose modifications needed?",
                "What about pediatric dosing?"
            ]
        };
    }

    getSideEffectsResponse() {
        const sideEffects = this.knowledgeBase.common_side_effects.map(effect => `• ${effect}`).join('\n');
        
        return {
            content: `**Common Adverse Reactions:**\n\n${sideEffects}\n\n*These are the most commonly reported side effects in clinical trials. Patients should report any unusual symptoms to their healthcare provider.*`,
            source: "Adverse Reactions section",
            followUp: [
                "What are the serious warnings?",
                "How common are these side effects?",
                "What should I do if I experience side effects?"
            ]
        };
    }

    getWarningsResponse() {
        const warnings = this.knowledgeBase.safety_warnings.map(warning => `• ${warning}`).join('\n');
        
        return {
            content: `**Boxed Warning and Important Safety Information:**\n\n${warnings}\n\n*These are serious risks that require careful monitoring and patient counseling. Healthcare providers should discuss these risks with patients before starting treatment.*`,
            source: "Boxed Warning and Warnings and Precautions sections",
            followUp: [
                "How is infection risk monitored?",
                "What are the signs of serious infections?",
                "Who should not take RINVOQ?"
            ]
        };
    }

    getContraindicationsResponse() {
        const contraindications = this.knowledgeBase.contraindications.map(contra => `• ${contra}`).join('\n');
        
        return {
            content: `**Contraindications:**\n\n${contraindications}\n\n*Patients with known hypersensitivity to upadacitinib or any of its excipients should not use RINVOQ.*`,
            source: "Contraindications section",
            followUp: [
                "What are the signs of hypersensitivity?",
                "What are the excipients in RINVOQ?",
                "What should I do if I have an allergic reaction?"
            ]
        };
    }

    getDrugInteractionsResponse() {
        const interactions = this.knowledgeBase.drug_interactions;
        
        return {
            content: `**Drug Interactions:**\n\n• **Strong CYP3A4 Inhibitors**: ${interactions.cyp3a4_inhibitors}\n• **Strong CYP3A4 Inducers**: ${interactions.cyp3a4_inducers}\n\n**Limitations of Use:**\n• ${this.knowledgeBase.limitations}`,
            source: "Drug Interactions and Clinical Pharmacology sections",
            followUp: [
                "What are examples of CYP3A4 inhibitors?",
                "Can RINVOQ be used with methotrexate?",
                "What other JAK inhibitors should be avoided?"
            ]
        };
    }

    getLimitationsResponse() {
        return {
            content: `**Important Limitations:**\n\n• ${this.knowledgeBase.limitations}\n\n*Concurrent use with other JAK inhibitors, biologic DMARDs, or potent immunosuppressants may increase the risk of immunosuppression and serious infections.*`,
            source: "Limitations of Use section",
            followUp: [
                "What are biologic DMARDs?",
                "Why can't JAK inhibitors be combined?",
                "What are potent immunosuppressants?"
            ]
        };
    }

    getDefaultResponse(query) {
        return {
            content: `I understand you're asking about "${query}". While I have comprehensive information about RINVOQ, I may not have found the exact answer you're looking for.\n\n**I can help with:**\n• Approved indications and patient populations\n• Dosing recommendations\n• Safety information and warnings\n• Side effects and adverse reactions\n• Drug interactions and contraindications\n\nTry rephrasing your question or use one of the suggested follow-up questions below.`,
            source: "General prescribing information",
            followUp: [
                "What is RINVOQ used for?",
                "What are the side effects?",
                "What is the recommended dosage?"
            ]
        };
    }

    addMessage(content, sender, source = null, followUp = null) {
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        if (sender === 'bot') {
            messageDiv.innerHTML = `
                <div class="bot-avatar">🏥</div>
                <div class="message-content">
                    <div class="message-text">${this.formatMessage(content)}</div>
                    ${source ? `<div class="source-attribution"><strong>Source:</strong> ${source}</div>` : ''}
                    ${followUp ? this.generateFollowUpQuestions(followUp) : ''}
                </div>
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="message-content">
                    <div class="message-text">${content}</div>
                </div>
            `;
        }
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Add follow-up question event listeners
        if (followUp && sender === 'bot') {
            const followUpBtns = messageDiv.querySelectorAll('.follow-up-btn');
            followUpBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const question = e.target.textContent;
                    this.sendMessage(question);
                });
            });
        }
        
        // Store in conversation history
        this.conversationHistory.push({
            content,
            sender,
            timestamp: new Date(),
            source,
            followUp
        });
    }

    formatMessage(content) {
        // Convert markdown-style formatting to HTML
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
    }

    generateFollowUpQuestions(questions) {
        const questionsHtml = questions.map(q => 
            `<button class="follow-up-btn">${q}</button>`
        ).join('');
        
        return `
            <div class="follow-up-questions">
                <h4>Follow-up questions:</h4>
                ${questionsHtml}
            </div>
        `;
    }

    showTypingIndicator() {
        this.isTyping = true;
        const typingIndicator = document.getElementById('typingIndicator');
        typingIndicator.classList.remove('hidden');
        
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Disable send button
        document.getElementById('sendBtn').disabled = true;
    }

    hideTypingIndicator() {
        this.isTyping = false;
        const typingIndicator = document.getElementById('typingIndicator');
        typingIndicator.classList.add('hidden');
        
        // Enable send button
        document.getElementById('sendBtn').disabled = false;
    }

    addToRecentQueries(query) {
        // Remove if already exists
        this.recentQueries = this.recentQueries.filter(q => q !== query);
        
        // Add to beginning
        this.recentQueries.unshift(query);
        
        // Keep only last 5 queries
        this.recentQueries = this.recentQueries.slice(0, 5);
        
        this.updateRecentQueriesUI();
    }

    updateRecentQueriesUI() {
        const recentQueriesContainer = document.getElementById('recentQueries');
        
        if (this.recentQueries.length === 0) {
            recentQueriesContainer.innerHTML = '<p class="no-queries">No recent queries</p>';
            return;
        }
        
        const queriesHtml = this.recentQueries.map(query => 
            `<div class="recent-query" onclick="chatbot.sendMessage('${query}')">${query}</div>`
        ).join('');
        
        recentQueriesContainer.innerHTML = queriesHtml;
    }

    exportConversation() {
        if (this.conversationHistory.length === 0) {
            alert('No conversation to export yet.');
            return;
        }
        
        const conversation = this.conversationHistory.map(msg => {
            const timestamp = msg.timestamp.toLocaleString();
            const sender = msg.sender === 'user' ? 'User' : 'RINVOQ Assistant';
            let content = msg.content.replace(/<[^>]*>/g, '').replace(/\n+/g, '\n');
            
            let entry = `[${timestamp}] ${sender}: ${content}`;
            if (msg.source) {
                entry += `\n  Source: ${msg.source}`;
            }
            return entry;
        }).join('\n\n');
        
        const blob = new Blob([`RINVOQ Q&A Conversation Export\n${'='.repeat(40)}\n\n${conversation}`], {
            type: 'text/plain'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rinvoq-conversation-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize the chatbot when the page loads
let chatbot;
document.addEventListener('DOMContentLoaded', () => {
    chatbot = new RinvoqChatbot();
});