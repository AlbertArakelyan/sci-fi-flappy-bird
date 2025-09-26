class CyberBird {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Game state
        this.gameState = 'menu'; // 'menu', 'playing', 'gameOver'
        this.score = 0;
        this.highScore = localStorage.getItem('cyberBirdHighScore') || 0;
        
        // Bird properties
        this.bird = {
            x: 100,
            y: 300,
            width: 20,
            height: 20,
            velocity: 0,
            gravity: 0.5,
            jumpForce: -8,
            trail: []
        };
        
        // Barriers (pipes)
        this.barriers = [];
        this.barrierWidth = 60;
        this.barrierGap = 150;
        this.barrierSpeed = 2;
        this.lastBarrierX = 400;
        
        // Particles for effects
        this.particles = [];
        
        // Background elements
        this.stars = this.generateStars(50);
        this.gridLines = this.generateGridLines();
        
        // Initialize UI
        this.initUI();
        
        // Start game loop
        this.gameLoop();
    }
    
    initUI() {
        const startBtn = document.getElementById('startBtn');
        const restartBtn = document.getElementById('restartBtn');
        
        startBtn.addEventListener('click', () => this.startGame());
        restartBtn.addEventListener('click', () => this.startGame());
        
        // Input handlers
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.handleInput();
            }
        });
        
        this.canvas.addEventListener('click', () => this.handleInput());
    }
    
    handleInput() {
        if (this.gameState === 'playing') {
            this.bird.velocity = this.bird.jumpForce;
            this.addParticles(this.bird.x - 10, this.bird.y + 10, '#00ffff', 5);
            audioSystem.playSound('jump');
        }
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.bird = {
            x: 100,
            y: 300,
            width: 20,
            height: 20,
            velocity: 0,
            gravity: 0.5,
            jumpForce: -8,
            trail: []
        };
        this.barriers = [];
        this.particles = [];
        this.lastBarrierX = 400;
        
        // Hide/show UI elements
        document.getElementById('startScreen').classList.add('hidden');
        document.getElementById('gameOverScreen').classList.add('hidden');
        document.getElementById('gameUI').classList.remove('hidden');
        
        audioSystem.playSound('ambient');
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('cyberBirdHighScore', this.highScore);
        }
        
        // Show game over screen
        document.getElementById('finalScore').textContent = `Score: ${this.score} | Best: ${this.highScore}`;
        document.getElementById('gameOverScreen').classList.remove('hidden');
        document.getElementById('gameUI').classList.add('hidden');
        
        audioSystem.stopAmbient();
        audioSystem.playSound('gameOver');
        
        // Add explosion particles
        this.addParticles(this.bird.x, this.bird.y, '#ff0066', 20);
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        // Update bird physics
        this.bird.velocity += this.bird.gravity;
        this.bird.y += this.bird.velocity;
        
        // Add bird trail
        this.bird.trail.push({ x: this.bird.x, y: this.bird.y });
        if (this.bird.trail.length > 10) {
            this.bird.trail.shift();
        }
        
        // Check ground/ceiling collision
        if (this.bird.y <= 0 || this.bird.y + this.bird.height >= this.canvas.height) {
            this.gameOver();
            return;
        }
        
        // Update barriers
        this.updateBarriers();
        
        // Update particles
        this.updateParticles();
        
        // Check collisions
        this.checkCollisions();
        
        // Update score display
        document.getElementById('score').textContent = this.score;
    }
    
    updateBarriers() {
        // Move existing barriers
        this.barriers.forEach(barrier => {
            barrier.x -= this.barrierSpeed;
        });
        
        // Remove off-screen barriers
        this.barriers = this.barriers.filter(barrier => barrier.x + this.barrierWidth > 0);
        
        // Add new barriers
        if (this.barriers.length === 0 || this.barriers[this.barriers.length - 1].x < this.canvas.width - 200) {
            this.addBarrier();
        }
        
        // Check for scoring
        this.barriers.forEach(barrier => {
            if (!barrier.scored && barrier.x + this.barrierWidth < this.bird.x) {
                barrier.scored = true;
                this.score++;
                audioSystem.playSound('score');
                this.addParticles(barrier.x + this.barrierWidth, barrier.gapY + this.barrierGap / 2, '#00ff00', 8);
            }
        });
    }
    
    addBarrier() {
        const minGapY = 50;
        const maxGapY = this.canvas.height - this.barrierGap - 50;
        const gapY = Math.random() * (maxGapY - minGapY) + minGapY;
        
        this.barriers.push({
            x: this.canvas.width,
            gapY: gapY,
            scored: false
        });
    }
    
    checkCollisions() {
        this.barriers.forEach(barrier => {
            // Check collision with top barrier
            if (this.bird.x < barrier.x + this.barrierWidth &&
                this.bird.x + this.bird.width > barrier.x &&
                this.bird.y < barrier.gapY) {
                this.gameOver();
            }
            
            // Check collision with bottom barrier
            if (this.bird.x < barrier.x + this.barrierWidth &&
                this.bird.x + this.bird.width > barrier.x &&
                this.bird.y + this.bird.height > barrier.gapY + this.barrierGap) {
                this.gameOver();
            }
        });
    }
    
    addParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                color: color,
                life: 1,
                decay: 0.02
            });
        }
    }
    
    updateParticles() {
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            particle.vy += 0.1; // Gravity
        });
        
        this.particles = this.particles.filter(particle => particle.life > 0);
    }
    
    generateStars(count) {
        const stars = [];
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                brightness: Math.random()
            });
        }
        return stars;
    }
    
    generateGridLines() {
        const lines = [];
        const spacing = 40;
        
        // Vertical lines
        for (let x = 0; x < this.canvas.width; x += spacing) {
            lines.push({ x1: x, y1: 0, x2: x, y2: this.canvas.height, type: 'vertical' });
        }
        
        // Horizontal lines
        for (let y = 0; y < this.canvas.height; y += spacing) {
            lines.push({ x1: 0, y1: y, x2: this.canvas.width, y2: y, type: 'horizontal' });
        }
        
        return lines;
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(10, 10, 42, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background grid
        this.drawGrid();
        
        // Draw stars
        this.drawStars();
        
        if (this.gameState === 'playing') {
            // Draw bird trail
            this.drawBirdTrail();
            
            // Draw bird
            this.drawBird();
            
            // Draw barriers
            this.drawBarriers();
            
            // Draw particles
            this.drawParticles();
        }
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        this.gridLines.forEach(line => {
            this.ctx.beginPath();
            this.ctx.moveTo(line.x1, line.y1);
            this.ctx.lineTo(line.x2, line.y2);
            this.ctx.stroke();
        });
    }
    
    drawStars() {
        this.stars.forEach(star => {
            this.ctx.fillStyle = `rgba(0, 255, 255, ${star.brightness})`;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Twinkle effect
            star.brightness += (Math.random() - 0.5) * 0.1;
            star.brightness = Math.max(0.2, Math.min(1, star.brightness));
        });
    }
    
    drawBirdTrail() {
        this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        
        this.bird.trail.forEach((point, index) => {
            if (index === 0) {
                this.ctx.moveTo(point.x, point.y);
            } else {
                this.ctx.lineTo(point.x, point.y);
            }
        });
        
        this.ctx.stroke();
    }
    
    drawBird() {
        // Bird body (glowing rectangle)
        this.ctx.fillStyle = '#00ffff';
        this.ctx.shadowColor = '#00ffff';
        this.ctx.shadowBlur = 10;
        this.ctx.fillRect(this.bird.x, this.bird.y, this.bird.width, this.bird.height);
        
        // Bird details (make it look more sci-fi)
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowBlur = 5;
        this.ctx.fillRect(this.bird.x + 2, this.bird.y + 2, 4, 4);
        this.ctx.fillRect(this.bird.x + 14, this.bird.y + 8, 4, 4);
        
        this.ctx.shadowBlur = 0;
    }
    
    drawBarriers() {
        this.barriers.forEach(barrier => {
            // Top barrier
            this.ctx.fillStyle = '#ff0066';
            this.ctx.shadowColor = '#ff0066';
            this.ctx.shadowBlur = 15;
            this.ctx.fillRect(barrier.x, 0, this.barrierWidth, barrier.gapY);
            
            // Bottom barrier
            this.ctx.fillRect(barrier.x, barrier.gapY + this.barrierGap, this.barrierWidth, 
                            this.canvas.height - (barrier.gapY + this.barrierGap));
            
            // Barrier edges (glowing lines)
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.shadowBlur = 10;
            
            // Top barrier edge
            this.ctx.beginPath();
            this.ctx.moveTo(barrier.x, barrier.gapY);
            this.ctx.lineTo(barrier.x + this.barrierWidth, barrier.gapY);
            this.ctx.stroke();
            
            // Bottom barrier edge
            this.ctx.beginPath();
            this.ctx.moveTo(barrier.x, barrier.gapY + this.barrierGap);
            this.ctx.lineTo(barrier.x + this.barrierWidth, barrier.gapY + this.barrierGap);
            this.ctx.stroke();
            
            this.ctx.shadowBlur = 0;
        });
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.fillStyle = particle.color + Math.floor(particle.life * 255).toString(16).padStart(2, '0');
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CyberBird();
});