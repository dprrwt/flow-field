/**
 * Particle class for flow field visualization
 */

export class Particle {
    constructor(canvas, config = {}) {
        this.canvas = canvas;
        this.maxSpeed = config.maxSpeed || 4;
        this.color = config.color || { h: 0, s: 0.7, l: 0.6 };
        this.trailLength = config.trailLength || 0.02;
        
        // Position
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        
        // Previous position (for trails)
        this.prevX = this.x;
        this.prevY = this.y;
        
        // Velocity
        this.vx = 0;
        this.vy = 0;
        
        // Acceleration
        this.ax = 0;
        this.ay = 0;
        
        // Lifetime (for variety)
        this.life = Math.random() * 100 + 50;
        this.maxLife = this.life;
    }
    
    /**
     * Apply a force to the particle
     */
    applyForce(fx, fy) {
        this.ax += fx;
        this.ay += fy;
    }
    
    /**
     * Update particle position
     */
    update() {
        // Save previous position
        this.prevX = this.x;
        this.prevY = this.y;
        
        // Update velocity with acceleration
        this.vx += this.ax;
        this.vy += this.ay;
        
        // Limit speed
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > this.maxSpeed) {
            this.vx = (this.vx / speed) * this.maxSpeed;
            this.vy = (this.vy / speed) * this.maxSpeed;
        }
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Reset acceleration
        this.ax = 0;
        this.ay = 0;
        
        // Decrease life
        this.life--;
        
        // Check edges - wrap around
        this.edges();
    }
    
    /**
     * Handle edge wrapping
     */
    edges() {
        let wrapped = false;
        
        if (this.x < 0) {
            this.x = this.canvas.width;
            wrapped = true;
        }
        if (this.x > this.canvas.width) {
            this.x = 0;
            wrapped = true;
        }
        if (this.y < 0) {
            this.y = this.canvas.height;
            wrapped = true;
        }
        if (this.y > this.canvas.height) {
            this.y = 0;
            wrapped = true;
        }
        
        // Reset previous position if wrapped (avoid drawing line across screen)
        if (wrapped) {
            this.prevX = this.x;
            this.prevY = this.y;
        }
    }
    
    /**
     * Check if particle should be reset
     */
    isDead() {
        return this.life <= 0;
    }
    
    /**
     * Reset particle to random position
     */
    reset() {
        this.x = Math.random() * this.canvas.width;
        this.y = Math.random() * this.canvas.height;
        this.prevX = this.x;
        this.prevY = this.y;
        this.vx = 0;
        this.vy = 0;
        this.life = Math.random() * 100 + 50;
        this.maxLife = this.life;
    }
    
    /**
     * Draw the particle trail
     */
    draw(ctx, hueOffset = 0) {
        // Calculate opacity based on life
        const lifeRatio = this.life / this.maxLife;
        const alpha = Math.min(lifeRatio * 0.8, this.trailLength);
        
        // Calculate hue with offset and position-based variation
        const posHue = (this.x / this.canvas.width + this.y / this.canvas.height) * 0.1;
        const hue = ((this.color.h + hueOffset + posHue) % 1);
        
        // Draw line from previous to current position
        ctx.beginPath();
        ctx.moveTo(this.prevX, this.prevY);
        ctx.lineTo(this.x, this.y);
        ctx.strokeStyle = `hsla(${hue * 360}, ${this.color.s * 100}%, ${this.color.l * 100}%, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}
