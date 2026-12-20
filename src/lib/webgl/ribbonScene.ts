import * as THREE from 'three';
import type { WebGLController } from './heroScene';

export function mountRibbonScene(container: HTMLElement): WebGLController | null {
	let renderer: THREE.WebGLRenderer;
	try {
		renderer = new THREE.WebGLRenderer({
			antialias: true,
			alpha: true,
			powerPreference: 'high-performance'
		});
	} catch {
		return null;
	}

	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
	renderer.setClearColor(0x000000, 0);
	renderer.domElement.style.display = 'block';
	renderer.domElement.style.width = '100%';
	renderer.domElement.style.height = '100%';
	container.appendChild(renderer.domElement);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
	camera.position.set(0, 0, 7.2);

	const ambient = new THREE.AmbientLight('#dfe6ff', 1.2);
	scene.add(ambient);
	const key = new THREE.DirectionalLight('#ffffff', 2.1);
	key.position.set(5, 6, 6);
	scene.add(key);
	const rim = new THREE.DirectionalLight('#7e94ff', 1.8);
	rim.position.set(-6, -3, 4);
	scene.add(rim);

	const mat = new THREE.MeshPhysicalMaterial({
		color: '#1a2ffb',
		emissive: '#07148f',
		emissiveIntensity: 0.25,
		roughness: 0.22,
		metalness: 0.12,
		clearcoat: 0.9,
		clearcoatRoughness: 0.14
	});

	const pts: THREE.Vector3[] = [];
	const segments = 9;
	for (let i = 0; i < segments; i++) {
		const x = -7.5 + (i / (segments - 1)) * 15;
		const y = Math.sin(i * 0.9) * 1.45;
		const z = Math.cos(i * 0.8) * 1.1;
		pts.push(new THREE.Vector3(x, y, z));
	}

	let curve = new THREE.CatmullRomCurve3(pts);
	let tubeGeo = new THREE.TubeGeometry(curve, 120, 0.24, 18, false);
	const ribbon = new THREE.Mesh(tubeGeo, mat);
	scene.add(ribbon);

	let scrollProgress = 0.5;
	let visible = false;
	let raf = 0;

	const resize = () => {
		const w = Math.max(container.clientWidth, 1);
		const h = Math.max(container.clientHeight, 1);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		renderer.setSize(w, h, false);
	};
	resize();

	const ro = new ResizeObserver(resize);
	ro.observe(container);

	const io = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible && !raf) raf = requestAnimationFrame(animate);
	});
	io.observe(container);

	const clock = new THREE.Clock();

	const animate = () => {
		if (!visible) {
			raf = 0;
			return;
		}
		const t = clock.getElapsedTime();
		ribbon.rotation.z = (scrollProgress - 0.5) * 0.18 + Math.sin(t * 0.45) * 0.03;
		ribbon.rotation.x = Math.sin(t * 0.55) * 0.16 + (scrollProgress - 0.5) * 0.35;
		ribbon.position.y = Math.cos(t * 0.4) * 0.18 + (0.5 - scrollProgress) * 0.9;
		ribbon.position.x = (scrollProgress - 0.5) * -0.8;
		renderer.render(scene, camera);
		raf = requestAnimationFrame(animate);
	};

	return {
		setScroll(progress: number) {
			scrollProgress = Math.max(0, Math.min(1, progress));
		},
		dispose() {
			if (raf) cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			tubeGeo.dispose();
			mat.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		}
	};
}
