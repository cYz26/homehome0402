import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import img from "./oak.jpg";
import backdrop from "./outdoors.jpg";
export async function initTextures() {
  const loader = new T.TextureLoader();
  let [wood, sky] = await Promise.all([img, backdrop].map((s) => loader.loadAsync(s)));
  for (let t of [wood, sky]) {
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 6;
    t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
  }
  return { wood, sky };
}
export function furnish(v, maps) {
  const room = new T.Group();
  room.name = "NW 402  |  " + v.W * 100 + " cm";
  function group(parent, name) {
    let g = new T.Group();
    g.name = name;
    parent.add(g);
    return g;
  }
  const west = group(room, "West wall"), north = group(room, "North window"), east = group(room, "East wall"),
  south = group(room, "South entrance"), floor = group(room, "Floor"), ceiling = group(room, "Ceiling");
  const bed = group(room, "01 • Deck and frame"), guard = group(room, "02 • Bed rails"), shelf = group(room,
  "03 • Reading shelves"), ward = group(room, "04 • Wardrobe"), step = group(room, "05 & 06 • Stairs"), nook = group(
  room, "Reading corner"), linen = group(room, "Bedding");
  const desk = group(room, "Student desk"), chair = group(room, "Chair"), access = group(room, "Desk accessori\
es");
  const V = (x, y, z) => new T.Vector3(x, y, z);
  let seed = 541;
  const rnd = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  const cache = /* @__PURE__ */ new Map();
  function mat(c) {
    if (c?.isMaterial) return c;
    if (cache.has(c)) return cache.get(c);
    let a = new T.MeshStandardMaterial({ color: c, roughness: 0.83 });
    a.name = c;
    cache.set(c, a);
    return a;
  }
  function oak(tint = "#ffffff", sc = 1) {
    let m = new T.MeshStandardMaterial({ map: maps.wood, color: tint, roughness: 0.62 });
    m.userData.grain = sc;
    m.name = "Oak " + tint;
    return m;
  }
  const O = oak("#ebd9cc"), edge = oak("#dbcbba"), light = oak("#f8e6ce"), inner = oak("#c6ae98"), warm = "#f6\
f1e6", trim = "#fffdf6", blanket = "#a3bcb9", dust = "#c07d63", coal = "#443d36", sage = "#64867c", gold = "#b\
d915e", stone = "#dfd6c9";
  function grain(geo, axis, scale = 1) {
    let p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv;
    let offset = rnd(), vo = rnd();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.
      abs(n.getZ(i));
      let coords = [x, y, z], cross = [0, 1, 2].filter((j) => j !== axis), norm = [nx, ny, nz];
      let o = norm[cross[0]] > norm[cross[1]] ? cross[1] : cross[0];
      let l = norm[axis] > 0.79 ? cross.find((j) => j !== o) : axis;
      u.setXY(i, offset + coords[o] * 0.94 * scale, vo + coords[l] * 0.59 * scale);
    }
    return geo;
  }
  function mesh(g, geo, c, x, y, z, name = "") {
    let obj = new T.Mesh(geo, mat(c));
    obj.position.set(x, y, z);
    obj.castShadow = obj.receiveShadow = true;
    g.add(obj);
    obj.name = name || g.name + " / " + g.children.length;
    return obj;
  }
  function box(g, x, y, z, a, b, c, m, r = 3e-3, ax = -1, tag = "") {
    if (Math.min(a, b, c) < 1e-5) throw Error("Invalid dimensions " + g.name);
    let geo = r ? new RoundedBoxGeometry(a, b, c, r > 0.016 ? 4 : 2, Math.min(a / 2, b / 2, c / 2, r)) : new T.
    BoxGeometry(a, b, c);
    if (m?.userData?.grain) grain(geo, ax < 0 ? [a, b, c].indexOf(Math.max(a, b, c)) : ax, m.userData.grain);
    return mesh(g, geo, m, x, y, z, tag);
  }
  function ball(g, x, y, z, a, b, c, m, tag = "") {
    let o = mesh(g, new T.SphereGeometry(1, 32, 22), m, x, y, z, tag);
    o.scale.set(a, b, c);
    return o;
  }
  function rod(g, a, b, rad, m, top2 = rad) {
    let d = V(...b).sub(V(...a)), ctr = V(...a).addScaledVector(d, 0.5);
    let ob = mesh(g, new T.CylinderGeometry(top2, rad, d.length(), 20), m, ...ctr.toArray());
    ob.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    return ob;
  }
  function yrod(g, x, y, z, r, h, m, top2 = r) {
    return rod(g, [x, y, z], [x, y + h, z], r, m, top2);
  }
  // Vertical board, face normal +X. Shape's horizontal coordinates run from south to north.
  function panel(g, x, y, z, w, h, thick, rad, m, holes = 0, vertical = false) {
    let [bl, br, tr, tl] = Array.isArray(rad) ? rad : [rad, rad, rad, rad];
    let sh = new T.Shape();
    sh.moveTo(bl, 0);
    sh.lineTo(w - br, 0);
    sh.quadraticCurveTo(w, 0, w, br);
    sh.lineTo(w, h - tr);
    sh.quadraticCurveTo(w, h, w - tr, h);
    sh.lineTo(tl, h);
    sh.quadraticCurveTo(0, h, 0, h - tl);
    sh.lineTo(0, bl);
    sh.quadraticCurveTo(0, 0, bl, 0);
    if (holes) {
      let gap = 0.042, ww = (w - gap * (holes + 1)) / holes;
      for (let j = 0; j < holes; j++) {
        let p = new T.Path(), x0 = gap + (gap + ww) * j, b = 0.055, t = h - 0.052 - ww / 2;
        p.moveTo(x0, b);
        p.lineTo(x0, t);
        p.absarc(x0 + ww / 2, t, ww / 2, Math.PI, 0, true);
        p.lineTo(x0 + ww, b);
        p.closePath();
        sh.holes.push(p);
      }
    }
    let geo = new T.ExtrudeGeometry(sh, { depth: thick - 4e-3, bevelEnabled: true, bevelSegments: 3, steps: 1,
    bevelSize: 2e-3, bevelThickness: 2e-3, curveSegments: 12 });
    geo.translate(0, 0, -(thick - 4e-3) / 2);
    geo.rotateY(Math.PI / 2);
    if (m.userData?.grain) grain(geo, vertical ? 1 : 2);
    return mesh(g, geo, m, x, y, z + w / 2);
  }
  const W = v.W, H = v.H, X = v.west, B = X + W, A = v.U, back = v.J, K = back + A, S = K + v.L, P = v.P, Z = v.
  Z, M = X + W / 2, U = X + v.D, F = U + v.Y, fh = v.R;
  const noShade = (m) => {
    m.castShadow = false;
    return m;
  };
  // Shell, with north window and south door in measured coordinates.
  box(floor, P / 2, -0.064, Z / 2, P + 0.21, 0.105, Z + 0.21, "#dfd5c5", 6e-3);
  let planks = Array.from({ length: 6 }, (_, i) => oak(["#f3ebe0", "#f1e4d3", "#fff5e4", "#efdecb", "#e9d9c5",
  "#fff8e7"][i], 1.2));
  for (let i = 0; i < 18; i++) {
    let w = P / 18;
    let a = 0;
    for (let j = 0; a < Z - 1e-4; j++) {
      let b = Math.min(Z, a + (j ? 1.48 : 0.28 + 0.37 * (i % 4)));
      if (Z - b < 0.12) b = Z;
      box(floor, (i + 0.5) * w, -6e-3, (a + b) / 2, w - 1e-3, 0.012, b - a - 1e-3, planks[Math.floor(rnd() * 6)],
      7e-4, 2);
      a = b;
    }
  }
  for (const [g, x] of [[west, -0.05], [east, P + 0.05]]) {
    noShade(box(g, x, 1.4, Z / 2, 0.1, 2.8, Z + 0.18, warm, 1e-3));
    let xx = x < 0 ? 6e-3 : P - 6e-3;
    box(g, xx, 0.046, Z / 2, 0.012, 0.092, Z, trim);
    noShade(box(g, xx, 2.69, Z / 2, 0.048, 0.158, Z, trim));
    noShade(box(g, xx, 2.605, Z / 2, 0.063, 0.022, Z, "#ece3d6"));
  }
  const L = 0.835, R = 2.525, sill = v.WD, top = 2.49, center = (L + R) / 2;
  function wb(g, l, r, b, t, z) {
    return noShade(box(g, (l + r) / 2, (b + t) / 2, z, r - l, t - b, 0.1, warm, 0));
  }
  wb(north, 0, L, 0, 2.8, -0.05);
  wb(north, R, P, 0, 2.8, -0.05);
  wb(north, L, R, 0, sill, -0.05);
  wb(north, L, R, top, 2.8, -0.05);
  box(north, center, sill - 0.014, -0.041, R - L + 0.035, 0.028, 0.111, "#f8f3e8");
  noShade(box(north, P / 2, 2.69, 0.012, P, 0.16, 0.045, trim));
  noShade(box(north, P / 2, 2.605, 0.017, P, 0.022, 0.063, "#ece3d6"));
  let pane = new T.MeshBasicMaterial({ map: maps.sky, side: T.DoubleSide, toneMapped: false });
  let sk = mesh(north, new T.PlaneGeometry(R - L, top - sill), pane, center, (top + sill) / 2, -0.092);
  sk.castShadow = sk.receiveShadow = false;
  for (let x of [L + 0.025, R - 0.025, 1.86]) noShade(box(north, x, (sill + top) / 2, -0.047, 0.05, top - sill,
  0.06, "#f7f6f0"));
  for (let y of [sill + 0.024, top - 0.024, 2.085]) noShade(box(north, center, y, -0.044, R - L, 0.048, 0.066,
  "#fbfaf2"));
  for (let i = 0; i < 26; i++) {
    let l = noShade(box(north, center, 2.465 - i * 0.033, -5e-3, R - L - 0.015, 23e-4, 0.035, "#eee9da", 6e-4));
    l.rotation.x = -0.64;
  }
  for (let x of [L + 0.12, R - 0.12, center]) yrod(north, x, 1.625, 0.011, 19e-4, 0.84, "#d5cbb9");
  noShade(box(north, center, 1.619, -2e-3, R - L - 0.015, 0.019, 0.04, "#fffdf6"));
  noShade(box(north, center, 2.46, -4e-3, R - L, 0.054, 0.058, trim));
  wb(south, 0, 1.65, 0, 2.8, Z + 0.05);
  wb(south, 2.55, P, 0, 2.8, Z + 0.05);
  wb(south, 1.65, 2.55, 2.2, 2.8, Z + 0.05);
  for (let xx of [1.65, 2.55]) box(south, xx, 1.106, Z + 0.016, 0.045, 2.212, 0.062, trim);
  box(south, 2.1, 2.202, Z + 0.02, 0.95, 0.05, 0.064, trim);
  box(south, 2.1, 1.098, Z + 0.044, 0.875, 2.185, 0.04, "#f4eee5");
  box(south, 1.78, 0.96, Z + 8e-3, 0.14, 0.026, 0.046, coal, 9e-3);
  noShade(box(ceiling, 1.33, 2.85, 1.585, 2.86, 0.1, 3.37, "#fffaf3", 0));
  // Wardrobe 1.15 × .60 × 2.00. Door thickness is included.
  const centerZ = back + A / 2;
  box(ward, X + 9e-3, 1, centerZ, 0.018, 2, A, inner, 2e-3);
  for (let z of [back + 0.01, K - 0.01]) box(ward, X + 0.29, 1, z, 0.58, 2, 0.02, O, 3e-3, 1);
  for (let y of [0.012, 0.593, 1.99]) box(ward, X + 0.3, y, centerZ, 0.6, 0.02, A - 3e-3, O, 3e-3, 2);
  box(ward, X + 0.3, 1.294, centerZ, 0.56, 1.38, 0.018, inner);
  for (let y of [1.53, 1.8]) box(ward, X + 0.303, y, centerZ, 0.55, 0.018, A - 0.044, light);
  box(ward, U - 0.024, 1.3, centerZ, 4e-3, 1.364, A - 0.035, "#49372d", 0);
  for (let i = 0; i < 2; i++) panel(ward, U - 0.011, 0.617, back + A * (0.25 + 0.5 * i), A / 2 - 0.011, 1.35, 0.021,
  i ? [8e-3, 0.047, 0.047, 8e-3] : [0.047, 8e-3, 8e-3, 0.047], O, 0, true);
  const sliding = [];
  for (let j = 0; j < 2; j++) {
    let tip = j ? F : B, dep = tip - U, low = j * fh, drawDepth = j ? v.UE : v.DE;
    box(step, U + dep / 2, low + fh - 0.012, centerZ, dep, 0.024, A, light, 55e-4, 2, j ? "Upper tread" : "Sha\
red tread deck");
    if (j === 0) box(step, U + dep / 2, 0.01, centerZ, dep, 0.02, A, edge);
    for (let z of [back + 0.01, K - 0.01]) box(step, U + dep / 2, low + 0.14, z, dep, 0.275, 0.02, O, 3e-3, 0);
    box(step, U + 8e-3, low + 0.15, centerZ, 0.016, 0.275, A - 0.044, inner);
    box(step, tip - 0.044, low + 0.263, centerZ, 0.05, 0.017, A - 0.04, "#77583f");
    let dr = group(step, j ? "Upper drawer" : "Lower drawer");
    sliding.push(dr);
    box(dr, tip - 0.011, low + 0.136, centerZ, 0.022, 0.236, A - 0.051, O, 6e-3, 2, "Drawer front");
    for (let z of [centerZ - 0.532, centerZ + 0.532]) box(dr, tip - 0.024 - drawDepth / 2, low + 0.142, z, drawDepth,
    0.22, 0.016, edge, 2e-3, 0);
    for (let dx2 of [9e-3, drawDepth - 9e-3]) box(dr, tip - 0.024 - dx2, low + 0.142, centerZ, 0.018, 0.22, 1.048,
    edge, 2e-3, 2);
    box(dr, tip - 0.024 - drawDepth / 2, low + 0.031, centerZ, drawDepth, 0.012, 1.08, light, 1e-3);
  }
  // Raised bed, 4 arch openings, continuous shelf at head. Deck top = 1 m.
  box(bed, M, H - 0.015, K + 1, W - 0.052, 0.03, 1.955, light, 3e-3, 2, "Deck 100 cm");
  for (let x of [X + 0.024, B - 0.024]) {
    box(bed, x, H - 0.065, K + 1, 0.045, 0.13, 1.917, O, 4e-3, 2);
    for (let z of [K + 0.043, S - 0.043]) panel(bed, x, 2e-3, z, 0.082, 1.408, 0.048, [2e-3, 2e-3, 0.032, 0.032],
    O, 0, true);
  }
  for (let z of [K + 0.028, S - 0.028]) box(bed, M, 0.947, z, W - 0.061, 0.1, 0.041, O, 4e-3, 0);
  for (let z of [K + 0.25, K + 0.72, K + 1.18, K + 1.59]) box(bed, M, 0.937, z, W - 0.094, 0.068, 0.045, edge);
  box(bed, X + 0.037, 0.229, K + 0.88, 0.04, 0.09, 1.724, O);
  box(bed, M, 0.222, K + 0.035, W - 0.08, 0.09, 0.044, O);
  box(guard, X + 0.028, 1.287, K + 1, 0.033, 0.18, 1.89, O, 6e-3);
  box(guard, M, 1.184, S - 0.024, W - 0.06, 0.393, 0.033, O, 0.011, 0);
  // Access slot from the upper platform; the outer edge of the slot faces the lower tread.
  let slot = 0.46, leftW = v.D, rightW = W - leftW - slot;
  for (let [xx, w] of [[X + leftW / 2, leftW], [B - rightW / 2, rightW]]) box(guard, xx, 1.189, K + 0.033, w -
  0.018, 0.39, 0.036, O, 0.012, 1);
  let fx = B - 0.029;
  panel(guard, fx, 1.002, K + 0.467, 0.791, 0.38, 0.034, 7e-3, O, 4);
  for (let y of [1.055, 1.33]) box(guard, fx, y, K + 1.392, 0.033, 0.105, 1.121, O, 5e-3, 2);
  for (let z of [K + 0.852, K + 1.381, S - 0.092]) box(guard, B - 0.023, 1.194, z, 0.044, 0.391, 0.033, light,
  6e-3);
  // Six open cubbies facing the reading nook.
  const hz = S - v.S;
  box(shelf, M, 0.45, S - 0.016, W - 0.085, 0.9, 0.014, edge, 2e-3, 1);
  for (let x of [X + 0.063, M, B - 0.063]) box(shelf, x, 0.44, hz + 0.132, 0.022, 0.878, 0.26, O, 4e-3);
  for (let y of [0.028, 0.308, 0.59]) box(shelf, M, y, hz + 0.132, W - 0.105, 0.021, 0.26, light);
  const bookcol = ["#adc7bb", "#c67d61", "#ecc38d", "#d6d9d0", "#e8dbc5", "#486772", "#f8bd8b", "#7e9cab"];
  function book(g, x, y, z, h, b, c) {
    box(g, x, y + h / 2, z, b, h, 0.142, c, 3e-3);
    box(g, x, y + h * 0.78, z - 0.072, b * 0.82, 6e-3, 3e-3, "#f2e6c8", 0);
    box(g, x, y + h + 5e-4, z, b - 5e-3, 2e-3, 0.13, "#fff4dc", 0);
  }
  for (let k = 0; k < 6; k++) {
    let x = X + (k % 2 ? W * 0.5 + 0.03 : 0.083), y = 0.039 + [0, 0.28, 0.562][Math.floor(k / 2)];
    for (let i = 0; i < 5 + k % 3; i++) {
      let b = 0.022 + rnd() * 0.026;
      book(shelf, x + b / 2, y, hz + 0.091, 0.135 + rnd() * 0.088, b, bookcol[(i + k) % 8]);
      x += b + 3e-3;
    }
  }
  // Bedding, reading chair and area rug.
  box(linen, M, 1.057, K + 1, W - 0.111, 0.112, 1.873, "#faf6ec", 0.052);
  box(linen, M, 1.136, K + 0.765, W - 0.14, 0.098, 1.4, "#e6dfd0", 0.045);
  box(linen, M, 1.173, K + 0.424, W - 0.126, 0.073, 0.492, blanket, 0.036);
  for (let j = 0; j < 8; j++) box(linen, M, 1.21, K + 0.276 + j * 0.025, W - 0.2, 2e-3, 35e-4, "#e6ede8", 0);
  for (let j of [-1, 1]) {
    let o = ball(linen, M + j * W * 0.227, 1.18, S - 0.333, W * 0.216, 0.099, 0.224, j < 0 ? "#e9d4bb" : "#faf\
6ec");
    o.rotation.x = -0.17;
    o.rotation.y = 0.08 * j;
  }
  let cushion = box(linen, M + 0.049, 1.238, S - 0.566, 0.332, 0.195, 0.302, "#d79f83", 0.092);
  cushion.rotation.x = 0.21;
  cushion.rotation.y = -0.15;
  box(nook, M, 6e-3, K + 0.881, W - 0.115, 0.012, 1.678, "#ede5d3", 6e-3);
  for (let i = 0; i < 8; i++) for (let z = 0; z < 10; z++) ball(nook, X + 0.139 + i * (W - 0.28) / 7, 0.0125, K +
  0.147 + z * 0.163, 0.015, 11e-4, 0.013, [dust, blanket, "#d9b472"][(i + z) % 3]);
  let bx = M - 0.06, bz = K + 1.062;
  ball(nook, bx, 0.175, bz, 0.327, 0.181, 0.335, "#abc7c6");
  let bc = ball(nook, bx - 0.126, 0.3, bz, 0.185, 0.229, 0.29, "#b9d2d1");
  bc.rotation.z = 0.16;
  ball(nook, bx + 0.077, 0.273, bz, 0.235, 0.083, 0.245, "#c7dedd");
  for (let s of [-1, 1]) {
    let e = ball(nook, bx - 0.158, 0.546, bz + 0.141 * s, 0.059, 0.114, 0.061, "#b3cecb");
    e.rotation.x = 0.38 * s;
  }
  for (let i = 0; i < 2; i++) {
    let a = box(nook, M + 0.244, 0.026 + i * 0.025, K + 0.492, 0.166, 0.021, 0.222, bookcol[i + 2]);
    a.rotation.y = 0.12 + i * 0.21;
  }
  // Student desk, understated adjustable frame, low bookends and task lamp.
  const ex = P - v.wallGap - v.deep, dx = ex + v.deep / 2, z0 = v.north, z1 = z0 + v.long, dz = (z0 + z1) / 2,
  dh = v.high;
  box(desk, dx, dh - 0.017, dz, v.deep, 0.034, v.long, light, 0.014, 2, "Desktop 95 x 50");
  for (let z of [z0 + 0.059, z1 - 0.059]) {
    box(desk, dx, 0.027, z, 0.442, 0.048, 0.057, warm, 0.017);
    box(desk, dx + 0.033, 0.223, z, 0.082, 0.354, 0.055, "#dbded4", 0.011);
    box(desk, dx + 0.033, 0.531, z, 0.067, 0.296, 0.045, "#f5f1e9", 9e-3);
    box(desk, dx, 0.661, z, 0.423, 0.048, 0.053, trim, 8e-3);
    for (let xx of [dx - 0.164, dx + 0.164]) box(desk, xx, 7e-3, z, 0.049, 0.014, 0.046, sage);
  }
  box(desk, dx + 0.065, 0.605, dz, 0.07, 0.061, 0.846, warm, 5e-3);
  box(desk, dx + 0.189, 0.577, dz, 0.024, 0.191, 0.818, "#d0dfd4", 0.012);
  box(access, ex + 0.396, dh + 0.017, z0 + 0.227, 0.17, 0.034, 0.369, O, 6e-3);
  for (let z of [z0 + 0.046, z0 + 0.399]) box(access, ex + 0.398, dh + 0.115, z, 0.163, 0.206, 0.018, light, 8e-3);
  for (let j = 0; j < 7; j++) {
    let h = 0.144 + rnd() * 0.074;
    box(access, ex + 0.387, dh + 0.034 + h / 2, z0 + 0.083 + j * 0.039, 0.141, h, 0.036, bookcol[j], 2e-3);
    box(access, ex + 0.315, dh + h * 0.79, z0 + 0.083 + j * 0.039, 2e-3, 0.012, 0.029, "#f8ecdb", 0);
  }
  let mx = ex + 0.343, mz = z1 - 0.151;
  yrod(access, mx, dh, mz, 0.071, 0.018, sage);
  rod(access, [mx, dh + 0.018, mz], [mx + 0.054, 1.08, mz - 0.02], 0.012, sage);
  rod(access, [mx + 0.054, 1.08, mz - 0.02], [mx - 0.133, 1.163, mz - 0.085], 0.011, sage);
  ball(access, mx + 0.054, 1.08, mz - 0.02, 0.024, 0.024, 0.024, gold);
  rod(access, [mx - 0.161, 1.075, mz - 0.094], [mx - 0.133, 1.171, mz - 0.085], 0.081, sage, 0.029);
  ball(access, mx - 0.164, 1.075, mz - 0.095, 0.054, 0.017, 0.054, "#fff4cb");
  box(access, ex + 0.171, dh + 3e-3, dz, 0.3, 6e-3, 0.523, "#8caca0", 3e-3);
  for (let sign of [-1, 1]) {
    let note = box(access, ex + 0.171, dh + 0.012, dz + sign * 0.074, 0.195, 0.011, 0.145, "#fff7dd", 5e-3);
    note.rotation.x = -0.03 * sign;
    for (let ii = 0; ii < 9; ii++) box(access, ex + 0.24 - ii * 0.015, dh + 0.02, dz + sign * 0.074, 8e-4, 1e-3,
    0.109, "#adb9ad", 0);
  }
  rod(access, [ex + 0.115, 0.739, dz - 0.051], [ex + 0.216, 0.74, dz - 0.103], 4e-3, dust);
  yrod(access, ex + 0.411, dh, dz + 0.047, 0.042, 0.107, "#ddac77");
  for (let i = 0; i < 8; i++) rod(access, [ex + 0.409, dh + 0.016, dz + 0.047], [ex + 0.375 + 0.069 * rnd(), dh +
  0.15 + 0.048 * rnd(), dz + 0.017 + 0.065 * rnd()], 49e-4, bookcol[i]);
  // Rounded study chair. x = 0 is the rearmost projection; shift the complete chair together.
  chair.position.z = dz;
  for (let i of [-1, 1]) for (let j of [-1, 1]) rod(chair, [0.236 + i * 0.192, 5e-3, j * 0.19], [0.236 + i * 0.157,
  0.411, j * 0.16], 0.014, edge, 0.021);
  box(chair, 0.244, 0.411, 0, 0.414, 0.053, 0.421, O, 0.024);
  box(chair, 0.244, 0.446, 0, 0.414, 0.076, 0.435, "#94b8ae", 0.037);
  for (let s of [-1, 1]) rod(chair, [0.065, 0.404, s * 0.158], [0.033, 0.758, s * 0.156], 0.018, light);
  panel(chair, 0.032, 0.602, 0, 0.436, 0.208, 0.064, 0.059, sage);
  panel(chair, 0.079, 0.616, 0, 0.414, 0.176, 0.035, 0.048, blanket);
  // framed abstract print over study desk, fully supported by the east wall.
  box(east, P - 0.022, 1.489, dz, 0.035, 0.599, 0.473, O, 6e-3);
  box(east, P - 0.042, 1.489, dz, 9e-3, 0.562, 0.435, trim);
  ball(east, P - 0.048, 1.605, dz - 0.064, 2e-3, 0.071, 0.071, "#e6b169");
  box(east, P - 0.05, 1.388, dz, 6e-3, 0.272, 0.318, "#bed3c9", 2e-3);
  ball(east, P - 0.055, 1.484, dz + 0.048, 2e-3, 0.105, 0.11, "#66968c");
  box(east, P - 0.057, 1.342, dz, 6e-3, 0.183, 0.317, dust, 3e-3);
  function position(seated, open) {
    chair.position.x = ex - (seated ? v.exposed : v.tucked);
    sliding[0].position.x = open === 1 ? v.roll : 0;
    sliding[1].position.x = open === 2 ? v.UE + 0.01 : 0;
    room.updateMatrixWorld(true);
  }
  position(true, 0);
  return { room, west, east, north, south, ceiling, bed, ward, step, guard, sliding, desk, chair, position, ex,
  B };
}
