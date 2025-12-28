let capture;
let duckModel, fishModel;
let duckTex, fishTex;
let placeSound;

let activeModel = null;
let activeTex = null;
let objects = [];

let cameraStarted = false;
let startBtn;

function preload() {
  duckModel = loadModel('duck.obj', true);
  fishModel = loadModel('fish.obj', true);

  duckTex = loadImage('duck.jpg');
  fishTex = loadImage('fish.jpg');

  placeSound = loadSound('tap.mp3');
}

function setup() {
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight, WEBGL);

  startBtn = createButton('Mulai Kamera AR');
  startBtn.position(width / 2 - 90, height / 2 + 120);
  startBtn.size(180, 50);
  startBtn.style('font-size', '18px');
  startBtn.style('background', '#4caf50');
  startBtn.style('color', '#fff');
  startBtn.style('border', 'none');
  startBtn.style('border-radius', '10px');
  startBtn.mousePressed(startCamera);

  placeSound.setVolume(0.6);
}

function startCamera() {
  // ✅ WAJIB agar audio aktif di mobile
  userStartAudio();

  if (cameraStarted) return;

  // ✅ PALING KOMPATIBEL (Android & iOS)
  capture = createCapture({
    video: true,
    audio: false
  });

  capture.size(width, height);
  capture.hide();

  cameraStarted = true;
  startBtn.remove();
}

function draw() {
  background(0);

  // === KAMERA (BACKGROUND) ===
  if (cameraStarted && capture) {
    push();
    translate(-width / 2, -height / 2);
    image(capture, 0, 0, width, height);
    pop();

    // 🔥 WAJIB: reset depth buffer agar objek 3D muncul
    drawingContext.clear(drawingContext.DEPTH_BUFFER_BIT);
  }

  // === PENCAYAHAN 3D ===
  ambientLight(140);
  directionalLight(255, 255, 255, 0.2, 0.6, -1);
  pointLight(255, 255, 255, 0, -200, 500);
  shininess(90);

  // === RETICLE ===
  drawReticle();

  // === GAMBAR OBJEK ===
  for (let o of objects) {
    push();
    let floatY = sin(frameCount * 0.05 + o.seed) * 12;
    translate(o.pos.x, o.pos.y + floatY, o.pos.z);
    rotateX(PI);
    rotateY(frameCount * 0.01 + o.seed);
    scale(1.5);
    texture(o.tex);
    model(o.model);
    pop();
  }
}

function drawReticle() {
  push();
  translate(0, 0, -600);
  noFill();
  stroke(0, 255, 120);
  strokeWeight(3);
  circle(0, 0, 60);
  line(-30, 0, 30, 0);
  line(0, -30, 0, 30);
  pop();
}

// ✅ TAP PALING STABIL DI MOBILE
function mousePressed() {
  if (!cameraStarted || !activeModel) return false;

  let x = mouseX - width / 2;
  let y = mouseY - height / 2;

  objects.push({
    model: activeModel,
    tex: activeTex,
    pos: createVector(x, y, -600), // ⬅️ DI DEPAN KAMERA
    seed: random(1000)
  });

  if (placeSound.isLoaded()) {
    placeSound.play();
  }

  return false; // cegah scroll / zoom
}

function selectAsset(name) {
  if (name === 'duck') {
    activeModel = duckModel;
    activeTex = duckTex;
  } else if (name === 'fish') {
    activeModel = fishModel;
    activeTex = fishTex;
  }

  document.querySelectorAll('.btn')
    .forEach(b => b.classList.remove('active'));

  document
    .querySelector(`button[onclick="selectAsset('${name}')"]`)
    .classList.add('active');
}

function resetAR() {
  objects = [];
  activeModel = null;
  activeTex = null;

  document.querySelectorAll('.btn')
    .forEach(b => b.classList.remove('active'));
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (capture) capture.size(width, height);
}
