"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type ViewerProps = { src: string; label: string; readyMessage: string };

// Cast onto the outer surface so glints stay attached as the exhibit turns.
function surfaceGlints(model: THREE.Object3D, bounds: THREE.Box3) {
  const center = bounds.getCenter(new THREE.Vector3());
  const radius = bounds.getSize(new THREE.Vector3()).length();
  const ray = new THREE.Raycaster();
  const positions: number[] = [];
  for (let i = 0; i < 24; i++) {
    const angle = i * 2.4;
    const direction = new THREE.Vector3(Math.cos(angle), .35 + (i % 4) * .32, Math.sin(angle)).normalize();
    const aim = center.clone().addScaledVector(new THREE.Vector3(-direction.z, 0, direction.x), ((i % 3) - 1) * radius * .14);
    ray.set(aim.addScaledVector(direction, radius), direction.clone().negate());
    const hit = ray.intersectObject(model, true)[0];
    if (hit) positions.push(...model.worldToLocal(hit.point.addScaledVector(direction, radius * .006)).toArray());
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { seconds: { value: 0 }, pixelSize: { value: 10 } },
    vertexShader: `
      uniform float seconds, pixelSize;
      varying float glow;
      void main(){
        float phase = float(gl_VertexID) * 2.39996;
        glow = smoothstep(.3, .97, .5 + .5 * sin(seconds * 2.4 + phase));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = pixelSize * (.55 + .45 * glow);
      }`,
    fragmentShader: `
      varying float glow;
      void main(){
        vec2 p = abs(gl_PointCoord * 2. - 1.);
        float r2 = dot(p,p);
        float halo = .6 * exp(-4.8 * r2) * (1. - smoothstep(.66, 1., r2));
        float rays = exp(-20. * min(p.x,p.y)) * (1. - smoothstep(.12, 1., max(p.x,p.y)));
        float core = exp(-48. * r2);
        float alpha = min(1., halo + rays + core) * glow;
        vec3 color = mix(vec3(1., .64, .18), vec3(1., .99, .90), min(1., rays + core));
        gl_FragColor = vec4(color, alpha);
      }`,
  });
  return new THREE.Points(geometry, material);
}

export default function RotatingExhibit({ src, label, readyMessage }: ViewerProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: element, alpha: true, antialias: true });
    } catch {
      window.parent.postMessage("exhibit-error", window.location.origin);
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 20);
    const turntable = new THREE.Group();
    scene.add(turntable, new THREE.HemisphereLight(0xfff6e2, 0xb9acaa, 2));
    const key = new THREE.DirectionalLight(0xffedd7, 2);
    key.position.set(-3, 5, 4);
    scene.add(key);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    camera.position.set(0, 1.8, 5);
    camera.lookAt(0, 0, 0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ready = false;
    let disposed = false;
    let previous = 0;
    let visible = true;
    let glints: ReturnType<typeof surfaceGlints> | undefined;
    function frame(time: number) {
      if (previous && time - previous < 1000 / 30 - .5) return;
      const delta = previous ? Math.min(time - previous, 100) : 0;
      previous = time;
      if (!reduced.matches && glints) {
        turntable.rotation.y += delta * .00055;
        glints.material.uniforms.seconds.value += delta / 1000;
      }
      renderer.render(scene, camera);
    }
    function syncPlayback() {
      if (!glints) return;
      previous = 0;
      // With reduced motion the same highlights remain still.
      renderer.setAnimationLoop(null);
      if (document.hidden || !visible) return;
      frame(performance.now());
      if (!reduced.matches) renderer.setAnimationLoop(frame);
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    visibility.observe(element);
    reduced.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    function resize() {
      if (!element) return;
      const width = Math.max(1, element.clientWidth), height = Math.max(1, element.clientHeight);
      renderer.setSize(width, height, false);
      camera.left = -width / height;
      camera.right = width / height;
      camera.updateProjectionMatrix();
      if (glints) glints.material.uniforms.pixelSize.value = Math.max(18, Math.min(58, width * .16)) * renderer.getPixelRatio();
      if (ready && visible && !document.hidden) renderer.render(scene, camera);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    function release(model: THREE.Object3D) {
      model.traverse(node => {
        if (!(node instanceof THREE.Mesh)) return;
        node.geometry.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach(material => material.dispose());
      });
    }
    const request = new AbortController();
    async function loadModel() {
      const loader = new GLTFLoader();
      if (typeof DecompressionStream === "undefined") return loader.loadAsync(src);
      const response = await fetch(src + ".gz", { signal: request.signal });
      if (!response.ok || !response.body) throw new Error("Model unavailable");
      const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
      return loader.parseAsync(await new Response(stream).arrayBuffer(), "");
    }
    loadModel().then(({ scene: model }) => {
      if (disposed) { release(model); return; }
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const diameter = Math.hypot(size.x, size.z);
      const scale = 1.95 / Math.max(diameter, size.y + diameter * .34);
      glints = surfaceGlints(model, bounds);
      model.add(glints);
      model.position.sub(center);
      turntable.scale.setScalar(scale);
      turntable.add(model);
      // Align the bottom of the tilted view with the pedestal top.
      turntable.position.y = -1.05 + scale * (size.y / 2 + diameter * .18);
      resize();
      // Upload the mesh and compile the glow shader during preloading.
      renderer.render(scene, camera);
      syncPlayback();
      ready = true;
      window.parent.postMessage(readyMessage, window.location.origin);
    }).catch(() => {
      if (!disposed) window.parent.postMessage("exhibit-error", window.location.origin);
    });
    return () => {
      disposed = true;
      request.abort();
      observer.disconnect();
      visibility.disconnect();
      reduced.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      glints?.geometry.dispose();
      glints?.material.dispose();
      renderer.setAnimationLoop(null);
      release(turntable);
      renderer.dispose();
    };
  }, [src, readyMessage]);
  return <canvas className="mcfirst-viewer" ref={canvas} aria-label={label} />;
}
