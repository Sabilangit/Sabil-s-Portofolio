import type * as THREE_NS from 'three';

export type ThreeLib = typeof THREE_NS;

export interface ShelfVisual {
	index: number;
	bayPosition: THREE_NS.Vector3;
	cabinetFrontZ: number;
	ledMat: THREE_NS.MeshStandardMaterial;
	hitMesh: THREE_NS.Mesh;
}

export interface DeviceRig {
	index: number;
	kind: 'laptop' | 'phone';
	root: THREE_NS.Group;
	hitMeshes: THREE_NS.Object3D[];
	lidPivot?: THREE_NS.Group;
	screenMesh: THREE_NS.Mesh;
	/** Local point where the fingers grasp the front/top edge cleanly from +Z */
	gripOffset: THREE_NS.Vector3;
	/** World position flush on shelf board */
	shelfPos: THREE_NS.Vector3;
	shelfRot: THREE_NS.Euler;
	/** World position flush on inspection desk mat */
	deskPos: THREE_NS.Vector3;
	deskRot: THREE_NS.Euler;
	/** Local center of screen + normal direction for exact straight-on HD zoom */
	getScreenFocus: (
		THREE: ThreeLib,
		outCenter: THREE_NS.Vector3,
		outCamPos: THREE_NS.Vector3,
		aspect: number
	) => void;
}

export interface SculptedHandRig {
	root: THREE_NS.Group;
	/** Updates finger curl (0 = relaxed open, 1 = firm grasp) */
	setGrip: (amount: number) => void;
	/** Sets smooth hand world position & natural wrist pitch/yaw/roll */
	setPose: (pos: THREE_NS.Vector3, rotX: number, rotY: number, rotZ: number) => void;
}

function makeRoundedRectShape(THREE: ThreeLib, w: number, h: number, r: number) {
	const shape = new THREE.Shape();
	const x = -w / 2;
	const y = -h / 2;
	shape.moveTo(x + r, y);
	shape.lineTo(x + w - r, y);
	shape.quadraticCurveTo(x + w, y, x + w, y + r);
	shape.lineTo(x + w, y + h - r);
	shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	shape.lineTo(x + r, y + h);
	shape.quadraticCurveTo(x, y + h, x, y + h - r);
	shape.lineTo(x, y + r);
	shape.quadraticCurveTo(x, y, x + r, y);
	return shape;
}

function makeShelfBadgeTexture(THREE: ThreeLib, num: string, label: string) {
	const canvas = document.createElement('canvas');
	canvas.width = 512;
	canvas.height = 112;
	const ctx = canvas.getContext('2d');
	if (ctx) {
		ctx.fillStyle = '#0B1221';
		ctx.fillRect(0, 0, 512, 112);
		ctx.strokeStyle = 'rgba(96, 165, 250, 0.5)';
		ctx.lineWidth = 4;
		ctx.strokeRect(3, 3, 506, 106);

		ctx.fillStyle = '#60A5FA';
		ctx.font = '600 44px monospace';
		ctx.fillText(num, 28, 72);

		ctx.fillStyle = '#E8F0FF';
		ctx.font = '600 38px sans-serif';
		ctx.fillText(label.toUpperCase(), 118, 71);
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	return tex;
}

function makeDeskMatTexture(THREE: ThreeLib) {
	const canvas = document.createElement('canvas');
	canvas.width = 1024;
	canvas.height = 768;
	const ctx = canvas.getContext('2d');
	if (ctx) {
		ctx.fillStyle = '#0F1B35';
		ctx.fillRect(0, 0, 1024, 768);

		ctx.strokeStyle = 'rgba(147, 197, 253, 0.1)';
		ctx.lineWidth = 1.5;
		for (let x = 0; x <= 1024; x += 64) {
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, 768);
			ctx.stroke();
		}
		for (let y = 0; y <= 768; y += 64) {
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(1024, y);
			ctx.stroke();
		}

		ctx.strokeStyle = 'rgba(96, 165, 250, 0.34)';
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.arc(512, 384, 185, 0, Math.PI * 2);
		ctx.stroke();

		ctx.setLineDash([14, 14]);
		ctx.strokeStyle = 'rgba(147, 197, 253, 0.24)';
		ctx.beginPath();
		ctx.arc(512, 384, 245, 0, Math.PI * 2);
		ctx.stroke();
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	return tex;
}

export function buildCabinet(
	THREE: ThreeLib,
	shelfLabels: readonly { index: string; name: string }[]
) {
	const group = new THREE.Group();
	group.position.set(-1.68, 0, -0.22);

	const outerMat = new THREE.MeshStandardMaterial({
		color: 0x0f172a,
		roughness: 0.42,
		metalness: 0.24
	});
	const innerMat = new THREE.MeshStandardMaterial({
		color: 0x16233f,
		roughness: 0.56,
		metalness: 0.14
	});
	const shelfMat = new THREE.MeshStandardMaterial({
		color: 0xdce6f5,
		roughness: 0.36,
		metalness: 0.12
	});
	const trimMat = new THREE.MeshStandardMaterial({
		color: 0x1d4ed8,
		roughness: 0.32,
		metalness: 0.45
	});

	const W = 2.08;
	const H = 3.04;
	const D = 1.18;
	const T = 0.09;
	const cabinetFrontZ = group.position.z + D / 2;

	// Outer solid carcass (open front at +Z, solid back at -Z)
	const leftWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), outerMat);
	leftWall.position.set(-W / 2 + T / 2, H / 2, 0);
	leftWall.castShadow = true;
	leftWall.receiveShadow = true;
	group.add(leftWall);

	const rightWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), outerMat);
	rightWall.position.set(W / 2 - T / 2, H / 2, 0);
	rightWall.castShadow = true;
	rightWall.receiveShadow = true;
	group.add(rightWall);

	const topCap = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, T, D + 0.04), outerMat);
	topCap.position.set(0, H - T / 2, 0);
	topCap.castShadow = true;
	topCap.receiveShadow = true;
	group.add(topCap);

	const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, 0.12, D + 0.04), outerMat);
	basePlinth.position.set(0, 0.06, 0);
	basePlinth.castShadow = true;
	basePlinth.receiveShadow = true;
	group.add(basePlinth);

	const backPanel = new THREE.Mesh(new THREE.BoxGeometry(W - T * 2, H - T * 2, 0.06), innerMat);
	backPanel.position.set(0, H / 2, -D / 2 + 0.05);
	backPanel.receiveShadow = true;
	group.add(backPanel);

	const topTrim = new THREE.Mesh(new THREE.BoxGeometry(W - 0.18, 0.024, 0.03), trimMat);
	topTrim.position.set(0, H - 0.02, D / 2 + 0.015);
	group.add(topTrim);

	// 3 spacious shelf bays (0.88 clear interior height each)
	const shelfYs = [2.04, 1.1, 0.16];
	const boardH = 0.06;
	const shelves: ShelfVisual[] = [];

	shelfYs.forEach((sy, idx) => {
		const board = new THREE.Mesh(new THREE.BoxGeometry(W - T * 2, boardH, D - 0.1), shelfMat);
		board.position.set(0, sy, 0.02);
		board.castShadow = true;
		board.receiveShadow = true;
		group.add(board);

		const ledMat = new THREE.MeshStandardMaterial({
			color: 0x93c5fd,
			emissive: 0x3b82f6,
			emissiveIntensity: 0.45,
			roughness: 0.2
		});
		const ledBar = new THREE.Mesh(new THREE.BoxGeometry(W - 0.34, 0.022, 0.04), ledMat);
		ledBar.position.set(0, sy + 0.86, D / 2 - 0.14);
		group.add(ledBar);

		const meta = shelfLabels[idx] ?? { index: `0${idx + 1}`, name: 'Project' };
		const badgeTex = makeShelfBadgeTexture(THREE, meta.index, meta.name);
		const badgeMat = new THREE.MeshStandardMaterial({
			map: badgeTex,
			roughness: 0.35,
			metalness: 0.2
		});
		const badge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.11, 0.022), badgeMat);
		badge.position.set(-W / 2 + 0.44, sy, D / 2 - 0.018);
		group.add(badge);

		// Generous raycast hit volume for easy hover & click
		const hitGeo = new THREE.BoxGeometry(W - 0.12, 0.88, D + 0.18);
		const hitMat = new THREE.MeshBasicMaterial({ visible: false });
		const hitMesh = new THREE.Mesh(hitGeo, hitMat);
		hitMesh.position.set(0, sy + 0.44, 0.06);
		hitMesh.userData = { shelfIndex: idx };
		group.add(hitMesh);

		// Exact top surface of shelf board: sy + boardH / 2
		const bayWorld = new THREE.Vector3(
			group.position.x,
			sy + boardH / 2,
			group.position.z + 0.02
		);

		shelves.push({
			index: idx,
			bayPosition: bayWorld,
			cabinetFrontZ,
			ledMat,
			hitMesh
		});
	});

	return { group, shelves, cabinetFrontZ };
}

export function buildInspectionDesk(THREE: ThreeLib) {
	const group = new THREE.Group();
	group.position.set(1.26, 0, 0.22);

	const topMat = new THREE.MeshStandardMaterial({
		color: 0xeaf0f8,
		roughness: 0.38,
		metalness: 0.08
	});
	const legMat = new THREE.MeshStandardMaterial({
		color: 0x0f172a,
		roughness: 0.45,
		metalness: 0.32
	});
	const accentMat = new THREE.MeshStandardMaterial({
		color: 0x60a5fa,
		emissive: 0x2563eb,
		emissiveIntensity: 0.38,
		roughness: 0.25
	});

	const W = 2.74;
	const D = 1.92;
	const tableY = 0.62;
	const topH = 0.1;

	const tabletop = new THREE.Mesh(new THREE.BoxGeometry(W, topH, D), topMat);
	tabletop.position.set(0, tableY, 0);
	tabletop.castShadow = true;
	tabletop.receiveShadow = true;
	group.add(tabletop);

	const legPositions = [
		[-W / 2 + 0.16, -D / 2 + 0.16],
		[W / 2 - 0.16, -D / 2 + 0.16],
		[-W / 2 + 0.16, D / 2 - 0.16],
		[W / 2 - 0.16, D / 2 - 0.16]
	];
	for (const [lx, lz] of legPositions) {
		const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, tableY - 0.05, 16), legMat);
		leg.position.set(lx, (tableY - 0.05) / 2, lz);
		leg.castShadow = true;
		leg.receiveShadow = true;
		group.add(leg);
	}

	const matTex = makeDeskMatTexture(THREE);
	const matH = 0.014;
	const matY = tableY + topH / 2 + matH / 2;
	const matMesh = new THREE.Mesh(
		new THREE.BoxGeometry(W - 0.46, matH, D - 0.4),
		new THREE.MeshStandardMaterial({
			map: matTex,
			roughness: 0.68,
			metalness: 0.06
		})
	);
	matMesh.position.set(-0.08, matY, 0.04);
	matMesh.receiveShadow = true;
	group.add(matMesh);

	const ringGeo = new THREE.RingGeometry(0.68, 0.72, 48);
	const ringMat = new THREE.MeshStandardMaterial({
		color: 0x60a5fa,
		emissive: 0x1d4ed8,
		emissiveIntensity: 0.4,
		roughness: 0.2,
		side: THREE.DoubleSide
	});
	const ring = new THREE.Mesh(ringGeo, ringMat);
	ring.rotation.x = -Math.PI / 2;
	ring.position.set(-0.08, matY + matH / 2 + 0.002, 0.04);
	group.add(ring);

	// Architect Desk Lamp tucked safely at far back-right corner (never blocks zoom camera!)
	const lampGroup = new THREE.Group();
	lampGroup.position.set(W / 2 - 0.26, tableY + topH / 2, -D / 2 + 0.26);

	const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.045, 24), legMat);
	lampBase.position.y = 0.022;
	lampBase.castShadow = true;
	lampGroup.add(lampBase);

	const stem1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.78, 12), legMat);
	stem1.position.set(0, 0.4, 0);
	stem1.rotation.z = 0.12;
	stem1.castShadow = true;
	lampGroup.add(stem1);

	const stem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.6, 12), legMat);
	stem2.position.set(-0.22, 0.9, 0.06);
	stem2.rotation.z = 0.96;
	stem2.rotation.y = -0.3;
	stem2.castShadow = true;
	lampGroup.add(stem2);

	const lampHead = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.165, 0.15, 20), legMat);
	lampHead.position.set(-0.46, 1.0, 0.12);
	lampHead.rotation.z = 0.42;
	lampHead.castShadow = true;
	lampGroup.add(lampHead);

	const lampBulb = new THREE.Mesh(new THREE.CircleGeometry(0.125, 20), accentMat);
	lampBulb.position.set(-0.49, 0.93, 0.13);
	lampBulb.rotation.x = Math.PI / 2;
	lampBulb.rotation.y = 0.42;
	lampGroup.add(lampBulb);

	group.add(lampGroup);

	// Exact flush surface of desk mat
	const padWorld = new THREE.Vector3(
		group.position.x - 0.08,
		matY + matH / 2,
		group.position.z + 0.04
	);

	return { group, padWorld, ringMat, topMat };
}

export function buildLaptop3D(
	THREE: ThreeLib,
	screenTex: THREE_NS.Texture,
	index: number,
	shelfBay: THREE_NS.Vector3,
	deskPad: THREE_NS.Vector3
): DeviceRig {
	const root = new THREE.Group();

	const bodyMat = new THREE.MeshStandardMaterial({
		color: 0xdbe5f3,
		roughness: 0.28,
		metalness: 0.52
	});
	const darkDeckMat = new THREE.MeshStandardMaterial({
		color: 0x0f172a,
		roughness: 0.55,
		metalness: 0.2
	});
	const lidBackMat = new THREE.MeshStandardMaterial({
		color: 0x1e293b,
		roughness: 0.32,
		metalness: 0.55
	});

	const W = 1.4;
	const D = 0.92;
	const baseH = 0.044;

	const base = new THREE.Mesh(new THREE.BoxGeometry(W, baseH, D), bodyMat);
	base.position.y = baseH / 2;
	base.castShadow = true;
	base.receiveShadow = true;
	base.userData = { deviceIndex: index };
	root.add(base);

	const kb = new THREE.Mesh(new THREE.BoxGeometry(W - 0.22, 0.01, 0.42), darkDeckMat);
	kb.position.set(0, baseH + 0.004, -0.08);
	root.add(kb);

	const pad = new THREE.Mesh(
		new THREE.BoxGeometry(0.42, 0.006, 0.24),
		new THREE.MeshStandardMaterial({ color: 0xc2d0e4, roughness: 0.22, metalness: 0.4 })
	);
	pad.position.set(0, baseH + 0.003, 0.28);
	root.add(pad);

	const lidPivot = new THREE.Group();
	lidPivot.position.set(0, baseH, -D / 2 + 0.03);
	root.add(lidPivot);

	const screenW = W - 0.06;
	const screenH = screenW * (9 / 16);
	const lidH = screenH + 0.09;

	const lidShell = new THREE.Mesh(new THREE.BoxGeometry(W, lidH, 0.034), lidBackMat);
	lidShell.position.set(0, lidH / 2, 0);
	lidShell.castShadow = true;
	lidShell.userData = { deviceIndex: index };
	lidPivot.add(lidShell);

	const lidLogo = new THREE.Mesh(
		new THREE.BoxGeometry(0.16, 0.04, 0.006),
		new THREE.MeshStandardMaterial({
			color: 0x60a5fa,
			emissive: 0x1d4ed8,
			emissiveIntensity: 0.65
		})
	);
	lidLogo.position.set(0, lidH / 2, -0.02);
	lidPivot.add(lidLogo);

	// HD True-to-Pixel Retina OLED Display (toneMapped: false => zero ACES color washout!)
	const screenMat = new THREE.MeshBasicMaterial({
		map: screenTex,
		toneMapped: false
	});
	const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
	screenMesh.position.set(0, lidH / 2, 0.019);
	screenMesh.userData = { deviceIndex: index, isScreen: true };
	lidPivot.add(screenMesh);

	// Closed flat on shelf (real-world physics: laptop folds shut to fit in cabinet!)
	lidPivot.rotation.x = 1.48;

	const shelfPos = shelfBay.clone().add(new THREE.Vector3(0, 0.002, -0.02));
	const shelfRot = new THREE.Euler(0, 0, 0);
	const deskPos = deskPad.clone().add(new THREE.Vector3(0, 0.002, 0.06));
	const deskRot = new THREE.Euler(0, -0.18, 0);

	root.position.copy(shelfPos);
	root.rotation.copy(shelfRot);

	const getScreenFocus = (
		T: ThreeLib,
		outCenter: THREE_NS.Vector3,
		outCamPos: THREE_NS.Vector3,
		aspect: number
	) => {
		root.updateMatrixWorld(true);
		screenMesh.getWorldPosition(outCenter);
		const normal = new T.Vector3(0, 0, 1);
		normal.transformDirection(screenMesh.matrixWorld).normalize();
		// Compute exact camera distance so 16:9 HD screen fills ~82% of viewport cleanly
		const vFovRad = (34 * Math.PI) / 180;
		const distH = (screenH * 0.62) / Math.tan(vFovRad / 2);
		const distW = (screenW * 0.6) / (Math.tan(vFovRad / 2) * Math.max(0.7, aspect));
		const dist = Math.max(distH, distW);
		outCamPos.copy(outCenter).addScaledVector(normal, dist);
	};

	return {
		index,
		kind: 'laptop',
		root,
		hitMeshes: [base, lidShell, screenMesh],
		lidPivot,
		screenMesh,
		// Hand grasps the front aluminum lip cleanly from +Z!
		gripOffset: new THREE.Vector3(0, 0.06, D / 2 - 0.05),
		shelfPos,
		shelfRot,
		deskPos,
		deskRot,
		getScreenFocus
	};
}

export function buildSmartphone3D(
	THREE: ThreeLib,
	screenTex: THREE_NS.Texture,
	index: number,
	shelfBay: THREE_NS.Vector3,
	deskPad: THREE_NS.Vector3,
	frameHex: number
): DeviceRig {
	const root = new THREE.Group();

	const W = 1.26;
	const H = 0.72;
	const D = 0.064;

	const frameShape = makeRoundedRectShape(THREE, W, H, 0.085);
	const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
		depth: D,
		bevelEnabled: true,
		bevelThickness: 0.012,
		bevelSize: 0.012,
		bevelSegments: 3
	});
	frameGeo.center();

	const frameMat = new THREE.MeshStandardMaterial({
		color: frameHex,
		roughness: 0.28,
		metalness: 0.58
	});

	const phoneGroup = new THREE.Group();
	phoneGroup.position.set(0, H / 2 + 0.032, 0);
	root.add(phoneGroup);

	const body = new THREE.Mesh(frameGeo, frameMat);
	body.castShadow = true;
	body.receiveShadow = true;
	body.userData = { deviceIndex: index };
	phoneGroup.add(body);

	// HD True-to-Pixel 16:9 OLED Glass Screen (toneMapped: false => crystal HD clarity!)
	const screenW = W - 0.085;
	const screenH = screenW * (9 / 16);
	const screenMat = new THREE.MeshBasicMaterial({
		map: screenTex,
		toneMapped: false
	});
	const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
	screenMesh.position.set(0, 0, D / 2 + 0.015);
	screenMesh.userData = { deviceIndex: index, isScreen: true };
	phoneGroup.add(screenMesh);

	// Rear triple-lens camera island
	const camBump = new THREE.Mesh(
		new THREE.BoxGeometry(0.26, 0.26, 0.026),
		new THREE.MeshStandardMaterial({ color: 0x0b1221, roughness: 0.2, metalness: 0.7 })
	);
	camBump.position.set(-W / 2 + 0.25, H / 2 - 0.21, -D / 2 - 0.015);
	phoneGroup.add(camBump);

	const lensMat = new THREE.MeshStandardMaterial({
		color: 0x1d4ed8,
		emissive: 0x1e40af,
		emissiveIntensity: 0.35,
		roughness: 0.08,
		metalness: 0.9
	});
	for (const [lx, ly] of [
		[-0.055, 0.055],
		[0.055, 0.055],
		[-0.055, -0.055]
	]) {
		const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.016, 16), lensMat);
		lens.rotation.x = Math.PI / 2;
		lens.position.set(-W / 2 + 0.25 + lx, H / 2 - 0.21 + ly, -D / 2 - 0.03);
		phoneGroup.add(lens);
	}

	// Flush anodized cradle foot underneath
	const foot = new THREE.Mesh(
		new THREE.BoxGeometry(0.54, 0.032, 0.26),
		new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.35 })
	);
	foot.position.set(0, 0.016, -0.02);
	foot.castShadow = true;
	foot.userData = { deviceIndex: index };
	root.add(foot);

	phoneGroup.rotation.x = -0.16;

	const shelfPos = shelfBay.clone().add(new THREE.Vector3(0, 0.002, 0.02));
	const shelfRot = new THREE.Euler(0, 0, 0);
	const deskPos = deskPad.clone().add(new THREE.Vector3(0, 0.002, 0.05));
	const deskRot = new THREE.Euler(0, -0.2, 0);

	root.position.copy(shelfPos);
	root.rotation.copy(shelfRot);

	const getScreenFocus = (
		T: ThreeLib,
		outCenter: THREE_NS.Vector3,
		outCamPos: THREE_NS.Vector3,
		aspect: number
	) => {
		root.updateMatrixWorld(true);
		screenMesh.getWorldPosition(outCenter);
		const normal = new T.Vector3(0, 0, 1);
		normal.transformDirection(screenMesh.matrixWorld).normalize();
		const vFovRad = (34 * Math.PI) / 180;
		const distH = (screenH * 0.62) / Math.tan(vFovRad / 2);
		const distW = (screenW * 0.6) / (Math.tan(vFovRad / 2) * Math.max(0.7, aspect));
		const dist = Math.max(distH, distW);
		outCamPos.copy(outCenter).addScaledVector(normal, dist);
	};

	return {
		index,
		kind: 'phone',
		root,
		hitMeshes: [body, screenMesh, foot],
		screenMesh,
		// Hand grasps cleanly at the top-front edge from +Z!
		gripOffset: new THREE.Vector3(0, H * 0.88, 0.04),
		shelfPos,
		shelfRot,
		deskPos,
		deskRot,
		getScreenFocus
	};
}

/**
 * Archival Curator White Glove (museum-grade matte cotton-white glove with
 * slender 3-joint tapered fingers, subtle back-of-hand dorsal seam pintucks,
 * tailored short hem cuff with Coastal Navy piping & Cobalt stud).
 * Enters strictly from the OPEN FRONT (+Z) — zero cabinet/shelf clipping.
 */
export function buildSculptedHand(THREE: ThreeLib): SculptedHandRig {
	const root = new THREE.Group();

	// Crisp matte archival cotton-white glove material with soft fabric sheen
	const gloveMat = new THREE.MeshPhysicalMaterial({
		color: 0xfafcff,
		roughness: 0.72,
		metalness: 0.0,
		sheen: 0.55,
		sheenRoughness: 0.65,
		sheenColor: new THREE.Color(0xdce7ff)
	});

	// Delicate dorsal pintuck seam accent (classic luxury white glove detail)
	const seamMat = new THREE.MeshStandardMaterial({
		color: 0x94a3b8,
		roughness: 0.6,
		metalness: 0.1
	});

	// Short tailored cuff piping in Coastal Navy + Cobalt stud
	const pipingMat = new THREE.MeshStandardMaterial({
		color: 0x0f172a,
		roughness: 0.45,
		metalness: 0.18
	});
	const studMat = new THREE.MeshStandardMaterial({
		color: 0x1d4ed8,
		emissive: 0x1d4ed8,
		emissiveIntensity: 0.25,
		roughness: 0.22,
		metalness: 0.55
	});

	// Hand local space:
	// (0, 0, 0) = fingertip pinch point
	// -Z = forward toward device, +Z = back toward short tailored glove cuff
	const handBody = new THREE.Group();
	handBody.position.set(0, 0.035, 0.31);
	root.add(handBody);

	// 1. Anatomically tapered sculpted palm (wider across knuckles, narrower at wrist)
	const palmShape = new THREE.Shape();
	palmShape.moveTo(-0.105, -0.17); // wrist left
	palmShape.quadraticCurveTo(-0.155, -0.02, -0.145, 0.13); // left palm curve to index knuckle
	palmShape.quadraticCurveTo(-0.04, 0.17, 0.04, 0.165); // gentle arched knuckle ridge
	palmShape.quadraticCurveTo(0.14, 0.145, 0.142, 0.06); // pinky knuckle slope
	palmShape.quadraticCurveTo(0.135, -0.06, 0.105, -0.17); // right palm edge to wrist
	palmShape.quadraticCurveTo(0, -0.195, -0.105, -0.17); // wrist base

	const palmGeo = new THREE.ExtrudeGeometry(palmShape, {
		depth: 0.048,
		bevelEnabled: true,
		bevelThickness: 0.024,
		bevelSize: 0.02,
		bevelSegments: 5
	});
	palmGeo.center();
	const palmMesh = new THREE.Mesh(palmGeo, gloveMat);
	// Extrude shape lies in XY; rotate so +Y (knuckles) points toward -Z (forward)
	palmMesh.rotation.x = -Math.PI / 2;
	palmMesh.castShadow = true;
	palmMesh.receiveShadow = true;
	handBody.add(palmMesh);

	// Subtle sculpted thumb-base pad (thenar eminence) on inner left palm
	const thenar = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 16), gloveMat);
	thenar.scale.set(0.82, 0.58, 1.28);
	thenar.position.set(-0.1, -0.015, 0.02);
	thenar.castShadow = true;
	handBody.add(thenar);

	// 3 Classic Museum-Glove Dorsal Pintuck Seams along back of hand (+Y)
	const seamSpecs = [
		{ x0: -0.068, x1: -0.036, len: 0.2 },
		{ x0: 0.0, x1: 0.0, len: 0.22 },
		{ x0: 0.068, x1: 0.036, len: 0.2 }
	];
	for (const s of seamSpecs) {
		const midX = (s.x0 + s.x1) * 0.5;
		const angleY = Math.atan2(s.x1 - s.x0, s.len);
		const seam = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, s.len, 4, 8), seamMat);
		seam.rotation.x = Math.PI / 2;
		seam.rotation.z = -angleY;
		seam.position.set(midX, 0.046, 0.0);
		handBody.add(seam);
	}

	// 2. Short, Refined Floating Glove Cuff (NO bulky forearm!)
	const cuffGroup = new THREE.Group();
	cuffGroup.position.set(0, 0.002, 0.21);
	handBody.add(cuffGroup);

	// Gently flared sculpted cotton wrist cuff (oval cross-section)
	const cuffTube = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.132, 0.19, 28, 1, false), gloveMat);
	cuffTube.rotation.x = Math.PI / 2;
	cuffTube.scale.set(1.06, 1, 0.62);
	cuffTube.position.z = 0.06;
	cuffTube.castShadow = true;
	cuffGroup.add(cuffTube);

	// Crisp Coastal Navy hem piping ring around the cuff edge
	const hemPiping = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.011, 12, 32), pipingMat);
	hemPiping.scale.set(1.06, 0.64, 1);
	hemPiping.position.z = 0.155;
	cuffGroup.add(hemPiping);

	// Subtle inner dark cuff opening shadow (gives hollow real-glove depth)
	const cuffInner = new THREE.Mesh(new THREE.CircleGeometry(0.118, 24), pipingMat);
	cuffInner.scale.set(1.04, 0.6, 1);
	cuffInner.position.z = 0.158;
	cuffGroup.add(cuffInner);

	// Signature micro Cobalt curator stud on outer wrist side
	const wristStud = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 14), studMat);
	wristStud.position.set(0.124, 0.01, 0.09);
	cuffGroup.add(wristStud);

	// 3. Four Slender, Gracefully Tapered 3-Phalanx Articulated Fingers
	const fingerSpecs = [
		{ x: -0.102, z: -0.155, splay: 0.075, l1: 0.115, l2: 0.082, l3: 0.062, r: 0.025 }, // Index
		{ x: -0.032, z: -0.168, splay: 0.015, l1: 0.128, l2: 0.09, l3: 0.066, r: 0.026 }, // Middle
		{ x: 0.038, z: -0.158, splay: -0.03, l1: 0.118, l2: 0.082, l3: 0.06, r: 0.024 }, // Ring
		{ x: 0.102, z: -0.132, splay: -0.085, l1: 0.092, l2: 0.066, l3: 0.052, r: 0.021 } // Pinky
	];

	const fingerPivots: {
		p1: THREE_NS.Group;
		p2: THREE_NS.Group;
		p3: THREE_NS.Group;
		restCurl: number;
	}[] = [];

	for (const f of fingerSpecs) {
		const p1 = new THREE.Group();
		p1.position.set(f.x, 0.008, f.z);
		p1.rotation.y = f.splay;
		handBody.add(p1);

		// Soft knuckle sphere
		const kn1 = new THREE.Mesh(new THREE.SphereGeometry(f.r * 1.02, 14, 14), gloveMat);
		p1.add(kn1);

		// Proximal phalanx (tapered cylinder + smooth joint ball)
		const s1 = new THREE.Mesh(new THREE.CylinderGeometry(f.r * 0.88, f.r, f.l1, 16), gloveMat);
		s1.rotation.x = -Math.PI / 2;
		s1.position.z = -f.l1 / 2;
		s1.castShadow = true;
		p1.add(s1);

		// Middle phalanx pivot
		const p2 = new THREE.Group();
		p2.position.z = -f.l1;
		p1.add(p2);

		const kn2 = new THREE.Mesh(new THREE.SphereGeometry(f.r * 0.88, 12, 12), gloveMat);
		p2.add(kn2);

		const s2 = new THREE.Mesh(
			new THREE.CylinderGeometry(f.r * 0.78, f.r * 0.88, f.l2, 16),
			gloveMat
		);
		s2.rotation.x = -Math.PI / 2;
		s2.position.z = -f.l2 / 2;
		s2.castShadow = true;
		p2.add(s2);

		// Distal fingertip pivot
		const p3 = new THREE.Group();
		p3.position.z = -f.l2;
		p2.add(p3);

		const kn3 = new THREE.Mesh(new THREE.SphereGeometry(f.r * 0.78, 12, 12), gloveMat);
		p3.add(kn3);

		const s3 = new THREE.Mesh(
			new THREE.CylinderGeometry(f.r * 0.64, f.r * 0.78, f.l3, 16),
			gloveMat
		);
		s3.rotation.x = -Math.PI / 2;
		s3.position.z = -f.l3 / 2;
		s3.castShadow = true;
		p3.add(s3);

		const tipCap = new THREE.Mesh(new THREE.SphereGeometry(f.r * 0.64, 14, 14), gloveMat);
		tipCap.position.z = -f.l3;
		tipCap.castShadow = true;
		p3.add(tipCap);

		fingerPivots.push({ p1, p2, p3, restCurl: 0.12 });
	}

	// 4. Slender Opposable Curator Thumb
	const thumbP1 = new THREE.Group();
	thumbP1.position.set(-0.135, -0.025, -0.015);
	handBody.add(thumbP1);

	const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.115, 16), gloveMat);
	t1.rotation.x = -Math.PI / 2;
	t1.position.z = -0.058;
	t1.castShadow = true;
	thumbP1.add(t1);

	const thumbP2 = new THREE.Group();
	thumbP2.position.z = -0.115;
	thumbP1.add(thumbP2);

	const tkn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), gloveMat);
	thumbP2.add(tkn);

	const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.095, 16), gloveMat);
	t2.rotation.x = -Math.PI / 2;
	t2.position.z = -0.048;
	t2.castShadow = true;
	thumbP2.add(t2);

	const tCap = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 14), gloveMat);
	tCap.position.z = -0.095;
	tCap.castShadow = true;
	thumbP2.add(tCap);

	const setGrip = (amount: number) => {
		const c = Math.max(0, Math.min(1, amount));
		fingerPivots.forEach((fp, i) => {
			// Graceful museum-curator arch (index/middle steady pinch, ring/pinky soft elegant cascade!)
			const cascade = i * 0.055;
			fp.p1.rotation.x = -(0.1 + c * (0.28 + cascade));
			fp.p2.rotation.x = -(0.14 + c * (0.44 + cascade));
			fp.p3.rotation.x = -(0.1 + c * (0.34 + cascade));
		});
		// Opposable thumb cradles gently underneath
		thumbP1.rotation.y = 0.44 - c * 0.24;
		thumbP1.rotation.x = 0.14 - c * 0.24;
		thumbP1.rotation.z = -0.25;
		thumbP2.rotation.x = 0.12 + c * 0.34;
	};

	const setPose = (pos: THREE_NS.Vector3, rotX: number, rotY: number, rotZ: number) => {
		root.position.copy(pos);
		root.rotation.set(rotX, rotY, rotZ);
	};

	setGrip(0.2);
	return { root, setGrip, setPose };
}
