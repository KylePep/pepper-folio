import * as THREE from "three";
import {
  ART,
  DESK,
  HOBBIES,
  TORCHES,
  WINDOW,
  PROPS,
  type ArtKey,
  type Hobby,
  type Placement,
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

/* ---------- the desk's slanted board, as a surface ----------
   Desk-local space: origin on the floor under the desk's centre, front toward +z.
   The board's front edge rests on the front of the desktop; it rises toward the back. */
const BOARD = 10; // board thickness
const desk =
  DESK &&
  (() => {
    const t = THREE.MathUtils.degToRad(DESK.tilt);
    const up = new THREE.Vector3(0, Math.sin(t), -Math.cos(t)); // along the board, toward the back
    const normal = new THREE.Vector3(0, Math.cos(t), Math.sin(t)); // out of the board
    const front = new THREE.Vector3(0, DESK.height, DESK.d / 2); // front edge, centre
    const back = front.clone().addScaledVector(up, DESK.d); // raised back edge, centre
    const group = new THREE.Matrix4().compose(
      new THREE.Vector3(DESK.x, -H / 2, DESK.z),
      new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        THREE.MathUtils.degToRad(DESK.turn),
      ),
      new THREE.Vector3(1, 1, 1),
    );
    const groupQuat = new THREE.Quaternion().setFromRotationMatrix(group);
    // a flat image on the board: facing out of it, its top toward the back edge
    const flatQuat = groupQuat
      .clone()
      .multiply(
        new THREE.Quaternion().setFromEuler(
          new THREE.Euler(-(Math.PI / 2 - t), 0, 0),
        ),
      );
    /** board coordinates (x from left edge, y from back edge) → world point, `lift` off the top */
    const halfW = DESK.w / 2;
    const point = (x: number, y: number, lift: number) =>
      back
        .clone()
        .add(new THREE.Vector3(x - halfW, 0, 0))
        .addScaledVector(up, -y)
        .addScaledVector(normal, BOARD + lift)
        .applyMatrix4(group);
    return { t, up, normal, front, back, group, groupQuat, flatQuat, point };
  })();

/* ---------- placing a sprite (torch or object) ----------
   Returns where its centre goes, how it's turned, and whether it should
   keep turning to face the camera. */
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const X_AXIS = new THREE.Vector3(1, 0, 0);
function placeSprite(spot: Placement, w: number, h: number, lift: number) {
  const camera = spot.facing === "camera";
  const none = new THREE.Quaternion();
  if (spot.surface === "floor") {
    return camera
      ? {
          pos: new THREE.Vector3(spot.x, -H / 2 + h / 2, spot.z),
          quat: none,
          camera,
          standing: true,
        }
      : {
          pos: new THREE.Vector3(spot.x, -H / 2 + lift, spot.z),
          quat: new THREE.Quaternion().setFromAxisAngle(X_AXIS, -Math.PI / 2),
          camera,
          standing: false,
        };
  }
  if (spot.surface === "desk") {
    if (!desk)
      throw new Error('Something is placed on surface "desk" but DESK is null');
    if (camera) {
      // stands upright with its bottom edge on the board
      const foot = desk.point(spot.x + w / 2, spot.y + h, 0);
      return {
        pos: foot.setY(foot.y + h / 2),
        quat: none,
        camera,
        standing: false,
      };
    }
    return {
      pos: desk.point(spot.x + w / 2, spot.y + h / 2, lift),
      quat: desk.flatQuat.clone(),
      camera,
      standing: false,
    };
  }
  // on a wall, a turning sprite stands off far enough to swing without clipping
  const s = onSurface(
    spot.surface,
    spot.x,
    spot.y,
    w,
    h,
    // (with thickness, far enough that the body can swing too)
    camera
      ? Math.max(lift, Math.hypot(w / 2, (spot.thickness ?? 0) / 2) + 2)
      : lift,
  );
  return {
    pos: s.pos,
    quat: new THREE.Quaternion().setFromAxisAngle(Y_AXIS, s.rotY),
    camera,
    standing: false,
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

/* ---------- desk geometry ----------
   Boxes and two wedges in desk-local space, all dark wood. Lighting is baked
   like the room's, plus a simple per-face shade so its shape reads clearly. */
function planarUVs(geo: THREE.BufferGeometry) {
  // map the texture by world size on whichever axis each face looks along
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nrm.getX(i)),
      ny = Math.abs(nrm.getY(i)),
      nz = Math.abs(nrm.getZ(i));
    const [u, v] =
      nx >= ny && nx >= nz
        ? [pos.getZ(i), pos.getY(i)]
        : ny >= nz
          ? [pos.getX(i), pos.getZ(i)]
          : [pos.getX(i), pos.getY(i)];
    uv.setXY(i, u / TILE, v / TILE);
  }
}

function buildDesk(
  scene: THREE.Scene,
  dk: NonNullable<typeof desk>,
  map: THREE.Texture,
  lights: Light[],
) {
  if (!DESK) return;
  const { w, d, height } = DESK;
  const group = new THREE.Group();
  group.applyMatrix4(dk.group);
  const wood = new THREE.MeshBasicMaterial({ map, vertexColors: true });
  const leather = new THREE.MeshBasicMaterial({
    color: "#5a2e22",
    vertexColors: true,
  });
  const parts: THREE.Mesh[] = [];
  const box = (
    bw: number,
    bh: number,
    bd: number,
    x: number,
    y: number,
    z: number,
    mat = wood,
  ) => {
    const geo = new THREE.BoxGeometry(bw, bh, bd);
    geo.translate(x, y, z);
    planarUVs(geo);
    const m = new THREE.Mesh(geo, mat);
    parts.push(m);
    group.add(m);
    return m;
  };

  // legs, apron and desktop
  const leg = 18,
    top = 12,
    inset = 10;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      box(
        leg,
        height - top,
        leg,
        sx * (w / 2 - inset - leg / 2),
        (height - top) / 2,
        sz * (d / 2 - inset - leg / 2),
      );
  box(w - 2 * inset, 34, d - 2 * inset, 0, height - top - 17, 0); // apron / drawer box
  box(w - 2 * inset - 40, 22, 2, 0, height - top - 17, d / 2 - inset + 1); // drawer front
  box(w, top, d, 0, height - top / 2, 0); // desktop

  // slanted writing board, resting on the front edge
  const board = new THREE.BoxGeometry(w, BOARD, d);
  planarUVs(board);
  const boardMesh = new THREE.Mesh(board, wood);
  boardMesh.position
    .copy(dk.front)
    .addScaledVector(dk.up, d / 2)
    .addScaledVector(dk.normal, BOARD / 2);
  boardMesh.rotation.x = dk.t; // back edge up
  parts.push(boardMesh);
  group.add(boardMesh);

  // leather writing inlay on the board
  const inlay = new THREE.PlaneGeometry(w - 36, d - 30);
  const inlayMesh = new THREE.Mesh(inlay, leather);
  inlayMesh.position
    .copy(dk.front)
    .addScaledVector(dk.up, d / 2)
    .addScaledVector(dk.normal, BOARD + 0.5);
  inlayMesh.rotation.x = -(Math.PI / 2 - dk.t);
  parts.push(inlayMesh);
  group.add(inlayMesh);

  // lip along the front edge, so things don't slide off
  box(w, 14, 8, 0, height + 7, d / 2 + 4);

  // wedges filling the gap under the raised back of the board
  const rise = dk.back.y - height;
  const tri = new THREE.Shape([
    new THREE.Vector2(d / 2, 0),
    new THREE.Vector2(-d / 2, 0),
    new THREE.Vector2(-d / 2, rise),
  ]);
  for (const sx of [-1, 1]) {
    const geo = new THREE.ExtrudeGeometry(tri, {
      depth: 12,
      bevelEnabled: false,
    });
    geo.rotateY(-Math.PI / 2); // shape's x → desk z; extrudes toward −x
    geo.translate(sx === -1 ? -w / 2 + 12 : w / 2, height, 0);
    geo.computeVertexNormals();
    planarUVs(geo);
    const m = new THREE.Mesh(geo, wood);
    parts.push(m);
    group.add(m);
  }
  box(w - 24, rise, 10, 0, height + rise / 2, -d / 2 + 5); // back panel

  scene.add(group);
  group.updateMatrixWorld(true);

  // bake light: room light at each vertex × a fixed shade per face direction
  const sun = new THREE.Vector3(0.35, 1, 0.55).normalize();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  for (const m of parts) {
    const geo = m.geometry;
    if (!geo.attributes.normal) geo.computeVertexNormals();
    nm.getNormalMatrix(m.matrixWorld);
    const pos = geo.attributes.position;
    const nrm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      n.fromBufferAttribute(nrm, i).applyMatrix3(nm).normalize();
      const shade = 0.5 + 0.6 * Math.max(0, n.dot(sun));
      const [r, g, b] = lightAt(v, "object", lights);
      colors.set([r * shade, g * shade, b * shade], i * 3);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  }
}

export type Dungeon = ReturnType<typeof createDungeon>;

export function createDungeon(canvas: HTMLCanvasElement, HOBBIES: Hobby[]) {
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
    // light comes from the flame: near the top of the sprite, 30px out into the room
    const flame = placeSprite(t, 48, 96, 30).pos;
    if (!(t.surface === "floor" && t.facing === "flat")) flame.y += 22;
    return flame;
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
  // props that glow: light from their centre, a little out into the room and low,
  // where a fire would be
  for (const p of PROPS) {
    if (!p.light) continue;
    const at = placeSprite(p, p.w, p.h, 40).pos;
    if (!(p.surface === "floor" && p.facing === "flat")) at.y -= p.h * 0.15;
    lights.push({
      p: at,
      r: p.light.radius,
      c: p.light.color ?? [1.25, 0.66, 0.26],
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

  /* ---------- desk ---------- */
  if (DESK && desk) buildDesk(scene, desk, textures.desk, lights);

  /* ---------- shared bits for sprites ---------- */
  const billboards: THREE.Object3D[] = []; // turned to face the camera every frame
  const shadowTex = radialTexture("rgba(0,0,0,0.65)");
  const addShadow = (x: number, z: number, w: number) => {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 1.05, Math.max(24, w * 0.25)),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, -H / 2 + 1, z);
    scene.add(shadow);
  };

  /* ---------- building a sprite (torch, prop or object) ----------
     The image is a plane. With `thickness`, black copies of the same image are
     stacked behind it (one instanced draw), so its outline gets a solid body. */
  const makeSprite = (
    spot: Placement,
    w: number,
    h: number,
    map: THREE.Texture,
    lift: number,
  ) => {
    const t = Math.max(0, spot.thickness ?? 0);
    const p = placeSprite(spot, w, h, lift);
    const obj = new THREE.Group();
    const geo = new THREE.PlaneGeometry(w, h);
    const front = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ map, alphaTest: 0.5 }),
    );
    // a turning sprite keeps its body centred on where it stands
    const zFront = p.camera ? t / 2 : 0;
    front.position.z = zFront;
    obj.add(front);
    if (t > 0) {
      const n = Math.min(48, Math.ceil(t / 1.5)); // a layer every ~1.5px reads as solid at this resolution
      const step = t / n;
      const body = new THREE.InstancedMesh(
        geo,
        new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, color: 0x000000 }),
        n,
      );
      const m4 = new THREE.Matrix4();
      for (let i = 0; i < n; i++)
        body.setMatrixAt(i, m4.makeTranslation(0, 0, zFront - (i + 1) * step));
      obj.add(body);
    }
    obj.position.copy(p.pos);
    obj.quaternion.copy(p.quat);
    // a flat thing grows out from its surface, so its back still touches it
    if (!p.camera && t > 0)
      obj.position.addScaledVector(
        new THREE.Vector3(0, 0, 1).applyQuaternion(p.quat),
        t,
      );
    if (p.camera) billboards.push(obj);
    scene.add(obj);
    return { obj, front, p };
  };

  /* ---------- torches ---------- */
  const torchMeshes = TORCHES.map((t, i) => {
    // each torch gets its own texture so they can flicker out of step
    const map = loader.load(ART.torch ?? placeholders.torch, requestRender);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.NearestFilter;
    map.minFilter = THREE.NearestFilter;
    map.repeat.set(0.5, 1);
    map.offset.x = (i % 2) * 0.5;
    const { front, p } = makeSprite(t, 48, 96, map, 1);
    if (p.standing && t.surface === "floor") addShadow(t.x, t.z, 48);
    return front;
  });

  /* ---------- sprite sheets ----------
     Animated sprites get their own copy of the texture so each can step frames. */
  const animated: {
    map: THREE.Texture;
    frames: number;
    fps: number;
    frame: number;
  }[] = [];
  const spriteMap = (art: ArtKey, frames?: number, fps?: number) => {
    if (!frames || frames <= 1) return textures[art];
    const map = loader.load(ART[art] ?? placeholders[art], requestRender);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.NearestFilter;
    map.minFilter = THREE.NearestFilter;
    map.repeat.set(1 / frames, 1);
    animated.push({ map, frames, fps: fps ?? 6, frame: 0 });
    return map;
  };

  /* ---------- props (scenery, not clickable) ---------- */
  PROPS.forEach((pr, i) => {
    // stagger lift a little so props on the same spot don't fight for depth
    const { obj, front, p } = makeSprite(
      pr,
      pr.w,
      pr.h,
      spriteMap(pr.art, pr.frames, pr.fps),
      (pr.surface === "floor" ? 2 : 1) + i * 0.01,
    );
    if (p.standing && pr.surface === "floor") addShadow(pr.x, pr.z, pr.w);
    // a glowing prop is its own light source, so it isn't darkened by the room
    if (!pr.light)
      (front.material as THREE.MeshBasicMaterial).color.setRGB(
        ...lightAt(obj.position, "object", lights),
      );
  });

  /* ---------- hobby objects ---------- */
  type Pickable = {
    hobby: Hobby;
    mesh: THREE.Mesh;
    base: THREE.Color;
  };
  const pickables: Pickable[] = HOBBIES.map((h) => {
    // flat floor objects sit a hair above shadows so they don't flicker into them
    const { obj, front, p } = makeSprite(
      h,
      h.w,
      h.h,
      spriteMap(h.art, h.frames, h.fps),
      h.surface === "floor" ? 2 : 1.5,
    );
    if (p.standing && h.surface === "floor") addShadow(h.x, h.z, h.w);
    const base = new THREE.Color(...lightAt(obj.position, "object", lights));
    (front.material as THREE.MeshBasicMaterial).color.copy(base);
    front.userData.id = h.id;
    return { hobby: h, mesh: front, base };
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
  // sprite sheets: one clock, each object steps at its own fps; redraw only on a new frame
  let spriteTimer = 0;
  const spriteHz = Math.max(0, ...animated.map((a) => a.fps));
  const stepSprites = () => {
    const now = performance.now();
    let changed = false;
    for (const a of animated) {
      const f = Math.floor((now * a.fps) / 1000) % a.frames;
      if (f !== a.frame) {
        a.frame = f;
        a.map.offset.x = f / a.frames;
        changed = true;
      }
    }
    if (changed) requestRender();
  };
  const syncFlicker = () => {
    const on = animating && !lite;
    if (on && !timer) timer = window.setInterval(flicker, 1000 / TORCH_FPS);
    if (on && !spriteTimer && spriteHz)
      spriteTimer = window.setInterval(stepSprites, 1000 / spriteHz);
    if (!on && timer) {
      clearInterval(timer);
      timer = 0;
    }
    if (!on && spriteTimer) {
      clearInterval(spriteTimer);
      spriteTimer = 0;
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
    // the image's top edge: on a wall or standing that's up; lying down it's the far edge
    const v = p.mesh.localToWorld(new THREE.Vector3(0, p.hobby.h / 2, 0));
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
    for (const b of billboards) b.rotation.y = camera.rotation.y; // Doom-style: turn on Y only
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
      if (spriteTimer) clearInterval(spriteTimer);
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