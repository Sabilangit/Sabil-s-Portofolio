import * as THREE from 'three';
import type { WebGLController } from './heroScene';

export function mountTunnelScene(container: HTMLElement): WebGLController | null {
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
	scene.fog = new THREE.Fog('#000000', 8, 28);

	const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 40);
	camera.position.set(0, 0, 4);

	const group = new THREE.Group();
	scene.add(group);

	// Glowing architectural tunnel rings in Electric Cobalt + cool ice-white
	const ringCount = 18;
	const rings: Array<{ mesh: THREE.Mesh; baseZ: number }> = [];
	const ringGeo = new THREE.TorusGeometry(4.2, 0.025, 10, 88);

	for (let i = 0; i < ringCount; i++) {
		const isCobalt = i % 3 === 0;
		const mat = new THREE.MeshBasicMaterial({
			color: isCobalt ? '#1a2ffb' : '#9aa6ff',
			transparent: true,
			opacity: isCobalt ? 0.58 : 0.16
		});
		const mesh = new THREE.Mesh(ringGeo, mat);
		const z = -i * 1.65;
		mesh.position.z = z;
		group.add(mesh);
		rings.push({ mesh, baseZ: z });
	}

	// Fine starfield particles rushing through the dark band
	const pCount = 260;
	const pPositions = new Float32Array(pCount * 3);
	const pColors = new Float32Array(pCount * 3);
	const cCobalt = new THREE.Color('#1a2ffb');
	const cWhite = new THREE.Color('#e6ebff');

	for (let i = 0; i < pCount; i++) {
		const angle = Math.random() * Math.PI * 2;
		const radius = 2.6 + Math.random() * 6.5;
		pPositions[i * 3] = Math.cos(angle) * radius;
		pPositions[i * 3 + 1] = Math.sin(angle) * radius;
		pPositions[i * 3 + 2] = 2 - Math.random() * 30;
		const col = i % 4 === 0 ? cCobalt : cWhite;
		pColors[i * 3] = col.r;
		pColors[i * 3 + 1] = col.g;
		pColors[i * 3 + 2] = col.b;
	}

	const pGeo = new THREE.BufferGeometry();
	pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
	pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
	const pMat = new THREE.PointsMaterial({
		size: 0.055,
		vertexColors: true,
		transparent: true,
		opacity: 0.72
	});
	const stars = new THREE.Points(pGeo, pMat);
	group.add(stars);

	let scrollProgress = 0;
	let pointer = { x: 0, y: 0, tx: 0, ty: 0 };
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

	const onPointerMove = (event: PointerEvent) => {
		pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
		pointer.ty = -((event.clientY / window.innerHeight) * 2 - 1);
	};

	const ro = new ResizeObserver(resize);
	ro.observe(container);
	const io = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible && !raf) raf = requestAnimationFrame(animate);
	});
	io.observe(container);
	window.addEventListener('pointermove', onPointerMove, { passive: true });

	const clock = new THREE.Clock();

	const animate = () => {
		if (!visible) {
			raf = 0;
			return;
		}
		const t = clock.getElapsedTime();
		pointer.x += (pointer.tx - pointer.x) * 0.05;
		pointer.y += (pointer.ty - pointer.y) * 0.05;

		group.rotation.x = -pointer.y * 0.08;
		group.rotation.y = pointer.x * 0.1;

		const totalLen = ringCount * 1.65;
		const travel = t * 1.35 + scrollProgress * 12;

		for (let i = 0; i < rings.length; i++) {
			const r = rings[i];
			let z = ((r.baseZ + travel) % totalLen);
			if (z > 3.5) z -= totalLen;
			r.mesh.position.z = z;
			r.mesh.rotation.z = t * 0.04 + i * 0.08;
		}

		stars.position.z = (travel * 0.85) % 10;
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
			window.removeEventListener('pointermove', onPointerMove);
			ringGeo.dispose();
			for (const r of rings) {
				if (r.mesh.material instanceof THREE.Material) r.mesh.material.dispose();
			}
			pGeo.dispose();
			pMat.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		}
	};
}
