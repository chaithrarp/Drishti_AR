// DRISHTI - AR Cultural Navigator
// Interactive JavaScript Features

// Handle monument card clicks
document.addEventListener('DOMContentLoaded', () => {
    const monumentCards = document.querySelectorAll('.monument-card');
    monumentCards.forEach(card => {
        card.addEventListener('click', (e) => {
            // Don't navigate if clicking the AR preview button
            if (!e.target.classList.contains('ar-preview-btn')) {
                const monumentId = card.getAttribute('data-id');
                window.location.href = `${monumentId}.html`;
            }
        });
    });
});

// Monument data with cultural information
const monumentsData = {
    'taj-mahal': {
        name: 'Taj Mahal',
        location: 'Agra, Uttar Pradesh',
        facts: [
            'Built by Emperor Shah Jahan in memory of his wife Mumtaz Mahal',
            'Construction took 22 years (1632-1654) and employed 20,000 workers',
            'Made of white marble that changes color throughout the day',
            'The central dome is 115 feet high and surrounded by four smaller domes',
            'Considered the finest example of Mughal architecture',
            'UNESCO World Heritage Site since 1983'
        ],
        aiContext: 'A symbol of eternal love, the Taj Mahal combines Persian, Islamic, and Indian architectural styles.'
    },
    'red-fort': {
        name: 'Red Fort',
        location: 'Delhi',
        facts: [
            'Built by Emperor Shah Jahan as the main residence of the Mughal emperors',
            'Construction completed in 1648 after 9 years',
            'Made of red sandstone, hence the name "Red Fort"',
            'Covers an area of 254 acres with 2.5 km of defensive walls',
            'Site of India\'s Independence Day celebrations every year',
            'UNESCO World Heritage Site since 2007'
        ],
        aiContext: 'The Red Fort served as the main residence of the Mughal emperors for nearly 200 years.'
    },
    'konark': {
        name: 'Konark Sun Temple',
        location: 'Odisha',
        facts: [
            'Built in the 13th century by King Narasimhadeva I',
            'Designed as a gigantic chariot with 24 wheels pulled by 7 horses',
            'Dedicated to Surya, the Hindu Sun God',
            'Famous for its intricate stone carvings and sculptures',
            'Originally 200 feet high, now partially ruined',
            'UNESCO World Heritage Site since 1984'
        ],
        aiContext: 'Known as the Black Pagoda, this temple is a masterpiece of Kalinga architecture.'
    },
    'qutub': {
        name: 'Qutub Minar',
        location: 'Delhi',
        facts: [
            'Tallest brick minaret in the world at 72.5 meters',
            'Built by Qutb-ud-Din Aibak and completed by Iltutmish',
            'Construction began in 1192 and completed in 1220',
            'Has 379 steps leading to the top',
            'Made of red sandstone and marble',
            'UNESCO World Heritage Site since 1993'
        ],
        aiContext: 'A victory tower built to celebrate Muslim dominance in Delhi.'
    },
    'hampi': {
        name: 'Hampi Ruins',
        location: 'Karnataka',
        facts: [
            'Capital of the Vijayanagara Empire from 14th to 16th century',
            'Covers an area of 4,100 hectares',
            'Contains over 1,600 surviving remains of temples and structures',
            'Famous for the Vittala Temple with its musical pillars',
            'Destroyed by the Deccan Sultanates in 1565',
            'UNESCO World Heritage Site since 1986'
        ],
        aiContext: 'Once one of the richest cities in the world, Hampi showcases Dravidian architecture.'
    }
};

// AI Chat responses for different topics
const aiResponses = {
    greetings: [
        "Namaste! I'm Sahapathi, your cultural guide. What would you like to know about India's magnificent monuments?",
        "Welcome! I'm here to share the rich history and stories of India's heritage sites.",
        "Greetings, traveler! Ask me about any monument and I'll share its fascinating history."
    ],
    
    general: [
        "India has incredible architectural diversity spanning over 2000 years of history!",
        "Each monument tells a unique story of the rulers, artisans, and cultures that created them.",
        "These structures showcase amazing engineering skills of ancient Indian civilizations."
    ],

    architecture: [
        "Indian architecture beautifully blends Hindu, Islamic, Buddhist, and colonial influences.",
        "Notice how different regions developed unique styles - Dravidian in South, Mughal in North!",
        "The intricate carvings and mathematical precision in these monuments is breathtaking."
    ]
};

// Initialize the app when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    console.log('🕉️ DRISHTI Cultural Navigator loaded!');
    
    // Set up event listeners
    setupEventListeners();
    
    // Add welcome animation
    animateHeroElements();
    
    // Initialize chat system
    initializeChat();
}

function setupEventListeners() {
    // Monument card clicks
    const monumentCards = document.querySelectorAll('.monument-card');
    monumentCards.forEach(card => {
        card.addEventListener('click', handleMonumentClick);
    });

    // AR preview buttons
    const arButtons = document.querySelectorAll('.ar-preview-btn');
    arButtons.forEach(button => {
        button.addEventListener('click', handleARPreview);
    });

    // Chat system
    const chatBtn = document.getElementById('chatBtn');
    const closeChatBtn = document.getElementById('closeChat');
    const sendBtn = document.getElementById('sendMessage');
    const chatInput = document.getElementById('chatInput');

    chatBtn.addEventListener('click', openChat);
    closeChatBtn.addEventListener('click', closeChat);
    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', handleChatKeypress);

    // AR modal
    const closeARBtn = document.getElementById('closeAR');
    closeARBtn.addEventListener('click', closeARModal);
}

function handleMonumentClick(event) {
    event.preventDefault();
    const monumentId = event.currentTarget.dataset.id;
    const monument = monumentsData[monumentId];
    
    if (monument) {
        showMonumentDetails(monument, monumentId);
    }
}

function showMonumentDetails(monument, monumentId) {
    // Create a detailed view (you can enhance this later)
    const facts = monument.facts.slice(0, 3).join('\n• ');
    
    alert(`🏛️ ${monument.name}\n📍 ${monument.location}\n\n📚 Quick Facts:\n• ${facts}\n\n💡 Click the AR button to view in 3D!`);
    
    // Scroll to AI assistant to encourage interaction
    document.querySelector('.ai-assistant').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

function handleARPreview(event) {
    event.stopPropagation(); // Prevent card click
    const card = event.target.closest('.monument-card');
    const monumentId = card.dataset.id;
    const monument = monumentsData[monumentId];
    
    openARModal(monument);
}

function openARModal(monument) {
    const arModal = document.getElementById('arModal');
    const arTitle = document.getElementById('arTitle');
    
    arTitle.textContent = `${monument.name} - AR View`;
    arModal.style.display = 'flex';
    
    // Add some interactive AR simulation
    simulateARExperience();
}

function closeARModal() {
    const arModal = document.getElementById('arModal');
    arModal.style.display = 'none';
}

function simulateARExperience() {
    // Simulate AR loading and interaction
    const arPlaceholder = document.querySelector('.ar-placeholder');
    
    setTimeout(() => {
        arPlaceholder.innerHTML = `
            <div class="ar-icon">🏛️</div>
            <p><strong>AR Model Loaded!</strong></p>
            <p>In a real app, you'd see a 3D model here that you can:</p>
            <ul style="text-align: left; margin: 1rem 0;">
                <li>Rotate and zoom with touch gestures</li>
                <li>Place in your real environment</li>
                <li>Tap hotspots to learn more</li>
                <li>Switch between Present and Past views</li>
            </ul>
            <div class="ar-controls">
                <button class="ar-btn" onclick="rotateModel()">🔄 Rotate</button>
                <button class="ar-btn" onclick="zoomModel()">🔍 Zoom</button>
                <button class="ar-btn" onclick="changeLighting()">💡 Lighting</button>
            </div>
        `;
    }, 1000);
}

// AR Control Functions
function rotateModel() {
    showARFeedback('🔄 Model rotated! Use touch gestures to explore.');
}

function zoomModel() {
    showARFeedback('🔍 Zoomed in! Pinch to zoom in real AR mode.');
}

function changeLighting() {
    showARFeedback('💡 Lighting changed! See how monuments look at different times.');
}

function showARFeedback(message) {
    const feedback = document.createElement('div');
    feedback.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 1rem 2rem;
        border-radius: 25px;
        z-index: 1001;
        animation: fadeInUp 0.3s ease;
    `;
    feedback.textContent = message;
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.remove();
    }, 3000);
}

// Chat System Functions
function initializeChat() {
    const welcomeMessage = getRandomResponse('greetings');
    // Welcome message is already in HTML
}

function openChat() {
    const chatModal = document.getElementById('chatModal');
    chatModal.style.display = 'flex';
    document.getElementById('chatInput').focus();
}

function closeChat() {
    const chatModal = document.getElementById('chatModal');
    chatModal.style.display = 'none';
}

function handleChatKeypress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function sendMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();
    
    if (message) {
        addMessageToChat(message, 'user');
        chatInput.value = '';
        
        // Simulate AI thinking
        setTimeout(() => {
            const aiResponse = generateAIResponse(message);
            addMessageToChat(aiResponse, 'ai');
        }, 1000 + Math.random() * 1000);
    }
}

function addMessageToChat(message, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    messageDiv.innerHTML = `<p>${message}</p>`;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function generateAIResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for specific monument queries
    for (const [monumentId, data] of Object.entries(monumentsData)) {
        const monumentName = data.name.toLowerCase();
        if (lowerMessage.includes(monumentName.split(' ')[0]) || 
            lowerMessage.includes(monumentName.toLowerCase())) {
            const randomFact = data.facts[Math.floor(Math.random() * data.facts.length)];
            return `🏛️ About ${data.name}:\n\n${randomFact}\n\n${data.aiContext}\n\nWould you like to know more about this magnificent monument?`;
        }
    }
    
    // Check for topic-based responses
    if (lowerMessage.includes('architecture') || lowerMessage.includes('building') || lowerMessage.includes('design')) {
        return getRandomResponse('architecture');
    }
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('namaste')) {
        return getRandomResponse('greetings');
    }
    
    if (lowerMessage.includes('unesco') || lowerMessage.includes('heritage')) {
        return "🌍 UNESCO World Heritage Sites are places of outstanding cultural or natural importance to humanity. India has 40 such sites! Each one tells a unique story of our civilization's achievements.";
    }
    
    if (lowerMessage.includes('history') || lowerMessage.includes('story')) {
        return "📚 Indian monuments span over 2000 years of history - from ancient Buddhist stupas to Mughal masterpieces to colonial architecture. Each period brought its own artistic vision and engineering innovations!";
    }
    
    if (lowerMessage.includes('visit') || lowerMessage.includes('travel')) {
        return "✈️ Planning to visit? Each monument has its own personality - Taj Mahal is best at sunrise/sunset, Red Fort during cooler months, and Hampi during winter. Don't forget to explore the local culture and cuisine too!";
    }
    
    // Default responses for general queries
    const generalResponses = [
        "That's a fascinating question! Indian monuments are treasure troves of history, art, and culture. Which specific monument interests you most?",
        "🕉️ India's architectural heritage spans millennia! From ancient rock-cut caves to magnificent palaces, each structure has incredible stories. What aspect would you like to explore?",
        "The craftsmanship in Indian monuments is extraordinary - imagine creating such detailed carvings with ancient tools! Which monument's artistry amazes you most?",
        "💫 These monuments aren't just buildings - they're time machines that transport us to different eras. Ask me about any specific monument and I'll share its secrets!"
    ];
    
    return generalResponses[Math.floor(Math.random() * generalResponses.length)];
}

function getRandomResponse(category) {
    const responses = aiResponses[category];
    return responses[Math.floor(Math.random() * responses.length)];
}

// Animation Functions
function animateHeroElements() {
    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');
    const cards = document.querySelectorAll('.monument-card');
    
    // Animate cards with staggered delay
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.style.animation = 'fadeInUp 0.6s ease forwards';
    });
}

// Add some interactive touches
document.addEventListener('mousemove', function(e) {
    const hero = document.querySelector('.hero');
    const rect = hero.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Subtle parallax effect on hero pattern
    const pattern = document.querySelector('.hero-pattern');
    if (pattern) {
        pattern.style.transform = `translate(${x * 0.02}px, ${y * 0.02}px) rotate(${x * 0.01}deg)`;
    }
});

// Add scroll animations
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const cards = document.querySelectorAll('.monument-card');
    
    cards.forEach((card, index) => {
        const rate = scrolled * -0.02;
        card.style.transform = `translateY(${rate}px)`;
    });
});

// Console welcome message
console.log(`
🕉️ Welcome to DRISHTI - AR Cultural Navigator!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ Explore India's magnificent monuments in AR
🤖 Chat with Sahapathi, your AI cultural guide
🏛️ Discover stories spanning 2000+ years of history
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Made with ❤️ for India's cultural heritage
`);

// Export functions for global access
window.DRISHTI = {
    monumentsData,
    generateAIResponse,
    showMonumentDetails,
    openARModal
};closeARModal