import * as T from 'three';
import { arcs, cardColors, slices as N, spokeColor, waves } from '../signature';
import { needs } from '../showcase';
import type { Lang } from '../ui.svelte';

const clamp = (n: number) => Math.max(0, Math.min(1, n));
type Triple = [number, number, number];
type Frame = {
	value: number;
	idx: number;
	viewTop: number;
	viewHeight: number;
	fold: number;
	x: number;
	y: number;
	intro: number;
	flash: number;
	person: number;
	beat: number;
	score: number;
	card: number;
	bill: number;
	selected: number;
	progress: number;
	language: Lang;
};

export function createSculpture(
	canvas: HTMLCanvasElement,
	context: WebGL2RenderingContext,
	paint: () => void,
	fallback: () => void
) {
	const projected = document.querySelector<HTMLElement>('.cards')!;
	const cards = Array.from(projected.querySelectorAll('button'));
	const weights = document.querySelectorAll<HTMLElement>('.weights span');
	const wave = waves[0];
	let w = 0,
		h = 0,
		lang: Lang = 'id';
	const scene = new T.Scene();
	const camera = new T.PerspectiveCamera(33, 1, 0.1, 100);
	camera.position.z = 10;
	const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
	renderer.domElement.setAttribute('aria-hidden', 'true');

	const group = new T.Group();
	scene.add(group);
	// Round the edges once, then instance the same mesh across all five shapes.
	const geo = new T.BoxGeometry(1, 1, 1, 8, 8, 8),
		at = geo.attributes;
	const v = new T.Vector3(),
		c = v.clone();
	for (let i = 0; i < at.position.count; i++) {
		v.fromBufferAttribute(at.position, i);
		for (const a of ['x', 'y', 'z'] as const)
			v[a] =
				Math.sign(v[a]) * (Math.abs(v[a]) > 0.01 ? 0.4 + ((Math.abs(v[a]) - 0.125) * 0.1) / 0.375 : 0);
		c.copy(v).clampScalar(-0.4, 0.4);
		v.sub(c).normalize();
		at.normal.setXYZ(i, v.x, v.y, v.z);
		c.addScaledVector(v, 0.1);
		at.position.setXYZ(i, c.x, c.y, c.z);
	}
	const material = new T.ShaderMaterial({
		vertexShader: `varying vec3 n,v,c;void main(){
 mat3 m=mat3(instanceMatrix);
 vec3 normal_=normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
 n=normalMatrix*m*normal_;
 vec4 a=modelViewMatrix*instanceMatrix*vec4(position,1.);
 v=-a.xyz;c=instanceColor;
 gl_Position=projectionMatrix*a;}`,
		fragmentShader: `varying vec3 n,v,c;
 float band(float x,float w){return exp(-x*x/w);}
 void main(){
 vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
 float spec=band(R.y-.64+.28*R.x,.009)+.55*band(R.x+.83,.005)+.35*band(R.y+.67,.006);
 float light=.115+.7*max(0.,dot(N,normalize(vec3(-.55,.92,.58))))+.17*(N.y+1.)+.12*R.z;
 float edge=pow(1.-abs(dot(V,N)),3.);
 vec3 col=c*max(light,.12)+spec*mix(c,vec3(1.),.45)*.59+edge*vec3(.34,.43,.79)+.30*c*band(R.x-.4,.14);
 col+=vec3(.13,.24,.63)*band(R.x-.9,.008);
 float rim=band(R.y-.44-R.x*.13,.0015)+band(R.x+.5+R.z*.23,.0013)*.57;
 col=mix(col,col*col,.17)+vec3(.53,.63,.85)*rim*.52;
 col*=.97+.06*sin(v.y*.8);
 gl_FragColor=vec4(col,1.);
 }`
	});
	let mesh = new T.InstancedMesh(geo, material, N);
	mesh.frustumCulled = false;
	group.add(mesh);
	let curve = new T.CatmullRomCurve3(
		[
			[2.5, 1.45, -0.9],
			[0.65, 1.85, -0.5],
			[-1.49, 1.38, 0.48],
			[-1.8, 0.67, 0.7],
			[-1.1, 0.04, 1],
			[1.15, -0.05, 0.65],
			[1.87, -0.63, 0.2],
			[1.42, -1.38, 0.07],
			[-0.35, -1.84, 0.53],
			[-2.48, -1.4, 1.25]
		].map((a) => new T.Vector3(...a))
	);
	const tmp = new T.Object3D(),
		col = new T.Color(),
		twopi = Math.PI * 2;
	function item(j: number, i: number): [Triple, Triple, Triple, string] {
		const t = i / (N - 1),
			a = t * twopi,
			q = wave[i],
			z = Math.sin(a),
			blue = i === 35 || i === 36 ? 'ff5d21' : i === 34 ? 'ff9e47' : i === 37 ? 'd8ebfc' : '2145fa';
		let x, y, b;
		if (j === 0) {
			const u = curve.getPointAt(t),
				d = curve.getTangentAt(t);
			return [
				[u.x, u.y, u.z],
				[0.15, 1.05 + q * 0.7, 1.13],
				[-a * 0.84 + 0.3, -Math.asin(d.z), Math.atan2(d.y, d.x)],
				blue
			];
		}
		if (j === 1)
			return [
				[(t - 0.5) * 6.5, 0.16 * z, 0.66 * Math.sin(a + 0.3)],
				[0.084, 0.24 + q * 3.27, 0.7],
				[0.32 * Math.sin(2 * a), 0.25, -0.1],
				i < 13 || i > 51 ? 'ffe0bb' : 'ff5a17'
			];
		if (j === 2) {
			let k = Math.floor(i / 10),
				l = i % 10;
			x = (k % 3) - 1;
			y = k < 3 ? 1 : -1;
			return [
				[x * 1.78 + y * 0.23, y * 1.12 - 0.13 * x, (l - 4) * 0.065],
				[1.56, 1.93, 0.062],
				[-0.21 - 0.07 * x, 0.22 * x - 0.29, -0.16 * x + 0.08 * y],
				cardColors[k]
			];
		}
		if (j === 3) {
			let k = i < 24 ? -1 : i < 36 ? 0 : 1,
				l = k === 0 ? i - 24 : k < 0 ? i : i - 36;
			return [
				[k * 1.96, -1.83 + l * 0.152, 0],
				[1.8, 0.126, 1.62],
				[0, -0.24, 0],
				['364eff', 'ff723c', 'd2fa49'][k + 1]
			];
		}
		if (j === 5) {
			// Twelve stacked slices in each of the five slanted stems of the wordmark.
			const stem = Math.floor(i / 12);
			const height = [1.34, 2.48, 3.9, 2.18, 1.1][stem];
			const y = (((i % 12) - 5.5) * height) / 12;
			return [
				[(stem - 2) * 0.88 + y * 0.16, y, 0],
				[0.56, (height / 12) * 0.96, 0.63],
				[0, 0, -0.15],
				stem === 2 ? 'ff641b' : '4166ff'
			];
		}
		b = Math.PI / 2 - (twopi * i) / N;
		return [
			[1.93 * Math.cos(b), 1.93 * Math.sin(b), 0.32 * Math.sin(3 * b)],
			[0.137, 0.7, 0.55],
			[0.22 * Math.sin(3 * b), 0.32, b + Math.PI / 2],
			'4967ff'
		];
	}
	// Use the same Lucide paths as the interactive DOM controls below each card.
	const decals = cards.map((button, i) => {
		const shapes = button.querySelectorAll('svg path,svg line');
		let el = document.createElement('canvas');
		el.width = 384;
		el.height = 480;
		const ctx = el.getContext('2d')!;
		ctx.strokeStyle = ctx.fillStyle = [0, 2, 5].includes(i) ? '#fffced' : '#1b1731';
		ctx.lineWidth = 2.05;
		ctx.lineCap = ctx.lineJoin = 'round';
		const redraw = () => {
			ctx.clearRect(0, 0, 384, 480);
			ctx.save();
			ctx.translate(78, 80);
			ctx.scale(9.5, 9.5);
			for (const shape of shapes) {
				const { x1, x2, y1, y2, d } = Object.fromEntries(
					Array.from(shape.attributes, (a) => [a.name, a.value])
				);
				ctx.stroke(new Path2D(d || `M${x1} ${y1} L${x2} ${y2}`));
			}
			ctx.restore();
			ctx.font = 'bold 58px sans-serif';
			ctx.textAlign = 'center';
			ctx.fillText(needs[i][lang], 192, 385);
		};
		redraw();
		const tex = new T.CanvasTexture(el);
		tex.colorSpace = T.SRGBColorSpace;
		let decal = new T.Mesh(
			new T.PlaneGeometry(1.55, 1.92),
			new T.MeshBasicMaterial({ transparent: true, map: tex, depthWrite: false })
		);
		group.add(decal);
		return {
			decal,
			update() {
				redraw();
				tex.needsUpdate = true;
			}
		};
	});

	const sets = Array.from({ length: 6 }, (_, j) =>
		Array.from({ length: N }, (_, i) => {
			let [pos, size, rot, color] = item(j, i);
			return {
				pos: new T.Vector3(...pos),
				size: new T.Vector3(...size),
				rot: new T.Quaternion().setFromEuler(new T.Euler(...rot, 'ZYX')),
				color: new T.Color(parseInt(color, 16)).convertLinearToSRGB()
			};
		})
	);

	const point = new T.Vector3();
	const identity = new T.Quaternion();
	const smoothed = wave.slice();
	const orange = new T.Color(1, 0.42, 0.15),
		white = new T.Color(1, 1, 1);

	function resetControls() {
		projected.classList.remove('projected');
		for (const el of [...cards, ...weights]) el.removeAttribute('style');
	}
	function attach(host: HTMLElement) {
		resetControls();
		host.append(canvas);
	}
	function draw({
		value,
		idx,
		viewTop,
		viewHeight,
		fold,
		x: px,
		y: py,
		intro,
		flash,
		person,
		beat: signal,
		score,
		card,
		bill,
		selected: chosen,
		progress,
		language
	}: Frame) {
		if (lang !== language) {
			lang = language;
			decals.forEach((d) => d.update());
		}
		const width = canvas.clientWidth,
			height = canvas.clientHeight;
		if (!width || !height) return;
		if (w !== width || h !== height) {
			w = width;
			h = height;
			renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio));
			renderer.setSize(w, h, false);
		}
		// WebGL viewports start at the bottom, DOM coordinates at the top.
		renderer.setViewport(0, h - viewTop - viewHeight, w, viewHeight);
		camera.aspect = w / viewHeight;
		camera.updateProjectionMatrix();
		// Keep card hit targets stationary while the pointer moves between them.
		const cardVisibility = clamp(1 - (Math.abs(value - 2) - 0.15) * 6);
		const damp = 1 - cardVisibility;
		const j = Math.min(3, Math.floor(value)),
			f = value - j;
		const ease = (x: number) => x * x * (3 - 2 * x),
			m = ease(clamp((f - 0.14) / 0.72)),
			pulse = Math.sin(m * Math.PI);
		const angle = [-0.16, -0.13, 0.06, 0.25, 0.12],
			yaw = [-0.27, 0.11, -0.1, -0.14, 0.18],
			roll = [0.33, 0.09, -0.09, 0.01, -0.16];
		const blend = (arr: number[]) => arr[j] * (1 - m) + arr[j + 1] * m;
		group.rotation.set(
			blend(angle) + py * 0.2 * damp,
			blend(yaw) + px * 0.31 * damp + pulse * 0.4,
			blend(roll) + pulse * 0.33
		);
		const fit = Math.min(camera.aspect / blend([1.04, 1.235, 1.125, 1.235, 1.125]), 1.02);
		// Pull the camera back as the score leaves, then open the same ribbon into the contact ring.
		const retreat = ease(fold);
		group.scale.setScalar(
			fit * (blend([0.92, 0.86, 0.94, 0.82, 0.96]) + pulse * 0.1) * (1 - retreat * 0.44)
		);
		group.position.y = blend([0, 0, 0, 0.14, 0]);
		group.rotation.y += retreat * 0.65;
		const opening = idx === 0 && intro < 1;
		if (opening) {
			const turn = ease(clamp((intro - 0.48) / 0.52));
			// Make space for the wide, unfolded recording on portrait screens.
			const spread = ease(clamp((intro - 0.12) / 0.22)) * (1 - turn);
			group.scale.multiplyScalar(1 - spread * 0.2);
			group.rotation.set(
				-0.12 + turn * (group.rotation.x + 0.12),
				group.rotation.y * turn + 0.28 * Math.sin(intro * Math.PI * 2),
				group.rotation.z * turn
			);
		}

		for (let i = 0; i < N; i++) {
			const a = sets[j][i],
				b = sets[j + 1][i],
				u = ease(clamp((f - 0.13 - (i / N) * 0.21) / 0.53));
			tmp.position.lerpVectors(a.pos, b.pos, u);
			tmp.scale.lerpVectors(a.size, b.size, u);
			tmp.position.z += pulse * Math.sin((5 * i) / N) * 0.53;
			tmp.quaternion.slerpQuaternions(a.rot, b.rot, u);
			col.copy(a.color).lerp(b.color, u);
			if (opening) {
				const bar = sets[5][i],
					sample = sets[1][i];
				const unfold = ease(clamp((intro - 0.065 - (i % 12) * 0.009) / 0.285));
				const curl = ease(clamp((intro - 0.47 - (i / N) * 0.12) / 0.41));
				tmp.position.lerpVectors(bar.pos, sample.pos, unfold).lerp(a.pos, curl);
				tmp.position.z += Math.sin(Math.PI * curl) * Math.sin((i / N) * twopi) * 0.82;
				tmp.scale.lerpVectors(bar.size, sample.size, unfold).lerp(a.size, curl);
				tmp.quaternion.slerpQuaternions(bar.rot, sample.rot, unfold).slerp(a.rot, curl);
				col.copy(bar.color).lerp(sample.color, unfold).lerp(a.color, curl);
			}
			if (idx === 4) {
				const peak = waves[bill][i];
				const flare =
					flash > 0 && flash < 1 ? Math.exp(-Math.pow((flash * 1.2 - 0.1 - i / N) * 18, 2)) : 0;
				const length = 0.78 * peak + 0.28 * flare;
				tmp.scale.y += length;
				// Grow outwards so the name stays legible inside the ring.
				const radius = 1 + length * 0.215;
				tmp.position.x *= radius;
				tmp.position.y *= radius;
				tmp.position.z += flare * 0.52;
				col
					.setHex(parseInt(spokeColor(i, chosen, person), 16), T.SRGBColorSpace)
					.convertLinearToSRGB()
					.lerp(white, flare);
			}
			if (retreat > 0) {
				const t = i / (N - 1);
				point.set((t - 0.5) * 6, 0.48 * Math.sin(t * Math.PI * 3), 0);
				tmp.position.lerp(point, retreat);
				point.set(0.09, 0.24 + wave[i] * 0.75, 0.23);
				tmp.scale.lerp(point, retreat);
				tmp.quaternion.slerp(identity, retreat);
				col.lerp(orange, retreat);
			}
			if (idx === 0 && signal > 0 && signal < 1) {
				const push = Math.exp(-Math.pow((signal * 1.52 - 0.26 - i / N) * 8, 2));
				tmp.position.z += push * 0.66;
				tmp.scale.y *= 1 + 0.16 * push;
				col.lerp(orange, push * 0.9);
			}
			if (j <= 1) {
				const diff = waves[bill][i] - smoothed[i];
				smoothed[i] += diff * 0.26;
				if (Math.abs(diff) > 0.002) paint();
				tmp.scale.y += (smoothed[i] - wave[i]) * 3.27 * (j === 0 ? u : 1 - u);
			}
			if (idx === 2 && chosen >= 0 && Math.floor(i / 10) === chosen) {
				tmp.position.z += (0.39 + card * 0.24) * cardVisibility;
				tmp.position.y += (0.1 + card * 0.1) * cardVisibility;
				col.lerp(white, 0.07 * cardVisibility);
				tmp.scale.multiplyScalar(1 + 0.04 * cardVisibility);
			}
			if (idx === 3 && score > 0) {
				const pulse = Math.exp(
					-Math.pow(((1 - Math.sqrt(score)) * 1.6 - arcs[i].group * 0.43 - 0.24) * 5, 2)
				);
				tmp.position.y += pulse * 0.17;
				col.lerp(white, pulse * 0.7);
			}
			if (idx === 1 && progress >= 0) {
				const sound = Math.exp(-Math.pow((progress - i / N) * 14, 2));
				col.lerp(white, sound);
				tmp.position.z += sound * 0.48;
				tmp.scale.y *= 1 + sound * 0.19;
			}
			if (i % 10 === 9) {
				const decal = decals[Math.floor(i / 10)].decal;
				decal.visible = cardVisibility > 0;
				decal.material.opacity = cardVisibility;
				decal.quaternion.copy(tmp.quaternion);
				decal.position.copy(tmp.position);
				decal.translateZ(0.04);
				decal.scale.setScalar(
					idx === 2 && Math.floor(i / 10) === chosen ? 1 + 0.04 * cardVisibility : 1
				);
			}
			tmp.updateMatrix();
			mesh.setMatrixAt(i, tmp.matrix);
			mesh.setColorAt(i, col);
		}
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		renderer.render(scene, camera);
		if (idx === 3) {
			weights.forEach((el, k) => {
				point
					.set((k - 1) * 1.96, -2.75, 0)
					.applyMatrix4(group.matrixWorld)
					.project(camera);
				el.style.opacity = String(clamp((value - 2.72) / 0.16) * (1 - fold));
				el.style.left = (point.x + 1) * 50 + '%';
				el.style.top = (1 - point.y) * 50 + '%';
			});
		}
		if (idx === 2) {
			projected.classList.add('projected');
			decals.forEach(({ decal: d }, k) => {
				d.getWorldPosition(point).project(camera);
				const b = cards[k],
					scale = (group.scale.x * viewHeight) / 5.92;
				b.style.left = ((point.x + 1) * w) / 2 + 'px';
				b.style.top = ((1 - point.y) * viewHeight) / 2 + 'px';
				b.style.width = 1.48 * scale + 'px';
				b.style.height = 1.8 * scale + 'px';
			});
		}
	}

	canvas.addEventListener('webglcontextlost', fallback);
	function dispose() {
		canvas.removeEventListener('webglcontextlost', fallback);
		resetControls();
		canvas.remove();
		for (const { decal } of decals) {
			decal.material.map?.dispose();
			decal.material.dispose();
			decal.geometry.dispose();
		}
		mesh.dispose();
		material.dispose();
		geo.dispose();
		renderer.dispose();
	}
	return { attach, draw, dispose };
}
