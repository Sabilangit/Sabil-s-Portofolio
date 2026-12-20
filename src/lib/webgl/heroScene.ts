import * as THREE from 'three';

export interface WebGLController {
	setScroll(progress: number): void;
	dispose(): void;
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
	const pmrem = new THREE.PMREMGenerator(renderer);
	const envScene = new THREE.Scene();
	envScene.background = new THREE.Color('#dfe4f5');

	const panels: Array<{ pos: [number, number, number]; scale: [number, number, number]; color: string; intensity?: number }> = [
		{ pos: [0, 8, 2], scale: [14, 0.2, 8], color: '#ffffff' },
		{ pos: [-7, 2, 4], scale: [0.2, 8, 8], color: '#eef2ff' },
		{ pos: [8, 3, 2], scale: [0.2, 9, 8], color: '#586cff' },
		{ pos: [0, -7, 0], scale: [16, 0.2, 16], color: '#b7bfde' },
		{ pos: [0, 1, -8], scale: [12, 7, 0.2], color: '#cfd7f7' }
	];

	for (const p of panels) {
		const geo = new THREE.BoxGeometry(1, 1, 1);
		const mat = new THREE.MeshBasicMaterial({ color: p.color });
		const mesh = new THREE.Mesh(geo, mat);
		mesh.position.set(...p.pos);
		mesh.scale.set(...p.scale);
		envScene.add(mesh);
	}

	const rt = pmrem.fromScene(envScene, 0.04);
	pmrem.dispose();
	envScene.traverse((obj) => {
		if (obj instanceof THREE.Mesh) {
			obj.geometry.dispose();
			if (obj.material instanceof THREE.Material) obj.material.dispose();
		}
	});
	return rt.texture;
}

function createSculptCross(material: THREE.Material, armLength = 1.05, radius = 0.26): THREE.Group {
	const group = new THREE.Group();
	const barGeo = new THREE.CapsuleGeometry(radius, armLength, 14, 24);

	const a = new THREE.Mesh(barGeo, material);
	const b = new THREE.Mesh(barGeo, material);
	b.rotation.z = Math.PI / 2;
	const c = new THREE.Mesh(barGeo, material);
	c.rotation.x = Math.PI / 2;

	group.add(a, b, c);
	return group;
}

export function mountHeroScene(container: HTMLElement, onReady?: () => void): WebGLController | null {
	let renderer: THREE.WebGLRenderer;
	try {
		renderer = new THREE.WebGLRenderer({
			antialias: true,
			alpha: false,
			powerPreference: 'high-performance'
		});
	} catch {
		return null;
	}

	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.12;
	renderer.domElement.style.display = 'block';
	renderer.domElement.style.width = '100%';
	renderer.domElement.style.height = '100%';
	container.appendChild(renderer.domElement);

	const scene = new THREE.Scene();
	scene.background = new THREE.Color('#dfe3f2');
	scene.fog = new THREE.Fog('#dfe3f2', 11, 22);

	const envMap = createStudioEnvironment(renderer);
	scene.environment = envMap;

	const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
	camera.position.set(0, 0, 10.2);

	// Studio Lighting
	const hemi = new THREE.HemisphereLight('#ffffff', '#94a0c4', 1.1);
	scene.add(hemi);

	const key = new THREE.DirectionalLight('#ffffff', 2.0);
	key.position.set(6, 7, 8);
	scene.add(key);

	const rimBlue = new THREE.DirectionalLight('#1a2ffb', 2.4);
	rimBlue.position.set(-7, -3, 5);
	scene.add(rimBlue);

	const rimCool = new THREE.PointLight('#6a7bff', 12, 22, 1.8);
	rimCool.position.set(5, -4, 4);
	scene.add(rimCool);

	// Signature Lusion materials
	const matWhite = new THREE.MeshPhysicalMaterial({
		color: '#f7f8ff',
		roughness: 0.14,
		metalness: 0.04,
		clearcoat: 1.0,
		clearcoatRoughness: 0.08
	});

	const matBlack = new THREE.MeshPhysicalMaterial({
		color: '#181a22',
		roughness: 0.38,
		metalness: 0.28,
		clearcoat: 0.35,
		clearcoatRoughness: 0.35
	});

	const matCobalt = new THREE.MeshPhysicalMaterial({
		color: '#1a2ffb',
		emissive: '#07128a',
		emissiveIntensity: 0.22,
		roughness: 0.18,
		metalness: 0.16,
		clearcoat: 0.95,
		clearcoatRoughness: 0.12
	});

	const cluster = new THREE.Group();
	scene.add(cluster);

	interface Piece {
		obj: THREE.Object3D;
		base: THREE.Vector3;
		rotSpeed: THREE.Vector3;
		phase: number;
		amp: number;
	}

	const specs: Array<{
		kind: 'cross' | 'torus' | 'pill';
		mat: THREE.Material;
		pos: [number, number, number];
		rot: [number, number, number];
		scale: number;
		speed: [number, number, number];
		phase: number;
		amp: number;
	}> = [
		// Hero central cobalt cross
		{ kind: 'cross', mat: matCobalt, pos: [-0.25, 0.12, 0.5], rot: [0.42, 0.6, 0.2], scale: 1.38, speed: [0.0022, 0.0031, 0.0012], phase: 0.0, amp: 0.16 },
		// Glossy white cross upper right
		{ kind: 'cross', mat: matWhite, pos: [2.55, 0.95, -0.45], rot: [-0.5, 0.3, 0.6], scale: 1.08, speed: [0.0018, -0.0026, 0.0015], phase: 1.3, amp: 0.2 },
		// Matte obsidian cross lower left
		{ kind: 'cross', mat: matBlack, pos: [-2.85, -0.75, -0.3], rot: [0.65, -0.4, 0.1], scale: 1.15, speed: [-0.002, 0.0024, 0.001], phase: 2.2, amp: 0.18 },
		// White sculptural ring lower right
		{ kind: 'torus', mat: matWhite, pos: [2.1, -1.2, 0.8], rot: [0.7, -0.5, 0.2], scale: 0.72, speed: [0.0026, 0.0019, -0.002], phase: 3.1, amp: 0.15 },
		// Black pill floating upper left
		{ kind: 'pill', mat: matBlack, pos: [-2.15, 1.35, -1.1], rot: [0.3, 0.8, 1.05], scale: 0.86, speed: [0.0016, 0.0029, 0.0018], phase: 4.1, amp: 0.22 },
		// Cobalt mini cross deep right
		{ kind: 'cross', mat: matCobalt, pos: [4.2, -0.15, -2.0], rot: [0.2, 0.9, -0.3], scale: 0.76, speed: [-0.0024, 0.0017, 0.0022], phase: 0.7, amp: 0.14 },
		// White capsule far left
		{ kind: 'pill', mat: matWhite, pos: [-4.25, 0.4, -1.9], rot: [0.9, 0.2, 0.4], scale: 0.82, speed: [0.002, -0.0015, 0.0024], phase: 5.0, amp: 0.19 },
		// Cobalt torus deep center-top
		{ kind: 'torus', mat: matCobalt, pos: [0.7, 2.05, -2.4], rot: [0.9, 0.4, -0.4], scale: 0.65, speed: [0.0022, 0.0028, 0.001], phase: 1.9, amp: 0.12 },
		// Obsidian small cross bottom center
		{ kind: 'cross', mat: matBlack, pos: [-0.7, -1.95, -1.5], rot: [0.1, 1.2, 0.4], scale: 0.68, speed: [0.0025, -0.0021, 0.0016], phase: 3.8, amp: 0.14 }
	];

	const torusGeo = new THREE.TorusGeometry(0.88, 0.29, 28, 64);
	const pillGeo = new THREE.CapsuleGeometry(0.32, 1.05, 16, 28);

	const pieces: Piece[] = specs.map((s) => {
		let obj: THREE.Object3D;
		if (s.kind === 'cross') obj = createSculptCross(s.mat);
		else if (s.kind === 'torus') obj = new THREE.Mesh(torusGeo, s.mat);
		else obj = new THREE.Mesh(pillGeo, s.mat);
		obj.position.set(...s.pos);
		obj.rotation.set(...s.rot);
		obj.scale.setScalar(s.scale);
		cluster.add(obj);
		return {
			obj,
			base: new THREE.Vector3(...s.pos),
			rotSpeed: new THREE.Vector3(...s.speed),
			phase: s.phase,
			amp: s.amp
		};
	});

	// Subtle soft background particles
	const pCount = 90;
	const pPositions = new Float32Array(pCount * 3);
	for (let i = 0; i < pCount; i++) {
		pPositions[i * 3] = (Math.random() - 0.5) * 14;
		pPositions[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
		pPositions[i * 3 + 2] = -2 - Math.random() * 6;
	}
	const pGeo = new THREE.BufferGeometry();
	pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
	const pMat = new THREE.PointsMaterial({
		color: '#1a2ffb',
		size: 0.06,
		transparent: true,
		opacity: 0.35
	});
	const particles = new THREE.Points(pGeo, pMat);
	scene.add(particles);

	const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
	let scrollProgress = 0;
	let boost = 0;
	let visible = true;
	let raf = 0;
	let readyCalled = false;

	const resize = () => {
		const w = Math.max(container.clientWidth, 1);
		const h = Math.max(container.clientHeight, 1);
		camera.aspect = w / h;
		camera.position.z = w < 640 ? 12.6 : 9.8;
		camera.updateProjectionMatrix();
		renderer.setSize(w, h, false);
	};
	resize();

	const onPointerMove = (event: PointerEvent) => {
		const rect = container.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		pointer.tx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
		pointer.ty = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
	};

	const onPointerDown = () => {
		boost = 1.0;
	};

	const ro = new ResizeObserver(resize);
	ro.observe(container);

	const io = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible && !raf) raf = requestAnimationFrame(animate);
	});
	io.observe(container);

	window.addEventListener('pointermove', onPointerMove, { passive: true });
	container.addEventListener('pointerdown', onPointerDown, { passive: true });

	const clock = new THREE.Clock();

	const animate = () => {
		if (!visible) {
			raf = 0;
			return;
		}
		const t = clock.getElapsedTime();

		pointer.x += (pointer.tx - pointer.x) * 0.055;
		pointer.y += (pointer.ty - pointer.y) * 0.055;
		boost *= 0.94;

		cluster.rotation.y = pointer.x * 0.28 + scrollProgress * 0.55;
		cluster.rotation.x = -pointer.y * 0.16 + scrollProgress * 0.2;
		cluster.position.y = scrollProgress * 0.85;
		camera.position.z = (container.clientWidth < 640 ? 12.6 : 9.8) + scrollProgress * 1.4;

		const mult = 1 + boost * 5.2;
		for (const p of pieces) {
			p.obj.rotation.x += p.rotSpeed.x * mult;
			p.obj.rotation.y += p.rotSpeed.y * mult;
			p.obj.rotation.z += p.rotSpeed.z * mult;
			p.obj.position.y = p.base.y + Math.sin(t * 0.85 + p.phase) * p.amp;
			p.obj.position.x = p.base.x + Math.cos(t * 0.65 + p.phase) * (p.amp * 0.45);
		}

		particles.rotation.y = t * 0.02 + pointer.x * 0.08;
		renderer.render(scene, camera);

		if (!readyCalled) {
			readyCalled = true;
			onReady?.();
		}
		raf = requestAnimationFrame(animate);
	};

	raf = requestAnimationFrame(animate);

	return {
		setScroll(progress: number) {
			scrollProgress = Math.max(0, Math.min(1, progress));
		},
		dispose() {
			if (raf) cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			window.removeEventListener('pointermove', onPointerMove);
			container.removeEventListener('pointerdown', onPointerDown);
			scene.traverse((obj) => {
				if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
					obj.geometry.dispose();
					if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
					else obj.material.dispose();
				}
			});
			envMap.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		}
	};
}
