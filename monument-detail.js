// Monument Detail Page Interactive Features - DRISHTI Cultural Navigator

// Get monument ID from current page
function getCurrentMonumentId() {
    const pathname = window.location.pathname;
    // Handle both full paths and relative paths
    const filename = pathname.split('/').pop();
    const monumentId = filename.replace('.html', '');
    
    // Map variant names to standard IDs
    const idMap = {
        'taj-mahal': 'taj-mahal',
        'red-fort': 'red-fort',
        'qutub-minar': 'qutub-minar',
        'qutub': 'qutub-minar', // Handle variant
        'konark': 'konark',
        'hampi': 'hampi'
    };
    
    return idMap[monumentId] || monumentId;
}

const currentMonumentId = getCurrentMonumentId();

// Initialize the monument detail page
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🏛️ Monument Detail Page loaded!', { monumentId: currentMonumentId });
    
    // AR viewer is initialized in the HTML file
    
    initializeMonumentPage();
});

function initializeMonumentPage() {
    setupEventListeners();
    initializeAnimations();
    setupARExperience();
    initializeScrollEffects();
    enhanceContentSections();
    setupTimelineInteraction();
    setupFactsAnimation();
    console.log('✨ Monument page fully interactive!');
}

function setupEventListeners() {
    // AR launch handling
    const launchARButton = document.getElementById('launchAR');
    if (launchARButton) {
        launchARButton.addEventListener('click', () => {
            // Open AR overlay in a new window
            const arWindow = window.open('ar-overlay.html?monument=' + currentMonumentId, '_blank', 'fullscreen=yes');
            window.open('http://localhost:8000/ar-overlay.html?monument=' + currentMonumentId, '_blank');
        });
    }
    
    // Back button with smooth transition
    const backBtn = document.querySelector('.back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', handleBackNavigation);
    }
    
    // Fact cards interaction
    document.querySelectorAll('.fact-card').forEach(card => {
        card.addEventListener('mouseenter', enhanceFactCard);
        card.addEventListener('mouseleave', resetFactCard);
    });
    
    // Architecture features
    document.querySelectorAll('.arch-feature').forEach(feature => {
        feature.addEventListener('click', showArchitecturalDetail);
    });
    
    // Timeline interaction
    document.querySelectorAll('.timeline-item').forEach(item => {
        item.addEventListener('click', expandTimelineInfo);
    });
    
    // Stats cards animation
    document.querySelectorAll('.stat-card').forEach((card, index) => {
        card.addEventListener('mouseenter', () => animateStatCard(card, index));
    });
    
    // Related monuments
    document.querySelectorAll('.related-card').forEach(card => {
        card.addEventListener('click', handleRelatedMonumentClick);
    });
}

function handleBackNavigation(event) {
    event.preventDefault();
    document.body.style.animation = 'fadeOut 0.5s ease forwards';
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

// AR Experience Functions
async function launchARExperience() {
    console.log('🥽 Launching AR Experience...', { monumentId: currentMonumentId });
    
    try {
        // Show loading feedback
        showARFeedback('Loading AR overlay...');
        
        // Open the AR overlay in a new window
        const arWindow = window.open('ar-overlay.html?monument=' + currentMonumentId, '_blank', 'width=800,height=600');
        if (!arWindow) {
            throw new Error('Popup blocked. Please allow popups for AR experience.');
        }
        
        // First ensure the model is pre-loaded
        const modelData = await modelLoader.loadModel(currentMonumentId, 'present');
        console.log('Model loaded successfully:', modelData);
        
        // Launch AR experience using DrishtiARViewer
        if (arViewer && arViewer.launchAR) {
            await arViewer.launchAR(currentMonumentId);
            
            // Add event listener for hotspot clicks
            document.addEventListener('hotspot-click', handleHotspotClick);
            
            showARFeedback('AR experience ready! Explore the monument in 3D.');
        } else {
            throw new Error('AR Viewer not properly initialized');
        }
    } catch (error) {
        console.error('Failed to launch AR experience:', error);
        showARFeedback('Sorry, there was a problem loading the AR experience. Please try again.');
        
        // Show fallback image if available
        if (modelLoader) {
            const fallbackImage = modelLoader.getFallbackImage(currentMonumentId);
            if (fallbackImage) {
                showFallbackImage(fallbackImage);
            }
        }
    }
}

// Handle AR hotspot clicks
function handleHotspotClick(event) {
    const { hotspotId, monumentId } = event.detail;
    const hotspotInfo = arViewer.modelConfigs[monumentId]?.hotspots
        .find(h => h.id === hotspotId);
        
    if (hotspotInfo) {
        updateInfoPanel(hotspotInfo);
    }
}

// Update the AR info panel with hotspot information
function updateInfoPanel(hotspotInfo) {
    const infoPanel = document.getElementById('infoPanel');
    if (infoPanel) {
        infoPanel.innerHTML = `
            <div class="info-content">
                <h4>${hotspotInfo.title}</h4>
                <p>${hotspotInfo.description}</p>
                ${hotspotInfo.funFact ? `<div class="fun-fact">💡 ${hotspotInfo.funFact}</div>` : ''}
            </div>
        `;
    }
}

function setupARInteractions() {
    setupHotspots();
    setupModelInteraction();
    setupTimelineControls();
}

// Initialize animations for the monument page
function initializeAnimations() {
    // Add your animation initialization code here
    console.log('Animations initialized');
}

// Setup additional AR experience components
function setupARExperience() {
    // AR setup is now handled by DrishtiARViewer
    console.log('AR Experience ready');
}

// Initialize scroll effects
function initializeScrollEffects() {
    // Add your scroll effect initialization code here
    console.log('Scroll effects initialized');
}

// Enhance content sections with interactivity
function enhanceContentSections() {
    // Add your content enhancement code here
    console.log('Content sections enhanced');
}

// Setup timeline interaction
function setupTimelineInteraction() {
    // Add your timeline interaction code here
    console.log('Timeline interaction setup complete');
}

// Setup facts animation
function setupFactsAnimation() {
    // Add your facts animation code here
    console.log('Facts animation setup complete');
}

// Handle showing architectural details
function showArchitecturalDetail(event) {
    // Add your architectural detail display code here
    console.log('Showing architectural detail');
}

// Handle related monument clicks
function handleRelatedMonumentClick(event) {
    // Add your related monument navigation code here
    console.log('Navigating to related monument');
}

// Enhance fact card display
function enhanceFactCard(event) {
    // Add your fact card enhancement code here
    console.log('Enhancing fact card');
}

// Reset fact card display
function resetFactCard(event) {
    // Add your fact card reset code here
    console.log('Resetting fact card');
}

// Animate stat card
function animateStatCard(card, index) {
    // Add your stat card animation code here
    console.log('Animating stat card', index);
    // Add animation logic here
}

// Helper Functions for UI/UX
function showARFeedback(message) {
    const feedback = document.createElement('div');
    feedback.className = 'ar-feedback';
    feedback.textContent = message;
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => feedback.remove(), 500);
    }, 3000);
}

// Helper function to show AR feedback messages
function showARFeedback(message) {
    const feedback = document.createElement('div');
    feedback.className = 'ar-feedback';
    feedback.textContent = message;
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => feedback.remove(), 500);
    }, 3000);
}

// Enhanced fact card interactions
function enhanceFactCard(event) {
    const card = event.target.closest('.fact-card');
    if (card) {
        card.style.transform = 'scale(1.05)';
        createParticleEffect(card);
    }
}

function resetFactCard(event) {
    const card = event.target.closest('.fact-card');
    if (card) {
        card.style.transform = '';
    }
}

function createParticleEffect(element) {
    for (let i = 0; i < 6; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        element.appendChild(particle);
        setTimeout(() => particle.remove(), 800);
    }
}

// Scroll and animation effects
function updateScrollEffects() {
    const scrolled = window.pageYOffset;
    const heroImage = document.querySelector('.hero-image');
    if (heroImage) {
        heroImage.style.transform = `translate3d(0, ${scrolled * -0.5}px, 0)`;
    }
    
    const header = document.querySelector('.detail-header');
    if (header) {
        header.style.backgroundColor = `rgba(26, 26, 46, ${Math.min(scrolled / 200, 1)})`;
    }
}

// Make AR functions globally accessible
window.launchARExperience = launchARExperience;
