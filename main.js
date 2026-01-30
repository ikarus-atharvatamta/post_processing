import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GlitchPass } from "three/examples/jsm/postprocessing/GlitchPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass'
import {AfterimagePass} from 'three/examples/jsm/postprocessing/AfterimagePass'
import {FilmPass} from 'three/examples/jsm/postprocessing/FilmPass'
import {GUI} from 'three/addons/libs/lil-gui.module.min.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
// Sets orbit control to move the camera around.
const orbit = new OrbitControls(camera, renderer.domElement);
// Camera positioning.

camera.position.set(6, 8, 14);
// Has to be done everytime we update the camera position.
orbit.update();
// Creates a 12 by 12 grid helper.
const gridHelper = new THREE.GridHelper(12, 12,undefined,'blue');
scene.add(gridHelper);
// Creates an axes helper with an axis length of 4.
// const axesHelper = new THREE.AxesHelper(4);
// scene.add(axesHelper);
const light = new THREE.DirectionalLight(0xFFFFFF,10);
scene.add(light);
light.position.set(0,1,0)
const alight = new THREE.AmbientLight(0xffffff, 10);
scene.add(alight);
//adding post processing

const composer = new  EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
const glitchPass = new GlitchPass();
const outputPass = new OutputPass();// color spcae conversion to sRGB and optional tone mapping
const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth,window.innerHeight),
    0.4,
    0.1,
    0.1
)
const afterimagepass = new AfterimagePass();
const filmpass = new FilmPass(0.4,
    true
);

//adjusting the trail length


composer.addPass(renderPass)
// composer.addPass(glitchPass);
composer.addPass(outputPass);
composer.addPass(bloomPass)
composer.addPass(afterimagepass);
composer.addPass(filmpass)

const loader = new GLTFLoader();
let mixer;
renderer.toneMapping = THREE.LinearToneMapping;
renderer.toneMappingExposure = 1;

loader.load("/Inflate.glb", (glb) => {
  const model = glb.scene;
  model.scale.set(100, 100, 100);
  mixer = new THREE.AnimationMixer(model);

  glb.animations.forEach((clip)=>{
    mixer.clipAction(clip).play();
  })
  scene.add(model);
});


const gui = new GUI();

// BloomPass folder
const bloomFolder = gui.addFolder('BloomPass');
// Access 'strength' directly from the pass object
bloomFolder.add(bloomPass, 'strength', 0, 2).name('strength');
bloomFolder.add(bloomPass, 'radius', 0, 1).name('radius');
bloomFolder.add(bloomPass, 'threshold', 0, 1).name('threshold');


// FilmPass folder
const filmFolder = gui.addFolder('FilmPass');
// grayscale and intensity are usually accessed via uniforms.VALUE.value
filmFolder.add(filmpass.uniforms.grayscale, 'value').name('grayscale');
filmFolder.add(filmpass.uniforms.intensity, 'value', 0, 1).name('intensity');


function animate() {
    if(mixer)
        mixer.update(0.009);
  composer.render();
}

renderer.setAnimationLoop(animate);

window.addEventListener("resize", function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
