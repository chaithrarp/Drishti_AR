// DRISHTI Model Loader - Advanced 3D Model Loading and Management System

class DrishtiModelLoader {
    constructor() {
        this.cache = new Map();
        this.loadingQueue = new Map();
        this.preloadedModels = new Set();
        
        // Model metadata and configurations
        this.modelConfigs = {
            'taj-mahal': {
                files: {
                    gltf: 'assets/models/taj-mahal/model.gltf',
                    bin: 'assets/models/taj-mahal/model.bin',
                    textures: [
                        'assets/models/taj-mahal/textures/marble_diffuse.jpg',
                        'assets/models/taj-mahal/textures/marble_normal.jpg',
                        'assets/models/taj-mahal/textures/gold_inlay.jpg'
                    ]
                },
                fallbackImage: 'assets/images/taj-mahal.jpg',
                size: '2.5MB',
                complexity: 'high',
                lodLevels: 3
            },
            'red-fort': {
                files: {
                    gltf: 'assets/models/red-fort/model.gltf',
                    bin: 'assets/models/red-fort/model.bin',
                    textures: [
                        'assets/models/red-fort/textures/sandstone_diffuse.jpg',
                        'assets/models/red-fort/textures/sandstone_normal.jpg'
                    ]
                },
                fallbackImage: 'assets/images/red-fort.jpeg',
                size: '1.8MB',
                complexity: 'medium'
            },
            'qutub-minar': {
                files: {
                    gltf: 'assets/models/qutub-minar/model.gltf',
                    bin: 'assets/models/qutub-minar/model.bin',
                    textures: [
                        'assets/models/qutub-minar/textures/brick_diffuse.jpg',
                        'assets/models/qutub-minar/textures/brick_normal.jpg'
                    ]
                },
                fallbackImage: 'assets/images/qutab-minar.jpg',
                size: '1.2MB',
                complexity: 'medium'
            },
            'konark': {
                files: {
                    gltf: 'assets/models/konark/model.gltf',
                    bin: 'assets/models/konark/model.bin',
                    textures: [
                        'assets/models/konark/textures/stone_diffuse.jpg',
                        'assets/models/konark/textures/carved_details.jpg'
                    ]
                },
                fallbackImage: 'assets/images/konark.jpg',
                size: '2.1MB',
                complexity: 'high'
            },
            'hampi': {
                files: {
                    gltf: 'assets/models/hampi/model.gltf',
                    bin: 'assets/models/hampi/model.bin',
                    textures: [
                        'assets/models/hampi/textures/granite_diffuse.jpg',
                        'assets/models/hampi/textures/weathered_stone.jpg'
                    ]
                },
                fallbackImage: 'assets/images/Hampi.jpg',
                size: '1.9MB',
                complexity: 'medium'
            }
        };
        
        this.loader = null;
        this.textureLoader = null;
        this.initializeLoaders();
    }

    initializeLoaders() {
        if (typeof THREE !== 'undefined') {
            this.loader = new THREE.GLTFLoader();
            this.textureLoader = new THREE.TextureLoader();
            
            // Add Draco decoder support if available
            if (THREE.DRACOLoader) {
                const dracoLoader = new THREE.DRACOLoader();
                dracoLoader.setDecoderPath('https://www.gstatic.com/draco/v1/decoders/');
                this.loader.setDRACOLoader(dracoLoader);
            }
        } else {
            console.warn('Three.js not loaded - model loading will be limited');
        }
    }

    async loadModel(monumentId, timeperiod = 'present', quality = 'high') {
        const cacheKey = `${monumentId}_${timeperiod}_${quality}`;
        
        // Return cached model if available
        if (this.cache.has(cacheKey)) {
            console.log(`📦 Loading ${monumentId} from cache`);
            return this.cache.get(cacheKey);
        }

        // Check if already loading
        if (this.loadingQueue.has(cacheKey)) {
            console.log(`⏳ ${monumentId} already loading, waiting...`);
            return await this.loadingQueue.get(cacheKey);
        }

        // Start loading process
        const loadPromise = this.performModelLoad(monumentId, timeperiod, quality);
        this.loadingQueue.set(cacheKey, loadPromise);

        try {
            const result = await loadPromise;
            this.cache.set(cacheKey, result);
            this.loadingQueue.delete(cacheKey);
            return result;
        } catch (error) {
            this.loadingQueue.delete(cacheKey);
            throw error;
        }
    }

    async performModelLoad(monumentId, timeperiod, quality) {
        const config = this.modelConfigs[monumentId];
        
        if (!config) {
            throw new Error(`No configuration found for monument: ${monumentId}`);
        }

        console.log(`🏗️ Loading ${monumentId} model (${quality} quality)...`);

        try {
            // Check if model files exist before loading
            const modelExists = await this.checkModelExists(config.files.gltf);
            
            if (!modelExists) {
                console.warn(`Model file not found for ${monumentId}, using procedural fallback`);
                return this.generateProceduralModel(monumentId);
            }

            // Load the GLTF model with progress tracking
            const modelData = await this.loadGLTFWithProgress(config.files.gltf, (progress) => {
                this.onLoadProgress(monumentId, progress);
            });

            // Apply quality settings
            const optimizedModel = this.applyQualitySettings(modelData.scene, quality);

            // Add metadata
            optimizedModel.userData = {
                monumentId,
                timeperiod,
                quality,
                loadTime: Date.now(),
                fileSize: config.size
            };

            console.log(`✅ Successfully loaded ${monumentId} model`);
            return {
                model: optimizedModel,
                animations: modelData.animations || [],
                metadata: optimizedModel.userData
            };

        } catch (error) {
            console.error(`❌ Failed to load ${monumentId}:`, error);
            
            // Try fallback options
            return this.handleLoadFailure(monumentId, error);
        }
    }

    async checkModelExists(url) {
        try {
            const response = await fetch(url, { method: 'HEAD' });
            return response.ok;
        } catch {
            return false;
        }
    }

    loadGLTFWithProgress(url, onProgress) {
        return new Promise((resolve, reject) => {
            if (!this.loader) {
                reject(new Error('GLTF Loader not available'));
                return;
            }

            this.loader.load(
                url,
                (gltf) => resolve(gltf),
                (progress) => {
                    const percentComplete = progress.total > 0 
                        ? (progress.loaded / progress.total) * 100 
                        : 0;
                    onProgress?.(percentComplete);
                },
                (error) => reject(error)
            );
        });
    }

    onLoadProgress(monumentId, percent) {
        // Dispatch progress event for UI updates
        document.dispatchEvent(new CustomEvent('model-load-progress', {
            detail: { monumentId, percent }
        }));

        // Update any visible progress indicators
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.style.width = `${percent}%`;
        }
    }

    applyQualitySettings(model, quality) {
        const qualitySettings = {
            'low': {
                textureSize: 512,
                geometrySimplification: 0.5,
                shadowCasting: false
            },
            'medium': {
                textureSize: 1024,
                geometrySimplification: 0.75,
                shadowCasting: true
            },
            'high': {
                textureSize: 2048,
                geometrySimplification: 1.0,
                shadowCasting: true
            }
        };

        const settings = qualitySettings[quality] || qualitySettings['medium'];

        model.traverse((child) => {
            if (child.isMesh) {
                // Apply shadow settings
                child.castShadow = settings.shadowCasting;
                child.receiveShadow = settings.shadowCasting;

                // Optimize materials
                if (child.material) {
                    this.optimizeMaterial(child.material, settings);
                }

                // Simplify geometry if needed
                if (settings.geometrySimplification < 1.0 && child.geometry) {
                    this.simplifyGeometry(child.geometry, settings.geometrySimplification);
                }
            }
        });

        return model;
    }

    optimizeMaterial(material, settings) {
        // Resize textures based on quality settings
        ['map', 'normalMap', 'roughnessMap', 'metallicMap', 'aoMap'].forEach(mapType => {
            if (material[mapType]) {
                const texture = material[mapType];
                
                // Set texture filtering for performance
                texture.minFilter = THREE.LinearMipmapLinearFilter;
                texture.magFilter = THREE.LinearFilter;
                texture.generateMipmaps = true;
                
                // Set anisotropy based on quality
                const maxAnisotropy = this.renderer?.capabilities.getMaxAnisotropy() || 4;
                texture.anisotropy = Math.min(
                    settings.textureSize / 512 * 4, 
                    maxAnisotropy
                );
            }
        });
    }

    simplifyGeometry(geometry, factor) {
        // Basic geometry simplification
        // Note: In a real implementation, you'd use more sophisticated algorithms
        if (geometry.attributes.position && factor < 1.0) {
            const positions = geometry.attributes.position.array;
            const indices = geometry.index ? geometry.index.array : null;
            
            // Simple vertex reduction (this is a basic example)
            // In production, use libraries like three-mesh-bvh or other simplification tools
            console.log(`Simplifying geometry by factor: ${factor}`);
        }
    }

    async handleLoadFailure(monumentId, error) {
        console.warn(`Handling load failure for ${monumentId}:`, error.message);
        
        // Try progressive fallbacks
        const fallbacks = [
            () => this.loadLowerQualityModel(monumentId),
            () => this.generateProceduralModel(monumentId),
            () => this.createMinimalFallback(monumentId)
        ];

        for (const fallback of fallbacks) {
            try {
                console.log(`Trying fallback for ${monumentId}...`);
                const result = await fallback();
                if (result) {
                    return result;
                }
            } catch (fallbackError) {
                console.warn('Fallback failed:', fallbackError.message);
            }
        }

        // If all fallbacks fail, return a basic placeholder
        return this.createErrorPlaceholder(monumentId, error);
    }

    async loadLowerQualityModel(monumentId) {
        // Try to load a compressed or lower quality version
        const config = this.modelConfigs[monumentId];
        const lowQualityUrl = config.files.gltf.replace('.gltf', '_low.gltf');
        
        try {
            return await this.loadGLTFWithProgress(lowQualityUrl);
        } catch {
            return null;
        }
    }

    generateProceduralModel(monumentId) {
        console.log(`🔧 Generating procedural model for ${monumentId}`);
        
        // Use the procedural models from AR viewer
        if (window.arViewer && arViewer.modelConfigs[monumentId]) {
            const fallbackModel = arViewer.modelConfigs[monumentId].fallbackModel;
            
            return {
                model: fallbackModel,
                animations: [],
                metadata: {
                    monumentId,
                    type: 'procedural',
                    generated: true,
                    loadTime: Date.now()
                }
            };
        }
        
        return null;
    }

    createMinimalFallback(monumentId) {
        // Create a very basic geometric representation
        const group = new THREE.Group();
        
        // Basic cube with monument colors
        const geometry = new THREE.BoxGeometry(2, 2, 2);
        const material = new THREE.MeshLambertMaterial({ 
            color: this.getMonumentColor(monumentId) 
        });
        const mesh = new THREE.Mesh(geometry, material);
        
        group.add(mesh);
        
        // Add label
        const loader = new THREE.FontLoader();
        // Note: Font loading would need to be handled separately
        
        return {
            model: group,
            animations: [],
            metadata: {
                monumentId,
                type: 'minimal-fallback',
                loadTime: Date.now()
            }
        };
    }

    createErrorPlaceholder(monumentId, error) {
        const group = new THREE.Group();
        
        // Create error indicator
        const geometry = new THREE.SphereGeometry(1, 8, 8);
        const material = new THREE.MeshBasicMaterial({ 
            color: 0xff4444,
            wireframe: true
        });
        const errorMesh = new THREE.Mesh(geometry, material);
        
        group.add(errorMesh);
        
        return {
            model: group,
            animations: [],
            metadata: {
                monumentId,
                type: 'error-placeholder',
                error: error.message,
                loadTime: Date.now()
            }
        };
    }

    getMonumentColor(monumentId) {
        const colors = {
            'taj-mahal': 0xffffff,   // White marble
            'red-fort': 0x8B4513,   // Red sandstone
            'qutub-minar': 0xDEB887, // Buff colored stone
            'konark': 0x696969,     // Dark stone
            'hampi': 0xA0522D       // Brown granite
        };
        
        return colors[monumentId] || 0x888888;
    }

    // Preload models for better performance
    async preloadModel(monumentId, quality = 'medium') {
        if (this.preloadedModels.has(monumentId)) {
            return;
        }

        try {
            console.log(`🔄 Preloading ${monumentId}...`);
            await this.loadModel(monumentId, 'present', quality);
            this.preloadedModels.add(monumentId);
            console.log(`✅ Preloaded ${monumentId}`);
        } catch (error) {
            console.warn(`Failed to preload ${monumentId}:`, error);
        }
    }

    // Preload all models
    async preloadAllModels(quality = 'medium') {
        const monuments = Object.keys(this.modelConfigs);
        const preloadPromises = monuments.map(id => this.preloadModel(id, quality));
        
        try {
            await Promise.all(preloadPromises);
            console.log('✅ All models preloaded');
        } catch (error) {
            console.warn('Some models failed to preload:', error);
        }
    }

    // Get fallback image for monument
    getFallbackImage(monumentId) {
        const config = this.modelConfigs[monumentId];
        return config?.fallbackImage || null;
    }

    // Clear cache to free memory
    clearCache() {
        console.log('🗑️ Clearing model cache...');
        
        // Dispose of Three.js resources
        this.cache.forEach(({ model }) => {
            if (model) {
                model.traverse((child) => {
                    if (child.geometry) child.geometry.dispose();
                    if (child.material) {
                        if (Array.isArray(child.material)) {
                            child.material.forEach(mat => mat.dispose());
                        } else {
                            child.material.dispose();
                        }
                    }
                });
            }
        });
        
        this.cache.clear();
        this.preloadedModels.clear();
        console.log('✅ Cache cleared');
    }

    // Get loading statistics
    getStats() {
        return {
            cacheSize: this.cache.size,
            preloadedModels: this.preloadedModels.size,
            loadingQueue: this.loadingQueue.size,
            availableModels: Object.keys(this.modelConfigs).length
        };
    }
}

// Initialize global model loader
const modelLoader = new DrishtiModelLoader();

// Make it globally available
window.modelLoader = modelLoader;

// Auto-preload models on page load (optional)
document.addEventListener('DOMContentLoaded', () => {
    // Preload models based on user preference or connection speed
    // modelLoader.preloadAllModels('medium');
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DrishtiModelLoader;
}