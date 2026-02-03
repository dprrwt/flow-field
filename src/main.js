/**
 * Flow Field - Main Entry
 * Interactive generative art visualization
 */

import { FlowField } from './flowfield.js';
import { Particle } from './particle.js';
import { seedNoise, hslToRgb } from './utils.js';

// Configuration
const CONFIG = {
    particleCount: 3000,
    maxSpeed: 3,
    fieldResolution: 20,
    noiseScale: 0.003,
    timeScale: 0.0004,
    trailLength: 0.015,
    fadeAmount: 0.03,
    colorCycleSpeed: 0.00005,
    backgroundColor: { r: 10, g: 10, b: 15 }
};

// State
let canvas, ctx;
let flowField;
let particles = [];
let isPaused = false;
let showUI = true;
let lastTime = 0;
let hueOffset = 0;
let colorScheme = 0; // Different color palettes

// Color palettes
const PALETTES = [
    { h: 0.55, s: 0.7, l: 0.55 },   // Cyan
    { h: 0.75, s: 0.7, l: 0.6 },    // Purple
    { h: 0.1, s: 0.8, l: 0.55 },    // Orange
    { h: 0.3, s: 0.6, l: 0.5 },     // Green
    { h: 0.95, s: 0.7, l: 0.6 },    // Pink
];

/**
 * Initialize the canvas and visualization
 */
function init() {
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');
    
    // Set canvas size
    resize();
    
    // Initialize flow field
    flowField = new FlowField(canvas, {
        resolution: CONFIG.fieldResolution,
        noiseScale: CONFIG.noiseScale,
        timeScale: CONFIG.timeScale
    });
    
    // Create particles
    createParticles();
    
    // Fill background initially
    fillBackground();
    
    // Event listeners
    setupEventListeners();
    
    // Start animation
    requestAnimationFrame(animate);
}

/**
 * Create/recreate all particles
 */
function createParticles() {
    particles = [];
    const palette = PALETTES[colorScheme];
    
    for (let i = 0; i < CONFIG.particleCount; i++) {
        particles.push(new Particle(canvas, {
            maxSpeed: CONFIG.maxSpeed,
            color: { ...palette },
            trailLength: CONFIG.trailLength
        }));
    }
}

/**
 * Handle window resize
 */
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    if (flowField) {
        flowField.resize(canvas.width, canvas.height);
    }
    
    fillBackground();
}

/**
 * Fill canvas with background color
 */
function fillBackground() {
    const { r, g, b } = CONFIG.backgroundColor;
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/**
 * Animation loop
 */
function animate(currentTime) {
    if (!isPaused) {
        const deltaTime = currentTime - lastTime;
        
        // Fade background for trails effect
        const { r, g, b } = CONFIG.backgroundColor;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${CONFIG.fadeAmount})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Update flow field
        flowField.update(deltaTime);
        
        // Update and draw particles
        for (const particle of particles) {
            // Get force from flow field
            const force = flowField.getForce(particle.x, particle.y);
            particle.applyForce(force.x * 0.5, force.y * 0.5);
            
            // Update particle
            particle.update();
            
            // Reset if dead
            if (particle.isDead()) {
                particle.reset();
            }
            
            // Draw
            particle.draw(ctx, hueOffset);
        }
        
        // Update color offset for shifting hues
        hueOffset += CONFIG.colorCycleSpeed * deltaTime;
        if (hueOffset > 1) hueOffset -= 1;
    }
    
    lastTime = currentTime;
    requestAnimationFrame(animate);
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Resize
    window.addEventListener('resize', resize);
    
    // Mouse movement
    canvas.addEventListener('mousemove', (e) => {
        flowField.setMouse(e.clientX, e.clientY);
    });
    
    canvas.addEventListener('mouseleave', () => {
        flowField.clearMouse();
    });
    
    // Touch support
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        flowField.setMouse(touch.clientX, touch.clientY);
    }, { passive: false });
    
    canvas.addEventListener('touchend', () => {
        flowField.clearMouse();
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyPress);
    
    // Button controls
    document.getElementById('reset').addEventListener('click', reset);
    document.getElementById('save').addEventListener('click', saveImage);
    document.getElementById('pause').addEventListener('click', togglePause);
    document.getElementById('toggle-ui').addEventListener('click', toggleUI);
    
    // Click to change colors
    canvas.addEventListener('click', cycleColors);
}

/**
 * Handle keyboard input
 */
function handleKeyPress(e) {
    switch (e.key.toLowerCase()) {
        case 'r':
            reset();
            break;
        case 's':
            saveImage();
            break;
        case ' ':
            e.preventDefault();
            togglePause();
            break;
        case 'h':
            toggleUI();
            break;
        case 'c':
            cycleColors();
            break;
        case 'd':
            // Debug: draw flow field vectors
            flowField.drawDebug(ctx);
            break;
    }
}

/**
 * Reset the visualization
 */
function reset() {
    flowField.reset();
    createParticles();
    fillBackground();
    hueOffset = 0;
}

/**
 * Save current canvas as image
 */
function saveImage() {
    const link = document.createElement('a');
    link.download = `flow-field-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

/**
 * Toggle pause state
 */
function togglePause() {
    isPaused = !isPaused;
    document.getElementById('pause').textContent = isPaused ? '▶' : '⏸';
}

/**
 * Toggle UI visibility
 */
function toggleUI() {
    showUI = !showUI;
    document.getElementById('controls').classList.toggle('hidden', !showUI);
    document.getElementById('info').classList.toggle('hidden', !showUI);
}

/**
 * Cycle through color palettes
 */
function cycleColors() {
    colorScheme = (colorScheme + 1) % PALETTES.length;
    const palette = PALETTES[colorScheme];
    
    // Update all particles with new color
    for (const particle of particles) {
        particle.color = { ...palette };
    }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
