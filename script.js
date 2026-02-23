// V2 Script Logic: Three.js Background & GSAP Animations

document.addEventListener('DOMContentLoaded', () => {
    initCustomCursor();
    initThreeJS();
    initGSAP();
    initSystemTime();
});

/* =========================================
   1. CUSTOM CURSOR
========================================= */
function initCustomCursor() {
    const dot = document.getElementById('cursor-dot');
    const outline = document.getElementById('cursor-outline');
    const links = document.querySelectorAll('a, button, .cyber-btn');

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        // Immediate dot
        dot.style.left = `${posX}px`;
        dot.style.top = `${posY}px`;

        // Delayed outline (spring effect)
        outline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
    });

    links.forEach(link => {
        link.addEventListener('mouseenter', () => outline.classList.add('hovering'));
        link.addEventListener('mouseleave', () => outline.classList.remove('hovering'));
    });
}

/* =========================================
   2. THREE.JS 3D BACKGROUND (Data Sea)
========================================= */
function initThreeJS() {
    const canvas = document.getElementById('bg-canvas');
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x03040b, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;
    camera.position.y = 10;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = window.innerWidth < 768 ? 500 : 1500;

    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);

    const color1 = new THREE.Color(0x00f3ff); // Cyan
    const color2 = new THREE.Color(0xff003c); // Red

    for (let i = 0; i < particlesCount * 3; i += 3) {
        // Spread particles
        posArray[i] = (Math.random() - 0.5) * 100;
        posArray[i + 1] = (Math.random() - 0.5) * 100 - 10; // Bias downwards
        posArray[i + 2] = (Math.random() - 0.5) * 100;

        // Mix colors
        const mixedColor = color1.clone().lerp(color2, Math.random());
        colorsArray[i] = mixedColor.r;
        colorsArray[i + 1] = mixedColor.g;
        colorsArray[i + 2] = mixedColor.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    // Custom Shader Material for glowing dots
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.2,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        transparent: true
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Grid Helper (Cyber TRON look)
    const gridHelper = new THREE.GridHelper(200, 100, 0x00f3ff, 0x00f3ff);
    gridHelper.position.y = -20;
    gridHelper.material.opacity = 0.1;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // Handle Scroll for camera movement
    let scrollY = window.scrollY;
    window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
    });

    const clock = new THREE.Clock();

    // Animation Loop
    function animate() {
        // requestAnimationFrame automatically passes the timestamp
        const elapsedTime = clock.getElapsedTime();

        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;

        particlesMesh.rotation.y += 0.0005;
        particlesMesh.rotation.x += 0.0002;

        // Camera sway based on mouse
        camera.position.x += (mouseX * 0.01 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 0.01 - camera.position.y + 10) * 0.05;
        camera.lookAt(scene.position);

        // Grid animation
        gridHelper.position.z = (elapsedTime * 2) % 2;

        // Move camera down based on scroll
        camera.position.y = 10 - (scrollY * 0.01);

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }

    animate();

    // Resize handling
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

/* =========================================
   3. GSAP SCROLL ANIMATIONS
========================================= */
function initGSAP() {
    gsap.registerPlugin(ScrollTrigger);

    // Title sequence
    const tl = gsap.timeline();

    // Typing effect for system status
    tl.to(".reveal-type", { duration: 0.1, opacity: 1 })
        .to(".reveal-block", {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.2,
            ease: "power3.out"
        })
        .to(".reveal-fade", { opacity: 1, duration: 1 }, "-=0.5")
        .to(".reveal-up", { opacity: 1, y: 0, duration: 0.8 }, "-=0.5")
        .from(".hud-circle", {
            scale: 0,
            opacity: 0,
            duration: 1.5,
            stagger: 0.2,
            ease: "elastic.out(1, 0.5)"
        }, "-=1")
        .from(".hud-data", { opacity: 0, duration: 1 }, "-=0.5");

    // Scroll Revel: System Cards
    gsap.utils.toArray('.gs-reveal').forEach((elem) => {
        gsap.fromTo(elem,
            { y: 50, opacity: 0, scale: 0.9 },
            {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%", // when top of elem hits 85% of viewport
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Scroll Reveal: Nodes Section (Left / Right)
    gsap.fromTo(".gs-reveal-left",
        { x: -50, opacity: 0 },
        {
            x: 0, opacity: 1, duration: 1, ease: "power2.out",
            scrollTrigger: {
                trigger: ".nodes",
                start: "top 75%",
                toggleActions: "play none none reverse"
            }
        }
    );

    gsap.fromTo(".gs-reveal-right",
        { x: 50, opacity: 0 },
        {
            x: 0, opacity: 1, duration: 1, ease: "power2.out",
            scrollTrigger: {
                trigger: ".nodes",
                start: "top 75%",
                toggleActions: "play none none reverse"
            }
        }
    );

    // Scroll Reveal: Diagnostics Panel
    gsap.fromTo(".gs-reveal-up",
        { y: 100, opacity: 0 },
        {
            y: 0, opacity: 1, duration: 1, ease: "power3.out",
            scrollTrigger: {
                trigger: ".diagnostics",
                start: "top 80%",
                toggleActions: "play none none reverse"
            }
        }
    );

    // Text scramble effect for system header (Simple implementation)
    gsap.utils.toArray('.sys-title').forEach(title => {
        ScrollTrigger.create({
            trigger: title,
            start: "top 90%",
            onEnter: () => scrambleText(title)
        });
    });
}

function scrambleText(element) {
    const original = element.getAttribute('data-text') || element.innerText;
    element.setAttribute('data-text', original);
    const chars = '!<>-_\\/[]{}—=+*^?#_';
    let iterations = 0;

    const interval = setInterval(() => {
        element.innerText = original.split('').map((char, index) => {
            if (index < iterations) return original[index];
            return chars[Math.floor(Math.random() * chars.length)];
        }).join('');

        if (iterations >= original.length) clearInterval(interval);
        iterations += 1 / 3;
    }, 30);
}

/* =========================================
   4. SYSTEM TIME CLOCK
========================================= */
function initSystemTime() {
    const timeDisplay = document.getElementById('sys-time');

    setInterval(() => {
        const now = new Date();
        const hex = Math.floor(now.getTime() / 1000).toString(16).toUpperCase();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        timeDisplay.innerText = `SYS_CLK: ${timeStr} [0x${hex}]`;
    }, 1000);
}
