import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { initTextures, furnish } from "./interior.js";
import specs from "./config.json";
const $ = (id) => document.getElementById(id), stage = $("stage");
async function build() {
  const textures = await initTextures();
  let scene = new T.Scene();
  scene.background = new T.Color("#e8e5dc");
  const rend = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-perf\
ormance" });
  stage.appendChild(rend.domElement);
  rend.shadowMap.enabled = true;
  rend.shadowMap.type = T.PCFSoftShadowMap;
  rend.toneMapping = T.ACESFilmicToneMapping;
  rend.toneMappingExposure = 1.08;
  const camera = new T.PerspectiveCamera(40, 1, 0.04, 160);
  let controls = new OrbitControls(camera, rend.domElement);
  controls.maxPolarAngle = Math.PI * 0.525;
  controls.minDistance = 0.45;
  controls.maxDistance = 23;
  controls.enablePan = false;
  const hemi = new T.HemisphereLight(16776440, 16772057, 1.04);
  scene.add(hemi);
  const sun = new T.DirectionalLight(16772047, 1.7);
  sun.position.set(3.7, 5.5, -2.6);
  sun.target.position.set(0.9, 0.35, 1.76);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.55, right: 2.55, top: 2.63, bottom: -2.63, near: 0.2, far: 15 });
  sun.shadow.bias = -18e-5;
  sun.shadow.normalBias = 4e-3;
  scene.add(sun, sun.target);
  const fill = new T.DirectionalLight(15069951, 0.94);
  fill.position.set(2, 3, 4);
  scene.add(fill);
  const area = new T.PointLight(14873855, 3.55, 4.6, 1.65);
  area.position.set(1.74, 1.99, 0.35);
  scene.add(area);
  let idx = 0, view = "overview", seated = true, drawer = 0, busy = false;
  const rooms = specs.map((s) => furnish(s, textures));
  for (let m of rooms) scene.add(m.room);
  const rtarget = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, samples: 4 });
  let composer = new EffectComposer(rend, rtarget);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, 16, 16, void 0, { radius: 0.37, distanceExponent: 1.25, thickness: 0.24,
  scale: 1.76, samples: 24, screenSpaceRadius: false }, { radius: 6, samples: 12, rings: 3 });
  ao.output = GTAOPass.OUTPUT.Default;
  ao.blendIntensity = 0.97;
  composer.addPass(ao);
  composer.addPass(new OutputPass());
  function walls() {
    let r = rooms[idx], p = camera.position;
    let top = view === "plan" && p.y > 3.5;
    r.west.visible = p.x >= -0.02 && !top;
    r.east.visible = p.x <= 2.68 && !top;
    r.south.visible = p.z < 3.17 && !top;
    r.north.visible = p.z >= -0.01 && !top;
    r.ceiling.visible = p.y < 2.78 && !top && (p.z < 3.19 || view === "entry") && p.z > 0 && p.x > 0 && p.x < 2.66;
  }
  let pending = 0, lofi = false;
  function render() {
    pending = 0;
    walls();
    if (lofi) rend.render(scene, camera);
    else composer.render();
  }
  function schedule() {
    if (!pending && !busy) pending = requestAnimationFrame(render);
  }
  controls.addEventListener("change", schedule);
  controls.addEventListener("start", () => {
    lofi = true;
  });
  controls.addEventListener("end", () => {
    lofi = false;
    schedule();
  });
  const v3 = (...l) => new T.Vector3(...l);
  function fit(dir, target, points, pad = 1.07) {
    let a = v3(...dir).normalize(), o = v3(...target);
    let right = v3(0, 1, 0).cross(a).normalize(), up = a.clone().cross(right);
    let tan = Math.tan(camera.fov * Math.PI / 360);
    let distance = Math.max(...points.map((k) => {
      let q = v3(...k).sub(o);
      return q.dot(a) + Math.max(Math.abs(q.dot(right)) / (tan * camera.aspect), Math.abs(q.dot(up)) / tan) * pad;
    }));
    controls.target.copy(o);
    camera.position.copy(o.addScaledVector(a, distance));
  }
  function corners(x0, x1, y0, y1, z0, z1) {
    let a = [];
    for (let x of [x0, x1]) for (let y of [y0, y1]) for (let z of [z0, z1]) a.push([x, y, z]);
    return a;
  }
  function pose() {
    busy = true;
    let a = camera.aspect;
    camera.fov = 33;
    controls.maxDistance = 145;
    if (view === "overview") {
      const pts = [...corners(-0.1, 2.76, -0.11, 0, -0.1, 3.27), ...corners(-0.1, 2.76, 2.8, 2.8, -0.1, 0), ...corners(
      -0.1, 0, 2.8, 2.8, 0, 3.19)];
      fit([1.13, 1.19, 0.94], [1.28, 1.09, 1.54], pts, a < 0.78 ? 1.03 : 1.075);
    } else if (view === "entry") {
      camera.fov = Math.min(100, Math.max(54, 2 * Math.atan(0.785 / a) * 180 / Math.PI));
      camera.position.set(1.84, 1.4, 4.19);
      controls.target.set(1.275, 0.872, 0.97);
    } else if (view === "bed") {
      camera.fov = 39;
      fit([1, 0.12, 0.16], [0.91, 1.04, 1.59], corners(0.015, 1.53, 0, 2.04, 0.01, 3.16), 1.11);
    } else if (view === "desk") {
      camera.fov = Math.min(87, Math.max(57, 2 * Math.atan(0.71 / a) * 180 / Math.PI));
      camera.position.set(1.592, 1.48, 2.99);
      controls.target.set(2.19, 0.9, 1.585);
    } else {
      camera.fov = 7;
      fit([0, 1, 3e-4], [1.33, 0.1, 1.585], corners(-0.12, 2.78, -0.1, 2.05, -0.115, 3.285), 1.055);
    }
    camera.updateProjectionMatrix();
    controls.update();
    busy = false;
    render();
  }
  function ui(reset = false) {
    rooms.forEach((t, i) => t.room.visible = i === idx);
    let m = rooms[idx], s = specs[idx];
    m.position(seated, drawer);
    document.querySelectorAll("[data-v]").forEach((el) => el.setAttribute("aria-pressed", el.dataset.v === view));
    document.querySelectorAll("[data-w]").forEach((el) => el.setAttribute("aria-pressed", +el.dataset.w === idx));
    $("chair").textContent = seated ? "收进椅子" : "拉出椅子";
    $("lower").textContent = drawer === 1 ? "收起下抽" : "拉开下抽";
    $("upper").textContent = drawer === 2 ? "收起上抽" : "拉开上抽";
    $("lower").setAttribute("aria-pressed", drawer === 1);
    $("upper").setAttribute("aria-pressed", drawer === 2);
    $("gap").textContent = s.gap;
    $("rear").textContent = +(s.gap - (seated ? s.exposed : s.tucked) * 100).toFixed(1);
    $("depths").textContent = `${Math.round(s.Y * 100)} / ${Math.round(s.T * 100)}`;
    $("stock").textContent = s.total;
    $("detail").textContent = { entry: "入口剖视 · 向北", plan: "正上方 · 上北下南", bed: "床柜正面\
 · 隐去桌椅", desk: "学习区", overview: "东南侧剖视" }[view] + "　/　" + (seated ? "坐用位" :
    "收纳位") + (drawer === 1 ? " · 下抽打开" : drawer === 2 ? " · 上抽打开" : "");
    for (let g of [m.chair, m.desk, m.room.children.find((a) => a.name === "Desk accessories")]) g.visible = view !==
    "bed";
    if (reset) pose();
    else render();
  }
  const resize = () => {
    let w = stage.clientWidth, h = stage.clientHeight, d = Math.min(window.devicePixelRatio || 1, 1.7, Math.sqrt(
    35e5 / (w * h)));
    if (!h || !w) return;
    camera.aspect = w / h;
    rend.setPixelRatio(d);
    rend.setSize(w, h, false);
    composer.setPixelRatio(d);
    composer.setSize(w, h);
    ui(true);
  };
  document.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => {
    view = b.dataset.v;
    ui(true);
  });
  document.querySelectorAll("[data-w]").forEach((b) => b.onclick = () => {
    idx = +b.dataset.w;
    ui();
  });
  $("chair").onclick = () => {
    seated = !seated;
    if (view === "bed") {
      view = "overview";
      ui(true);
    } else ui();
  };
  $("lower").onclick = () => {
    drawer = drawer === 1 ? 0 : 1;
    ui();
  };
  $("upper").onclick = () => {
    drawer = drawer === 2 ? 0 : 2;
    ui();
  };
  $("reset").onclick = () => {
    view = "overview";
    seated = true;
    drawer = 0;
    ui(true);
  };
  $("save").onclick = () => {
    render();
    const a = document.createElement("a");
    a.download = `NW-${135 + 15 * idx}-${view}.png`;
    a.href = rend.domElement.toDataURL("image/png");
    a.click();
  };
  function measure() {
    let t = rooms[idx], box = (x) => {
      let r = new T.Box3().setFromObject(x, true);
      return [r.min.toArray(), r.max.toArray()].map((vec) => vec.map((n) => +n.toFixed(4)));
    };
    return { idx, view, seated, drawer, bed: box(t.bed), desk: box(t.desk), ward: box(t.ward), chair: box(t.chair),
    stairs: box(t.step), extract: t.sliding.map((s) => box(s)), visible: t.room.children.filter((x) => x.visible).
    map((x) => x.name), camera: camera.position.toArray(), source: specs[idx] };
  }
  window.studio = { measure, render, async glb() {
    let copy = rooms[idx].room.clone();
    for (let part of copy.children) part.visible = !["East wall", "South entrance", "Ceiling"].includes(part.name);
    copy.traverse((o) => {
      if (o.isMesh && o.geometry.index === null) {
        let g = o.geometry.clone();
        g.clearGroups();
        o.geometry = g;
      }
    });
    let data = await new GLTFExporter().parseAsync(copy, { binary: true, onlyVisible: true, maxTextureSize: 1536 });
    let bytes = new Uint8Array(data), out = "";
    for (let i = 0; i < bytes.length; i += 24576) out += btoa(String.fromCharCode(...bytes.subarray(i, i + 24576)));
    return out;
  } };
  resize();
  new ResizeObserver(resize).observe(stage);
  $("status").textContent = "";
  window.studioReady = true;
}
build().catch((e) => {
  console.error(e);
  $("status").textContent = "此窗口无法显示 3D，请下载文件后使用支持 WebGL 2 的浏览器打开。";
});
