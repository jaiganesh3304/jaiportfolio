(function () {
  const THEME_PALETTES = {
    midnight: { primary: 0x38bdf8, secondary: 0x818cf8, particle: 0x7dd3fc, fog: 0x060a14, css1: '#38bdf8', css2: '#818cf8', opacity: 0.25 },
    emerald:  { primary: 0x34d399, secondary: 0x2dd4bf, particle: 0x6ee7b7, fog: 0x050c0a, css1: '#34d399', css2: '#2dd4bf', opacity: 0.25 },
    gold:     { primary: 0xfbbf24, secondary: 0xf97316, particle: 0xfde68a, fog: 0x0c0a07, css1: '#fbbf24', css2: '#f97316', opacity: 0.25 },
    ivory:    { primary: 0x2563eb, secondary: 0x0ea5e9, particle: 0x3b82f6, fog: 0xf4f6fb, css1: '#2563eb', css2: '#0ea5e9', opacity: 0.16 },
  };

  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  window.addEventListener('mousemove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  function initThreeScene(THREE) {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (err) {
      return false;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const initialTheme = document.documentElement.getAttribute('data-theme') || 'midnight';
    const palette = THEME_PALETTES[initialTheme] || THEME_PALETTES.midnight;
    scene.fog = new THREE.FogExp2(palette.fog, 0.032);

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 13);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));

    const keyLight = new THREE.PointLight(palette.primary, 2.5, 40);
    keyLight.position.set(7, 6, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(palette.secondary, 2.2, 40);
    rimLight.position.set(-7, -5, 5);
    scene.add(rimLight);

    // 3D Avionics Gyroscope / Gimbal Assembly
    const gimbalGroup = new THREE.Group();
    gimbalGroup.position.set(3.2, 0.1, -1.5);
    scene.add(gimbalGroup);

    const coreGeo = new THREE.OctahedronGeometry(1.18, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: palette.primary,
      emissive: palette.secondary,
      emissiveIntensity: 0.28,
      metalness: 0.65,
      roughness: 0.25,
      wireframe: true,
      transparent: true,
      opacity: palette.opacity + 0.16,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    gimbalGroup.add(coreMesh);

    const ringConfigs = [
      { radius: 2.3, tube: 0.024, rotX: Math.PI / 3, rotY: 0.2 },
      { radius: 3.1, tube: 0.019, rotX: -Math.PI / 4, rotY: Math.PI / 3 },
      { radius: 3.9, tube: 0.016, rotX: Math.PI / 6, rotY: -Math.PI / 5 },
    ];

    const rings = ringConfigs.map((cfg, idx) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 128);
      const mat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? palette.primary : palette.secondary,
        transparent: true,
        opacity: palette.opacity + 0.12,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.rotX, cfg.rotY, 0);
      gimbalGroup.add(mesh);
      return mesh;
    });

    const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const nodeMat = new THREE.MeshBasicMaterial({ color: palette.primary });
    const nodes = [];
    for (let i = 0; i < 9; i++) {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.userData = {
        radius: 2.3 + (i % 3) * 0.8,
        angle: (i / 9) * Math.PI * 2,
        speed: 0.22 + (i % 3) * 0.08,
        tilt: (i % 2 === 0 ? 1 : -1) * 0.7,
      };
      gimbalGroup.add(node);
      nodes.push(node);
    }

    const count = 1100;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 36;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 26 - 5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: palette.particle,
      size: 0.055,
      transparent: true,
      opacity: 0.48,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    window.updateSceneTheme = (themeName) => {
      const next = THEME_PALETTES[themeName] || THEME_PALETTES.midnight;
      coreMat.color.setHex(next.primary);
      coreMat.emissive.setHex(next.secondary);
      coreMat.opacity = next.opacity + 0.16;
      rings.forEach((r, idx) => {
        r.material.color.setHex(idx % 2 === 0 ? next.primary : next.secondary);
        r.material.opacity = next.opacity + 0.12;
      });
      nodeMat.color.setHex(next.primary);
      pMat.color.setHex(next.particle);
      keyLight.color.setHex(next.primary);
      rimLight.color.setHex(next.secondary);
      scene.fog.color.setHex(next.fog);
    };

    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      gimbalGroup.position.x = window.innerWidth < 900 ? 0 : 3.2;
    }
    handleResize();
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    function animate() {
      if (!prefersReducedMotion) requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const scrollRatio = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);

      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;

      coreMesh.rotation.y = t * 0.25 + mouse.x * 0.4;
      coreMesh.rotation.x = t * 0.18 + mouse.y * 0.3;

      rings[0].rotation.z = t * 0.22;
      rings[1].rotation.y = t * 0.18;
      rings[2].rotation.x = -t * 0.14;

      nodes.forEach((n) => {
        const a = n.userData.angle + t * n.userData.speed;
        n.position.set(
          Math.cos(a) * n.userData.radius,
          Math.sin(a) * n.userData.radius * n.userData.tilt,
          Math.sin(a) * n.userData.radius
        );
      });

      gimbalGroup.position.y = 0.1 - scrollRatio * 2.4;
      particles.rotation.y = t * 0.015 + mouse.x * 0.06;
      particles.rotation.x = scrollRatio * 0.25;

      camera.position.x = mouse.x * 0.45;
      camera.position.y = mouse.y * 0.35;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    animate();
    return true;
  }

  // Graceful Canvas 2D Fallback (offline or WebGL disabled)
  function initCanvasFallback() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let currentTheme = document.documentElement.getAttribute('data-theme') || 'midnight';
    let palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.midnight;

    window.updateSceneTheme = (themeName) => {
      palette = THEME_PALETTES[themeName] || THEME_PALETTES.midnight;
    };

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.4,
      a: Math.random() * 0.5 + 0.15,
    }));

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    function draw() {
      t += 0.008;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      stars.forEach((s) => {
        ctx.beginPath();
        ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = palette.css1;
        ctx.globalAlpha = s.a;
        ctx.fill();
      });

      const cx = canvas.width < 900 ? canvas.width * 0.5 : canvas.width * 0.73;
      const cy = canvas.height * 0.48;
      [130, 175, 220].forEach((rad, i) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * (i % 2 === 0 ? 0.5 : -0.4) + i);
        ctx.scale(1, 0.45 + i * 0.12);
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0 ? palette.css1 : palette.css2;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      });
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) requestAnimationFrame(draw);
    }
    draw();
  }

  function boot() {
    if (window.THREE && initThreeScene(window.THREE)) return;
    initCanvasFallback();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
