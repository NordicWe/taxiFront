// Two small three.js scenes built from plain shapes (no model files).
// Loaded on demand by Taxi3D.tsx so three.js does not slow down the first page load.
import * as THREE from 'three';

const YELLOW = 0xefbf04;

type Update = (dt: number, time: number) => void;

// ── Helpers ────────────────────────────────────────────────────────────────

const solid = (color: number, roughness = 0.6, metalness = 0.1) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const flat = (color: number) => new THREE.MeshBasicMaterial({ color });

function add<T extends THREE.Object3D>(parent: THREE.Object3D, child: T, x = 0, y = 0, z = 0): T {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}

const box = (w: number, h: number, d: number, material: THREE.Material | THREE.Material[]) =>
  new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// A soft round light, used for lamps and headlights
function glow(color: string, size: number) {
  const map = canvasTexture(64, 64, g => {
    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, 64, 64);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false }));
  sprite.scale.set(size, size, 1);
  return sprite;
}

// Side profile (x, y) pushed out to the given width
function extrude(points: [number, number][], width: number, material: THREE.Material, bevel = 0.07) {
  const shape = new THREE.Shape();
  shape.moveTo(...points[0]);
  points.slice(1).forEach(p => shape.lineTo(...p));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    bevelEnabled: bevel > 0,
  });
  geometry.translate(0, 0, -width / 2);
  return new THREE.Mesh(geometry, material);
}

// ── The taxi (nose points towards +x, wheels stand on y = 0) ───────────────

function createTaxi() {
  const car = new THREE.Group();
  const paint = solid(YELLOW, 0.35, 0.25);
  const glass = solid(0x1c2a3a, 0.15, 0.6);
  const dark = solid(0x15171c, 0.8);
  const chrome = solid(0xd8dbe0, 0.25, 0.8);

  car.add(extrude(
    [[-2.1, 0.45], [2.05, 0.45], [2.18, 0.72], [2.05, 1.08], [1.0, 1.28], [-1.95, 1.3], [-2.18, 0.95]],
    1.7, paint,
  ));
  car.add(extrude([[-1.6, 1.3], [1.05, 1.28], [0.38, 2.04], [-1.1, 2.06]], 1.55, paint));

  // Side windows, a little wider than the cabin so they show on both sides
  car.add(extrude([[-1.38, 1.4], [-0.45, 1.4], [-0.45, 1.93], [-1.06, 1.93]], 1.72, glass, 0));
  car.add(extrude([[-0.32, 1.4], [0.8, 1.39], [0.33, 1.93], [-0.32, 1.93]], 1.72, glass, 0));

  // Windscreen and rear window
  add(car, box(0.05, 0.86, 1.36, glass), 0.77, 1.69, 0).rotation.z = 0.72;
  add(car, box(0.05, 0.74, 1.36, glass), -1.41, 1.7, 0).rotation.z = -0.58;

  // Checkered stripe
  const checkers = canvasTexture(16, 16, g => {
    g.fillStyle = '#efbf04';
    g.fillRect(0, 0, 16, 16);
    g.fillStyle = '#111';
    g.fillRect(0, 0, 8, 8);
    g.fillRect(8, 8, 8, 8);
  });
  checkers.wrapS = THREE.RepeatWrapping;
  checkers.magFilter = THREE.NearestFilter;
  checkers.repeat.set(13, 1);
  const stripe = new THREE.MeshBasicMaterial({ map: checkers });
  [-1, 1].forEach(side => {
    const plane = add(car, new THREE.Mesh(new THREE.PlaneGeometry(3.9, 0.26), stripe), -0.02, 0.93, side * 0.928);
    if (side < 0) plane.rotation.y = Math.PI;
    add(car, box(0.22, 0.05, 0.03, chrome), -0.3, 1.16, side * 0.93);
    add(car, box(0.16, 0.14, 0.22, dark), 0.88, 1.4, side * 0.99);
  });

  // Roof sign
  const sign = canvasTexture(256, 96, g => {
    g.fillStyle = '#fff6cf';
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = '#111';
    g.font = 'bold 68px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TAXI', 128, 52);
  });
  const signFace = new THREE.MeshBasicMaterial({ map: sign });
  const signSide = flat(0xf3d766);
  add(car, box(0.8, 0.3, 0.45, [signSide, signSide, signSide, signSide, signFace, signFace]), -0.38, 2.3, 0);
  const signLight = add(car, glow('rgba(255,225,120,0.55)', 1.5), -0.38, 2.3, 0.3);

  // Bumpers and lamps
  add(car, box(0.12, 0.2, 1.75, dark), 2.17, 0.55, 0);
  add(car, box(0.12, 0.2, 1.75, dark), -2.17, 0.55, 0);
  const headlights = [-0.55, 0.55].map(z => {
    add(car, box(0.08, 0.16, 0.34, flat(0xfffbe6)), 2.2, 0.9, z);
    return add(car, glow('rgba(255,248,200,0.9)', 0.9), 2.32, 0.9, z);
  });
  [-0.6, 0.6].forEach(z => add(car, box(0.06, 0.18, 0.3, flat(0xff3b30)), -2.21, 1.05, z));

  // Wheels
  const tyre = new THREE.CylinderGeometry(0.46, 0.46, 0.32, 28);
  const hub = new THREE.CylinderGeometry(0.25, 0.25, 0.34, 24);
  const wheels: THREE.Group[] = [];
  [-1.35, 1.38].forEach(x => [-0.86, 0.86].forEach(z => {
    const wheel = add(car, new THREE.Group(), x, 0.46, z);
    add(wheel, new THREE.Mesh(tyre, dark)).rotation.x = Math.PI / 2;
    add(wheel, new THREE.Mesh(hub, chrome)).rotation.x = Math.PI / 2;
    [0, Math.PI / 3, -Math.PI / 3].forEach(angle => { add(wheel, box(0.46, 0.07, 0.36, dark)).rotation.z = angle; });
    add(wheel, box(0.12, 0.12, 0.38, chrome));
    wheels.push(wheel);
  }));

  return { car, wheels, headlights, signLight };
}

// ── Shared renderer set-up ─────────────────────────────────────────────────

function start(
  container: HTMLElement,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  update: Update,
  fit: (aspect: number) => void,
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // throws without WebGL
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.position = 'absolute'; // so it can never widen the layout
  container.appendChild(renderer.domElement);

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = 0;
  let time = 0;

  const draw = () => renderer.render(scene, camera);
  const tick = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    time += dt;
    update(dt, time);
    draw();
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    fit(camera.aspect);
    camera.updateProjectionMatrix();
    draw();
  });
  resize.observe(container);

  // Only animate while on screen
  const visibility = new IntersectionObserver(([entry]) => {
    last = 0;
    renderer.setAnimationLoop(entry.isIntersecting && !still ? tick : null);
  });
  visibility.observe(container);

  const stop = () => {
    resize.disconnect();
    visibility.disconnect();
    renderer.setAnimationLoop(null);
    scene.traverse(object => {
      const { geometry, material } = object as THREE.Mesh;
      geometry?.dispose();
      (Array.isArray(material) ? material : material ? [material] : []).forEach(m => {
        (m as THREE.MeshBasicMaterial).map?.dispose();
        m.dispose();
      });
    });
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
  return { draw, stop };
}

function lights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a2118, 1.6));
  add(scene, new THREE.DirectionalLight(0xffffff, 2.2), 4, 8, 7);
}

// ── Scene 1: the taxi drives through Uppsala at night ──────────────────────

export function mountRoadScene(container: HTMLElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 4, 0.1, 100);
  lights(scene);

  const moving: { object: THREE.Object3D; speed: number; span: number }[] = [];
  const scroll = (object: THREE.Object3D, speed: number, span: number) => moving.push({ object, speed, span });
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Ground and road
  add(scene, box(120, 0.2, 40, solid(0x0c0e14, 1)), 0, -0.2, -20);
  add(scene, box(120, 0.2, 4.4, solid(0x23262f, 0.9)), 0, -0.1, 0.4);
  add(scene, box(120, 0.12, 0.16, solid(0x6b7280, 0.8)), 0, 0.02, -1.85);
  const dash = flat(0xf4f4f5);
  for (let x = -45; x < 45; x += 3) scroll(add(scene, box(1.4, 0.02, 0.12, dash), x, 0.02, 1.75), 6, 90);

  // Street lamps
  const pole = solid(0x3b4150, 0.6, 0.5);
  for (let x = -40; x < 45; x += 11) {
    const lamp = add(scene, new THREE.Group(), x, 0, -2.3);
    add(lamp, box(0.1, 3.4, 0.1, pole), 0, 1.7, 0);
    add(lamp, box(0.1, 0.08, 0.8, pole), 0, 3.4, 0.35);
    add(lamp, box(0.28, 0.1, 0.28, flat(0xffe9a8)), 0, 3.33, 0.72);
    add(lamp, glow('rgba(255,214,110,0.8)', 1.6), 0, 3.3, 0.75);
    scroll(lamp, 6, 88);
  }

  // Trees and houses
  const window_ = flat(0xffd76a);
  const wallColors = [0x2b3350, 0x3a2f45, 0x263a47, 0x44303a];
  for (let x = -44; x < 46; x += 3.6) {
    const house = add(scene, new THREE.Group(), x, 0, -6 - random());
    if (random() < 0.28) {
      add(house, box(0.16, 0.6, 0.16, solid(0x2a1f1a)), 0, 0.3, 0);
      add(house, new THREE.Mesh(new THREE.ConeGeometry(0.75, 2, 8), solid(0x17362c, 0.9)), 0, 1.5, 0);
    } else {
      const w = 2 + random();
      const h = 1.2 + random() * 1.5;
      add(house, box(w, h, 1.4, solid(wallColors[Math.floor(random() * wallColors.length)], 0.9)), 0, h / 2, 0);
      const roof = add(house, new THREE.Mesh(new THREE.ConeGeometry(w * 0.74, 0.8, 4), solid(0x161a26, 0.9)), 0, h + 0.4, 0);
      roof.rotation.y = Math.PI / 4;
      roof.scale.z = 0.65;
      for (let wx = -w / 2 + 0.4; wx < w / 2 - 0.2; wx += 0.6) {
        for (let wy = 0.45; wy < h - 0.2; wy += 0.6) {
          if (random() < 0.6) add(house, box(0.22, 0.28, 0.02, window_), wx, wy, 0.71);
        }
      }
    }
    scroll(house, 2.4, 90);
  }

  // Landmarks far behind: Uppsala cathedral and the castle
  const brick = solid(0x5a3540, 0.9);
  const copper = solid(0x2f5d57, 0.6, 0.3);
  const cathedral = () => {
    const g = new THREE.Group();
    add(g, box(6, 3.2, 2, brick), 1.6, 1.6, -0.4);
    const roof = add(g, new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 6, 3), copper), 1.6, 3.7, -0.4);
    roof.rotation.set(0, 0, Math.PI / 2);
    roof.rotation.x = -Math.PI / 2;
    [-2, -0.3].forEach(x => {
      add(g, box(1.25, 6, 1.25, brick), x, 3, 0.4);
      const spire = add(g, new THREE.Mesh(new THREE.ConeGeometry(0.72, 3.4, 4), copper), x, 7.7, 0.4);
      spire.rotation.y = Math.PI / 4;
      add(g, box(0.05, 0.5, 0.05, window_), x, 9.6, 0.4);
      [1.6, 3, 4.4].forEach(y => add(g, box(0.3, 0.7, 0.02, window_), x, y, 1.04));
    });
    for (let x = 1; x <= 4; x += 1) add(g, box(0.34, 1, 0.02, window_), x, 1.4, 0.62);
    return g;
  };
  const castle = () => {
    const g = new THREE.Group();
    const rose = solid(0x8a4f52, 0.9);
    add(g, box(7, 2.6, 2, rose), 0, 1.3, 0);
    add(g, box(7.2, 0.3, 2.2, copper), 0, 2.75, 0);
    [-3.6, 3.6].forEach(x => {
      add(g, new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 3.6, 20), rose), x, 1.8, 0.2);
      add(g, new THREE.Mesh(new THREE.SphereGeometry(1.08, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), copper), x, 3.6, 0.2);
    });
    for (let x = -2.4; x <= 2.4; x += 0.8) [0.8, 1.8].forEach(y => add(g, box(0.28, 0.42, 0.02, window_), x, y, 1.01));
    return g;
  };
  [[cathedral(), -9], [castle(), 16], [cathedral(), 41], [castle(), -34]].forEach(([landmark, x]) => {
    const group = landmark as THREE.Group;
    group.scale.setScalar(0.64); // small enough for the spires to fit in the frame
    scroll(add(scene, group, x as number, 0, -15), 0.9, 100);
  });

  // Moon and stars
  add(scene, new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16), flat(0xfdf3c4)), 17, 9, -26);
  add(scene, glow('rgba(253,243,196,0.45)', 6), 17, 9, -26);
  const stars = new Float32Array(360);
  for (let i = 0; i < stars.length; i += 3) stars.set([(random() - 0.5) * 100, 3 + random() * 14, -28], i);
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 0.14 })));

  const { car, wheels, headlights, signLight } = createTaxi();
  add(scene, car, 0, 0, 0.6);

  // Tap: the taxi hops and flashes its lights. The pointer moves the view a little.
  let jump = 0;
  let lookX = 0;

  // Driving: `held` is what the visitor presses now, `facing` is where the taxi points
  let held = 0;
  let facing = 1;
  let velocity = 6;
  const drive = (direction: -1 | 0 | 1) => {
    held = direction;
    if (direction) facing = direction;
  };

  // Drag sideways to drive, tap to make the taxi hop
  let pressX: number | null = null;
  let dragged = false;
  const onDown = (e: PointerEvent) => {
    pressX = e.clientX;
    dragged = false;
    container.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (pressX !== null) {
      const dx = e.clientX - pressX;
      if (Math.abs(dx) > 12) {
        dragged = true;
        drive(dx > 0 ? 1 : -1);
      }
      return;
    }
    const r = container.getBoundingClientRect();
    lookX = (e.clientX - r.left) / r.width - 0.5;
  };
  const onUp = () => {
    if (pressX !== null && !dragged && jump <= 0) jump = 1;
    pressX = null;
    drive(0);
  };
  const onCancel = () => { pressX = null; drive(0); };

  // Arrow keys, only while the road is on screen and nobody is typing
  const keyDirection = (key: string) => (key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0);
  const onKeyDown = (e: KeyboardEvent) => {
    const direction = keyDirection(e.key);
    if (!direction || (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return;
    const r = container.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) drive(direction);
  };
  const onKeyUp = (e: KeyboardEvent) => { if (keyDirection(e.key) === held) drive(0); };

  container.addEventListener('pointerdown', onDown);
  container.addEventListener('pointermove', onMove);
  container.addEventListener('pointerup', onUp);
  container.addEventListener('pointercancel', onCancel);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onCancel);

  let distance = 10;
  camera.position.set(0, 3, distance);
  camera.lookAt(0, 1.7, 0);

  const { stop } = start(container, scene, camera, (dt, time) => {
    const ease = (rate: number) => Math.min(1, dt * rate);
    velocity += ((held ? held * 14 : facing * 6) - velocity) * ease(3);
    moving.forEach(({ object, speed, span }) => {
      object.position.x -= speed * (velocity / 6) * dt;
      if (object.position.x < -span / 2) object.position.x += span;
      if (object.position.x > span / 2) object.position.x -= span;
    });
    wheels.forEach(w => { w.rotation.z -= (Math.abs(velocity) / 0.46) * dt; });
    car.rotation.y += ((facing > 0 ? 0 : Math.PI) - car.rotation.y) * ease(7); // turns around
    jump = Math.max(0, jump - dt * 1.6);
    car.position.y = Math.sin(time * 9) * 0.025 + Math.sin(jump * Math.PI) * 0.9;
    car.rotation.z = Math.sin(jump * Math.PI * 2) * 0.07;
    car.position.x += (held * 2.6 + Math.sin(time * 0.5) * 0.5 - car.position.x) * ease(2);
    const flash = jump > 0 ? 1 + Math.abs(Math.sin(jump * 22)) * 1.4 : 1;
    headlights.forEach(h => h.scale.setScalar(0.9 * flash));
    signLight.scale.setScalar(1.5 + Math.sin(time * 3) * 0.2);
    camera.position.x += (lookX * 2.4 - camera.position.x) * Math.min(1, dt * 3);
    camera.lookAt(0, 1.7, 0);
  }, aspect => {
    // On narrow screens step back so the whole car stays in view
    distance = aspect < 1.6 ? 14 : 11;
    camera.position.z = distance;
    camera.lookAt(0, 1.7, 0);
  });

  const dispose = () => {
    container.removeEventListener('pointerdown', onDown);
    container.removeEventListener('pointermove', onMove);
    container.removeEventListener('pointerup', onUp);
    container.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onCancel);
    stop();
  };
  return { dispose, drive };
}

// ── Scene 2: a turning taxi that can be dragged around ─────────────────────

export function mountShowroom(container: HTMLElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 50);
  lights(scene);

  const stage = new THREE.Group();
  scene.add(stage);
  add(stage, new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.25, 0.25, 64), solid(0x171a21, 0.5, 0.4)), 0, -0.13, 0);
  const ring = add(stage, new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.04, 12, 96), flat(YELLOW)), 0, 0.01, 0);
  ring.rotation.x = Math.PI / 2;
  const { car } = createTaxi();
  stage.add(car);
  stage.rotation.y = -0.6;

  let dragging = false;
  let lastX = 0;
  let spin = 0.5; // radians per second
  const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; container.setPointerCapture(e.pointerId); };
  const up = () => { dragging = false; };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const delta = (e.clientX - lastX) * 0.01;
    lastX = e.clientX;
    stage.rotation.y += delta;
    spin = delta >= 0 ? 0.5 : -0.5;
    view.draw(); // needed when reduced motion stops the animation loop
  };

  camera.position.set(0, 3.6, 10.5);
  camera.lookAt(0, 0.9, 0);

  const view = start(container, scene, camera, dt => {
    if (!dragging) stage.rotation.y += spin * dt;
  }, aspect => {
    camera.position.set(0, 3.6, aspect < 1.5 ? 14 : 10.5);
    camera.lookAt(0, 0.9, 0);
  });

  container.addEventListener('pointerdown', down);
  container.addEventListener('pointermove', move);
  container.addEventListener('pointerup', up);
  container.addEventListener('pointercancel', up);

  return () => {
    container.removeEventListener('pointerdown', down);
    container.removeEventListener('pointermove', move);
    container.removeEventListener('pointerup', up);
    container.removeEventListener('pointercancel', up);
    view.stop();
  };
}
