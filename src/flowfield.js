/**
 * Flow Field class
 * Creates a vector field based on Perlin noise
 */

import { noise2D, noise3D, seedNoise } from './utils.js';

export class FlowField {
    constructor(canvas, config = {}) {
        this.canvas = canvas;
        this.resolution = config.resolution || 20; // Grid cell size
        this.noiseScale = config.noiseScale || 0.005;
        this.timeScale = config.timeScale || 0.0003;
        
        // Calculate grid dimensions
        this.cols = Math.ceil(canvas.width / this.resolution) + 1;
        this.rows = Math.ceil(canvas.height / this.resolution) + 1;
        
        // Create field array
        this.field = new Array(this.cols * this.rows);
        
        // Time offset for animation
        this.time = 0;
        
        // Mouse influence
        this.mouseX = null;
        this.mouseY = null;
        this.mouseInfluence = config.mouseInfluence || 150;
        this.mouseStrength = config.mouseStrength || 2;
        
        // Initialize field
        this.update(0);
    }
    
    /**
     * Resize the field to match canvas
     */
    resize(width, height) {
        this.cols = Math.ceil(width / this.resolution) + 1;
        this.rows = Math.ceil(height / this.resolution) + 1;
        this.field = new Array(this.cols * this.rows);
        this.update(0);
    }
    
    /**
     * Set mouse position
     */
    setMouse(x, y) {
        this.mouseX = x;
        this.mouseY = y;
    }
    
    /**
     * Clear mouse position
     */
    clearMouse() {
        this.mouseX = null;
        this.mouseY = null;
    }
    
    /**
     * Update the flow field
     */
    update(deltaTime) {
        this.time += deltaTime * this.timeScale;
        
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                const idx = x + y * this.cols;
                
                // Get world position
                const wx = x * this.resolution;
                const wy = y * this.resolution;
                
                // Sample noise
                const noiseVal = noise3D(
                    wx * this.noiseScale,
                    wy * this.noiseScale,
                    this.time
                );
                
                // Convert to angle (0 to 2PI)
                let angle = noiseVal * Math.PI * 2;
                
                // Add mouse influence
                if (this.mouseX !== null && this.mouseY !== null) {
                    const dx = wx - this.mouseX;
                    const dy = wy - this.mouseY;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    
                    if (dist < this.mouseInfluence) {
                        // Create circular vortex around mouse
                        const mouseAngle = Math.atan2(dy, dx) + Math.PI / 2;
                        const influence = (1 - dist / this.mouseInfluence) * this.mouseStrength;
                        angle = this.lerpAngle(angle, mouseAngle, influence);
                    }
                }
                
                // Store as vector
                this.field[idx] = {
                    x: Math.cos(angle),
                    y: Math.sin(angle)
                };
            }
        }
    }
    
    /**
     * Linear interpolation for angles
     */
    lerpAngle(a, b, t) {
        const diff = b - a;
        const adjusted = ((diff + Math.PI) % (Math.PI * 2)) - Math.PI;
        return a + adjusted * t;
    }
    
    /**
     * Get the force vector at a position
     */
    getForce(x, y) {
        // Convert position to grid coordinates
        const col = Math.floor(x / this.resolution);
        const row = Math.floor(y / this.resolution);
        
        // Bounds check
        if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) {
            return { x: 0, y: 0 };
        }
        
        const idx = col + row * this.cols;
        return this.field[idx] || { x: 0, y: 0 };
    }
    
    /**
     * Reset the field with a new seed
     */
    reset() {
        seedNoise();
        this.time = 0;
        this.update(0);
    }
    
    /**
     * Debug: Draw the vector field
     */
    drawDebug(ctx) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        
        const len = this.resolution * 0.4;
        
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                const idx = x + y * this.cols;
                const vec = this.field[idx];
                
                if (!vec) continue;
                
                const wx = x * this.resolution;
                const wy = y * this.resolution;
                
                ctx.beginPath();
                ctx.moveTo(wx, wy);
                ctx.lineTo(wx + vec.x * len, wy + vec.y * len);
                ctx.stroke();
            }
        }
    }
}
