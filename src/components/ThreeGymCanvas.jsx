import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ThreeGymCanvas = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let scene, camera, renderer, animationFrameId;
    let dumbbells = [], barbell, particles;

    try {
      const width = container.clientWidth;
      const height = container.clientHeight;

      // 1. Scene & Camera
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x0a0f1d, 0.035);

      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
      camera.position.set(0, 2, 8);

      // 2. WebGL Renderer
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      container.appendChild(renderer.domElement);

      // 3. Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
      scene.add(ambientLight);

      const limeSpotlight = new THREE.SpotLight(0x84cc16, 8, 20, Math.PI / 4, 0.4);
      limeSpotlight.position.set(-5, 6, 4);
      limeSpotlight.castShadow = true;
      scene.add(limeSpotlight);

      const cyanSpotlight = new THREE.SpotLight(0x06b6d4, 6, 20, Math.PI / 4, 0.4);
      cyanSpotlight.position.set(5, 6, 3);
      scene.add(cyanSpotlight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
      keyLight.position.set(0, 10, 5);
      scene.add(keyLight);

      // 4. Gym Floor Grid
      const gridHelper = new THREE.GridHelper(30, 30, 0x84cc16, 0x1e293b);
      gridHelper.position.y = -2;
      scene.add(gridHelper);

      // Materials
      const chromeMaterial = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.95,
        roughness: 0.15
      });

      const rubberWeightMaterial = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.7,
        metalness: 0.2
      });

      const neonAccentMaterial = new THREE.MeshStandardMaterial({
        color: 0x84cc16,
        emissive: 0x84cc16,
        emissiveIntensity: 0.6,
        roughness: 0.3
      });

      // 5. Function to build a 3D Dumbbell
      const createDumbbell = (scale = 1) => {
        const group = new THREE.Group();

        // Handle
        const handleGeo = new THREE.CylinderGeometry(0.12 * scale, 0.12 * scale, 1.8 * scale, 16);
        const handle = new THREE.Mesh(handleGeo, chromeMaterial);
        handle.rotation.z = Math.PI / 2;
        group.add(handle);

        // Weight plates on both ends
        [-0.7 * scale, -0.9 * scale, 0.7 * scale, 0.9 * scale].forEach((offset, idx) => {
          const plateRadius = (idx === 0 || idx === 2 ? 0.6 : 0.5) * scale;
          const plateGeo = new THREE.CylinderGeometry(plateRadius, plateRadius, 0.15 * scale, 24);
          const plate = new THREE.Mesh(plateGeo, rubberWeightMaterial);
          plate.rotation.z = Math.PI / 2;
          plate.position.x = offset;
          group.add(plate);

          // Neon inner ring
          if (idx === 0 || idx === 2) {
            const ringGeo = new THREE.TorusGeometry(plateRadius * 0.7, 0.03 * scale, 8, 24);
            const ring = new THREE.Mesh(ringGeo, neonAccentMaterial);
            ring.rotation.y = Math.PI / 2;
            ring.position.x = offset + (offset > 0 ? 0.08 : -0.08);
            group.add(ring);
          }
        });

        return group;
      };

      // 6. Function to build an Olympic Barbell
      const createBarbell = () => {
        const group = new THREE.Group();
        const barGeo = new THREE.CylinderGeometry(0.08, 0.08, 6.5, 20);
        const bar = new THREE.Mesh(barGeo, chromeMaterial);
        bar.rotation.z = Math.PI / 2;
        group.add(bar);

        // Heavy bumper plates
        [-2.4, -2.1, -1.8, 1.8, 2.1, 2.4].forEach((offset) => {
          const plateGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.22, 32);
          const plate = new THREE.Mesh(plateGeo, rubberWeightMaterial);
          plate.rotation.z = Math.PI / 2;
          plate.position.x = offset;
          group.add(plate);

          const ringGeo = new THREE.TorusGeometry(0.9, 0.04, 8, 32);
          const ring = new THREE.Mesh(ringGeo, neonAccentMaterial);
          ring.rotation.y = Math.PI / 2;
          ring.position.x = offset;
          group.add(ring);
        });

        return group;
      };

      // Add 3D Dumbbells in scene
      const db1 = createDumbbell(1.1);
      db1.position.set(-3.5, 0.8, -1);
      db1.rotation.set(0.4, 0.6, 0.2);
      scene.add(db1);
      dumbbells.push({ mesh: db1, speedX: 0.008, speedY: 0.012, floatOffset: 0 });

      const db2 = createDumbbell(0.9);
      db2.position.set(3.8, 1.5, -2);
      db2.rotation.set(-0.3, -0.5, 0.4);
      scene.add(db2);
      dumbbells.push({ mesh: db2, speedX: 0.01, speedY: 0.009, floatOffset: Math.PI });

      // Add Olympic Barbell in center-background
      barbell = createBarbell();
      barbell.position.set(0, -0.6, -3);
      barbell.rotation.set(0.15, -0.25, 0.05);
      scene.add(barbell);

      // 7. Floating Gym Energy Particles
      const particleCount = 120;
      const particleGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 20;
        positions[i + 1] = Math.random() * 10 - 2;
        positions[i + 2] = (Math.random() - 0.5) * 15;
      }

      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0x84cc16,
        size: 0.07,
        transparent: true,
        opacity: 0.7
      });

      particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // Mouse Parallax
      let mouseX = 0;
      let mouseY = 0;
      const handleMouseMove = (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 1.5;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 1.5;
      };
      window.addEventListener('mousemove', handleMouseMove);

      // Animation Loop
      let clock = new THREE.Clock();
      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Rotate & float dumbbells
        dumbbells.forEach((db, i) => {
          db.mesh.rotation.x += db.speedX;
          db.mesh.rotation.y += db.speedY;
          db.mesh.position.y += Math.sin(elapsedTime * 1.5 + db.floatOffset) * 0.003;
        });

        // Slowly pivot barbell
        if (barbell) {
          barbell.rotation.y = -0.25 + Math.sin(elapsedTime * 0.8) * 0.15;
          barbell.rotation.z = Math.cos(elapsedTime * 0.6) * 0.05;
        }

        // Rotate particles
        if (particles) {
          particles.rotation.y = elapsedTime * 0.04;
        }

        // Smooth camera follow mouse
        camera.position.x += (mouseX - camera.position.x) * 0.05;
        camera.position.y += (-mouseY + 2 - camera.position.y) * 0.05;
        camera.lookAt(0, 0.5, 0);

        renderer.render(scene, camera);
      };

      animate();

      // Window Resize Handler
      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationFrameId);
        if (renderer?.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        renderer?.dispose();
      };
    } catch (err) {
      console.warn('Three.js canvas init fallback:', err);
    }
  }, []);

  return (
    <div 
      ref={mountRef} 
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden" 
    />
  );
};

export default ThreeGymCanvas;
