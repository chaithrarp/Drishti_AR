// DRISHTI Voice System - Text-to-Speech and Voice Controls
class DrishtiVoiceSystem {
    constructor() {
        this.isEnabled = false;
        this.isSpeaking = false;
        this.currentUtterance = null;
        this.speechSynthesis = window.speechSynthesis;
        this.selectedVoice = null;
        this.rate = 1.0;
        this.pitch = 1.0;
        this.volume = 0.8;
        
        // Monument descriptions for TTS
        this.monumentDescriptions = {
            'taj-mahal': {
                introduction: "Welcome to the Taj Mahal, the crown jewel of India's Mughal architecture. Built by Emperor Shah Jahan as a mausoleum for his beloved wife Mumtaz Mahal, this magnificent white marble monument stands as the ultimate symbol of eternal love.",
                details: "Construction began in 1632 and took 22 years to complete, employing over 20,000 skilled artisans. The central dome rises 115 feet high, surrounded by four minarets that are slightly tilted outward for stability.",
                funFacts: "Here's a fascinating fact: The Taj Mahal changes color throughout the day - appearing pinkish at dawn, milky white in the evening, and golden under moonlight due to the translucent white marble."
            },
            'red-fort': {
                introduction: "You are now exploring the Red Fort, also known as Lal Qila, the main residence of the Mughal emperors for nearly 200 years. This massive red sandstone fortress in Delhi is a UNESCO World Heritage site.",
                details: "Built by Shah Jahan in 1648, the fort covers 254 acres and contains beautiful palaces, museums, and halls. The famous Lahori Gate serves as the main entrance.",
                funFacts: "Every year on Independence Day, the Prime Minister of India hoists the national flag and addresses the nation from the Red Fort's ramparts."
            },
            'konark': {
                introduction: "Welcome to the Konark Sun Temple, a 13th-century architectural marvel dedicated to the Hindu Sun God Surya. This UNESCO World Heritage site is designed as a gigantic chariot with intricately carved stone wheels.",
                details: "Built by King Narasimhadeva I around 1250 CE, the temple is famous for its detailed erotic sculptures and astronomical significance. The main tower once stood 229 feet tall.",
                funFacts: "The temple wheels are actually sundials that can accurately tell time to the minute. The entire temple is aligned to catch the first rays of sunrise."
            },
            'qutub-minar': {
                introduction: "Standing before you is the Qutub Minar, the tallest brick minaret in the world at 238 feet. This UNESCO World Heritage site represents the beginning of Muslim rule in India.",
                details: "Construction began in 1192 by Qutb-ud-din Aibak and was completed by his successors. The tower has five distinct stories, each marked by a projecting balcony.",
                funFacts: "Despite being over 800 years old, the Qutub Minar has survived several earthquakes and lightning strikes, testament to medieval engineering prowess."
            },
            'hampi': {
                introduction: "Welcome to Hampi, the magnificent ruins of Vijayanagara, once one of the largest and richest cities in the world during the 14th-16th centuries.",
                details: "This UNESCO World Heritage site spreads over 4,100 hectares and contains over 1,600 monuments including temples, royal complexes, and ancient market streets.",
                funFacts: "Hampi was so wealthy that diamonds and precious stones were sold in the streets like vegetables. Foreign travelers described it as more prosperous than Rome or Paris."
            }
        };

        this.init();
    }

    async init() {
        console.log('🎙️ Initializing DRISHTI Voice System...');
        
        // Wait for voices to be loaded
        if (this.speechSynthesis.getVoices().length === 0) {
            await this.waitForVoices();
        }
        
        this.setupVoices();

        // Ensure DOM is ready before creating controls (fixes cases where script runs in <head>)
        const initControls = () => {
            this.createVoiceControls();
            this.setupEventListeners();
            console.log('✅ Voice System initialized successfully!');
        };

        if (document.readyState === 'loading' || !document.body) {
            document.addEventListener('DOMContentLoaded', initControls, { once: true });
        } else {
            initControls();
        }
    }

    waitForVoices() {
        return new Promise(resolve => {
            const checkVoices = () => {
                if (this.speechSynthesis.getVoices().length > 0) {
                    resolve();
                } else {
                    setTimeout(checkVoices, 100);
                }
            };
            
            this.speechSynthesis.addEventListener('voiceschanged', resolve, { once: true });
            checkVoices();
        });
    }

    setupVoices() {
        const voices = this.speechSynthesis.getVoices();
        
        // Prefer English voices, with fallback options
        const preferredVoices = [
            'Google UK English Female',
            'Microsoft Zira - English (United States)',
            'Alex',
            'Samantha',
            'Karen'
        ];
        
        // Find the best available voice
        this.selectedVoice = voices.find(voice => 
            preferredVoices.some(preferred => voice.name.includes(preferred))
        ) || voices.find(voice => 
            voice.lang.startsWith('en')
        ) || voices[0];
        
        console.log('🗣️ Selected voice:', this.selectedVoice?.name || 'Default');
    }

    createVoiceControls() {
        // Create voice control panel
        const voicePanel = document.createElement('div');
        voicePanel.className = 'voice-control-panel';
        voicePanel.innerHTML = `
            <div class="voice-header">
                <h4>🎙️ Voice Guide</h4>
                <button class="voice-toggle-btn" id="voiceToggle">
                    <span class="toggle-icon">🔊</span>
                    <span class="toggle-text">Enable Voice</span>
                </button>
            </div>
            <div class="voice-controls" id="voiceControls" style="display: none;">
                <div class="voice-actions">
                    <button class="voice-btn" id="playIntro">📖 Introduction</button>
                    <button class="voice-btn" id="playDetails">🏛️ Details</button>
                    <button class="voice-btn" id="playFacts">💡 Fun Facts</button>
                    <button class="voice-btn" id="pauseVoice">⏸️ Pause</button>
                    <button class="voice-btn" id="stopVoice">⏹️ Stop</button>
                </div>
                <div class="voice-settings">
                    <div class="setting-group">
                        <label>Speed:</label>
                        <input type="range" id="voiceSpeed" min="0.5" max="2" step="0.1" value="1">
                        <span id="speedValue">1.0x</span>
                    </div>
                    <div class="setting-group">
                        <label>Volume:</label>
                        <input type="range" id="voiceVolume" min="0" max="1" step="0.1" value="0.8">
                        <span id="volumeValue">80%</span>
                    </div>
                </div>
            </div>
        `;

        // Add to page
        document.body.appendChild(voicePanel);
    }

    setupEventListeners() {
        // Voice toggle
        document.getElementById('voiceToggle').addEventListener('click', () => {
            this.toggleVoiceSystem();
        });

        // Voice action buttons
        document.getElementById('playIntro').addEventListener('click', () => {
            this.speakIntroduction();
        });

        document.getElementById('playDetails').addEventListener('click', () => {
            this.speakDetails();
        });

        document.getElementById('playFacts').addEventListener('click', () => {
            this.speakFunFacts();
        });

        document.getElementById('pauseVoice').addEventListener('click', () => {
            this.pauseSpeech();
        });

        document.getElementById('stopVoice').addEventListener('click', () => {
            this.stopSpeech();
        });

        // Settings controls
        document.getElementById('voiceSpeed').addEventListener('input', (e) => {
            this.rate = parseFloat(e.target.value);
            document.getElementById('speedValue').textContent = this.rate.toFixed(1) + 'x';
        });

        document.getElementById('voiceVolume').addEventListener('input', (e) => {
            this.volume = parseFloat(e.target.value);
            document.getElementById('volumeValue').textContent = Math.round(this.volume * 100) + '%';
        });

        // Auto-play on page load for monument detail pages
        if (this.getCurrentMonumentId()) {
            setTimeout(() => {
                this.showWelcomePrompt();
            }, 2000);
        }
    }

    getCurrentMonumentId() {
        const pathname = window.location.pathname;
        const filename = pathname.split('/').pop();
        const monumentId = filename.replace('.html', '');
        
        const validMonuments = ['taj-mahal', 'red-fort', 'qutub-minar', 'konark', 'hampi'];
        return validMonuments.includes(monumentId) ? monumentId : null;
    }

    showWelcomePrompt() {
        const monumentId = this.getCurrentMonumentId();
        if (!monumentId) return;

        const welcomePrompt = document.createElement('div');
        welcomePrompt.className = 'voice-welcome-prompt';
        welcomePrompt.innerHTML = `
            <div class="welcome-content">
                <div class="welcome-icon">🎙️</div>
                <h4>Audio Guide Available</h4>
                <p>Would you like to hear an introduction about this monument?</p>
                <div class="welcome-buttons">
                    <button class="accept-btn" onclick="voiceSystem.acceptVoiceGuide()">Yes, Tell Me More</button>
                    <button class="decline-btn" onclick="voiceSystem.declineVoiceGuide()">Maybe Later</button>
                </div>
            </div>
        `;

        document.body.appendChild(welcomePrompt);
    }

    acceptVoiceGuide() {
        this.removeWelcomePrompt();
        this.isEnabled = true;
        this.updateVoiceToggle();
        this.speakIntroduction();
    }

    declineVoiceGuide() {
        this.removeWelcomePrompt();
    }

    removeWelcomePrompt() {
        const prompt = document.querySelector('.voice-welcome-prompt');
        if (prompt) {
            prompt.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => prompt.remove(), 300);
        }
    }

    toggleVoiceSystem() {
        this.isEnabled = !this.isEnabled;
        this.updateVoiceToggle();
        
        if (!this.isEnabled) {
            this.stopSpeech();
        }
    }

    updateVoiceToggle() {
        const toggleBtn = document.getElementById('voiceToggle');
        const controls = document.getElementById('voiceControls');
        const icon = toggleBtn.querySelector('.toggle-icon');
        const text = toggleBtn.querySelector('.toggle-text');

        if (this.isEnabled) {
            toggleBtn.classList.add('active');
            controls.style.display = 'block';
            icon.textContent = '🔊';
            text.textContent = 'Voice Enabled';
        } else {
            toggleBtn.classList.remove('active');
            controls.style.display = 'none';
            icon.textContent = '🔇';
            text.textContent = 'Enable Voice';
        }
    }

    // Replace the existing speak method in voice-system.js with this:
speak(text, options = {}) {
    if (!this.isEnabled) return;

    console.log('Attempting to speak:', text.substring(0, 50));

    // Stop any ongoing speech
    this.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = this.rate;
    utterance.pitch = this.pitch;
    utterance.volume = this.volume;

    // Add event listeners for debugging
    utterance.onstart = () => {
        console.log('Speech started successfully');
        this.isSpeaking = true;
        this.showSpeakingIndicator();
    };

    utterance.onend = () => {
        console.log('Speech ended');
        this.isSpeaking = false;
        this.hideSpeakingIndicator();
    };

    utterance.onerror = (error) => {
        console.error('Speech error:', error.error);
        this.isSpeaking = false;
        this.hideSpeakingIndicator();
        alert('Speech failed: ' + error.error);
    };

    this.currentUtterance = utterance;
    
    try {
        this.speechSynthesis.speak(utterance);
        console.log('speechSynthesis.speak() called');
    } catch (error) {
        console.error('Failed to start speech:', error);
        alert('Speech synthesis failed: ' + error.message);
    }
}
    speakIntroduction() {
        const monumentId = this.getCurrentMonumentId();
        if (!monumentId || !this.monumentDescriptions[monumentId]) return;

        const intro = this.monumentDescriptions[monumentId].introduction;
        this.speak(intro);
    }

    speakDetails() {
        const monumentId = this.getCurrentMonumentId();
        if (!monumentId || !this.monumentDescriptions[monumentId]) return;

        const details = this.monumentDescriptions[monumentId].details;
        this.speak(details);
    }

    speakFunFacts() {
        const monumentId = this.getCurrentMonumentId();
        if (!monumentId || !this.monumentDescriptions[monumentId]) return;

        const funFacts = this.monumentDescriptions[monumentId].funFacts;
        this.speak(funFacts);
    }

    pauseSpeech() {
        if (this.speechSynthesis.speaking) {
            this.speechSynthesis.pause();
        }
    }

    resumeSpeech() {
        if (this.speechSynthesis.paused) {
            this.speechSynthesis.resume();
        }
    }

    stopSpeech() {
        this.speechSynthesis.cancel();
        this.isSpeaking = false;
        this.hideSpeakingIndicator();
    }

    showSpeakingIndicator() {
        let indicator = document.querySelector('.speaking-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'speaking-indicator';
            indicator.innerHTML = `
                <div class="indicator-content">
                    <div class="sound-waves">
                        <div class="wave"></div>
                        <div class="wave"></div>
                        <div class="wave"></div>
                    </div>
                    <span>Speaking...</span>
                </div>
            `;
            document.body.appendChild(indicator);
        }
        indicator.style.display = 'flex';
    }

    hideSpeakingIndicator() {
        const indicator = document.querySelector('.speaking-indicator');
        if (indicator) {
            indicator.style.display = 'none';
        }
    }

    // Method to speak custom text (for AR hotspots)
    speakText(text) {
        this.speak(text);
    }

    // Method to get monument description for external use
    getMonumentDescription(monumentId, type = 'introduction') {
        return this.monumentDescriptions[monumentId]?.[type] || '';
    }
}

// Initialize the voice system
const voiceSystem = new DrishtiVoiceSystem();

// Make it globally available
window.voiceSystem = voiceSystem;