import type * as THREE_NS from 'three';
import {
	buildCabinet,
	buildInspectionDesk,
	buildLaptop3D,
	buildSculptedHand,
	buildSmartphone3D,
	type DeviceRig,
	type SculptedHandRig,
	type ShelfVisual,
	type ThreeLib
} from './models';

export interface StudioProjectInput {
	index: string;
	name: string;
	imageUrl: string;
	kind: 'laptop' | 'phone';
}

export interface StudioState {
	hovered: number | null;
	hoveredDeskDevice: boolean;
	active: number | null;
	zoomed: boolean;
	busy: boolean;
	phase: 'idle' | 'returning' | 'picking' | 'placing';
}

export interface StudioController {
	setHoveredShelf: (index: number | null) => void;
	selectShelf: (index: number | null) => void;
	setZoomed: (zoomed: boolean) => void;
	resetInspection: () => void;
	setDarkMode: (dark: boolean) => void;
	dispose: () => void;
}

type Segment = {
	duration: number;
	kind: 'hand' | 'carry' | 'return' | 'lid';
	deviceIdx?: number;
	from: THREE_NS.Vector3;
	ctrl: THREE_NS.Vector3;
	to: THREE_NS.Vector3;
	gripFrom: number;
	gripTo: number;
	handRotFrom?: [number, number, number];
	handRotTo?: [number, number, number];
	devRotFrom?: THREE_NS.Euler;
	devRotTo?: THREE_NS.Euler;
	lidFrom?: number;
	lidTo?: number;
	ease?: 'inOut' | 'out';
	onDone?: () => void;
};

function easeInOutCubic(t: number) {
	return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number) {
	return 1 - Math.pow(1 - t, 3);
}

function quadBezier(
	out: THREE_NS.Vector3,
	p0: THREE_NS.Vector3,
	p1: THREE_NS.Vector3,
	p2: THREE_NS.Vector3,
	t: number
) {
	const inv = 1 - t;
	out.set(
		inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
		inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
		inv * inv * p0.z + 2 * inv * t * p1.z + t * t * p2.z
	);
	return out;
}

export async function mountStudio3D(
	container: HTMLElement,
	items: readonly StudioProjectInput[],
	options: {
		dark: boolean;
		reducedMotion: boolean;
		onStateChange: (state: StudioState) => void;
	}
): Promise<StudioController> {
	const THREE: ThreeLib = await import('three');

	let disposed = false;
	let isVisible = true;
	let isDark = options.dark;

	const scene = new THREE.Scene();
	const bgLight = new THREE.Color(0xeef3fa);
	const bgDark = new THREE.Color(0x0d1527);
	scene.background = isDark ? bgDark.clone() : bgLight.clone();

	const camera = new THREE.PerspectiveCamera(34, 16 / 10, 0.1, 40);

	const renderer = new THREE.WebGLRenderer({
		antialias: true,
		alpha: false,
		powerPreference: 'high-performance'
	});
	// Full Retina DPR (up to 2.5) for ultra-sharp HD text when zoomed into device screens
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.domElement.style.width = '100%';
	renderer.domElement.style.height = '100%';
	renderer.domElement.style.display = 'block';
	renderer.domElement.style.touchAction = 'pan-y';
	container.appendChild(renderer.domElement);

	// Studio Lighting Rig
	const hemiLight = new THREE.HemisphereLight(0xf8fbff, 0x1e2d4f, isDark ? 0.78 : 1.16);
	scene.add(hemiLight);

	const keyLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.55 : 1.72);
	keyLight.position.set(3.8, 6.2, 5.2);
	keyLight.castShadow = true;
	keyLight.shadow.mapSize.set(1024, 1024);
	keyLight.shadow.camera.near = 1;
	keyLight.shadow.camera.far = 16;
	keyLight.shadow.camera.left = -4.5;
	keyLight.shadow.camera.right = 4.5;
	keyLight.shadow.camera.top = 4.5;
	keyLight.shadow.camera.bottom = -3;
	keyLight.shadow.bias = -0.0008;
	scene.add(keyLight);

	const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.72);
	rimLight.position.set(-4.5, 3.6, -2.5);
	scene.add(rimLight);

	const deskSpot = new THREE.PointLight(0x93c5fd, 0.9, 5.5, 1.5);
	deskSpot.position.set(1.65, 2.1, 0.45);
	scene.add(deskSpot);

	// Studio Floor Shadow Catcher
	const floorMat = new THREE.ShadowMaterial({ opacity: isDark ? 0.36 : 0.15 });
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), floorMat);
	floor.rotation.x = -Math.PI / 2;
	floor.position.y = 0;
	floor.receiveShadow = true;
	scene.add(floor);

	// Build Cabinet, Inspection Desk, and Stylized Sculpted Designer Hand
	const cabinet = buildCabinet(
		THREE,
		items.map((p) => ({ index: p.index, name: p.name }))
	);
	scene.add(cabinet.group);

	const desk = buildInspectionDesk(THREE);
	scene.add(desk.group);

	const hand: SculptedHandRig = buildSculptedHand(THREE);
	scene.add(hand.root);

	// Load Crisp HD Screen Textures (max anisotropy + sharp linear filtering, zero mip blur!)
	const loader = new THREE.TextureLoader();
	const maxAniso = renderer.capabilities.getMaxAnisotropy();
	const devices: DeviceRig[] = [];

	items.forEach((item, idx) => {
		const tex = loader.load(item.imageUrl);
		tex.colorSpace = THREE.SRGBColorSpace;
		tex.anisotropy = maxAniso;
		tex.generateMipmaps = false;
		tex.minFilter = THREE.LinearFilter;
		tex.magFilter = THREE.LinearFilter;

		const bay = cabinet.shelves[idx]?.bayPosition ?? new THREE.Vector3(-1.68, 1, 0);
		let rig: DeviceRig;
		if (item.kind === 'laptop') {
			rig = buildLaptop3D(THREE, tex, idx, bay, desk.padWorld);
		} else {
			const frameHex = idx === 1 ? 0x1e3a5f : 0x334155;
			rig = buildSmartphone3D(THREE, tex, idx, bay, desk.padWorld, frameHex);
		}
		scene.add(rig.root);
		devices.push(rig);
	});

	// Real-World Clearance Constants (strictly front of cabinet!)
	const CLEAR_FRONT_Z = cabinet.cabinetFrontZ + 0.72; // 100% outside cabinet front edge
	const HAND_OFFSTAGE = new THREE.Vector3(3.65, 1.58, 3.15);
	const HAND_OFFSTAGE_ROT: [number, number, number] = [-0.12, -0.35, 0.08];

	// State
	let hoveredShelf: number | null = null;
	let hoveredDeskDevice = false;
	let activeShelf: number | null = null;
	let zoomed = false;
	let queuedTarget: number | null | undefined = undefined;
	let phase: StudioState['phase'] = 'idle';

	const currentHandPos = HAND_OFFSTAGE.clone();
	let currentHandRot: [number, number, number] = [...HAND_OFFSTAGE_ROT];
	let currentGrip = 0.2;

	// Camera Smooth Framing (Studio Overview <-> Straight-on HD Screen Zoom)
	const studioCamPos = new THREE.Vector3(0.3, 2.7, 5.95);
	const studioCamTarget = new THREE.Vector3(-0.14, 1.32, 0.05);
	const camPosCurrent = studioCamPos.clone();
	const camTargetCurrent = studioCamTarget.clone();
	const zoomCamPos = new THREE.Vector3();
	const zoomCamTarget = new THREE.Vector3();

	// Inspection drag-orbit on active desk device (disabled cleanly while zoomed)
	let inspectYaw = 0;
	let inspectPitch = 0;
	let targetInspectYaw = 0;
	let targetInspectPitch = 0;
	let isDragging = false;
	let dragMoved = false;
	let dragStartX = 0;
	let dragStartY = 0;

	const queue: Segment[] = [];
	let activeSegment: Segment | null = null;
	let segElapsed = 0;

	const emitState = () => {
		options.onStateChange({
			hovered: hoveredShelf,
			hoveredDeskDevice,
			active: activeShelf,
			zoomed,
			busy: activeSegment !== null || queue.length > 0,
			phase
		});
	};

	const computeStudioCamera = () => {
		const w = Math.max(1, container.clientWidth);
		const h = Math.max(1, container.clientHeight);
		const aspect = w / h;
		camera.aspect = aspect;
		if (aspect < 1.05) {
			studioCamPos.set(0.15, 3.55, 8.1);
			studioCamTarget.set(-0.14, 1.26, 0.05);
		} else if (aspect < 1.38) {
			studioCamPos.set(0.24, 3.0, 6.75);
			studioCamTarget.set(-0.14, 1.32, 0.05);
		} else {
			studioCamPos.set(0.3, 2.7, 5.95);
			studioCamTarget.set(-0.14, 1.32, 0.05);
		}
		camera.updateProjectionMatrix();
		renderer.setSize(w, h, false);
	};

	/**
	 * Strictly Collision-Free Real-World Return Sequence:
	 * 1. Close laptop lid FIRST (if laptop) while resting flat on desk.
	 * 2. Hand enters from open front-right, grips device on desk.
	 * 3. Lifts straight up off desk, arcs in open front air (Z >= CLEAR_FRONT_Z) to exact shelf height Y.
	 * 4. Slides strictly horizontally (-Z) straight into open shelf bay without touching shelf ceiling/floor.
	 * 5. Releases and withdraws horizontally straight out (+Z) before exiting offstage!
	 */
	const enqueueReturn = (devIdx: number, willPickAnother: boolean) => {
		const dev = devices[devIdx];
		const deskGrip = dev.deskPos.clone().add(dev.gripOffset);
		const deskLiftGrip = deskGrip.clone().add(new THREE.Vector3(0, 0.36, 0.25));
		const shelfInGrip = dev.shelfPos.clone().add(dev.gripOffset);
		const shelfFrontGrip = new THREE.Vector3(shelfInGrip.x, shelfInGrip.y, CLEAR_FRONT_Z);
		const arcMid = new THREE.Vector3(
			(deskLiftGrip.x + shelfFrontGrip.x) * 0.5,
			Math.max(deskLiftGrip.y, shelfFrontGrip.y) + 0.42,
			CLEAR_FRONT_Z + 0.42
		);

		// 1. If laptop, close lid cleanly before picking up!
		if (dev.lidPivot) {
			queue.push({
				duration: 0.3,
				kind: 'lid',
				deviceIdx: devIdx,
				from: currentHandPos.clone(),
				ctrl: currentHandPos.clone(),
				to: currentHandPos.clone(),
				gripFrom: currentGrip,
				gripTo: currentGrip,
				handRotFrom: [...currentHandRot],
				handRotTo: [...currentHandRot],
				lidFrom: dev.lidPivot.rotation.x,
				lidTo: 1.48
			});
		}

		// 2. Hand enters from open front-right above desk
		const approachDesk = deskGrip.clone().add(new THREE.Vector3(0.18, 0.26, 0.45));
		queue.push({
			duration: 0.34,
			kind: 'hand',
			from: currentHandPos.clone(),
			ctrl: currentHandPos.clone().lerp(approachDesk, 0.5).add(new THREE.Vector3(0, 0.2, 0.2)),
			to: approachDesk,
			gripFrom: 0.2,
			gripTo: 0.15,
			handRotFrom: [...HAND_OFFSTAGE_ROT],
			handRotTo: [-0.14, -0.18, 0.04]
		});

		// 3. Lower onto grip edge & curl fingers firmly
		queue.push({
			duration: 0.2,
			kind: 'hand',
			from: approachDesk,
			ctrl: approachDesk.clone().lerp(deskGrip, 0.5),
			to: deskGrip,
			gripFrom: 0.15,
			gripTo: 1,
			handRotFrom: [-0.14, -0.18, 0.04],
			handRotTo: [-0.08, -0.15, 0.02]
		});

		// 4. Lift cleanly straight up off desk surface (zero scraping!)
		queue.push({
			duration: 0.22,
			kind: 'return',
			deviceIdx: devIdx,
			from: deskGrip,
			ctrl: deskGrip.clone().lerp(deskLiftGrip, 0.5),
			to: deskLiftGrip,
			gripFrom: 1,
			gripTo: 1,
			handRotFrom: [-0.08, -0.15, 0.02],
			handRotTo: [-0.05, -0.05, 0],
			devRotFrom: dev.root.rotation.clone(),
			devRotTo: dev.shelfRot.clone()
		});

		// 5. Carry in open front air (Z >= CLEAR_FRONT_Z) directly in front of target shelf bay Y
		queue.push({
			duration: 0.58,
			kind: 'return',
			deviceIdx: devIdx,
			from: deskLiftGrip,
			ctrl: arcMid,
			to: shelfFrontGrip,
			gripFrom: 1,
			gripTo: 1,
			handRotFrom: [-0.05, -0.05, 0],
			handRotTo: [0, 0.12, 0],
			devRotFrom: dev.shelfRot.clone(),
			devRotTo: dev.shelfRot.clone()
		});

		// 6. Slide strictly horizontally straight into open shelf bay (ZERO vertical motion inside cabinet!)
		queue.push({
			duration: 0.32,
			kind: 'return',
			deviceIdx: devIdx,
			from: shelfFrontGrip,
			ctrl: shelfFrontGrip.clone().lerp(shelfInGrip, 0.5),
			to: shelfInGrip,
			gripFrom: 1,
			gripTo: 1,
			handRotFrom: [0, 0.12, 0],
			handRotTo: [0, 0.1, 0],
			devRotFrom: dev.shelfRot.clone(),
			devRotTo: dev.shelfRot.clone(),
			ease: 'out',
			onDone: () => {
				dev.root.position.copy(dev.shelfPos);
				dev.root.rotation.copy(dev.shelfRot);
				if (dev.lidPivot) dev.lidPivot.rotation.x = 1.48;
				activeShelf = null;
			}
		});

		// 7. Release fingers & withdraw strictly horizontally straight out of shelf bay!
		const withdrawPos = new THREE.Vector3(shelfInGrip.x, shelfInGrip.y, CLEAR_FRONT_Z + 0.15);
		queue.push({
			duration: 0.24,
			kind: 'hand',
			from: shelfInGrip,
			ctrl: shelfInGrip.clone().lerp(withdrawPos, 0.5),
			to: withdrawPos,
			gripFrom: 1,
			gripTo: 0.18,
			handRotFrom: [0, 0.1, 0],
			handRotTo: [-0.06, 0.08, 0]
		});

		if (!willPickAnother) {
			queue.push({
				duration: 0.42,
				kind: 'hand',
				from: withdrawPos,
				ctrl: withdrawPos.clone().lerp(HAND_OFFSTAGE, 0.5).add(new THREE.Vector3(0, 0.22, 0.3)),
				to: HAND_OFFSTAGE.clone(),
				gripFrom: 0.18,
				gripTo: 0.2,
				handRotFrom: [-0.06, 0.08, 0],
				handRotTo: [...HAND_OFFSTAGE_ROT]
			});
		}
	};

	/**
	 * Strictly Collision-Free Real-World Pick & Place Sequence:
	 * 1. Hand approaches open front of target shelf bay (Z = CLEAR_FRONT_Z + 0.15).
	 * 2. Reaches strictly horizontally (-Z) into bay at exact shelf Y, grasps device.
	 * 3. Pulls device strictly horizontally (+Z) completely clear of cabinet before lifting!
	 * 4. Carries in graceful gravity-weighted arc over desk, lowers straight onto desk pad.
	 * 5. Releases hand, glides offstage, and opens laptop lid cleanly on the desk!
	 */
	const enqueuePickAndPlace = (
		devIdx: number,
		startPos: THREE_NS.Vector3,
		startRot: [number, number, number]
	) => {
		const dev = devices[devIdx];
		const shelfInGrip = dev.root.position.clone().add(dev.gripOffset);
		const shelfFrontGrip = new THREE.Vector3(shelfInGrip.x, shelfInGrip.y, CLEAR_FRONT_Z + 0.12);
		const shelfClearGrip = new THREE.Vector3(shelfInGrip.x, shelfInGrip.y, CLEAR_FRONT_Z);
		const deskGrip = dev.deskPos.clone().add(dev.gripOffset);
		const deskHoverGrip = deskGrip.clone().add(new THREE.Vector3(0, 0.28, 0.12));
		const arcMid = new THREE.Vector3(
			(shelfClearGrip.x + deskHoverGrip.x) * 0.5,
			Math.max(shelfClearGrip.y, deskHoverGrip.y) + 0.44,
			CLEAR_FRONT_Z + 0.42
		);

		// 1. Approach straight in front of target shelf bay in open air
		queue.push({
			duration: 0.36,
			kind: 'hand',
			from: startPos.clone(),
			ctrl: startPos.clone().lerp(shelfFrontGrip, 0.5).add(new THREE.Vector3(0, 0.12, 0.35)),
			to: shelfFrontGrip,
			gripFrom: 0.2,
			gripTo: 0.15,
			handRotFrom: [...startRot],
			handRotTo: [0, 0.1, 0]
		});

		// 2. Reach strictly horizontally (-Z) into open shelf bay & grasp
		queue.push({
			duration: 0.24,
			kind: 'hand',
			from: shelfFrontGrip,
			ctrl: shelfFrontGrip.clone().lerp(shelfInGrip, 0.5),
			to: shelfInGrip,
			gripFrom: 0.15,
			gripTo: 1,
			handRotFrom: [0, 0.1, 0],
			handRotTo: [0, 0.1, 0]
		});

		// 3. Pull device strictly horizontally (+Z) straight out until 100% clear of cabinet!
		queue.push({
			duration: 0.32,
			kind: 'carry',
			deviceIdx: devIdx,
			from: shelfInGrip,
			ctrl: shelfInGrip.clone().lerp(shelfClearGrip, 0.5),
			to: shelfClearGrip,
			gripFrom: 1,
			gripTo: 1,
			handRotFrom: [0, 0.1, 0],
			handRotTo: [0, 0.08, 0],
			devRotFrom: dev.shelfRot.clone(),
			devRotTo: dev.shelfRot.clone()
		});

		// 4. Carry in open air in smooth arc to hover directly above Inspection Desk
		queue.push({
			duration: 0.62,
			kind: 'carry',
			deviceIdx: devIdx,
			from: shelfClearGrip,
			ctrl: arcMid,
			to: deskHoverGrip,
			gripFrom: 1,
			gripTo: 1,
			handRotFrom: [0, 0.08, 0],
			handRotTo: [-0.08, -0.14, 0.02],
			devRotFrom: dev.shelfRot.clone(),
			devRotTo: dev.deskRot.clone()
		});

		// 5. Lower straight down gently onto desk pad (real-world gravity contact!)
		queue.push({
			duration: 0.22,
			kind: 'carry',
			deviceIdx: devIdx,
			from: deskHoverGrip,
			ctrl: deskHoverGrip.clone().lerp(deskGrip, 0.5),
			to: deskGrip,
			gripFrom: 1,
			gripTo: 1,
			handRotFrom: [-0.08, -0.14, 0.02],
			handRotTo: [-0.1, -0.16, 0.02],
			devRotFrom: dev.deskRot.clone(),
			devRotTo: dev.deskRot.clone(),
			ease: 'out',
			onDone: () => {
				dev.root.position.copy(dev.deskPos);
				dev.root.rotation.copy(dev.deskRot);
				activeShelf = devIdx;
				targetInspectYaw = 0;
				targetInspectPitch = 0;
				inspectYaw = 0;
				inspectPitch = 0;
			}
		});

		// 6. Release fingers & gracefully exit offstage while laptop lid unfolds cleanly!
		const exitLift = deskGrip.clone().add(new THREE.Vector3(0.45, 0.35, 0.55));
		queue.push({
			duration: 0.46,
			kind: 'hand',
			deviceIdx: dev.lidPivot ? devIdx : undefined,
			from: deskGrip,
			ctrl: exitLift,
			to: HAND_OFFSTAGE.clone(),
			gripFrom: 1,
			gripTo: 0.2,
			handRotFrom: [-0.1, -0.16, 0.02],
			handRotTo: [...HAND_OFFSTAGE_ROT],
			lidFrom: dev.lidPivot ? 1.48 : undefined,
			lidTo: dev.lidPivot ? -0.16 : undefined,
			onDone: () => {
				if (dev.lidPivot) dev.lidPivot.rotation.x = -0.16;
			}
		});
	};

	const setZoomedInternal = (next: boolean) => {
		const target = next && activeShelf !== null;
		if (zoomed === target) return;
		zoomed = target;
		if (zoomed) {
			// Reset device orbit straight so camera aligns dead-on HD with the OLED screen
			targetInspectYaw = 0;
			targetInspectPitch = 0;
		}
		emitState();
	};

	const startSelection = (nextIndex: number | null) => {
		// Always zoom back out cleanly when switching or returning a device
		if (zoomed) {
			zoomed = false;
		}

		if (options.reducedMotion) {
			if (activeShelf !== null) {
				const prev = devices[activeShelf];
				prev.root.position.copy(prev.shelfPos);
				prev.root.rotation.copy(prev.shelfRot);
				if (prev.lidPivot) prev.lidPivot.rotation.x = 1.48;
			}
			activeShelf = nextIndex;
			if (nextIndex !== null) {
				const dev = devices[nextIndex];
				dev.root.position.copy(dev.deskPos);
				dev.root.rotation.copy(dev.deskRot);
				if (dev.lidPivot) dev.lidPivot.rotation.x = -0.16;
			}
			targetInspectYaw = 0;
			targetInspectPitch = 0;
			inspectYaw = 0;
			inspectPitch = 0;
			phase = 'idle';
			emitState();
			return;
		}

		if (activeSegment !== null || queue.length > 0) {
			queuedTarget = nextIndex;
			return;
		}

		if (nextIndex === activeShelf) return;

		targetInspectYaw = 0;
		targetInspectPitch = 0;

		if (activeShelf !== null) {
			phase = 'returning';
			enqueueReturn(activeShelf, nextIndex !== null);
			if (nextIndex !== null) {
				const lastSeg = queue[queue.length - 1];
				enqueuePickAndPlace(nextIndex, lastSeg.to, lastSeg.handRotTo ?? [0, 0.08, 0]);
			}
		} else if (nextIndex !== null) {
			phase = 'picking';
			enqueuePickAndPlace(nextIndex, currentHandPos, currentHandRot);
		}

		emitState();
	};

	// Raycasting (Shelves + Active Desk Device Click-to-Zoom!)
	const raycaster = new THREE.Raycaster();
	const pointerNdc = new THREE.Vector2();
	const shelfHitMeshes = cabinet.shelves.map((s: ShelfVisual) => s.hitMesh);

	const updatePointerNdc = (ev: PointerEvent) => {
		const rect = renderer.domElement.getBoundingClientRect();
		pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
		pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
		raycaster.setFromCamera(pointerNdc, camera);
	};

	const hitActiveDeskDevice = (): boolean => {
		if (activeShelf === null || activeSegment !== null || queue.length > 0) return false;
		const dev = devices[activeShelf];
		return raycaster.intersectObjects(dev.hitMeshes, false).length > 0;
	};

	const hitShelfIndex = (): number | null => {
		if (zoomed) return null;
		const hits = raycaster.intersectObjects(shelfHitMeshes, false);
		if (hits.length > 0) {
			const idx = hits[0].object.userData?.shelfIndex;
			if (typeof idx === 'number') return idx;
		}
		return null;
	};

	const onPointerMove = (ev: PointerEvent) => {
		if (isDragging && activeShelf !== null && !zoomed) {
			const dx = ev.clientX - dragStartX;
			const dy = ev.clientY - dragStartY;
			if (Math.hypot(dx, dy) > 4) dragMoved = true;
			targetInspectYaw = Math.max(-1.15, Math.min(1.15, targetInspectYaw + dx * 0.0085));
			targetInspectPitch = Math.max(-0.22, Math.min(0.22, targetInspectPitch + dy * 0.0045));
			dragStartX = ev.clientX;
			dragStartY = ev.clientY;
			return;
		}

		updatePointerNdc(ev);
		const onDeskDev = hitActiveDeskDevice();
		const onShelf = onDeskDev ? null : hitShelfIndex();

		let changed = false;
		if (onShelf !== hoveredShelf) {
			hoveredShelf = onShelf;
			changed = true;
		}
		if (onDeskDev !== hoveredDeskDevice) {
			hoveredDeskDevice = onDeskDev;
			changed = true;
		}
		if (changed) emitState();

		if (zoomed) {
			renderer.domElement.style.cursor = 'zoom-out';
		} else if (onDeskDev) {
			renderer.domElement.style.cursor = 'zoom-in';
		} else if (onShelf !== null) {
			renderer.domElement.style.cursor = 'pointer';
		} else if (activeShelf !== null) {
			renderer.domElement.style.cursor = 'grab';
		} else {
			renderer.domElement.style.cursor = 'default';
		}
	};

	const onPointerDown = (ev: PointerEvent) => {
		if (ev.button !== 0) return;
		updatePointerNdc(ev);
		dragMoved = false;
		if (!zoomed && activeShelf !== null && hitShelfIndex() === null) {
			isDragging = true;
			dragStartX = ev.clientX;
			dragStartY = ev.clientY;
		}
	};

	const onPointerUp = (ev: PointerEvent) => {
		const wasDragging = isDragging;
		isDragging = false;
		if (wasDragging && dragMoved) return;

		// Only handle direct clicks on the WebGL canvas (never overlaid HUD/nav buttons)
		if (ev.target !== renderer.domElement) return;

		updatePointerNdc(ev);

		// If currently zoomed in, clicking zooms cleanly back out!
		if (zoomed) {
			setZoomedInternal(false);
			return;
		}

		// Clicking the active laptop/smartphone on the desk zooms straight in HD!
		if (hitActiveDeskDevice()) {
			setZoomedInternal(true);
			return;
		}

		// Clicking a cabinet shelf picks/returns that project!
		const hit = hitShelfIndex();
		if (hit !== null) {
			startSelection(hit === activeShelf ? null : hit);
		}
	};

	const onPointerLeave = () => {
		isDragging = false;
		if (hoveredShelf !== null || hoveredDeskDevice) {
			hoveredShelf = null;
			hoveredDeskDevice = false;
			emitState();
		}
	};

	const onDoubleClick = () => {
		if (activeShelf !== null && !zoomed) {
			targetInspectYaw = 0;
			targetInspectPitch = 0;
		}
	};

	const onKeyDown = (ev: KeyboardEvent) => {
		if (ev.key === 'Escape' && zoomed) {
			setZoomedInternal(false);
		}
	};

	renderer.domElement.addEventListener('pointermove', onPointerMove);
	renderer.domElement.addEventListener('pointerdown', onPointerDown);
	window.addEventListener('pointerup', onPointerUp);
	renderer.domElement.addEventListener('pointerleave', onPointerLeave);
	renderer.domElement.addEventListener('dblclick', onDoubleClick);
	window.addEventListener('keydown', onKeyDown);

	const ro = new ResizeObserver(computeStudioCamera);
	ro.observe(container);
	computeStudioCamera();
	camPosCurrent.copy(studioCamPos);
	camTargetCurrent.copy(studioCamTarget);
	camera.position.copy(camPosCurrent);
	camera.lookAt(camTargetCurrent);

	const io = new IntersectionObserver(
		(entries) => {
			isVisible = entries[0]?.isIntersecting ?? true;
		},
		{ rootMargin: '120px' }
	);
	io.observe(container);

	// 60fps Studio Render Loop
	let rafId = 0;
	let lastTime = performance.now();
	const tmpPos = new THREE.Vector3();

	const tickFrame = (now: number) => {
		if (disposed) return;
		rafId = requestAnimationFrame(tickFrame);
		if (!isVisible) {
			lastTime = now;
			return;
		}

		const dt = Math.min(0.05, (now - lastTime) / 1000);
		lastTime = now;

		// 1. Advance active collision-free choreography segment
		if (!activeSegment && queue.length > 0) {
			activeSegment = queue.shift() ?? null;
			segElapsed = 0;
			if (activeSegment) {
				if (activeSegment.kind === 'return' || activeSegment.kind === 'lid') phase = 'returning';
				else if (activeSegment.kind === 'carry') phase = 'placing';
				else phase = 'picking';
				emitState();
			}
		}

		if (activeSegment) {
			segElapsed += dt;
			const rawT = Math.min(1, segElapsed / activeSegment.duration);
			const t = activeSegment.ease === 'out' ? easeOutCubic(rawT) : easeInOutCubic(rawT);

			quadBezier(currentHandPos, activeSegment.from, activeSegment.ctrl, activeSegment.to, t);
			currentGrip = activeSegment.gripFrom + (activeSegment.gripTo - activeSegment.gripFrom) * t;

			if (activeSegment.handRotFrom && activeSegment.handRotTo) {
				currentHandRot = [
					activeSegment.handRotFrom[0] +
						(activeSegment.handRotTo[0] - activeSegment.handRotFrom[0]) * t,
					activeSegment.handRotFrom[1] +
						(activeSegment.handRotTo[1] - activeSegment.handRotFrom[1]) * t,
					activeSegment.handRotFrom[2] +
						(activeSegment.handRotTo[2] - activeSegment.handRotFrom[2]) * t
				];
			}

			if (activeSegment.deviceIdx !== undefined) {
				const dev = devices[activeSegment.deviceIdx];

				if (activeSegment.kind === 'carry' || activeSegment.kind === 'return') {
					dev.root.position.copy(currentHandPos).sub(dev.gripOffset);
					if (activeSegment.devRotFrom && activeSegment.devRotTo) {
						dev.root.rotation.set(
							activeSegment.devRotFrom.x +
								(activeSegment.devRotTo.x - activeSegment.devRotFrom.x) * t,
							activeSegment.devRotFrom.y +
								(activeSegment.devRotTo.y - activeSegment.devRotFrom.y) * t,
							activeSegment.devRotFrom.z +
								(activeSegment.devRotTo.z - activeSegment.devRotFrom.z) * t
						);
					}
				}

				if (
					dev.lidPivot &&
					activeSegment.lidFrom !== undefined &&
					activeSegment.lidTo !== undefined
				) {
					dev.lidPivot.rotation.x =
						activeSegment.lidFrom + (activeSegment.lidTo - activeSegment.lidFrom) * t;
				}
			}

			if (rawT >= 1) {
				activeSegment.onDone?.();
				activeSegment = null;
				if (queue.length === 0) {
					phase = 'idle';
					emitState();
					if (queuedTarget !== undefined) {
						const next = queuedTarget;
						queuedTarget = undefined;
						startSelection(next);
					}
				}
			}
		} else {
			currentHandPos.lerp(HAND_OFFSTAGE, Math.min(1, dt * 6));
			currentGrip = THREE.MathUtils.lerp(currentGrip, 0.2, dt * 6);
		}

		// Smoothly scale curator white glove in/out as it enters/exits offstage
		const handDistOff = currentHandPos.distanceTo(HAND_OFFSTAGE);
		const gloveScale = Math.max(0.001, Math.min(1, handDistOff / 1.1));
		hand.root.visible = handDistOff > 0.08;
		hand.root.scale.setScalar(gloveScale);
		hand.setPose(currentHandPos, currentHandRot[0], currentHandRot[1], currentHandRot[2]);
		hand.setGrip(currentGrip);

		// 2. Shelf Hover Peek (real horizontal slide along shelf, zero wall/ceiling clipping!)
		const carryingIdx =
			activeSegment && (activeSegment.kind === 'carry' || activeSegment.kind === 'return')
				? activeSegment.deviceIdx
				: undefined;

		cabinet.shelves.forEach((shelf, idx) => {
			const isHov = hoveredShelf === idx;
			const isAct = activeShelf === idx;
			shelf.ledMat.emissiveIntensity = THREE.MathUtils.lerp(
				shelf.ledMat.emissiveIntensity,
				isAct ? 1.5 : isHov ? 1.35 : 0.35,
				dt * 8
			);

			const dev = devices[idx];
			if (carryingIdx === idx) return;

			if (isAct) {
				inspectYaw = THREE.MathUtils.lerp(inspectYaw, targetInspectYaw, Math.min(1, dt * 10));
				inspectPitch = THREE.MathUtils.lerp(inspectPitch, targetInspectPitch, Math.min(1, dt * 10));
				dev.root.position.lerp(dev.deskPos, Math.min(1, dt * 9));
				dev.root.rotation.x = THREE.MathUtils.lerp(
					dev.root.rotation.x,
					dev.deskRot.x + inspectPitch,
					Math.min(1, dt * 10)
				);
				dev.root.rotation.y = THREE.MathUtils.lerp(
					dev.root.rotation.y,
					dev.deskRot.y + inspectYaw,
					Math.min(1, dt * 10)
				);
			} else {
				// Pure horizontal slide forward on hover (stays 100% flush on shelf board!)
				const peekZ = isHov ? 0.38 : 0;
				const targetPos = tmpPos.copy(dev.shelfPos);
				targetPos.z += peekZ;
				dev.root.position.lerp(targetPos, Math.min(1, dt * 8));
				dev.root.rotation.y = THREE.MathUtils.lerp(
					dev.root.rotation.y,
					dev.shelfRot.y,
					Math.min(1, dt * 8)
				);
				// Laptop cracks lid slightly ONLY once front has slid out
				if (dev.lidPivot && activeSegment?.deviceIdx !== idx) {
					const targetLid = isHov ? 1.16 : 1.48;
					dev.lidPivot.rotation.x = THREE.MathUtils.lerp(
						dev.lidPivot.rotation.x,
						targetLid,
						Math.min(1, dt * 7)
					);
				}
			}
		});

		// 3. Smooth Camera Transition: Studio Overview <-> Straight-on HD Screen Zoom!
		if (zoomed && activeShelf !== null) {
			const dev = devices[activeShelf];
			dev.getScreenFocus(THREE, zoomCamTarget, zoomCamPos, camera.aspect);
			camPosCurrent.lerp(zoomCamPos, Math.min(1, dt * 7.5));
			camTargetCurrent.lerp(zoomCamTarget, Math.min(1, dt * 7.5));
		} else {
			camPosCurrent.lerp(studioCamPos, Math.min(1, dt * 6.5));
			camTargetCurrent.lerp(studioCamTarget, Math.min(1, dt * 6.5));
		}
		camera.position.copy(camPosCurrent);
		camera.lookAt(camTargetCurrent);

		// Desk ring & lamp brighten when active
		const deskActive = activeShelf !== null;
		desk.ringMat.emissiveIntensity = THREE.MathUtils.lerp(
			desk.ringMat.emissiveIntensity,
			deskActive ? 1.4 : 0.35,
			dt * 6
		);
		deskSpot.intensity = THREE.MathUtils.lerp(deskSpot.intensity, deskActive ? 1.65 : 0.75, dt * 6);

		renderer.render(scene, camera);
	};

	rafId = requestAnimationFrame(tickFrame);

	return {
		setHoveredShelf(index) {
			if (hoveredShelf !== index) {
				hoveredShelf = index;
				emitState();
			}
		},
		selectShelf(index) {
			startSelection(index);
		},
		setZoomed(next) {
			setZoomedInternal(next);
		},
		resetInspection() {
			targetInspectYaw = 0;
			targetInspectPitch = 0;
		},
		setDarkMode(dark) {
			isDark = dark;
			scene.background = dark ? bgDark.clone() : bgLight.clone();
			hemiLight.intensity = dark ? 0.78 : 1.16;
			keyLight.intensity = dark ? 1.55 : 1.72;
			floorMat.opacity = dark ? 0.36 : 0.15;
		},
		dispose() {
			disposed = true;
			cancelAnimationFrame(rafId);
			ro.disconnect();
			io.disconnect();
			renderer.domElement.removeEventListener('pointermove', onPointerMove);
			renderer.domElement.removeEventListener('pointerdown', onPointerDown);
			window.removeEventListener('pointerup', onPointerUp);
			renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
			renderer.domElement.removeEventListener('dblclick', onDoubleClick);
			window.removeEventListener('keydown', onKeyDown);

			scene.traverse((obj) => {
				const mesh = obj as THREE_NS.Mesh;
				if (mesh.geometry) mesh.geometry.dispose();
				if (mesh.material) {
					const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
					for (const m of mats) {
						const matAny = m as { map?: THREE_NS.Texture | null };
						if (matAny.map) matAny.map.dispose();
						m.dispose();
					}
				}
			});
			renderer.dispose();
			renderer.domElement.remove();
		}
	};
}
