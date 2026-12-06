import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import type { SiteContent } from '../content/schema';
import fontData from './fonts/space-grotesk-bold.typeface.json';
import { CAMERA_DISTANCE, FRAME_HEIGHT, layoutBubbles, placeAtDepth, type BubbleSpec, type Rect } from './layout';
import { TIER_CONFIG, type SceneTier } from './tier';
import { prefersReducedMotion } from '../ui/motion';

export interface HeroScene {
  start(): void;
  stop(): void;
  dispose(): void;
  bubbleScreenPositions(): { name: string; x: number; y: number }[];
}

export type HoverHandler = (bubble: BubbleSpec | null, screen: { x: number; y: number }) => void;

const CAMERA_Z = CAMERA_DISTANCE;
const NAME_Y = 1.25;
const NAME_SIZE = 1.35;
/** The name spans this share of the frame width (as in the approved design), up to NAME_MAX_WIDTH world units. */
const NAME_WIDTH_SHARE = 0.8;
const NAME_MAX_WIDTH = 8.6;
const HOVER_SCALE = 1.18;
const PARALLAX_X = 0.9;
const PARALLAX_Y = 0.6;
const NAME_TURN_Y = 0.3;
const NAME_TURN_X = 0.17;
const KEEP_OUT_PAD = 0.25;
const PUSH_RADIUS = 1.6;
const PUSH_STRENGTH = 0.45;
const BACKDROP_SPOTS: ReadonlyArray<readonly [number, number, number]> = [
  [220, 170, 280],
  [780, 300, 320],
  [520, 110, 220],
  [900, 70, 170],
];

function glassMaterial(thickness: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.03,
    transmission: 1,
    thickness,
    ior: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    iridescence: 0.45,
  });
}

/** Coloured light spots behind the glass, from profile.theme.lights, so the glass has something to bend. */
function makeBackdrop(lights: readonly string[]): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const g = canvas.getContext('2d');
  if (g) {
    g.fillStyle = '#07061a';
    g.fillRect(0, 0, canvas.width, canvas.height);
    BACKDROP_SPOTS.forEach(([x, y, r], i) => {
      const gradient = g.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, lights[i] ?? '#6d4dff');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gradient;
      g.fillRect(0, 0, canvas.width, canvas.height);
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 17), new THREE.MeshBasicMaterial({ map: texture }));
  mesh.position.z = -6;
  return mesh;
}

function makeName(text: string, tier: SceneTier): THREE.Mesh {
  const geometry = new TextGeometry(text, {
    font: new Font(fontData as unknown as ConstructorParameters<typeof Font>[0]),
    size: NAME_SIZE,
    depth: 0.5,
    curveSegments: tier === 'full' ? 10 : 6,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.04,
    bevelSegments: tier === 'full' ? 6 : 3,
  });
  geometry.center();
  return new THREE.Mesh(geometry, glassMaterial(1.4));
}

/** World-space rect covered by a DOM element, measured against the canvas. */
function domRect(element: Element | null, canvas: HTMLCanvasElement, aspect: number): Rect | null {
  if (!element) return null;
  const c = canvas.getBoundingClientRect();
  const r = element.getBoundingClientRect();
  if (c.height === 0 || r.height === 0) return null;
  const unit = FRAME_HEIGHT / c.height;
  const width = FRAME_HEIGHT * aspect;
  return {
    x: (r.left - c.left) * unit - width / 2 - KEEP_OUT_PAD,
    y: FRAME_HEIGHT / 2 - (r.bottom - c.top) * unit - KEEP_OUT_PAD,
    w: r.width * unit + KEEP_OUT_PAD * 2,
    h: r.height * unit + KEEP_OUT_PAD * 2,
  };
}

const LABEL_FONT_PX = 11.5;
const LABEL_PAD_PX = 4;

/** Measures each label once at full size; returns half-widths in world units for this canvas height. */
function measureLabels(names: readonly string[], labels: HTMLElement, canvas: HTMLCanvasElement): (name: string) => number {
  const probe = document.createElement('span');
  probe.className = 'sk';
  probe.style.visibility = 'hidden';
  labels.append(probe);
  const widths = new Map(
    names.map((name) => {
      probe.textContent = name;
      return [name, probe.getBoundingClientRect().width] as const;
    }),
  );
  probe.remove();
  const unit = FRAME_HEIGHT / Math.max(1, canvas.clientHeight);
  return (name) => ((widths.get(name) ?? 0) / 2 + LABEL_PAD_PX) * unit;
}

interface Bubble {
  readonly spec: BubbleSpec;
  readonly group: THREE.Group;
  readonly shell: THREE.Mesh;
  readonly label: HTMLElement;
}

function makeBubble(spec: BubbleSpec, glassBubbles: boolean, labels: HTMLElement): Bubble {
  // Light tier: no transmission pass, so fake the coloured-marble look with a tinted clear-coated shell.
  const shellMaterial = glassBubbles
    ? glassMaterial(0.5)
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(spec.color).lerp(new THREE.Color('#ffffff'), 0.45),
        metalness: 0,
        roughness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        transparent: true,
        opacity: 0.45,
        envMapIntensity: 1.6,
      });
  const at = placeAtDepth(spec);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(at.radius, 32, 32), shellMaterial);
  const coreShare = glassBubbles ? 0.42 : 0.7;
  const core = new THREE.Mesh(new THREE.SphereGeometry(at.radius * coreShare, 20, 20), new THREE.MeshBasicMaterial({ color: spec.color }));
  const group = new THREE.Group();
  group.add(shell, core);
  group.position.set(at.x, at.y, at.z);
  const label = document.createElement('span');
  label.className = 'sk';
  label.textContent = spec.name;
  label.style.fontSize = `${LABEL_FONT_PX * spec.labelScale}px`;
  labels.append(label);
  return { spec, group, shell, label };
}

interface Pointer {
  ndc: THREE.Vector2;
  client: { x: number; y: number };
  active: boolean;
}

/** Builds the glass-name hero. Rejects if WebGL or the scene cannot be created. */
export async function createScene(canvas: HTMLCanvasElement, content: SiteContent, tier: SceneTier, onHover: HoverHandler): Promise<HeroScene> {
  const settings = TIER_CONFIG[tier];
  const stage = canvas.parentElement;
  const labels = stage?.querySelector<HTMLElement>('.labels');
  if (!stage || !labels) throw new Error('hero stage is missing its label layer');

  await document.fonts?.ready; // labels are measured in the real label font
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier === 'full', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.maxDpr));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05060b');
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);
  scene.add(makeBackdrop(content.profile.theme.lights));
  const key = new THREE.DirectionalLight('#ffffff', 2);
  key.position.set(3, 5, 6);
  scene.add(key);

  const name = makeName(content.profile.firstName, tier);
  name.geometry.computeBoundingBox();
  const nameBox = name.geometry.boundingBox ?? new THREE.Box3();
  const nameWidth = nameBox.max.x - nameBox.min.x;
  const nameHeight = nameBox.max.y - nameBox.min.y;
  scene.add(name);

  let bubbles: Bubble[] = [];
  const reduced = prefersReducedMotion();
  const pointer: Pointer = { ndc: new THREE.Vector2(), client: { x: 0, y: 0 }, active: false };
  const raycaster = new THREE.Raycaster();
  let hovered: Bubble | null = null;
  let frame = 0;
  let running = false;
  let disposed = false;
  const clock = new THREE.Clock();

  function layout(): void {
    const width = stage?.clientWidth ?? 1;
    const height = stage?.clientHeight ?? 1;
    const aspect = width / height;
    renderer.setSize(width, height, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const frameWidth = FRAME_HEIGHT * aspect;
    const scale = Math.min(frameWidth * NAME_WIDTH_SHARE, NAME_MAX_WIDTH) / nameWidth;
    name.scale.setScalar(scale);
    name.position.set(0, NAME_Y, 0);
    const nameRect: Rect = {
      x: (-nameWidth * scale) / 2 - KEEP_OUT_PAD,
      y: NAME_Y - (nameHeight * scale) / 2 - KEEP_OUT_PAD,
      w: nameWidth * scale + KEEP_OUT_PAD * 2,
      h: nameHeight * scale + KEEP_OUT_PAD * 2,
    };
    const overlays = [stage?.querySelector('.hero-ui'), stage?.querySelector('.legend'), document.querySelector('nav.top')];
    const keepOut = [nameRect, ...overlays.map((o) => domRect(o ?? null, canvas, aspect))].filter(
      (r): r is Rect => r !== null,
    );

    const labelHalfWidth = measureLabels(
      content.skills.filter((sk) => sk.bubble).map((sk) => sk.name),
      labels as HTMLElement,
      canvas,
    );
    const specs = layoutBubbles(content.skills, content.areas, { aspect, cap: settings.cap, keepOut, labelHalfWidth });
    bubbles.forEach((b) => {
      scene.remove(b.group);
      b.label.remove();
      disposeObject(b.group);
    });
    bubbles = specs.map((spec) => makeBubble(spec, settings.glassBubbles, labels as HTMLElement));
    bubbles.forEach((b) => scene.add(b.group));
    hovered = null;
  }

  function project(position: THREE.Vector3): { x: number; y: number } {
    const v = position.clone().project(camera);
    return { x: ((v.x + 1) / 2) * canvas.clientWidth, y: ((1 - v.y) / 2) * canvas.clientHeight };
  }

  function updateHover(): void {
    if (!pointer.active) return;
    raycaster.setFromCamera(pointer.ndc, camera);
    const hit = raycaster.intersectObjects(bubbles.map((b) => b.shell), false)[0];
    const next = hit ? bubbles.find((b) => b.shell === hit.object) ?? null : null;
    if (next === hovered) {
      if (next) onHover(next.spec, project(next.group.position));
      return;
    }
    hovered = next;
    onHover(next ? next.spec : null, next ? project(next.group.position) : pointer.client);
  }

  const pointerWorld = new THREE.Vector3();
  function animate(): void {
    const t = reduced ? 0 : clock.getElapsedTime();
    if (!reduced && pointer.active) {
      camera.position.x += (pointer.ndc.x * PARALLAX_X - camera.position.x) * 0.05;
      camera.position.y += (pointer.ndc.y * PARALLAX_Y - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);
      pointerWorld.set(pointer.ndc.x, pointer.ndc.y, 0.5).unproject(camera).sub(camera.position).normalize();
      pointerWorld.multiplyScalar(-camera.position.z / pointerWorld.z).add(camera.position);
    }
    bubbles.forEach((b, i) => {
      const home = placeAtDepth(b.spec);
      let x = home.x + Math.sin(t * 0.6 + i) * 0.06;
      let y = home.y + Math.cos(t * 0.5 + i * 1.3) * 0.08;
      if (!reduced && pointer.active && b !== hovered) {
        const dx = x - pointerWorld.x;
        const dy = y - pointerWorld.y;
        const d = Math.hypot(dx, dy);
        if (d > 1e-3 && d < PUSH_RADIUS) {
          const k = ((PUSH_RADIUS - d) / PUSH_RADIUS) * PUSH_STRENGTH;
          x += (dx / d) * k;
          y += (dy / d) * k;
        }
      }
      b.group.position.set(x, y, home.z);
      const grow = !reduced && b === hovered ? HOVER_SCALE : 1;
      b.group.scale.setScalar(b.group.scale.x + (grow - b.group.scale.x) * 0.15);
      const p = project(b.group.position);
      b.label.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    });
    if (!reduced) {
      const turnY = (pointer.active ? pointer.ndc.x * NAME_TURN_Y : 0) + Math.sin(t * 0.4) * 0.06;
      const turnX = pointer.active ? -pointer.ndc.y * NAME_TURN_X : 0;
      name.rotation.y += (turnY - name.rotation.y) * 0.08;
      name.rotation.x += (turnX - name.rotation.x) * 0.08;
    }
    updateHover();
    renderer.render(scene, camera);
  }

  function loop(): void {
    if (!running) return;
    animate();
    frame = requestAnimationFrame(loop);
  }

  const onPointerMove = (event: PointerEvent): void => {
    const r = canvas.getBoundingClientRect();
    pointer.client = { x: event.clientX - r.left, y: event.clientY - r.top };
    pointer.ndc.set((pointer.client.x / r.width) * 2 - 1, -(pointer.client.y / r.height) * 2 + 1);
    pointer.active = true;
    if (!running && !disposed) animate();
  };
  const onPointerLeave = (): void => {
    pointer.active = false;
    hovered = null;
    onHover(null, pointer.client);
  };
  let resizeTimer = 0;
  const resizeObserver = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (disposed) return;
      layout();
      animate();
    }, 120);
  });

  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerdown', onPointerMove);
  stage.addEventListener('pointerleave', onPointerLeave);
  layout();
  resizeObserver.observe(stage);
  animate();

  return {
    start() {
      if (running || disposed) return;
      running = true;
      clock.start();
      loop();
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      running = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      bubbles.forEach((b) => b.label.remove());
      disposeObject(scene);
      envTexture.dispose();
      renderer.dispose();
    },
    bubbleScreenPositions() {
      const r = canvas.getBoundingClientRect();
      return bubbles.map((b) => {
        const p = project(b.group.position);
        return { name: b.spec.name, x: r.left + p.x, y: r.top + p.y };
      });
    },
  };
}

function disposeObject(root: THREE.Object3D): void {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((m) => {
      if (m instanceof THREE.MeshBasicMaterial) m.map?.dispose();
      m.dispose();
    });
  });
}
