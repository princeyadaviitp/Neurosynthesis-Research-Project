import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import { ThemeMode } from '../../types';

export type MolecularModelMode = 'dna' | 'cgrp' | 'synapse';

interface MolecularViewportProps {
  mode: MolecularModelMode;
  themeMode: ThemeMode;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildDnaGroup(): THREE.Group {
  const group = new THREE.Group();
  const strandPtsA: THREE.Vector3[] = [];
  const strandPtsB: THREE.Vector3[] = [];
  const turns = 2.6;
  const height = 4.6;
  const radius = 0.72;
  const steps = 42;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const y = (t - 0.5) * height;
    strandPtsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    strandPtsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius));
  }

  const backboneMatA = new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.3, metalness: 0.25 });
  const backboneMatB = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.3, metalness: 0.25 });

  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandPtsA), 60, 0.075, 10, false), backboneMatA));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandPtsB), 60, 0.075, 10, false), backboneMatB));

  const rungColors = [0x2dd4bf, 0xf59e0b, 0x38bdf8, 0xf472b6];
  const rungGeo = new THREE.CylinderGeometry(0.036, 0.036, 1.0, 8);
  const sphereGeo = new THREE.SphereGeometry(0.095, 10, 8);
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 1; i < steps; i += 2) {
    const a = strandPtsA[i];
    const b = strandPtsB[i];
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();

    const mat1 = new THREE.MeshStandardMaterial({ color: rungColors[i % 4], roughness: 0.45, metalness: 0.1 });
    const mat2 = new THREE.MeshStandardMaterial({ color: rungColors[(i + 2) % 4], roughness: 0.45, metalness: 0.1 });

    const r1 = new THREE.Mesh(rungGeo, mat1);
    r1.scale.set(1, len * 0.48, 1);
    r1.position.lerpVectors(a, mid, 0.5);
    r1.quaternion.setFromUnitVectors(up, dir.clone().normalize());

    const r2 = new THREE.Mesh(rungGeo, mat2);
    r2.scale.set(1, len * 0.48, 1);
    r2.position.lerpVectors(mid, b, 0.5);
    r2.quaternion.setFromUnitVectors(up, dir.clone().normalize());

    const pA = new THREE.Mesh(sphereGeo, backboneMatA);
    pA.position.copy(a);
    const pB = new THREE.Mesh(sphereGeo, backboneMatB);
    pB.position.copy(b);

    group.add(r1, r2, pA, pB);
  }
  return group;
}

function buildCgrpReceptorGroup(): THREE.Group {
  const group = new THREE.Group();

  // Simplified lipid bilayer slab heads (top and bottom leaflets via InstancedMesh)
  const headGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const headMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.08 });
  const coords: Array<[number, number, number]> = [];
  for (let x = -2.4; x <= 2.4; x += 0.36) {
    for (let z = -1.6; z <= 1.6; z += 0.36) {
      if (Math.hypot(x, z) < 1.02) continue; // clear pocket for receptor complex
      coords.push([x, 0.62, z]);
      coords.push([x, -0.62, z]);
    }
  }
  const inst = new THREE.InstancedMesh(headGeo, headMat, coords.length);
  const dummy = new THREE.Object3D();
  coords.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  });
  inst.computeBoundingSphere();
  group.add(inst);

  // Subtle translucent hydrophobic membrane core
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 1.12, 3.5),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, transparent: true, opacity: 0.38, depthWrite: false })
  );
  group.add(slab);

  // CLR 7-transmembrane helical bundle (CALCRL)
  const clrMat = new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.28, metalness: 0.2, clearcoat: 0.3 });
  const helixGeo = new THREE.CylinderGeometry(0.15, 0.15, 1.72, 12);
  for (let h = 0; h < 7; h++) {
    const a = (h / 7) * Math.PI * 2;
    const mesh = new THREE.Mesh(helixGeo, clrMat);
    mesh.position.set(Math.cos(a) * 0.44 - 0.15, 0, Math.sin(a) * 0.44);
    mesh.rotation.z = (h % 2 === 0 ? 1 : -1) * 0.14;
    group.add(mesh);
  }

  // RAMP1 accessory subunit (single TM helix + extracellular domain)
  const rampMat = new THREE.MeshPhysicalMaterial({ color: 0x2dd4bf, roughness: 0.3, metalness: 0.25, clearcoat: 0.35 });
  const rampTm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.85, 12), rampMat);
  rampTm.position.set(0.68, 0.08, 0.12);
  rampTm.rotation.z = -0.1;
  const rampEcd = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.46, 8, 12), rampMat);
  rampEcd.position.set(0.62, 1.15, 0.08);
  rampEcd.rotation.z = 0.35;
  group.add(rampTm, rampEcd);

  // Folded CGRP neuropeptide ligand (CALCA) occupying binding interface
  const ligandPts = [
    new THREE.Vector3(-0.35, 1.15, 0.15),
    new THREE.Vector3(-0.1, 1.48, -0.15),
    new THREE.Vector3(0.25, 1.32, 0.1),
    new THREE.Vector3(0.15, 0.92, 0.02),
    new THREE.Vector3(0.42, 0.72, -0.05),
  ];
  const ligandMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.15,
  });
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ligandPts), 32, 0.11, 10, false), ligandMat));

  return group;
}

function buildSynapseGroup(): THREE.Group {
  const group = new THREE.Group();

  // Presynaptic terminal bulb
  const preMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.42,
    metalness: 0.1,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const preBulb = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18), preMat);
  preBulb.scale.set(1.15, 0.78, 1.0);
  preBulb.position.y = 1.0;
  group.add(preBulb);

  // Axon stalk
  const axon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.42, 1.2, 14),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5, metalness: 0.12 })
  );
  axon.position.y = 2.05;
  group.add(axon);

  // Neurotransmitter vesicles (CGRP / glutamate conceptual spheres)
  const vesGeo = new THREE.SphereGeometry(0.1, 10, 8);
  const vesMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x0d9488,
    emissiveIntensity: 0.55,
    roughness: 0.28,
  });
  const vesicleOffsets: Array<[number, number, number]> = [
    [-0.4, 0.95, 0.2],
    [0.35, 1.05, -0.15],
    [0.05, 0.72, 0.12],
    [-0.2, 0.65, -0.25],
    [0.25, 0.12, 0.1],
    [-0.15, 0.02, -0.05],
    [0.05, -0.12, 0.18],
    [0.42, -0.04, -0.12],
  ];
  for (const [x, y, z] of vesicleOffsets) {
    const v = new THREE.Mesh(vesGeo, vesMat);
    v.position.set(x, y, z);
    group.add(v);
  }

  // Postsynaptic membrane dome
  const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.58, metalness: 0.15 });
  const postDome = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.15, 0.55, 24), postMat);
  postDome.position.y = -0.88;
  group.add(postDome);

  // Embedded receptors along postsynaptic cleft
  const recMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x6d28d9,
    emissiveIntensity: 0.4,
    roughness: 0.3,
    metalness: 0.25,
  });
  const recGeo = new THREE.CapsuleGeometry(0.08, 0.18, 6, 8);
  for (let i = -3; i <= 3; i++) {
    const rec = new THREE.Mesh(recGeo, recMat);
    rec.position.set(i * 0.28, -0.52, (i % 2) * 0.18);
    group.add(rec);
  }

  return group;
}

export default function MolecularViewport({ mode, themeMode }: MolecularViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const bgHex = themeMode === 'light' ? 0xf1f5f9 : themeMode === 'migraine' ? 0x181512 : 0x070b14;
    scene.background = new THREE.Color(bgHex);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(3.2, 1.5, 4.4);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0x9bd6f0, 0x1e293b, 0.95));
    const key = new THREE.DirectionalLight(0xfff1de, 1.4);
    key.position.set(4, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x22d3ee, 0.95);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const rootGroup = new THREE.Group();
    rootGroupRef.current = rootGroup;
    scene.add(rootGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.4;
    controls.maxDistance = 9.0;
    controls.update();
    controlsRef.current = controls;

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const resizeObs = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(200, Math.floor(entry.contentRect.width));
      const h = Math.max(200, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObs.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const group = rootGroupRef.current;
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children.pop()!;
      group.remove(child);
    }
    const built =
      mode === 'dna' ? buildDnaGroup() : mode === 'cgrp' ? buildCgrpReceptorGroup() : buildSynapseGroup();
    group.add(built);
    requestRenderRef.current?.();
  }, [mode]);

  useEffect(() => {
    if (!sceneRef.current) return;
    const bgHex = themeMode === 'light' ? 0xf1f5f9 : themeMode === 'migraine' ? 0x181512 : 0x070b14;
    sceneRef.current.background = new THREE.Color(bgHex);
    requestRenderRef.current?.();
  }, [themeMode]);

  const resetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(3.2, 1.5, 4.4);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
    requestRenderRef.current?.();
  };

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl border border-ns-border bg-ns-surface">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-3 left-3 rounded-md border border-ns-border bg-ns-canvas/90 px-2.5 py-1.5 text-xs text-ns-muted">
        {mode === 'cgrp'
          ? 'Conceptual CLR/RAMP1 complex · Verified PDB: 6E3Y linked below'
          : mode === 'dna'
            ? 'Conceptual B-DNA double helix illustration'
            : 'Conceptual trigeminal synaptic cleft model'}
      </div>
      <button
        type="button"
        onClick={resetCamera}
        aria-label="Reset molecular 3D view"
        className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-md border border-ns-border bg-ns-canvas/90 px-2.5 py-1.5 text-xs font-medium text-ns-ink hover:border-ns-accent transition-colors whitespace-nowrap shrink-0"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset
      </button>
    </div>
  );
}
