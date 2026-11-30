// Instanced Three.js "Broken Glass" Shards — 1 Draw Call, Modal-Aware Pausing, Resilient Fallback
window.LiquidGlassShards = (() => {
    let animId = null;
    let isPausedByModal = false;
    let isInitialized = false;
    let renderLoopFn = null;

    function init(prefersReducedMotion) {
        if (isInitialized) return;
        const container = document.getElementById('webgl-bg');
        if (!container || typeof window.THREE === 'undefined') return;

        try {
            const THREE = window.THREE;
            const isMobile = window.innerWidth < 768;

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
            camera.position.z = 10;

            const renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: !isMobile,
                powerPreference: 'high-performance'
            });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
            renderer.setClearColor(0x000000, 0);
            container.appendChild(renderer.domElement);

            // Specular Lighting Rig (White + Warm Gold + Platinum Rim)
            scene.add(new THREE.AmbientLight(0xffffff, 0.85));

            const mainSpecularLight = new THREE.PointLight(0xffffff, 3.4, 80);
            mainSpecularLight.position.set(5, 7, 8);
            scene.add(mainSpecularLight);

            const goldAccentLight = new THREE.PointLight(0xd4af37, 3.2, 75);
            goldAccentLight.position.set(-6, 5, 6);
            scene.add(goldAccentLight);

            const platinumRimLight = new THREE.PointLight(0xe2e8f0, 2.1, 65);
            platinumRimLight.position.set(0, -6, 6);
            scene.add(platinumRimLight);

            // Single InstancedMesh for all shards (1 draw call instead of 35)
            const shardCount = isMobile ? 14 : 32;
            const geometry = new THREE.IcosahedronGeometry(1, 0);
            const material = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                metalness: 0.85,
                roughness: 0.12,
                transparent: true,
                opacity: 0.52,
                side: THREE.DoubleSide
            });

            const instanced = new THREE.InstancedMesh(geometry, material, shardCount);
            const dummy = new THREE.Object3D();
            const shardState = [];

            for (let i = 0; i < shardCount; i++) {
                const state = {
                    px: (Math.random() - 0.5) * 30,
                    py: (Math.random() - 0.5) * 28,
                    pz: (Math.random() - 0.5) * 14 - 5,
                    rx: Math.random() * Math.PI,
                    ry: Math.random() * Math.PI,
                    scale: Math.random() * 0.72 + 0.22,
                    rotSpeedX: (Math.random() - 0.5) * 0.12,
                    rotSpeedY: (Math.random() - 0.5) * 0.12,
                    floatAmp: Math.random() * 0.45 + 0.25,
                    floatSpeed: Math.random() * 0.45 + 0.35,
                    phase: Math.random() * Math.PI * 2
                };
                shardState.push(state);

                dummy.position.set(state.px, state.py, state.pz);
                dummy.rotation.set(state.rx, state.ry, 0);
                dummy.scale.setScalar(state.scale);
                dummy.updateMatrix();
                instanced.setMatrixAt(i, dummy.matrix);
            }
            instanced.instanceMatrix.needsUpdate = true;
            scene.add(instanced);

            let mouseX = 0;
            let mouseY = 0;
            let windowHalfX = window.innerWidth / 2;
            let windowHalfY = window.innerHeight / 2;
            let elapsed = 0;
            let lastTime = performance.now();

            isInitialized = true;

            if (prefersReducedMotion) {
                renderer.render(scene, camera);
            } else {
                document.addEventListener('mousemove', (event) => {
                    mouseX = (event.clientX - windowHalfX) * 0.0009;
                    mouseY = (event.clientY - windowHalfY) * 0.0009;
                }, { passive: true });

                renderLoopFn = (now) => {
                    if (isPausedByModal || document.hidden) {
                        animId = null;
                        return;
                    }
                    animId = requestAnimationFrame(renderLoopFn);

                    const dt = Math.min((now - lastTime) / 1000, 0.05);
                    lastTime = now;
                    elapsed += dt;

                    const targetX = mouseX * 0.1;
                    const targetY = mouseY * 0.1;
                    camera.rotation.x += 0.05 * (targetY - camera.rotation.x);
                    camera.rotation.y += 0.05 * (targetX - camera.rotation.y);

                    for (let i = 0; i < shardCount; i++) {
                        const s = shardState[i];
                        s.rx += s.rotSpeedX * dt;
                        s.ry += s.rotSpeedY * dt;
                        const y = s.py + Math.sin(elapsed * s.floatSpeed + s.phase) * s.floatAmp;

                        dummy.position.set(s.px, y, s.pz);
                        dummy.rotation.set(s.rx, s.ry, 0);
                        dummy.scale.setScalar(s.scale);
                        dummy.updateMatrix();
                        instanced.setMatrixAt(i, dummy.matrix);
                    }
                    instanced.instanceMatrix.needsUpdate = true;
                    renderer.render(scene, camera);
                };

                animId = requestAnimationFrame(renderLoopFn);

                document.addEventListener('visibilitychange', () => {
                    if (document.hidden) {
                        stopLoop();
                    } else if (!isPausedByModal) {
                        startLoop();
                    }
                });
            }

            let resizeTimer = null;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => {
                    windowHalfX = window.innerWidth / 2;
                    windowHalfY = window.innerHeight / 2;
                    camera.aspect = window.innerWidth / window.innerHeight;
                    camera.updateProjectionMatrix();
                    renderer.setSize(window.innerWidth, window.innerHeight);
                    const nowMobile = window.innerWidth < 768;
                    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nowMobile ? 1 : 1.5));
                    if (prefersReducedMotion) {
                        renderer.render(scene, camera);
                    }
                }, 150);
            }, { passive: true });
        } catch (err) {
            // Gracefully degrade to the CSS Liquid Glass luxury background
            console.warn('WebGL shards disabled (falling back to CSS luxury background):', err);
        }
    }

    function stopLoop() {
        if (animId !== null) {
            cancelAnimationFrame(animId);
            animId = null;
        }
    }

    function startLoop() {
        if (!animId && renderLoopFn && !isPausedByModal && !document.hidden) {
            animId = requestAnimationFrame(renderLoopFn);
        }
    }

    function pause() {
        isPausedByModal = true;
        stopLoop();
    }

    function resume() {
        isPausedByModal = false;
        startLoop();
    }

    return { init, pause, resume };
})();
