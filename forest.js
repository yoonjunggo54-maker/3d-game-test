// forest.js — Magical Forest Scene + Floryn Controls + Audio & Graphics Settings

(() => {
  const statusEl = document.getElementById('status');
  const setStatus = (msg, hideMs = 0) => {
    statusEl.style.display = 'block';
    statusEl.textContent = msg;
    if (hideMs > 0) setTimeout(() => (statusEl.style.display = 'none'), hideMs);
  };

  // --- Scene, Camera, Renderer ---
  const container = document.getElementById('canvas-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c1f1a);
  scene.fog = new THREE.FogExp2(0x102921, 0.022);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 400);
  let camAngle = 0;
  let camPitch = 0.22;
  let camDist = 6.2;

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  // --- Lighting ---
  const hemiLight = new THREE.HemisphereLight(0xa8f5d8, 0x163022, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff0cc, 1.35);
  sunLight.position.set(18, 28, 16);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 80;
  const d = 24;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x70ffd0, 0.7);
  rimLight.position.set(-14, 10, -14);
  scene.add(rimLight);

  const magicPointLight = new THREE.PointLight(0x88ffd2, 1.2, 16);
  magicPointLight.position.set(0, 2.5, 0);
  scene.add(magicPointLight);

  // --- Ground (Magical Forest Floor) ---
  const groundGeo = new THREE.PlaneGeometry(240, 240, 48, 48);
  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const dist = Math.hypot(x, y);
    if (dist > 6) {
      const h = (Math.sin(x * 0.08) * Math.cos(y * 0.08) * 1.6) + (Math.sin(x * 0.22 + y * 0.15) * 0.35);
      posAttr.setZ(i, h);
    }
  }
  groundGeo.computeVertexNormals();

  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x1c3d2a,
    roughness: 0.92,
    metalness: 0.04,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Glowing Runic Circle under Floryn
  const ringGeo = new THREE.RingGeometry(1.7, 2.05, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x76ffd1,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
  });
  const magicRing = new THREE.Mesh(ringGeo, ringMat);
  magicRing.rotation.x = -Math.PI / 2;
  magicRing.position.y = 0.04;
  scene.add(magicRing);

  // --- Forest Elements (Trees, Rocks, Glowing Mushrooms) ---
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.95 });
  const leafColors = [0x1f5e3b, 0x287849, 0x174a2f, 0x338f58];
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x3d4b44, roughness: 0.9 });
  const mushCapMat = new THREE.MeshStandardMaterial({
    color: 0x7effe0,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.9,
    roughness: 0.4,
  });

  function createTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const trunkH = 3.2 + Math.random() * 2.2;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.34 * scale, trunkH, 7), trunkMat);
    trunk.position.y = trunkH / 2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const tiers = 3;
    for (let i = 0; i < tiers; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: leafColors[Math.floor(Math.random() * leafColors.length)],
        roughness: 0.85,
        flatShading: true,
      });
      const r = (2.1 - i * 0.45) * scale;
      const h = (2.5 - i * 0.25) * scale;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
      cone.position.y = trunkH + i * (1.25 * scale);
      cone.rotation.y = Math.random() * Math.PI;
      cone.castShadow = true;
      g.add(cone);
    }

    g.position.set(x, 0, z);
    scene.add(g);
  }

  for (let i = 0; i < 65; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 8.5 + Math.random() * 52;
    createTree(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.85 + Math.random() * 1.1);
  }

  for (let i = 0; i < 24; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 5.5 + Math.random() * 28;
    const s = 0.5 + Math.random() * 1.1;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
    rock.position.set(Math.cos(angle) * radius, s * 0.35, Math.sin(angle) * radius);
    rock.scale.set(1.2, 0.7, 1.0);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.receiveShadow = true;
    rock.castShadow = true;
    scene.add(rock);
  }

  for (let i = 0; i < 32; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 3.2 + Math.random() * 18;
    const mush = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.32, 6), new THREE.MeshStandardMaterial({ color: 0xe2fff5 }));
    stem.position.y = 0.16;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mushCapMat);
    cap.position.y = 0.28;
    mush.add(stem, cap);
    mush.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    const sc = 0.7 + Math.random() * 1.1;
    mush.scale.setScalar(sc);
    scene.add(mush);
  }

  // --- Fireflies (Ambient Floating Particles) ---
  const fireflyCount = 160;
  const ffGeo = new THREE.BufferGeometry();
  const ffPositions = new Float32Array(fireflyCount * 3);
  const ffBaseY = new Float32Array(fireflyCount);
  const ffPhase = new Float32Array(fireflyCount);
  for (let i = 0; i < fireflyCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2 + Math.random() * 28;
    ffPositions[i * 3] = Math.cos(a) * r;
    ffBaseY[i] = 0.6 + Math.random() * 6.5;
    ffPositions[i * 3 + 1] = ffBaseY[i];
    ffPositions[i * 3 + 2] = Math.sin(a) * r;
    ffPhase[i] = Math.random() * Math.PI * 2;
  }
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  const ffMat = new THREE.PointsMaterial({
    color: 0xb8ff8f,
    size: 0.18,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(ffGeo, ffMat);
  scene.add(fireflies);

  // --- Flower Petal Burst Particles (For Spin & Bloom) ---
  const petals = [];
  const petalGeo = new THREE.CircleGeometry(0.11, 5);
  const petalColors = [0xffa3d1, 0xffd1e8, 0x99ffe6, 0xffe49e];

  function spawnBloomBurst(origin) {
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: petalColors[i % petalColors.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(petalGeo, mat);
      mesh.position.copy(origin);
      mesh.position.y += 1.0 + (Math.random() - 0.5) * 0.8;
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.04 + Math.random() * 0.09;
      scene.add(mesh);
      petals.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 0.04 + Math.random() * 0.06, Math.sin(angle) * speed),
        rot: new THREE.Vector3(Math.random() * 0.15, Math.random() * 0.15, Math.random() * 0.15),
        life: 1.0,
      });
    }
  }

  // --- Stylized Orbiting Spirit Pet (Dew-inspired) ---
  const petGroup = new THREE.Group();
  const petBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x9be7ff, emissive: 0x3b82f6, emissiveIntensity: 0.55, roughness: 0.25 })
  );
  petGroup.add(petBody);

  const earGeo = new THREE.ConeGeometry(0.09, 0.28, 6);
  const earMat = new THREE.MeshStandardMaterial({ color: 0xcff5ff, emissive: 0x60a5fa, emissiveIntensity: 0.4 });
  const earL = new THREE.Mesh(earGeo, earMat);
  earL.position.set(-0.14, 0.28, 0);
  earL.rotation.z = 0.35;
  const earR = new THREE.Mesh(earGeo, earMat);
  earR.position.set(0.14, 0.28, 0);
  earR.rotation.z = -0.35;
  petGroup.add(earL, earR);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.4, 0.025, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.7 })
  );
  halo.rotation.x = Math.PI / 2;
  petGroup.add(halo);

  petGroup.visible = false;
  scene.add(petGroup);

  // --- Audio Engine (Web Audio API) ---
  let audioCtx = null;
  let masterGain = null;
  let currentVolume = 0.5;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = currentVolume;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playChime(freqs = [523.25, 659.25, 783.99], duration = 0.45) {
    ensureAudio();
    if (!audioCtx || !masterGain || currentVolume <= 0) return;
    const now = audioCtx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      g.gain.setValueAtTime(0.0001, now + idx * 0.06);
      g.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.06 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + duration);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + duration + 0.05);
    });
  }

  // --- Character Loading (Floryn character.glb) ---
  let model = null;
  let mixer = null;
  let baseHoverY = 0.7;
  let isSpinning = false;
  let spinRemaining = 0;
  let orbitPetActive = false;
  let floatBoostActive = false;

  const loader = new THREE.GLTFLoader();

    function setupModel(gltf) {
    if (model) scene.remove(model);
    model = gltf.scene;

    // ၁။ ဖိုင်ထဲမှာ တွဲပါနေတဲ့ သဲကန္တာရ နောက်ခံ/အခုံးကြီးတွေကို အရင်ဖျောက်မယ်
    const hiddenNames = ['bg', 'back', 'sky', 'env', 'ground', 'floor', 'plane', 'stage', 'dome', 'desert', 'scene', 'wall'];
    const meshes = [];
    model.traverse((n) => {
      if (n.isMesh) meshes.push(n);
    });

    meshes.forEach((n) => {
      const name = (n.name || '').toLowerCase();
      const matName = (n.material && n.material.name ? n.material.name : '').toLowerCase();

      // နာမည်ထဲမှာ background နဲ့ဆိုင်တာပါရင် ဖျောက်မယ်
      const isBgByName = hiddenNames.some((k) => name.includes(k) || matName.includes(k));
      if (isBgByName) {
        n.visible = false;
        return;
      }

      // 3D နောက်ခံအခုံးကြီးလို အရမ်းကျယ်နေတဲ့ mesh ကိုပါ စစ်ပြီး ဖျောက်မယ်
      n.geometry.computeBoundingBox();
      const b = n.geometry.boundingBox;
      if (b) {
        const s = new THREE.Vector3();
        b.getSize(s);
        const maxSide = Math.max(s.x, s.z);
        if (maxSide > 10 && s.y < maxSide * 1.2) {
          n.visible = false;
          return;
        }
      }

      n.castShadow = true;
      n.receiveShadow = true;
    });

    // ၂။ မပျောက်တဲ့ Floryn ရဲ့ အရွယ်အစားကိုပဲ တွက်ပြီး Scale ချိန်မယ်
    const box = new THREE.Box3();
    model.traverse((n) => {
      if (n.isMesh && n.visible) {
        box.expandByObject(n);
      }
    });

    if (!box.isEmpty()) {
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 2.6 / maxDim;
      model.scale.setScalar(scale);

      const scaledBox = new THREE.Box3();
      model.traverse((n) => {
        if (n.isMesh && n.visible) scaledBox.expandByObject(n);
      });
      const center = scaledBox.getCenter(new THREE.Vector3());
      model.position.set(-center.x, baseHoverY - scaledBox.min.y, -center.z);
    }

    scene.add(model);

    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(model);
      mixer.clipAction(gltf.animations[0]).play();
    }
    setStatus('Floryn Ready ✨', 2500);
  } 
  }

  loader.load(
    'character.glb',
    setupModel,
    (xhr) => {
      if (xhr.total > 0) {
        setStatus(`Loading Floryn: ${Math.round((xhr.loaded / xhr.total) * 100)}%`);
      }
    },
    () => {
      setStatus('Repo ထဲ character.glb မတွေ့ပါ — ဘယ်ဘက်အပေါ် "Load .glb" ကို နှိပ်ပြီး ရွေးတင်ပါ။');
    }
  );

  document.getElementById('file-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setStatus('Loading local .glb...');
    loader.load(URL.createObjectURL(file), setupModel, undefined, () => {
      setStatus('ဖိုင်ဖွင့်မရပါ၊ .glb ဖိုင်အစစ် ဟုတ်မဟုတ် စစ်ပါ။');
    });
  });

  // --- Feature Buttons ---
  const btnSpin = document.getElementById('btn-spin');
  const btnPet = document.getElementById('btn-pet');
  const btnFloat = document.getElementById('btn-float');

  btnSpin.addEventListener('click', () => {
    playChime([587.33, 739.99, 880, 1174.66], 0.55);
    isSpinning = true;
    spinRemaining = Math.PI * 2;
    const origin = model ? model.position : new THREE.Vector3(0, baseHoverY, 0);
    spawnBloomBurst(origin);
    btnSpin.classList.add('active');
    setTimeout(() => btnSpin.classList.remove('active'), 900);
  });

  btnPet.addEventListener('click', () => {
    orbitPetActive = !orbitPetActive;
    petGroup.visible = orbitPetActive;
    btnPet.classList.toggle('active', orbitPetActive);
    playChime(orbitPetActive ? [523.25, 783.99] : [392, 329.63], 0.35);
  });

  btnFloat.addEventListener('click', () => {
    floatBoostActive = !floatBoostActive;
    btnFloat.classList.toggle('active', floatBoostActive);
    playChime(floatBoostActive ? [659.25, 987.77] : [493.88, 392], 0.4);
  });

  // --- Settings Panel ---
  const settingsToggle = document.getElementById('settings-toggle');
  const settingsPanel = document.getElementById('settings-panel');
  const gfxSelect = document.getElementById('gfx-select');
  const volSlider = document.getElementById('vol-slider');
  const volText = document.getElementById('vol-text');

  settingsToggle.addEventListener('click', () => settingsPanel.classList.toggle('open'));

  gfxSelect.addEventListener('change', (e) => {
    const mode = e.target.value;
    if (mode === 'low') {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
      sunLight.castShadow = false;
      renderer.toneMappingExposure = 1.0;
      ffMat.size = 0.12;
      scene.fog.density = 0.032;
    } else if (mode === 'medium') {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
      renderer.toneMappingExposure = 1.15;
      ffMat.size = 0.18;
      scene.fog.density = 0.022;
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
      renderer.toneMappingExposure = 1.3;
      ffMat.size = 0.25;
      scene.fog.density = 0.016;
    }
    scene.traverse((n) => {
      if (n.isMesh && n.material) n.material.needsUpdate = true;
    });
  });

  volSlider.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    volText.textContent = `${v}%`;
    currentVolume = v / 100;
    if (masterGain) masterGain.gain.value = currentVolume;
  });

  // --- Camera Touch / Drag Orbit ---
  let isDragging = false, prevX = 0, prevY = 0;
  window.addEventListener('touchstart', (e) => {
    if (e.target.closest('#top-bar') || e.target.closest('#controls') || e.target.closest('#settings-panel')) return;
    isDragging = true;
    prevX = e.touches[0].clientX;
    prevY = e.touches[0].clientY;
  });
  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - prevX;
    const dy = e.touches[0].clientY - prevY;
    camAngle -= dx * 0.008;
    camPitch = Math.max(-0.08, Math.min(0.85, camPitch + dy * 0.005));
    prevX = e.touches[0].clientX;
    prevY = e.touches[0].clientY;
  });
  window.addEventListener('touchend', () => (isDragging = false));

  // --- Animation Loop ---
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const t = clock.elapsedTime;

    if (mixer) mixer.update(delta);

    const targetHover = floatBoostActive ? 1.85 : 0.7;
    baseHoverY = THREE.MathUtils.lerp(baseHoverY, targetHover, 0.05);
    const bob = Math.sin(t * (floatBoostActive ? 2.6 : 1.7)) * (floatBoostActive ? 0.24 : 0.14);

    if (model) {
      model.position.y = baseHoverY + bob;
      if (isSpinning) {
        const step = delta * 5.2;
        model.rotation.y += Math.min(step, spinRemaining);
        spinRemaining -= step;
        if (spinRemaining <= 0) {
          isSpinning = false;
          spinRemaining = 0;
        }
      }
      magicPointLight.position.set(model.position.x, model.position.y + 1.4, model.position.z);
      magicPointLight.intensity = floatBoostActive ? 2.2 : 1.2;
    }

    // Magic ring pulse
    magicRing.rotation.z = t * 0.3;
    ringMat.opacity = 0.4 + Math.sin(t * 2.5) * 0.2;

    // Orbiting Spirit Pet
    if (orbitPetActive) {
      const center = model ? model.position : new THREE.Vector3(0, baseHoverY, 0);
      const orbitR = 1.65;
      petGroup.position.set(
        center.x + Math.cos(t * 1.9) * orbitR,
        center.y + 1.2 + Math.sin(t * 3.1) * 0.25,
        center.z + Math.sin(t * 1.9) * orbitR
      );
      petGroup.rotation.y = -t * 1.9;
    }

    // Animate Fireflies
    const arr = ffGeo.attributes.position.array;
    const speedMul = floatBoostActive ? 1.9 : 1.0;
    for (let i = 0; i < fireflyCount; i++) {
      arr[i * 3 + 1] = ffBaseY[i] + Math.sin(t * speedMul + ffPhase[i]) * 0.65;
    }
    ffGeo.attributes.position.needsUpdate = true;

    // Animate Flower Petals
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.mesh.position.add(p.vel);
      p.vel.y -= 0.0012;
      p.mesh.rotation.x += p.rot.x;
      p.mesh.rotation.y += p.rot.y;
      p.mesh.rotation.z += p.rot.z;
      p.life -= delta * 0.55;
      p.mesh.material.opacity = Math.max(0, p.life);
      if (p.life <= 0) {
        scene.remove(p.mesh);
        p.mesh.material.dispose();
        petals.splice(i, 1);
      }
    }

    // Camera Follow
    const lookY = (model ? model.position.y : baseHoverY) + 1.0;
    camera.position.set(
      Math.sin(camAngle) * Math.cos(camPitch) * camDist,
      lookY + Math.sin(camPitch) * camDist,
      Math.cos(camAngle) * Math.cos(camPitch) * camDist
    );
    camera.lookAt(0, lookY, 0);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
