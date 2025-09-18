// DRISHTI AR Viewer - Complete AR Experience System
// Advanced 3D Model Rendering and Interactive AR Experience

class DrishtiARViewer {
    constructor() {
        // Prevent multiple instances
        if (window.arViewerInstance) {
            return window.arViewerInstance;
        }
        
        this.isARActive = false;
        this.currentModel = null;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.arContainer = null;
        this.currentMonument = null;
        this.controls = null;
        this.hotspots = [];
        this.infoPanel = null;
        this.zoomLevel = 5;
        this.minZoom = 2;
        this.maxZoom = 10;
        this.zoomStep = 0.5;
        
        // Override any existing model-viewer controls
        const modelViewer = document.getElementById('monumentViewer');
        if (modelViewer) {
            modelViewer.cameraControls = false;
            modelViewer.interactionPrompt = 'none';
            modelViewer.disableZoom = true;
            modelViewer.disablePan = true;
            modelViewer.disableTap = true;
        }
        
        // Store the instance
        window.arViewerInstance = this;
        
        // Model configurations for different monuments
        this.modelConfigs = {
            'taj-mahal': {
                modelPath: 'assets/models/taj-mahal/model.gltf',
                fallbackModel: this.createTajMahalFallback(),
                position: { x: 0, y: -2, z: -5 },
                scale: { x: 1.5, y: 1.5, z: 1.5 },
                rotation: { x: 0, y: 0, z: 0 },
                hotspots: [
                    {
                        id: 'main-dome',
                        position: { x: 0, y: 2, z: 0 },
                        title: 'Central Dome',
                        description: 'The iconic central dome rises 115 feet and is surrounded by four smaller domes.',
                        funFact: 'The dome appears different colors throughout the day due to the marble\'s properties!'
                    },
                    {
                        id: 'minaret',
                        position: { x: 2, y: 1, z: -1 },
                        title: 'Minarets',
                        description: 'Four 130-foot tall minarets frame the tomb, slightly tilted outward for stability.',
                        funFact: 'They lean outward to protect the main structure if they ever fall.'
                    },
                    {
                        id: 'entrance',
                        position: { x: 0, y: 0, z: 2 },
                        title: 'Main Entrance',
                        description: 'The grand entrance features intricate Islamic calligraphy and floral patterns.',
                        funFact: 'The calligraphy appears uniform despite varying letter heights - a brilliant optical illusion!'
                    }
                ],
                ambientColor: 0x404040,
                directionalLight: { color: 0xffffff, intensity: 1.2 }
            },
            'red-fort': {
                modelPath: 'assets/models/red-fort/model.gltf',
                fallbackModel: this.createRedFortFallback(),
                position: { x: 0, y: -1, z: -4 },
                scale: { x: 1, y: 1, z: 1 },
                rotation: { x: 0, y: Math.PI / 4, z: 0 },
                hotspots: [
                    {
                        id: 'lahori-gate',
                        position: { x: -1, y: 0, z: 1 },
                        title: 'Lahori Gate',
                        description: 'The main entrance to the Red Fort, named after the city of Lahore.'
                    }
                ]
            }
        };
        
        this.init();
    }

    init() {
        console.log('🏛️ Initializing DRISHTI AR Viewer...');
        this.setupEventListeners();
        
        // Initialize model-viewer with default settings
        const modelViewer = document.getElementById('monumentViewer');
        if (modelViewer) {
            // Enable camera controls but with our custom UI
            modelViewer.cameraControls = true;
            
            // Set up initial camera position
            modelViewer.fieldOfView = '45deg';
            modelViewer.maxFieldOfView = '80deg';
            modelViewer.minFieldOfView = '20deg';
            
            // Add load event listener
            modelViewer.addEventListener('load', () => {
                console.log('Model loaded successfully');
                this.onModelLoaded();
            });
            
            // Add error event listener
            modelViewer.addEventListener('error', (error) => {
                console.error('Error loading model:', error);
            });
        }
    }

    onModelLoaded() {
        // Handle successful model load
        const modelViewer = document.getElementById('monumentViewer');
        if (modelViewer) {
            // Apply initial transformations
            modelViewer.scale = '1 1 1';
            modelViewer.orientation = '0deg 0deg 0deg';
            modelViewer.cameraOrbit = '0deg 75deg 105%';
        }
    }

    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', () => {
            if (this.isARActive) {
                this.handleResize();
            }
        });

        // Handle AR container setup
        document.addEventListener('DOMContentLoaded', () => {
            this.setupARContainer();
        });
    }

    setupARContainer() {
        // Create AR container if it doesn't exist
        if (!document.getElementById('arContainer')) {
            const arContainer = document.createElement('div');
            arContainer.id = 'arContainer';
            arContainer.className = 'ar-container hidden';
            document.body.appendChild(arContainer);
        }
        this.arContainer = document.getElementById('arContainer');
    }

    async launchAR(monumentId) {
        console.log(`🥽 Launching AR for ${monumentId}...`);
        
        try {
            this.currentMonument = monumentId;
            const config = this.modelConfigs[monumentId];
            
            if (!config) {
                throw new Error(`No configuration found for monument: ${monumentId}`);
            }

            // Show loading screen
            this.showLoadingScreen();
            
            // Setup 3D scene
            await this.setupThreeJSScene();
            
            // Load 3D model
            await this.load3DModel(monumentId);
            
            // Setup AR interface
            this.setupARInterface();
            
            // Add interactive hotspots
            this.addHotspots(config.hotspots);
            
            // Show AR container
            this.showARExperience();
            
            // Start render loop
            this.startRenderLoop();
            
            this.isARActive = true;
            console.log('✅ AR Experience launched successfully!');
            
        } catch (error) {
            console.error('❌ Failed to launch AR:', error);
            this.showErrorMessage(`Failed to load AR experience: ${error.message}`);
        }
    }

    showLoadingScreen() {
        this.arContainer.innerHTML = `
            <div class="ar-loading-screen">
                <div class="loading-content">
                    <div class="loading-spinner"></div>
                    <h3>Loading 3D Model...</h3>
                    <p>Preparing your AR experience</p>
                    <div class="loading-progress">
                        <div class="progress-bar"></div>
                    </div>
                </div>
            </div>
        `;
        this.arContainer.classList.remove('hidden');
    }

    async setupThreeJSScene() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000011);

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 0, 5);

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;

        // Add lighting
        this.setupLighting();

        // Add orbit controls for mobile interaction
        this.setupControls();
    }

    setupLighting() {
        const config = this.modelConfigs[this.currentMonument];
        
        // Ambient light
        const ambientLight = new THREE.AmbientLight(
            config.ambientColor || 0x404040, 
            0.6
        );
        this.scene.add(ambientLight);

        // Main directional light
        const directionalLight = new THREE.DirectionalLight(
            config.directionalLight?.color || 0xffffff, 
            config.directionalLight?.intensity || 1.2
        );
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Additional warm light for Taj Mahal
        if (this.currentMonument === 'taj-mahal') {
            const warmLight = new THREE.DirectionalLight(0xffd700, 0.3);
            warmLight.position.set(-5, 8, 3);
            this.scene.add(warmLight);
            
            // Moonlight effect
            const moonLight = new THREE.DirectionalLight(0x9db4ff, 0.2);
            moonLight.position.set(0, 15, -10);
            this.scene.add(moonLight);
        }
    }

    setupControls() {
        // Note: OrbitControls would need to be imported separately
        // For now, we'll implement basic touch/mouse controls
        this.setupBasicControls();
    }

    setupBasicControls() {
        let isRotating = false;
        let previousMousePosition = { x: 0, y: 0 };
        
        const canvas = this.renderer.domElement;
        
        // Mouse controls
        canvas.addEventListener('mousedown', (e) => {
            isRotating = true;
            previousMousePosition.x = e.clientX;
            previousMousePosition.y = e.clientY;
        });

        canvas.addEventListener('mousemove', (e) => {
            if (isRotating && this.currentModel) {
                const deltaX = e.clientX - previousMousePosition.x;
                const deltaY = e.clientY - previousMousePosition.y;
                
                this.currentModel.rotation.y += deltaX * 0.01;
                this.currentModel.rotation.x += deltaY * 0.01;
                
                previousMousePosition.x = e.clientX;
                previousMousePosition.y = e.clientY;
            }
        });

        canvas.addEventListener('mouseup', () => {
            isRotating = false;
        });

        // Touch controls for mobile
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            isRotating = true;
            const touch = e.touches[0];
            previousMousePosition.x = touch.clientX;
            previousMousePosition.y = touch.clientY;
        });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (isRotating && this.currentModel && e.touches.length === 1) {
                const touch = e.touches[0];
                const deltaX = touch.clientX - previousMousePosition.x;
                const deltaY = touch.clientY - previousMousePosition.y;
                
                this.currentModel.rotation.y += deltaX * 0.01;
                this.currentModel.rotation.x += deltaY * 0.01;
                
                previousMousePosition.x = touch.clientX;
                previousMousePosition.y = touch.clientY;
            }
        });

        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            isRotating = false;
        });

        // Pinch-to-zoom for mobile
        this.setupPinchToZoom(canvas);
    }

    setupPinchToZoom(canvas) {
        let initialDistance = 0;
        let initialScale = 1;

        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 2) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                initialDistance = Math.sqrt(dx * dx + dy * dy);
                if (this.currentModel) {
                    initialScale = this.currentModel.scale.x;
                }
            }
        });

        canvas.addEventListener('touchmove', (e) => {
            if (e.touches.length === 2 && this.currentModel) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                const scale = initialScale * (distance / initialDistance);
                const clampedScale = Math.min(Math.max(scale, 0.5), 3);
                
                this.currentModel.scale.set(clampedScale, clampedScale, clampedScale);
            }
        });
    }

    async load3DModel(monumentId) {
        const config = this.modelConfigs[monumentId];
        
        try {
            // Try to load GLTF model first
            const model = await this.loadGLTFModel(config.modelPath);
            this.currentModel = model;
        } catch (error) {
            console.warn('Failed to load GLTF model, using fallback:', error);
            // Use procedural fallback model
            this.currentModel = config.fallbackModel;
        }

        // Apply configuration
        this.currentModel.position.set(
            config.position.x,
            config.position.y,
            config.position.z
        );
        
        this.currentModel.scale.set(
            config.scale.x,
            config.scale.y,
            config.scale.z
        );

        this.currentModel.rotation.set(
            config.rotation.x,
            config.rotation.y,
            config.rotation.z
        );

        // Enable shadows
        this.currentModel.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });

        this.scene.add(this.currentModel);
        console.log('✅ 3D Model loaded and added to scene');
    }

    async loadGLTFModel(modelPath) {
        return new Promise((resolve, reject) => {
            const loader = new THREE.GLTFLoader();
            
            loader.load(
                modelPath,
                (gltf) => {
                    console.log('✅ GLTF model loaded successfully');
                    resolve(gltf.scene);
                },
                (progress) => {
                    const percentComplete = (progress.loaded / progress.total) * 100;
                    this.updateLoadingProgress(percentComplete);
                },
                (error) => {
                    console.error('❌ Error loading GLTF model:', error);
                    reject(error);
                }
            );
        });
    }

    updateLoadingProgress(percent) {
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.style.width = `${percent}%`;
        }
    }

    // Fallback 3D models created procedurally
    createTajMahalFallback() {
        const group = new THREE.Group();

        // Main structure (simplified Taj Mahal)
        const mainGeometry = new THREE.CylinderGeometry(2, 2.5, 2, 8);
        const mainMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 0.9
        });
        const mainStructure = new THREE.Mesh(mainGeometry, mainMaterial);
        mainStructure.position.y = 1;
        group.add(mainStructure);

        // Central dome
        const domeGeometry = new THREE.SphereGeometry(1.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
        const domeMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 0.95
        });
        const dome = new THREE.Mesh(domeGeometry, domeMaterial);
        dome.position.y = 3;
        group.add(dome);

        // Four minarets
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            const x = Math.cos(angle) * 3;
            const z = Math.sin(angle) * 3;

            const minaretGeometry = new THREE.CylinderGeometry(0.2, 0.25, 4, 8);
            const minaretMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
            const minaret = new THREE.Mesh(minaretGeometry, minaretMaterial);
            minaret.position.set(x, 2, z);
            group.add(minaret);

            // Minaret dome
            const minaretDomeGeometry = new THREE.SphereGeometry(0.3, 8, 4);
            const minaretDome = new THREE.Mesh(minaretDomeGeometry, domeMaterial);
            minaretDome.position.set(x, 4.3, z);
            group.add(minaretDome);
        }

        // Base platform
        const platformGeometry = new THREE.CylinderGeometry(4, 4, 0.5, 16);
        const platformMaterial = new THREE.MeshLambertMaterial({ color: 0xf5f5f5 });
        const platform = new THREE.Mesh(platformGeometry, platformMaterial);
        platform.position.y = -0.25;
        group.add(platform);

        // Add some decorative elements
        const decorGeometry = new THREE.TorusGeometry(0.1, 0.03, 4, 8);
        const decorMaterial = new THREE.MeshLambertMaterial({ color: 0xdaa520 });
        
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const x = Math.cos(angle) * 2.2;
            const z = Math.sin(angle) * 2.2;
            
            const decor = new THREE.Mesh(decorGeometry, decorMaterial);
            decor.position.set(x, 1.5, z);
            group.add(decor);
        }

        return group;
    }

    createRedFortFallback() {
        const group = new THREE.Group();

        // Main wall
        const wallGeometry = new THREE.BoxGeometry(6, 3, 1);
        const wallMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const wall = new THREE.Mesh(wallGeometry, wallMaterial);
        wall.position.y = 1.5;
        group.add(wall);

        // Gate
        const gateGeometry = new THREE.BoxGeometry(1.5, 2.5, 1.1);
        const gateMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
        const gate = new THREE.Mesh(gateGeometry, gateMaterial);
        gate.position.y = 1.25;
        gate.position.z = 0.05;
        group.add(gate);

        // Towers
        for (let i = 0; i < 2; i++) {
            const x = i === 0 ? -2.5 : 2.5;
            const towerGeometry = new THREE.CylinderGeometry(0.5, 0.6, 4, 8);
            const tower = new THREE.Mesh(towerGeometry, wallMaterial);
            tower.position.set(x, 2, 0);
            group.add(tower);
        }

        return group;
    }

    addHotspots(hotspotsConfig) {
        this.hotspots = [];
        
        hotspotsConfig?.forEach((hotspotConfig, index) => {
            const hotspot = this.createHotspot(hotspotConfig, index);
            this.hotspots.push(hotspot);
            this.scene.add(hotspot.mesh);
        });
    }

    createHotspot(config, index) {
        // Create hotspot visual
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshBasicMaterial({ 
            color: 0x14b8a6,
            transparent: true,
            opacity: 0.8
        });
        const mesh = new THREE.Mesh(geometry, material);
        
        mesh.position.set(config.position.x, config.position.y, config.position.z);
        
        // Add pulsing animation
        mesh.userData = {
            originalScale: 1,
            pulseSpeed: 0.02 + index * 0.005,
            config: config
        };

        // Add click interaction
        mesh.callback = () => {
            this.onHotspotClick(config);
        };

        return { mesh, config };
    }

    onHotspotClick(hotspotConfig) {
        console.log('Hotspot clicked:', hotspotConfig.title);
    this.showHotspotInfo(hotspotConfig);
    
    // ADD THIS LINE:
    if (window.voiceSystem) {
        window.voiceSystem.speakText(`${hotspotConfig.title}. ${hotspotConfig.description}`);
    }
        console.log('Hotspot clicked:', hotspotConfig.title);
        this.showHotspotInfo(hotspotConfig);
        
        // Dispatch custom event for external listeners
        document.dispatchEvent(new CustomEvent('hotspot-click', {
            detail: {
                hotspotId: hotspotConfig.id,
                monumentId: this.currentMonument,
                config: hotspotConfig
            }
        }));
    }

    showHotspotInfo(config) {
        // Remove existing info panel
        const existingPanel = document.querySelector('.hotspot-info-panel');
        if (existingPanel) {
            existingPanel.remove();
        }

        // Create new info panel
        const infoPanel = document.createElement('div');
        infoPanel.className = 'hotspot-info-panel';
        infoPanel.innerHTML = `
            <div class="info-content">
                <button class="close-btn" onclick="this.parentElement.parentElement.remove()">✕</button>
                <h4>${config.title}</h4>
                <p>${config.description}</p>
                ${config.funFact ? `<div class="fun-fact">💡 <strong>Fun Fact:</strong> ${config.funFact}</div>` : ''}
            </div>
        `;

        this.arContainer.appendChild(infoPanel);

        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (document.contains(infoPanel)) {
                infoPanel.style.animation = 'fadeOut 0.5s ease';
                setTimeout(() => infoPanel.remove(), 500);
            }
        }, 5000);
    }

    setupARInterface() {
        const arInterface = document.createElement('div');
        arInterface.className = 'ar-interface';
        arInterface.innerHTML = `
            <div class="ar-header">
                <button class="ar-close-btn" onclick="arViewer.exitAR()">✕</button>
                <h3 class="ar-title">${this.currentMonument.replace('-', ' ').toUpperCase()}</h3>
                <button class="ar-info-btn" onclick="arViewer.toggleInfo()">ℹ️</button>
            </div>
            
            <div class="ar-controls">
                <button class="ar-btn" onclick="arViewer.resetView()">🔄 Reset View</button>
                <button class="ar-btn" onclick="arViewer.toggleWireframe()">📐 Wireframe</button>
                <button class="ar-btn" onclick="arViewer.takeScreenshot()">📸 Screenshot</button>
            </div>
            
            <div class="ar-info-panel" id="infoPanel">
                <div class="info-content">
                    <h4>Explore the Monument</h4>
                    <p>Tap the glowing hotspots to learn more about different parts of this historic structure.</p>
                    <div class="controls-guide">
                        <p>📱 <strong>Touch:</strong> Drag to rotate, pinch to zoom</p>
                        <p>🖱️ <strong>Mouse:</strong> Click and drag to rotate</p>
                    </div>
                </div>
            </div>
        `;

        this.arContainer.appendChild(arInterface);
        this.infoPanel = document.getElementById('infoPanel');
    }

    showARExperience() {
        // Clear loading screen and add 3D canvas
        this.arContainer.innerHTML = '';
        this.arContainer.appendChild(this.renderer.domElement);
        this.setupARInterface();
        
        this.arContainer.classList.remove('hidden');
        document.body.classList.add('ar-active');
    }

    startRenderLoop() {
        const animate = () => {
            if (!this.isARActive) return;

            requestAnimationFrame(animate);

            // Update hotspot animations
            this.updateHotspots();

            // Render the scene
            this.renderer.render(this.scene, this.camera);
        };

        animate();
    }

    updateHotspots() {
        const time = Date.now() * 0.001;
        
        this.hotspots.forEach(hotspot => {
            const mesh = hotspot.mesh;
            const userData = mesh.userData;
            
            // Pulsing animation
            const scale = userData.originalScale + Math.sin(time * 5 + userData.pulseSpeed * 100) * 0.2;
            mesh.scale.setScalar(scale);
            
            // Floating animation
            mesh.position.y = userData.config.position.y + Math.sin(time * 2 + userData.pulseSpeed * 50) * 0.1;
        });
    }

    // AR Control Methods
    resetView() {
        if (this.currentModel) {
            const config = this.modelConfigs[this.currentMonument];
            this.currentModel.position.set(config.position.x, config.position.y, config.position.z);
            this.currentModel.rotation.set(config.rotation.x, config.rotation.y, config.rotation.z);
            this.currentModel.scale.set(config.scale.x, config.scale.y, config.scale.z);
        }
        this.camera.position.set(0, 0, 5);
        this.zoomLevel = 5;
    }

    zoomIn() {
        if (this.zoomLevel < this.maxZoom) {
            this.zoomLevel += this.zoomStep;
            this.camera.position.z = this.zoomLevel;
        }
    }

    zoomOut() {
        if (this.zoomLevel > this.minZoom) {
            this.zoomLevel -= this.zoomStep;
            this.camera.position.z = this.zoomLevel;
        }
    }

    loadPastModel() {
        if (this.currentMonument && this.modelConfigs[this.currentMonument]) {
            const pastModelPath = `assets/models/${this.currentMonument}/past/model.gltf`;
            this.loadModel(pastModelPath);
        }
    }

    loadPresentModel() {
        if (this.currentMonument && this.modelConfigs[this.currentMonument]) {
            const presentModelPath = `assets/models/${this.currentMonument}/present/model.gltf`;
            this.loadModel(presentModelPath);
        }
    }

    toggleWireframe() {
        if (this.currentModel) {
            this.currentModel.traverse((child) => {
                if (child.isMesh) {
                    child.material.wireframe = !child.material.wireframe;
                }
            });
        }
    }

    toggleInfo() {
        if (this.infoPanel) {
            this.infoPanel.style.display = 
                this.infoPanel.style.display === 'none' ? 'block' : 'none';
        }
    }

    takeScreenshot() {
        this.renderer.render(this.scene, this.camera);
        const canvas = this.renderer.domElement;
        const link = document.createElement('a');
        link.download = `${this.currentMonument}-ar-screenshot.png`;
        link.href = canvas.toDataURL();
        link.click();
        
        this.showTemporaryMessage('Screenshot saved!');
    }

    showTemporaryMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'temp-message';
        messageDiv.textContent = message;
        this.arContainer.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.animation = 'fadeOut 0.5s ease';
            setTimeout(() => messageDiv.remove(), 500);
        }, 2000);
    }

    exitAR() {
        this.isARActive = false;
        this.arContainer.classList.add('hidden');
        document.body.classList.remove('ar-active');
        
        // Clean up Three.js resources
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer = null;
        }
        
        if (this.scene) {
            // Dispose of geometries and materials
            this.scene.traverse((child) => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (child.material.map) child.material.map.dispose();
                    child.material.dispose();
                }
            });
            this.scene.clear();
            this.scene = null;
        }
        
        this.currentModel = null;
        this.hotspots = [];
        console.log('AR Experience closed and resources cleaned up');
    }

    handleResize() {
        if (this.camera && this.renderer) {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        }
    }

    showErrorMessage(message) {
        this.arContainer.innerHTML = `
            <div class="ar-error-screen">
                <div class="error-content">
                    <div class="error-icon">⚠️</div>
                    <h3>AR Experience Unavailable</h3>
                    <p>${message}</p>
                    <button class="retry-btn" onclick="arViewer.exitAR()">Close</button>
                </div>
            </div>
        `;
        this.arContainer.classList.remove('hidden');
    }

    // Raycasting for hotspot interactions
    setupRaycasting() {
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        
        const onTouch = (event) => {
            event.preventDefault();
            const rect = this.renderer.domElement.getBoundingClientRect();
            
            let clientX, clientY;
            if (event.type === 'touchend') {
                if (event.changedTouches.length > 0) {
                    clientX = event.changedTouches[0].clientX;
                    clientY = event.changedTouches[0].clientY;
                }
            } else {
                clientX = event.clientX;
                clientY = event.clientY;
            }
            
            mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
            
            raycaster.setFromCamera(mouse, this.camera);
            
            const hotspotMeshes = this.hotspots.map(h => h.mesh);
            const intersects = raycaster.intersectObjects(hotspotMeshes);
            
            if (intersects.length > 0) {
                const clickedHotspot = intersects[0].object;
                if (clickedHotspot.callback) {
                    clickedHotspot.callback();
                }
            }
        };
        
        this.renderer.domElement.addEventListener('click', onTouch);
        this.renderer.domElement.addEventListener('touchend', onTouch);
    }
}

// Initialize the AR Viewer
const arViewer = new DrishtiARViewer();

// Make it globally available
window.arViewer = arViewer;

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DrishtiARViewer;
}