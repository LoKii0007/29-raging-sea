import * as THREE from "three";
import "./App.css";
import { useEffect } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import fragmentShader from "./shaders/water/fragment.glsl";
import vertexShader from "./shaders/water/vertex.glsl";
import dat from "dat.gui";

function App() {
  useEffect(() => {
    const canvas = document.querySelector("canvas.webgl");
    const scene = new THREE.Scene();
    const gui = new dat.GUI({ width: 500 });

    const sizes = {
      width: window.innerWidth,
      height: window.innerHeight,
    };

    const debugObject = {};

    debugObject.uDepthColor = "#00799b";
    debugObject.uSurfaceColor = "#7AD0E4";

    const geomtery = new THREE.PlaneGeometry(2, 2, 512, 512);
    const material = new THREE.ShaderMaterial({
      fragmentShader,
      vertexShader,
      uniforms: {
        uTime: {
          value: 0,
        },

        uBigWavesElevation: {
          value: 0.2,
        },
        uBigWavesFrequency: {
          value: new THREE.Vector2(4, 0.5),
        },
        uBigWavesSpeed: {
          value: 0.5,
        },

        uSmallWavesElevation: {
          value: 0.2,
        },
        uSmallWavesFrequency: {
          value: 3.0,
        },
        uSmallWavesSpeed: {
          value: 0.2,
        },
        uSmallWavesIterations: {
          value: 4.0,
        },

        uColorOffset: {
          value: 0.2,
        },
        uColorMultiplier: {
          value: 2.0,
        },

        uDepthColor: {
          value: new THREE.Color(debugObject.uDepthColor),
        },
        uSurfaceColor: {
          value: new THREE.Color(debugObject.uSurfaceColor),
        },
      },
    });

    //? mehses
    const plane = new THREE.Mesh(geomtery, material);
    scene.add(plane);
    plane.rotation.x = -Math.PI * 0.5;
    plane.position.set(0, -1, 0);

    const light = new THREE.AmbientLight(0xffffff, 2);
    scene.add(light);

    // debugger
    gui
      .add(material.uniforms.uBigWavesElevation, "value", 0, 1, 0.001)
      .name("big wave elevation");
    gui
      .add(material.uniforms.uBigWavesFrequency.value, "x", 0, 10, 0.001)
      .name("big wave freq x");
    gui
      .add(material.uniforms.uBigWavesFrequency.value, "y", 0, 10, 0.001)
      .name("big wave freq y");
    gui
      .add(material.uniforms.uBigWavesSpeed, "value", 0, 10, 0.001)
      .name("big wave speed");

    gui
      .add(material.uniforms.uSmallWavesElevation, "value", 0, 1, 0.001)
      .name("small wave elevation");
    gui
      .add(material.uniforms.uSmallWavesFrequency, "value", 0, 10, 0.001)
      .name("small wave freq");
    gui
      .add(material.uniforms.uSmallWavesSpeed, "value", 0, 10, 0.001)
      .name("small wave speed");
      
    gui
      .add(material.uniforms.uSmallWavesIterations, "value", 0, 10, 1)
      .name("small wave interations");


    gui.addColor(debugObject, "uDepthColor").onChange((color) => {
      material.uniforms.uDepthColor.value.set(color);
    });
    gui
      .addColor(debugObject, "uSurfaceColor")
      .onChange((color) => material.uniforms.uDepthColor.value.set(color));
    gui
      .add(material.uniforms.uColorOffset, "value", 0, 1, 0.001)
      .name("color offset");
    gui
      .add(material.uniforms.uColorMultiplier, "value", 0.1, 10, 0.001)
      .name("color multiplier");

    //? camera
    const camera = new THREE.PerspectiveCamera(
      75,
      sizes.width / sizes.height,
      0.01,
      100
    );
    camera.position.z = 3;
    scene.add(camera);

    //? renderer
    const renderer = new THREE.WebGLRenderer({ canvas });
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Resize handler
    const onResize = () => {
      sizes.width = window.innerWidth;
      sizes.height = window.innerHeight;

      camera.aspect = sizes.width / sizes.height;
      camera.updateProjectionMatrix();

      renderer.setSize(sizes.width, sizes.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener("resize", onResize);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // smooth camera motion

    let animationId;
    const clock = new THREE.Clock();
    function tick() {
      renderer.render(scene, camera);
      animationId = requestAnimationFrame(tick);
      material.uniforms.uTime.value = clock.getElapsedTime();
    }
    tick();

    // cleanup on unmount
    return () => {
      // stop animation
      if (animationId) cancelAnimationFrame(animationId);

      // remove event listeners
      window.removeEventListener("resize", onResize);

      // dispose controls and GUI
      controls.dispose();

      // dispose renderer
      renderer.dispose();

      gui.destroy();
    };
  }, []);

  return <canvas className="webgl"></canvas>;
}

export default App;
