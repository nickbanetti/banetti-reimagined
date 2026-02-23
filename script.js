document.addEventListener("DOMContentLoaded", () => {

    // --- 1. Suble 3D Background (Three.js) ---
    const canvas = document.getElementById("bg-canvas");
    if (canvas) {
        const scene = new THREE.Scene();

        // Setup Camera
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 5;

        // Setup Renderer
        const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Create elegant geometry (Icosahedron for a smooth tech feel)
        const geometry = new THREE.IcosahedronGeometry(2.5, 2);

        // Wireframe material for modern tech look
        const material = new THREE.MeshBasicMaterial({
            color: 0x3291FF,
            wireframe: true,
            transparent: true,
            opacity: 0.15
        });

        const sphere = new THREE.Mesh(geometry, material);
        scene.add(sphere);

        // Core points material for subtle stars effect inside the mesh
        const pointsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.02,
            transparent: true,
            opacity: 0.4
        });
        const points = new THREE.Points(geometry, pointsMaterial);
        scene.add(points);

        // Mouse interaction state
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;
        const windowHalfX = window.innerWidth / 2;
        const windowHalfY = window.innerHeight / 2;

        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX - windowHalfX) * 0.001;
            mouseY = (event.clientY - windowHalfY) * 0.001;
        });

        // Animation Loop
        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();

            // Smooth mouse follow
            targetX = mouseX * 0.5;
            targetY = mouseY * 0.5;

            sphere.rotation.y += 0.05 * (targetX - sphere.rotation.y);
            sphere.rotation.x += 0.05 * (targetY - sphere.rotation.x);
            sphere.rotation.z += 0.001; // Constant slow rotation

            points.rotation.y = sphere.rotation.y;
            points.rotation.x = sphere.rotation.x;
            points.rotation.z = sphere.rotation.z;

            // Subtle floating effect
            sphere.position.y = Math.sin(elapsedTime * 0.5) * 0.1;
            points.position.y = sphere.position.y;

            renderer.render(scene, camera);
        }
        animate();

        // Responsive resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    // --- 2. Elegant GSAP Scroll Animations ---
    gsap.registerPlugin(ScrollTrigger);

    // Initial Hero Reveals (staggered fade up)
    gsap.to(".fade-up", {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out",
        stagger: 0.2, // Stagger items with the same class
        delay: 0.2
    });

    // ScrollTrigger for Sections
    const sectionElements = gsap.utils.toArray(".services-section .fade-up, .diagnostics-section .fade-up");

    sectionElements.forEach((el) => {
        gsap.to(el, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%", // Triggers when the top of element is 85% down the viewport
                toggleActions: "play none none reverse"
            },
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out"
        });
    });

    // Parallax effect for the 3D canvas on scroll
    gsap.to(canvas, {
        scrollTrigger: {
            trigger: "body",
            start: "top top",
            end: "bottom bottom",
            scrub: 1
        },
        y: window.innerHeight * 0.3,
        ease: "none"
    });
});
