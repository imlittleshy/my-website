/* script.js */

document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');

    // Tab switching logic
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            tabContents.forEach(content => content.classList.remove('active'));
            const targetTab = document.querySelector(item.getAttribute('href'));
            if (targetTab) {
                targetTab.classList.add('active');
            }
        });
    });

    // Activate the first tab by default
    if (navItems.length > 0) {
        navItems[0].classList.add('active');
    }
    if (tabContents.length > 0) {
        tabContents[0].classList.add('active');
    }

    // Canvas and Particle Effects
    const canvas = document.getElementById('neonCanvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    const neonColors = [
        '#4A90E2', // Neon Blue
        '#FF5E94', // Neon Pink
        '#2EF5FF', // Neon Cyan
        '#F5E663'  // Neon Yellow
    ];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor(x, y, type = 'float') {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 8 + 2; // Random size between 2 and 10 for more variety
            this.color = neonColors[Math.floor(Math.random() * neonColors.length)];
            this.opacity = Math.random() * 0.7 + 0.3; // Random opacity between 0.3 and 1
            this.speed = Math.random() * 0.5 + 0.1; // Slow floating speed
            this.directionX = Math.random() * 2 - 1; // -1 to 1
            this.directionY = Math.random() * 2 - 1; // -1 to 1
            this.shape = Math.floor(Math.random() * 4); // 0: square, 1: star, 2: bubble, 3: triangle
            this.lifespan = 1; // Used for mouse trail/click particles
            this.decay = 0.01; // How fast lifespan decreases
            this.type = type;

            if (this.type === 'trail' || this.type === 'click') {
                this.size = Math.random() * 5 + 3;
                this.speed = Math.random() * 3 + 1;
                this.directionX = (Math.random() - 0.5) * 2;
                this.directionY = (Math.random() - 0.5) * 2;
            }
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10; // Neon glow effect
            ctx.shadowColor = this.color;

            switch (this.shape) {
                case 0: // Square
                    ctx.fillRect(this.x, this.y, this.size, this.size);
                    break;
                case 1: // Star (simplified)
                    ctx.beginPath();
                    ctx.moveTo(this.x + this.size / 2, this.y);
                    ctx.lineTo(this.x + this.size * 0.618, this.y + this.size * 0.382);
                    ctx.lineTo(this.x + this.size, this.y + this.size * 0.382);
                    ctx.lineTo(this.x + this.size * 0.691, this.y + this.size * 0.618);
                    ctx.lineTo(this.x + this.size * 0.809, this.y + this.size);
                    ctx.lineTo(this.x + this.size / 2, this.y + this.size * 0.764);
                    ctx.lineTo(this.x + this.size * 0.191, this.y + this.size);
                    ctx.lineTo(this.x + this.size * 0.309, this.y + this.size * 0.618);
                    ctx.lineTo(this.x, this.y + this.size * 0.382);
                    ctx.lineTo(this.x + this.size * 0.382, this.y + this.size * 0.382);
                    ctx.closePath();
                    ctx.fill();
                    break;
                case 2: // Bubble (circle)
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 3: // Triangle
                    ctx.beginPath();
                    ctx.moveTo(this.x + this.size / 2, this.y);
                    ctx.lineTo(this.x + this.size, this.y + this.size);
                    ctx.lineTo(this.x, this.y + this.size);
                    ctx.closePath();
                    ctx.fill();
                    break;
            }
            ctx.restore();
        }

        update() {
            if (this.type === 'float') {
                this.x += this.directionX * this.speed;
                this.y += this.directionY * this.speed;

                // Bounce off edges
                if (this.x + this.size > canvas.width || this.x < 0) {
                    this.directionX *= -1;
                }
                if (this.y + this.size > canvas.height || this.y < 0) {
                    this.directionY *= -1;
                }

                // Slowly change direction for organic movement
                if (Math.random() < 0.005) { // 0.5% chance to change direction
                    this.directionX = Math.random() * 2 - 1;
                    this.directionY = Math.random() * 2 - 1;
                }
            } else { // trail or click particles
                this.x += this.directionX * this.speed;
                this.y += this.directionY * this.speed;
                this.lifespan -= this.decay;
                this.opacity = this.lifespan; // Opacity fades with lifespan
                this.size *= 0.98; // Shrink over time
            }
        }
    }

    // Initialize floating particles
    for (let i = 0; i < 250; i++) {
        particles.push(new Particle(Math.random() * canvas.width, Math.random() * canvas.height, 'float'));
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw a black rectangle to ensure full black background behind particles
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            // Remove faded particles
            if (particles[i].type !== 'float' && particles[i].lifespan < 0) {
                particles.splice(i, 1);
                i--;
            }
        }
        requestAnimationFrame(animate);
    }
    animate();

    // Mouse trail effect
    document.addEventListener('mousemove', (e) => {
        for (let i = 0; i < 2; i++) { // Add 2 particles for each mouse move event
            particles.push(new Particle(e.clientX, e.clientY, 'trail'));
        }
    });

    // Click effect
    document.addEventListener('click', (e) => {
        for (let i = 0; i < 15; i++) { // Add a burst of 15 particles on click
            particles.push(new Particle(e.clientX, e.clientY, 'click'));
        }
    });
});
