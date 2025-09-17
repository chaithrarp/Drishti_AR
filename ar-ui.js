// DRISHTI AR UI - User Interface Components for AR Experience
// Handles AR controls, info panels, and interactive elements

class ARUserInterface {
    constructor(arViewer) {
        this.arViewer = arViewer;
        this.isInfoPanelVisible = true;
        this.activeHotspot = null;
        this.controlsVisible = true;
        this.isFullscreen = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        console.log('AR UI initialized');
    }

    setupEventListeners() {
        // Handle device orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.handleOrientationChange(), 100);
        });

        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // Handle touch gestures
        this.setupTouchGestures();
    }

    handleKeyboardShortcuts(event) {
        if (!this.arViewer.isARActive) return;

        switch(event.key) {
            case 'Escape':
                this.arViewer.exitAR();
                break;
            case 'i':
            case 'I':
                this.toggleInfoPanel();
                break;
            case 'r':
            case 'R':
                this.arViewer.resetView();
                break;
            case 'w':
            case 'W':
                this.arViewer.toggleWireframe();
                break;
            case 'f':
            case 'F':
                this.toggleFullscreen();
                break;
            case ' ':
                event.preventDefault();
                this.toggleControls();
                break;
        }
    }

    setupTouchGestures() {
        let touchStartTime = 0;
        let touchCount = 0;

        document.addEventListener('touchstart', (e) => {
            if (!this.arViewer.isARActive) return;
            
            touchStartTime = Date.now();
            touchCount = e.touches.length;
        });

        document.addEventListener('touchend', (e) => {
            if (!this.arViewer.isARActive) return;
            
            const touchDuration = Date.now() - touchStartTime;
            
            // Double tap to reset view
            if (touchCount === 1 && touchDuration < 300) {
                setTimeout(() => {
                    if (Date.now() - touchStartTime < 500) {
                        this.arViewer.resetView();
                        this.showTemporaryMessage('View Reset');
                    }
                }, 300);
            }

            // Long press to toggle info
            if (touchCount === 1 && touchDuration > 800) {
                this.toggleInfoPanel();
                this.showTemporaryMessage(this.isInfoPanelVisible ? 'Info Shown' : 'Info Hidden');
            }
        });
    }

    createARInterface() {
        const arInterface = document.createElement('div');
        arInterface.className = 'ar-interface';
        arInterface.innerHTML = this.getARInterfaceHTML();
        
        this.attachEventListeners(arInterface);
        
        return arInterface;
    }

    getARInterfaceHTML() {
        const monumentName = this.arViewer.currentMonument
            ? this.arViewer.currentMonument.replace('-', ' ').toUpperCase()
            : 'MONUMENT';

        return `
            <div class="ar-header">
                <button class="ar-btn ar-close-btn" id="arCloseBtn" title="Close AR (Esc)">
                    <span class="ar-icon">✕</span>
                </button>
                <div class="ar-title-container">
                    <h3 class="ar-title">${monumentName}</h3>
                    <div class="ar-subtitle">Interactive 3D Experience</div>
                </div>
                <button class="ar-btn ar-fullscreen-btn" id="arFullscreenBtn" title="Toggle Fullscreen (F)">
                    <span class="ar-icon">⛶</span>
                </button>
            </div>
            
            <div class="ar-side-panel ${this.isInfoPanelVisible ? 'visible' : 'hidden'}" id="arInfoPanel">
                <div class="panel-header">
                    <h4>Monument Details</h4>
                    <button class="panel-close" id="panelCloseBtn">×</button>
                </div>
                <div class="panel-content" id="panelContent">
                    <div class="info-section">
                        <h5>How to Explore</h5>
                        <ul class="instruction-list">
                            <li><span class="icon">🖱️</span> Click and drag to rotate</li>
                            <li><span class="icon">📱</span> Pinch to zoom in/out</li>
                            <li><span class="icon">💡</span> Tap hotspots to learn more</li>
                        </ul>
                    </div>
                    <div class="hotspot-info" id="hotspotInfo" style="display: none;">
                        <!-- Hotspot details will be inserted here -->
                    </div>
                </div>
            </div>
            
            <div class="ar-controls-panel" id="arControlsPanel">
                <div class="controls-row">
                    <button class="ar-btn control-btn" id="resetViewBtn" title="Reset View (R)">
                        <span class="ar-icon">🔄</span>
                        <span class="btn-label">Reset</span>
                    </button>
                    <button class="ar-btn control-btn" id="zoomInBtn" title="Zoom In">
                        <span class="ar-icon">🔍+</span>
                        <span class="btn-label">Zoom In</span>
                    </button>
                    <button class="ar-btn control-btn" id="zoomOutBtn" title="Zoom Out">
                        <span class="ar-icon">�-</span>
                        <span class="btn-label">Zoom Out</span>
                    </button>
                    <button class="ar-btn control-btn" id="pastBtn" title="Past View">
                        <span class="ar-icon">⏮️</span>
                        <span class="btn-label">Past</span>
                    </button>
                    <button class="ar-btn control-btn" id="presentBtn" title="Present View">
                        <span class="ar-icon">⏭️</span>
                        <span class="btn-label">Present</span>
                    </button>
                </div>
            </div>
            
            <div class="ar-hotspot-tooltip" id="arHotspotTooltip" style="display: none;">
                <div class="tooltip-content">
                    <h5 class="tooltip-title"></h5>
                    <p class="tooltip-description"></p>
                </div>
                <div class="tooltip-arrow"></div>
            </div>
            
            <div class="ar-progress-indicator" id="arProgressIndicator" style="display: none;">
                <div class="progress-circle">
                    <div class="progress-fill"></div>
                </div>
                <div class="progress-text">Loading...</div>
            </div>
        `;
    }

    attachEventListeners(arInterface) {
        // Close button
        arInterface.querySelector('#arCloseBtn')?.addEventListener('click', () => {
            this.arViewer.exitAR();
        });

        // Fullscreen toggle
        arInterface.querySelector('#arFullscreenBtn')?.addEventListener('click', () => {
            this.toggleFullscreen();
        });

        // Control buttons
        arInterface.querySelector('#resetViewBtn')?.addEventListener('click', () => {
            this.arViewer.resetView();
            this.showTemporaryMessage('View Reset');
        });

        arInterface.querySelector('#zoomInBtn')?.addEventListener('click', () => {
            this.arViewer.zoomIn();
            this.showTemporaryMessage('Zooming In');
        });

        arInterface.querySelector('#zoomOutBtn')?.addEventListener('click', () => {
            this.arViewer.zoomOut();
            this.showTemporaryMessage('Zooming Out');
        });

        arInterface.querySelector('#pastBtn')?.addEventListener('click', () => {
            this.arViewer.loadPastModel();
            this.showTemporaryMessage('Past View');
        });

        arInterface.querySelector('#presentBtn')?.addEventListener('click', () => {
            this.arViewer.loadPresentModel();
            this.showTemporaryMessage('Present View');
        });

        // Panel close button
        arInterface.querySelector('#panelCloseBtn')?.addEventListener('click', () => {
            this.hideInfoPanel();
        });
    }

    updateHotspotInfo(hotspotConfig) {
        const hotspotInfo = document.getElementById('hotspotInfo');
        const panelContent = document.getElementById('panelContent');
        
        if (hotspotInfo && panelContent) {
            hotspotInfo.innerHTML = `
                <div class="hotspot-header">
                    <h5>${hotspotConfig.title}</h5>
                    <button class="hotspot-close" onclick="arUI.clearHotspotInfo()">×</button>
                </div>
                <div class="hotspot-details">
                    <p class="hotspot-description">${hotspotConfig.description}</p>
                    ${hotspotConfig.funFact ? `
                        <div class="fun-fact-box">
                            <div class="fun-fact-icon">💡</div>
                            <div class="fun-fact-content">
                                <strong>Fun Fact:</strong>
                                <p>${hotspotConfig.funFact}</p>
                            </div>
                        </div>
                    ` : ''}
                    ${hotspotConfig.historicalContext ? `
                        <div class="historical-context">
                            <h6>Historical Context</h6>
                            <p>${hotspotConfig.historicalContext}</p>
                        </div>
                    ` : ''}
                </div>
            `;
            
            hotspotInfo.style.display = 'block';
            this.showInfoPanel();
            this.activeHotspot = hotspotConfig.id;
        }
    }

    clearHotspotInfo() {
        const hotspotInfo = document.getElementById('hotspotInfo');
        if (hotspotInfo) {
            hotspotInfo.style.display = 'none';
            this.activeHotspot = null;
        }
    }

    showHotspotTooltip(hotspotConfig, screenPosition) {
        const tooltip = document.getElementById('arHotspotTooltip');
        if (tooltip) {
            const titleElement = tooltip.querySelector('.tooltip-title');
            const descElement = tooltip.querySelector('.tooltip-description');
            
            if (titleElement) titleElement.textContent = hotspotConfig.title;
            if (descElement) descElement.textContent = hotspotConfig.description;
            
            tooltip.style.display = 'block';
            tooltip.style.left = `${screenPosition.x}px`;
            tooltip.style.top = `${screenPosition.y - 80}px`;
            
            // Auto-hide after 3 seconds
            setTimeout(() => {
                tooltip.style.display = 'none';
            }, 3000);
        }
    }

    toggleInfoPanel() {
        this.isInfoPanelVisible = !this.isInfoPanelVisible;
        const panel = document.getElementById('arInfoPanel');
        
        if (panel) {
            if (this.isInfoPanelVisible) {
                panel.classList.add('visible');
                panel.classList.remove('hidden');
            } else {
                panel.classList.remove('visible');
                panel.classList.add('hidden');
            }
        }
    }

    showInfoPanel() {
        this.isInfoPanelVisible = true;
        const panel = document.getElementById('arInfoPanel');
        if (panel) {
            panel.classList.add('visible');
            panel.classList.remove('hidden');
        }
    }

    hideInfoPanel() {
        this.isInfoPanelVisible = false;
        const panel = document.getElementById('arInfoPanel');
        if (panel) {
            panel.classList.remove('visible');
            panel.classList.add('hidden');
        }
    }

    toggleControls() {
        this.controlsVisible = !this.controlsVisible;
        const controls = document.getElementById('arControlsPanel');
        
        if (controls) {
            controls.style.display = this.controlsVisible ? 'block' : 'none';
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.warn('Could not enable fullscreen:', err);
            });
            this.isFullscreen = true;
        } else {
            document.exitFullscreen();
            this.isFullscreen = false;
        }
        
        this.updateFullscreenButton();
    }

    updateFullscreenButton() {
        const btn = document.getElementById('arFullscreenBtn');
        if (btn) {
            const icon = btn.querySelector('.ar-icon');
            if (icon) {
                icon.textContent = this.isFullscreen ? '⛶' : '⛶';
            }
        }
    }

    showLoadingProgress(progress, message = 'Loading...') {
        const indicator = document.getElementById('arProgressIndicator');
        if (indicator) {
            const progressFill = indicator.querySelector('.progress-fill');
            const progressText = indicator.querySelector('.progress-text');
            
            if (progressFill) {
                progressFill.style.strokeDasharray = `${progress * 251.2}, 251.2`;
            }
            
            if (progressText) {
                progressText.textContent = `${message} ${Math.round(progress * 100)}%`;
            }
            
            indicator.style.display = 'block';
            
            if (progress >= 1) {
                setTimeout(() => {
                    indicator.style.display = 'none';
                }, 500);
            }
        }
    }

    showTemporaryMessage(message, duration = 2000) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'ar-temp-message';
        messageDiv.textContent = message;
        
        document.body.appendChild(messageDiv);
        
        // Animate in
        setTimeout(() => {
            messageDiv.classList.add('visible');
        }, 10);
        
        // Animate out and remove
        setTimeout(() => {
            messageDiv.classList.remove('visible');
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.parentNode.removeChild(messageDiv);
                }
            }, 300);
        }, duration);
    }

    handleOrientationChange() {
        if (this.arViewer.isARActive) {
            // Slight delay to ensure orientation change is complete
            setTimeout(() => {
                this.arViewer.handleResize();
                this.showTemporaryMessage('Screen orientation updated');
            }, 200);
        }
    }

    showErrorMessage(title, message, actionText = 'Close', actionCallback = null) {
        const errorOverlay = document.createElement('div');
        errorOverlay.className = 'ar-error-overlay';
        errorOverlay.innerHTML = `
            <div class="error-modal">
                <div class="error-icon">⚠️</div>
                <h3 class="error-title">${title}</h3>
                <p class="error-message">${message}</p>
                <button class="error-action-btn">${actionText}</button>
            </div>
        `;
        
        const actionBtn = errorOverlay.querySelector('.error-action-btn');
        actionBtn.addEventListener('click', () => {
            errorOverlay.remove();
            if (actionCallback) {
                actionCallback();
            } else {
                this.arViewer.exitAR();
            }
        });
        
        document.body.appendChild(errorOverlay);
    }

    updateMonumentInfo(monumentData) {
        const panelContent = document.getElementById('panelContent');
        if (panelContent && monumentData) {
            const infoSection = panelContent.querySelector('.info-section');
            if (infoSection) {
                infoSection.innerHTML = `
                    <h5>${monumentData.name}</h5>
                    <p class="monument-description">${monumentData.description || 'Explore this magnificent historical monument in 3D.'}</p>
                    <div class="monument-stats">
                        ${monumentData.yearBuilt ? `<div class="stat"><strong>Built:</strong> ${monumentData.yearBuilt}</div>` : ''}
                        ${monumentData.style ? `<div class="stat"><strong>Style:</strong> ${monumentData.style}</div>` : ''}
                        ${monumentData.location ? `<div class="stat"><strong>Location:</strong> ${monumentData.location}</div>` : ''}
                    </div>
                    <div class="controls-help">
                        <h6>Controls</h6>
                        <ul class="instruction-list">
                            <li><span class="icon">🖱️</span> Click and drag to rotate</li>
                            <li><span class="icon">📱</span> Pinch to zoom in/out</li>
                            <li><span class="icon">💡</span> Tap hotspots to learn more</li>
                            <li><span class="icon">⌨️</span> Press R to reset view</li>
                        </ul>
                    </div>
                `;
            }
        }
    }

    cleanup() {
        // Clean up event listeners and UI elements
        this.activeHotspot = null;
        this.isInfoPanelVisible = true;
        this.controlsVisible = true;
        
        // Remove any temporary messages
        document.querySelectorAll('.ar-temp-message').forEach(msg => {
            msg.remove();
        });
        
        console.log('AR UI cleaned up');
    }
}

// Initialize AR UI when AR viewer is available
let arUI;

// Auto-initialize when arViewer becomes available
if (typeof window !== 'undefined') {
    const initARUI = () => {
        if (window.arViewer && !arUI) {
            arUI = new ARUserInterface(window.arViewer);
            window.arUI = arUI;
            console.log('AR UI initialized and made globally available');
        } else if (!window.arViewer) {
            // Try again in a moment
            setTimeout(initARUI, 100);
        }
    };
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initARUI);
    } else {
        initARUI();
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ARUserInterface;
}