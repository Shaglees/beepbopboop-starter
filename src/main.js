import {
  BoxGeometry, Color, DirectionalLight, HemisphereLight, Mesh,
  MeshStandardMaterial, PerspectiveCamera, Scene, WebGLRenderer,
} from "three";

// Change these and push: that is a new version.
const SPEED = 7;
const JUMP = 9;
const GRAVITY = 24;

const hud = document.getElementById("hud");
const scene = new Scene();
scene.background = new Color("#101425");
scene.add(new HemisphereLight("#ffffff", "#334466", 2));
const sun = new DirectionalLight("#ffffff", 2);
sun.position.set(3, 6, 4);
scene.add(sun);

const camera = new PerspectiveCamera(55, 1, 0.1, 100);
const renderer = new WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);

function box(w, h, d, color) {
  const mesh = new Mesh(new BoxGeometry(w, h, d), new MeshStandardMaterial({ color }));
  scene.add(mesh);
  return mesh;
}
const ground = box(60, 0.2, 4, "#26304f");
ground.position.y = -0.1;
const player = box(0.8, 0.8, 0.8, "#ffd166");
const blocks = Array.from({ length: 4 }, () => box(0.7, 1, 1.4, "#ef476f"));

let playing = false;
let height = 0;
let climb = 0;
let score = 0;

function start() {
  playing = true;
  height = climb = score = 0;
  blocks.forEach((b, i) => b.position.set(8 + i * 7, 0.5, 0));
}
start();
playing = false;

function press() {
  if (!playing) start();
  else if (height === 0) climb = JUMP;
}
window.addEventListener("pointerdown", press);
window.addEventListener("keydown", (e) => {
  if (e.code !== "Space" && e.code !== "ArrowUp") return;
  e.preventDefault();
  if (!e.repeat) press();
});

function resize() {
  camera.aspect = innerWidth / innerHeight;
  // Step back on a narrow screen so the next block is always in view.
  camera.position.set(2.5, 3, camera.aspect < 1 ? 14 : 9);
  camera.lookAt(2.5, 1, 0);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
}
window.addEventListener("resize", resize);
resize();

let last = 0;
renderer.setAnimationLoop((now) => {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (playing) {
    climb -= GRAVITY * dt;
    height = Math.max(0, height + climb * dt);
    if (height === 0) climb = 0;
    score += dt;
    const speed = SPEED + score * 0.15;
    for (const b of blocks) {
      b.position.x -= speed * dt;
      if (b.position.x < -8) b.position.x = Math.max(...blocks.map((o) => o.position.x)) + 5 + Math.random() * 5;
      if (Math.abs(b.position.x) < 0.7 && height < 0.95) playing = false;
    }
    hud.textContent = playing ? score.toFixed(1) : `${score.toFixed(1)} seconds. Tap to try again`;
  }
  player.position.y = 0.4 + height;
  player.rotation.z = -height;
  renderer.render(scene, camera);
});
