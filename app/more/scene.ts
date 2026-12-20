import * as THREE from "three";
import {
  ART,
  HOBBIES,
  TORCHES,
  WINDOW,
  type ArtKey,
  type Hobby,
} from "./hobbies";
import { makePlaceholderArt } from "./placeholderArt";

/* ==================================================================
   The dungeon, drawn with Three.js.

   Units are the same "room pixels" used in hobbies.tsx. Three.js has y up,
   so a surface's y (measured down from the top) is flipped here.

   The whole scene is rendered into a small canvas (RES_H pixels tall) and
   CSS scales it up with crisp pixels. That keeps the GPU work tiny, even
   on phones, and gives the chunky Doom look for free.

   Nothing is drawn unless something changes: the camera moves, a torch
   flickers, the hover changes or a texture finishes loading.
================================================================== */

export const W = 900; // room width
export const H = 480; // room height
export const D = 1000; // back wall to the room's "front" line
const FRONT = 900; // walls/floor run past the camera so nothing ends in view
export const CAM_Z = 740; // camera distance from room centre (toward the viewer)
export const VFOV = 48.5; // vertical field of view, degrees
const RES_H = 270; // render height in real pixels (Lite: RES_H_LITE)
const RES_H_LITE = 180;
const TILE = 128; // world size of one 32px texture tile (4x)
const TORCH_FPS = 6;

type Surface = "back" | "left" | "right";

/* ---------- placing things on surfaces ---------- */
function onSurface(
  s: Surface,
  x: number,
  y: number,
  w: number,
  h: number,
  lift: number,
) {
  const cy = -(y + h / 2 - H / 2);
  if (s === "back")
    return {
      pos: new THREE.Vector3(x + w / 2 - W / 2, cy, -D / 2 + lift),
      rotY: 0,
    };
  // left: x=0 is mid-wall, x=500 the back corner. right: x=0 is the back corner.
  if (s === "left")
    return {
      pos: new THREE.Vector3(-W / 2 + lift, cy, -(x + w / 2)),
      rotY: Math.PI / 2,
    };
  return {
    pos: new THREE.Vector3(W / 2 - lift, cy, x + w / 2 - D / 2),
    rotY: -Math.PI / 2,
  };
}

/* ---------- baked lighting ----------
   Every surface vertex gets a colour once, at build time: a dim base that
   darkens toward the back, warm light from each torch, cool moonlight under
   the window. The texture is multiplied by it. No real-time lights at all. */
type Light = { p: THREE.Vector3; r: number; c: [number, number, number] };

function lightAt(
  p: THREE.Vector3,
  kind: "wall" | "floor" | "ceil" | "object",
  lights: Light[],
) {
  const t = THREE.MathUtils.clamp((p.z + D / 2) / (D / 2 + CAM_Z), 0, 1); // 0 at back, 1 at camera
  let base = 0.1 + 0.38 * t;
  if (kind === "ceil") base *= 0.45;
  if (kind === "floor") base *= 0.95;
  if (kind === "object") base = Math.max(base, 0.55);
  let r = base * 0.92;
  let g = base * 0.92;
  let b = base * 1.05;
  for (const L of lights) {
    const f = Math.max(0, 1 - p.distanceTo(L.p) / L.r) ** 2;
    r += f * L.c[0];
    g += f * L.c[1];
    b += f * L.c[2];
  }
  return [r, g, b] as const;
}

/* A subdivided plane, placed in the world, with UVs taken from world
   position (so textures line up across pieces) and baked vertex light. */
function surface(
  w: number,
  h: number,
  place: (m: THREE.Object3D) => void,
  uv: (p: THREE.Vector3) => [number, number],
  kind: "wall" | "floor" | "ceil",
  lights: Light[],
  material: THREE.Material,
) {
  const geo = new THREE.PlaneGeometry(
    w,
    h,
    Math.max(1, Math.round(w / 32)),
    Math.max(1, Math.round(h / 32)),
  );
  const mesh = new THREE.Mesh(geo, material);
  place(mesh);
  mesh.updateMatrixWorld();
  const pos = geo.attributes.position;
  const uvs = geo.attributes.uv;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
    const [u, vv] = uv(v);
    uvs.setXY(i, u / TILE, vv / TILE);
    const c = lightAt(v, kind, lights);
    colors.set(c, i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return mesh;
}

function radialTexture(inner: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export type Dungeon = ReturnType<typeof createDungeon>;

export function createDungeon(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#07060a");
  scene.fog = new THREE.Fog("#07060a", 900, 2700);
  const camera = new THREE.PerspectiveCamera(VFOV, 16 / 9, 10, 4000);
  camera.rotation.order = "YXZ";
  camera.position.set(0, 0, CAM_Z);

  let needsRender = true;
  let frame = 0;
  const requestRender = () => {
    needsRender = true;
    if (!frame) frame = requestAnimationFrame(draw);
  };

  /* ---------- textures ---------- */
  const placeholders = makePlaceholderArt(
    (Object.keys(ART) as ArtKey[]).filter((k) => !ART[k]),
  );
  const loader = new THREE.TextureLoader();
  const textures = {} as Record<ArtKey, THREE.Texture>;
  for (const k of Object.keys(ART) as ArtKey[]) {
    const url = ART[k] ?? placeholders[k];
    const t = loader.load(url, requestRender);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestMipmapNearestFilter;
    if (k === "stone" || k === "wood" || k === "beam") {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      // keeps floor and ceiling crisp at grazing angles instead of going muddy
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    }
    textures[k] = t;
  }

  /* ---------- lights (baked) ---------- */
  const torchSpots = TORCHES.map((t) => {
    const flame = onSurface(t.surface, t.x, t.y, 48, 96, 30);
    flame.pos.y += 22; // the flame sits near the top of the sprite
    return flame.pos;
  });
  const lights: Light[] = torchSpots.map((p) => ({
    p,
    r: 470,
    c: [1.25, 0.66, 0.26],
  }));
  if (WINDOW) {
    const winCx = WINDOW.x + WINDOW.w / 2 - W / 2;
    lights.push({
      p: new THREE.Vector3(winCx, -H / 2, -D / 2 + 170),
      r: 260,
      c: [0.12, 0.14, 0.3],
    });
    lights.push({
      p: new THREE.Vector3(
        winCx,
        -(WINDOW.y + WINDOW.h / 2 - H / 2),
        -D / 2 + 60,
      ),
      r: 220,
      c: [0.08, 0.09, 0.2],
    });
  }

  /* ---------- room ---------- */
  const mat = (map: THREE.Texture) =>
    new THREE.MeshBasicMaterial({ map, vertexColors: true });
  const stoneMat = mat(textures.stone);
  const woodMat = mat(textures.wood);
  const beamMat = mat(textures.beam);
  const len = D / 2 + FRONT;
  const zMid = (FRONT - D / 2) / 2;

  scene.add(
    surface(
      W,
      len,
      (m) => {
        m.rotation.x = -Math.PI / 2;
        m.position.set(0, -H / 2, zMid);
      },
      (p) => [p.x + W / 2, p.z],
      "floor",
      lights,
      woodMat,
    ),
    surface(
      W,
      len,
      (m) => {
        m.rotation.x = Math.PI / 2;
        m.position.set(0, H / 2, zMid);
      },
      (p) => [p.x + W / 2, p.z],
      "ceil",
      lights,
      beamMat,
    ),
    surface(
      len,
      H,
      (m) => {
        m.rotation.y = Math.PI / 2;
        m.position.set(-W / 2, 0, zMid);
      },
      (p) => [-p.z, p.y + H / 2],
      "wall",
      lights,
      stoneMat,
    ),
    surface(
      len,
      H,
      (m) => {
        m.rotation.y = -Math.PI / 2;
        m.position.set(W / 2, 0, zMid);
      },
      (p) => [p.z, p.y + H / 2],
      "wall",
      lights,
      stoneMat,
    ),
  );

  // back wall, built around the window opening
  const backPiece = (x0: number, x1: number, y0: number, y1: number) => {
    // x/y in back-wall coordinates (0..W, 0..H, y down)
    if (x1 - x0 <= 0 || y1 - y0 <= 0) return;
    scene.add(
      surface(
        x1 - x0,
        y1 - y0,
        (m) =>
          m.position.set(
            (x0 + x1) / 2 - W / 2,
            -((y0 + y1) / 2 - H / 2),
            -D / 2,
          ),
        (p) => [p.x + W / 2, p.y + H / 2],
        "wall",
        lights,
        stoneMat,
      ),
    );
  };
  if (WINDOW) {
    const { x, y, w, h } = WINDOW;
    backPiece(0, x, 0, H);
    backPiece(x + w, W, 0, H);
    backPiece(x, x + w, 0, y);
    backPiece(x, x + w, y + h, H);

    const cx = x + w / 2 - W / 2;
    const cy = -(y + h / 2 - H / 2);
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(512, 384), // 128×96 art at 4x
      new THREE.MeshBasicMaterial({ map: textures.sky, fog: false }),
    );
    sky.position.set(cx, cy, -D / 2 - WINDOW.depth);
    scene.add(sky);

    const f = onSurface("back", x - 16, y - 16, w + 32, h + 32, 1);
    const frameMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 32, h + 32),
      new THREE.MeshBasicMaterial({
        map: textures.window,
        alphaTest: 0.5,
        color: new THREE.Color(...lightAt(f.pos, "object", lights)),
      }),
    );
    frameMesh.position.copy(f.pos);
    scene.add(frameMesh);
  } else {
    backPiece(0, W, 0, H);
  }

  /* ---------- torches ---------- */
  const torchMeshes = TORCHES.map((t, i) => {
    // each torch gets its own texture so they can flicker out of step
    const map = loader.load(ART.torch ?? placeholders.torch, requestRender);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.NearestFilter;
    map.minFilter = THREE.NearestFilter;
    map.repeat.set(0.5, 1);
    map.offset.x = (i % 2) * 0.5;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(48, 96),
      new THREE.MeshBasicMaterial({ map, alphaTest: 0.5 }),
    );
    const s = onSurface(t.surface, t.x, t.y, 48, 96, 1);
    m.position.copy(s.pos);
    m.rotation.y = s.rotY;
    scene.add(m);
    return m;
  });

  /* ---------- hobby objects ---------- */
  const shadowTex = radialTexture("rgba(0,0,0,0.65)");
  type Pickable = {
    hobby: Hobby;
    mesh: THREE.Mesh;
    base: THREE.Color;
    billboard: boolean;
  };
  const pickables: Pickable[] = HOBBIES.map((h) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(h.w, h.h),
      new THREE.MeshBasicMaterial({ map: textures[h.art], alphaTest: 0.5 }),
    );
    let billboard = false;
    if (h.surface === "floor") {
      billboard = true;
      mesh.position.set(h.x, -H / 2 + h.h / 2, h.z);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(270, 64),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(h.x, -H / 2 + 1, h.z);
      scene.add(shadow);
    } else {
      const s = onSurface(h.surface, h.x, h.y, h.w, h.h, 1.5);
      mesh.position.copy(s.pos);
      mesh.rotation.y = s.rotY;
    }
    const base = new THREE.Color(...lightAt(mesh.position, "object", lights));
    (mesh.material as THREE.MeshBasicMaterial).color.copy(base);
    mesh.userData.id = h.id;
    scene.add(mesh);
    return { hobby: h, mesh, base, billboard };
  });

  /* ---------- camera ---------- */
  let yaw = 0,
    pitch = 0,
    sway = 0;
  const setView = (yawDeg: number, pitchDeg: number, swayPx: number) => {
    yaw = yawDeg;
    pitch = pitchDeg;
    sway = swayPx;
    requestRender();
  };

  /* ---------- size ---------- */
  let lite = false;
  let cssW = 1,
    cssH = 1;
  const resize = (w: number, h: number) => {
    cssW = w;
    cssH = h;
    const rh = lite ? RES_H_LITE : RES_H;
    const rw = Math.max(1, Math.round((rh * w) / h));
    renderer.setSize(rw, rh, false);
    camera.aspect = rw / rh;
    // put the horizon a touch above centre
    camera.setViewOffset(rw, rh, 0, rh * 0.03, rw, rh);
    camera.updateProjectionMatrix();
    requestRender();
  };
  const halfHFov = () =>
    THREE.MathUtils.radToDeg(
      Math.atan(Math.tan(THREE.MathUtils.degToRad(VFOV / 2)) * camera.aspect),
    );

  /* ---------- torch flicker ---------- */
  let animating = true;
  let timer = 0;
  let tick = 0;
  const flicker = () => {
    tick++;
    torchMeshes.forEach((m, i) => {
      (m.material as THREE.MeshBasicMaterial).map!.offset.x =
        ((tick + i) % 2) * 0.5;
    });
    requestRender();
  };
  const syncFlicker = () => {
    const on = animating && !lite;
    if (on && !timer) timer = window.setInterval(flicker, 1000 / TORCH_FPS);
    if (!on && timer) {
      clearInterval(timer);
      timer = 0;
    }
  };
  syncFlicker();

  /* ---------- hover + picking ---------- */
  let hovered: string | null = null;
  const setHover = (id: string | null) => {
    if (id === hovered) return;
    hovered = id;
    for (const p of pickables) {
      const c = (p.mesh.material as THREE.MeshBasicMaterial).color;
      c.copy(p.base);
      if (p.hobby.id === id) c.multiplyScalar(1.6);
    }
    requestRender();
  };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  /** x/y are 0..1 across the canvas. Returns the hobby under that point, if any. */
  const pick = (x: number, y: number) => {
    ndc.set(x * 2 - 1, -(y * 2 - 1));
    camera.updateMatrixWorld();
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(pickables.map((p) => p.mesh))[0];
    return hit ? (hit.object.userData.id as string) : null;
  };
  /** Where a hobby's top edge lands on screen, 0..1, for placing a label. */
  const labelPoint = (id: string) => {
    const p = pickables.find((q) => q.hobby.id === id);
    if (!p) return null;
    const v = p.mesh.position.clone();
    v.y += p.hobby.h / 2;
    v.project(camera);
    if (v.z > 1) return null;
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
  };

  /* ---------- draw ---------- */
  function draw() {
    frame = 0;
    if (!needsRender) return;
    needsRender = false;
    camera.position.set(sway, 0, CAM_Z);
    camera.rotation.set(
      THREE.MathUtils.degToRad(pitch),
      THREE.MathUtils.degToRad(-yaw),
      0,
    );
    for (const p of pickables)
      if (p.billboard) p.mesh.rotation.y = camera.rotation.y; // Doom-style: turn on Y only
    renderer.render(scene, camera);
  }

  return {
    setView,
    resize,
    halfHFov,
    pick,
    labelPoint,
    setHover,
    setAnimating(on: boolean) {
      animating = on;
      syncFlicker();
    },
    setLite(on: boolean) {
      lite = on;
      syncFlicker();
      resize(cssW, cssH);
    },
    dispose() {
      if (frame) cancelAnimationFrame(frame);
      if (timer) clearInterval(timer);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.MeshBasicMaterial;
          m.map?.dispose();
          m.dispose();
        }
      });
      shadowTex.dispose();
      renderer.dispose();
    },
  };
}