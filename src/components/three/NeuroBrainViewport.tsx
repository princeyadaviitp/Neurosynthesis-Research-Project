import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, Eye, ChevronDown, ChevronUp, Activity } from 'lucide-react';
import { BRAIN_REGIONS, BrainRegionInfo } from '../../data/brainRegions';
import { ThemeMode } from '../../types';

interface NeuroBrainViewportProps {
  themeMode: ThemeMode;
  compact?: boolean;
  selectedRegionId?: string;
  onSelectRegion?: (region: BrainRegionInfo) => void;
  showTrigeminal?: boolean;
  showCsdWave?: boolean;
  showConnectome?: boolean;
  showDock?: boolean;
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

function createGyriBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle folded cortical sulci pattern (seamless procedural curves)
  for (let i = 0; i < 48; i++) {
    const yBase = (i / 48) * size;
    ctx.beginPath();
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(220,220,220,0.28)' : 'rgba(30,30,30,0.34)';
    ctx.lineWidth = 4 + (i % 3) * 2;
    for (let x = 0; x <= size; x += 8) {
      const wave =
        Math.sin((x / size) * Math.PI * 4 + i * 1.1) * 7 +
        Math.cos((x / size) * Math.PI * 8 - i * 0.7) * 3;
      if (x === 0) ctx.moveTo(x, yBase + wave);
      else ctx.lineTo(x, yBase + wave);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createCorticalHemisphere(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1.0, 32, 24);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Sculpt anatomical elongation (front-back Z, height Y, width X)
    let x = v.x * 0.62;
    let y = v.y * 0.78;
    let z = v.z * 1.32;

    // Flatten medial wall facing longitudinal fissure
    if (side === -1 && x > 0) x *= 0.24;
    if (side === 1 && x < 0) x *= 0.24;

    // Subtle temporal lobe protrusion inferior-laterally
    const temporalMask = Math.exp(-Math.pow((z - 0.12) / 0.55, 2) - Math.pow((y + 0.36) / 0.38, 2));
    x += side * temporalMask * 0.24;
    y -= temporalMask * 0.14;

    // Slight frontal fullness and occipital taper
    if (z > 0) {
      y *= 1 - 0.08 * Math.pow(z / 1.32, 2);
    } else {
      x *= 1 - 0.15 * Math.pow(Math.abs(z) / 1.32, 2);
    }

    // Subtle cortical gyral folds via deterministic trigonometric harmonics
    const fold =
      Math.sin(x * 11.0 + z * 8.5) * 0.022 +
      Math.cos(y * 12.0 - z * 10.0) * 0.018 +
      Math.sin((x + y) * 14.0) * 0.01;
    const len = Math.max(0.001, Math.hypot(x, y, z));
    x += (x / len) * fold;
    y += (y / len) * fold;
    z += (z / len) * fold;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

export default function NeuroBrainViewport({
  themeMode,
  compact = false,
  selectedRegionId = 'trigeminal',
  onSelectRegion,
  showTrigeminal: initialTrigeminal = true,
  showCsdWave: initialCsd = false,
  showConnectome: initialConnectome = true,
  showDock = true,
}: NeuroBrainViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dockOpen, setDockOpen] = useState(!compact);
  const [showTrigeminal, setShowTrigeminal] = useState(initialTrigeminal);
  const [showCsd, setShowCsd] = useState(initialCsd);
  const [showConnectome, setShowConnectome] = useState(initialConnectome);
  const [activeRegionId, setActiveRegionId] = useState(selectedRegionId);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const sceneRefs = useRef<{
    trigeminalGroup?: THREE.Group;
    connectomeGroup?: THREE.Group;
    csdRing?: THREE.Mesh;
    regionMeshes?: Map<string, THREE.Mesh>;
    cortexMat?: THREE.MeshPhysicalMaterial;
    bgColor?: THREE.Color;
    scene?: THREE.Scene;
    renderer?: THREE.WebGLRenderer;
    csdActive?: boolean;
  }>({});

  const onSelectRegionRef = useRef(onSelectRegion);
  onSelectRegionRef.current = onSelectRegion;

  useEffect(() => {
    setActiveRegionId(selectedRegionId);
  }, [selectedRegionId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const bgHex = themeMode === 'light' ? 0xf1f5f9 : themeMode === 'migraine' ? 0x181512 : 0x070b14;
    const bgColor = new THREE.Color(bgHex);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(bgHex, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(4.1, 1.5, 4.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D anatomical brain model');

    // Studio reflection environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Warm/Cool 3-point scientific studio lighting rig
    const hemi = new THREE.HemisphereLight(0x9bd6f0, 0x1e293b, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1de, 1.45);
    keyLight.position.set(4.5, 5.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.0);
    rimLight.position.set(-4.5, 2.0, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x8b5cf6, 0.45);
    fillLight.position.set(-2.5, -3.0, 2.5);
    scene.add(fillLight);

    const brainGroup = new THREE.Group();
    scene.add(brainGroup);

    const bumpTex = createGyriBumpTexture();
    bumpTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // 1. Sculpted translucent cortical hemispheres
    const cortexMat = new THREE.MeshPhysicalMaterial({
      color: themeMode === 'light' ? 0x3b6e8c : themeMode === 'migraine' ? 0x6e665c : 0x264866,
      roughness: 0.48,
      metalness: 0.08,
      clearcoat: 0.25,
      bumpMap: bumpTex,
      bumpScale: 0.028,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    const leftGeo = createCorticalHemisphere(-1);
    const leftHemi = new THREE.Mesh(leftGeo, cortexMat);
    leftHemi.position.set(-0.24, 0.22, 0.0);
    leftHemi.renderOrder = 2;
    brainGroup.add(leftHemi);

    const rightGeo = createCorticalHemisphere(1);
    const rightHemi = new THREE.Mesh(rightGeo, cortexMat);
    rightHemi.position.set(0.24, 0.22, 0.0);
    rightHemi.renderOrder = 2;
    brainGroup.add(rightHemi);

    // 2. Subtle inner white-matter / corpus callosum silhouette
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0e4a66,
      emissiveIntensity: 0.35,
      roughness: 0.72,
      metalness: 0.1,
      transparent: true,
      opacity: 0.32,
      wireframe: true,
    });
    const callosumCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.05, 0.75),
      new THREE.Vector3(0, 0.38, 0.2),
      new THREE.Vector3(0, 0.36, -0.4),
      new THREE.Vector3(0, 0.08, -0.78),
    ]);
    const callosumMesh = new THREE.Mesh(new THREE.TubeGeometry(callosumCurve, 24, 0.16, 10, false), innerMat);
    brainGroup.add(callosumMesh);

    // 3. Cerebellum (bilateral sculpted folia)
    const cerebellumMat = new THREE.MeshStandardMaterial({
      color: themeMode === 'light' ? 0x475569 : themeMode === 'migraine' ? 0x5c5349 : 0x334e68,
      roughness: 0.72,
      metalness: 0.12,
      bumpMap: bumpTex,
      bumpScale: 0.04,
      transparent: true,
      opacity: 0.85,
    });
    const cbGeo = new THREE.SphereGeometry(0.42, 20, 16);
    cbGeo.scale(1.15, 0.72, 0.85);
    const cbLeft = new THREE.Mesh(cbGeo, cerebellumMat);
    cbLeft.position.set(-0.36, -0.62, -0.72);
    const cbRight = new THREE.Mesh(cbGeo, cerebellumMat);
    cbRight.position.set(0.36, -0.62, -0.72);
    brainGroup.add(cbLeft, cbRight);

    // 4. Brainstem (pons + medulla)
    const stemMat = new THREE.MeshStandardMaterial({
      color: themeMode === 'light' ? 0x334155 : themeMode === 'migraine' ? 0x6b6054 : 0x2c4a63,
      roughness: 0.65,
      metalness: 0.15,
    });
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.18, -0.12),
      new THREE.Vector3(0, -0.62, -0.25),
      new THREE.Vector3(0, -1.18, -0.38),
      new THREE.Vector3(0, -1.62, -0.46),
    ]);
    const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 20, 0.19, 12, false), stemMat);
    brainGroup.add(stemMesh);

    const ponsGeo = new THREE.SphereGeometry(0.28, 16, 12);
    ponsGeo.scale(1.05, 0.9, 0.95);
    const pons = new THREE.Mesh(ponsGeo, stemMat);
    pons.position.set(0, -0.58, -0.16);
    brainGroup.add(pons);

    // 5. Connectome axonal fiber tracts (procedural curved tubes)
    const connectomeGroup = new THREE.Group();
    const tractMatCyan = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.55,
      roughness: 0.35,
      metalness: 0.2,
      transparent: true,
      opacity: 0.72,
    });
    const tractMatViolet = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.2,
      transparent: true,
      opacity: 0.62,
    });

    const tractDefs: Array<[[number, number, number][], THREE.Material]> = [
      [[[0, -0.12, 0.05], [-0.45, 0.45, 0.5], [-0.38, 0.55, 1.05]], tractMatCyan],
      [[[0, -0.12, 0.05], [0.45, 0.45, 0.5], [0.38, 0.55, 1.05]], tractMatCyan],
      [[[0, -0.12, 0.05], [-0.42, 0.6, -0.4], [-0.32, 0.22, -1.12]], tractMatViolet],
      [[[0, -0.12, 0.05], [0.42, 0.6, -0.4], [0.32, 0.22, -1.12]], tractMatViolet],
      [[[-0.36, 0.22, 0.95], [-0.55, 0.65, 0.0], [-0.32, 0.25, -1.0]], tractMatCyan],
      [[[0.36, 0.22, 0.95], [0.55, 0.65, 0.0], [0.32, 0.25, -1.0]], tractMatCyan],
      [[[0, -0.58, -0.22], [0, -0.1, -0.05], [0, 0.72, -0.12]], tractMatViolet],
    ];
    for (const [pts, mat] of tractDefs) {
      const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      connectomeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(c, 22, 0.018, 6, false), mat));
    }
    brainGroup.add(connectomeGroup);

    // 6. Trigeminal Nerve Pathway (CN V: Ganglion + V1/V2/V3 branches + TCC link)
    const trigeminalGroup = new THREE.Group();
    const trigMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0d9488,
      emissiveIntensity: 0.75,
      roughness: 0.28,
      metalness: 0.25,
    });
    const ganglionGeo = new THREE.SphereGeometry(0.11, 14, 12);
    ganglionGeo.scale(1.2, 0.8, 1.0);
    const ganglionR = new THREE.Mesh(ganglionGeo, trigMat);
    ganglionR.position.set(0.76, -0.56, 0.36);
    const ganglionL = new THREE.Mesh(ganglionGeo, trigMat);
    ganglionL.position.set(-0.76, -0.56, 0.36);
    trigeminalGroup.add(ganglionR, ganglionL);

    for (const side of [-1, 1] as const) {
      // Root to brainstem trigeminal nucleus
      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.62, -0.2),
        new THREE.Vector3(side * 0.45, -0.6, 0.06),
        new THREE.Vector3(side * 0.76, -0.56, 0.36),
      ]);
      trigeminalGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 16, 0.028, 8, false), trigMat));

      // V1 Ophthalmic (meningeal/orbital)
      const v1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.76, -0.56, 0.36),
        new THREE.Vector3(side * 0.72, -0.18, 0.86),
        new THREE.Vector3(side * 0.42, 0.28, 1.25),
      ]);
      trigeminalGroup.add(new THREE.Mesh(new THREE.TubeGeometry(v1, 16, 0.02, 6, false), trigMat));

      // V2 Maxillary
      const v2 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.76, -0.56, 0.36),
        new THREE.Vector3(side * 0.88, -0.62, 0.88),
        new THREE.Vector3(side * 0.52, -0.55, 1.28),
      ]);
      trigeminalGroup.add(new THREE.Mesh(new THREE.TubeGeometry(v2, 16, 0.018, 6, false), trigMat));

      // V3 Mandibular
      const v3 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.76, -0.56, 0.36),
        new THREE.Vector3(side * 0.86, -0.96, 0.62),
        new THREE.Vector3(side * 0.52, -1.16, 0.96),
      ]);
      trigeminalGroup.add(new THREE.Mesh(new THREE.TubeGeometry(v3, 16, 0.018, 6, false), trigMat));
    }
    brainGroup.add(trigeminalGroup);

    // 7. Cortical Spreading Depolarization (CSD) conceptual wavefront ring
    const csdGeo = new THREE.TorusGeometry(0.65, 0.045, 12, 36);
    const csdMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x8b5cf6,
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.85,
    });
    const csdRing = new THREE.Mesh(csdGeo, csdMat);
    csdRing.position.set(0, 0.25, -1.2);
    csdRing.visible = false;
    brainGroup.add(csdRing);

    // 8. Selectable anatomical region marker nodes (raycasting target layer)
    const regionMeshes = new Map<string, THREE.Mesh>();
    const clickableMeshes: THREE.Object3D[] = [];
    const markerGeo = new THREE.SphereGeometry(0.095, 14, 12);

    for (const reg of BRAIN_REGIONS) {
      const mMat = new THREE.MeshStandardMaterial({
        color: reg.colorHex,
        emissive: reg.colorHex,
        emissiveIntensity: reg.id === activeRegionId ? 1.15 : 0.45,
        roughness: 0.22,
        metalness: 0.3,
      });
      const marker = new THREE.Mesh(markerGeo, mMat);
      marker.position.set(...reg.position);
      marker.userData.region = reg;
      marker.renderOrder = 5;
      brainGroup.add(marker);
      regionMeshes.set(reg.id, marker);
      clickableMeshes.push(marker);
    }

    // Soft reference pedestal grid ring beneath brain for spatial orientation
    const ringGeo = new THREE.RingGeometry(1.75, 1.8, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: themeMode === 'light' ? 0x94a3b8 : 0x1e3a5f,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const baseRing = new THREE.Mesh(ringGeo, ringMat);
    baseRing.position.y = -1.72;
    scene.add(baseRing);

    // Subtle floating synaptic background points (instanced / points buffer)
    const starCount = 120;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 3.2 + ((i * 73) % 100) * 0.04;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) * 0.7;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: themeMode === 'migraine' ? 0x8fb3a8 : 0x38bdf8,
      size: 0.045,
      transparent: true,
      opacity: 0.42,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.4;
    controls.maxDistance = 8.5;
    controls.target.set(0, -0.05, 0);
    controls.update();
    controlsRef.current = controls;

    // On-demand render scheduler with software-WebGL afterDraw pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let csdPhase = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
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

        if (sceneRefs.current.csdActive && sceneRefs.current.csdRing) {
          csdPhase = (csdPhase + (isSoftwareGl ? 0.045 : 0.012)) % 1;
          const z = THREE.MathUtils.lerp(-1.25, 1.15, csdPhase);
          const scale = 0.55 + Math.sin(csdPhase * Math.PI) * 0.72;
          sceneRefs.current.csdRing.position.z = z;
          sceneRefs.current.csdRing.scale.setScalar(scale);
          (sceneRefs.current.csdRing.material as THREE.MeshStandardMaterial).opacity =
            0.25 + Math.sin(csdPhase * Math.PI) * 0.65;
          renderDirty = true;
        }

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

    // Raycasting click handler to select brain regions
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handlePointerUp = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const reg = hits[0].object.userData.region as BrainRegionInfo | undefined;
        if (reg) {
          setActiveRegionId(reg.id);
          onSelectRegionRef.current?.(reg);
        }
      }
    };
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // ResizeObserver for responsive container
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

    sceneRefs.current = {
      trigeminalGroup,
      connectomeGroup,
      csdRing,
      regionMeshes,
      cortexMat,
      bgColor,
      scene,
      renderer,
      csdActive: showCsd,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      bumpTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
    };
    // Mount WebGLRenderer once per component lifecycle; dynamic props update via effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync theme changes without tearing down WebGL context
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs.scene || !refs.cortexMat) return;
    const bgHex = themeMode === 'light' ? 0xf1f5f9 : themeMode === 'migraine' ? 0x181512 : 0x070b14;
    refs.scene.background = new THREE.Color(bgHex);
    refs.scene.fog = new THREE.FogExp2(bgHex, 0.045);
    refs.cortexMat.color.setHex(
      themeMode === 'light' ? 0x3b6e8c : themeMode === 'migraine' ? 0x6e665c : 0x264866
    );
    requestRenderRef.current?.();
  }, [themeMode]);

  // Sync layer toggles and active region highlights
  useEffect(() => {
    const refs = sceneRefs.current;
    if (refs.trigeminalGroup) refs.trigeminalGroup.visible = showTrigeminal;
    if (refs.connectomeGroup) refs.connectomeGroup.visible = showConnectome;
    if (refs.csdRing) refs.csdRing.visible = showCsd;
    refs.csdActive = showCsd;
    if (refs.regionMeshes) {
      refs.regionMeshes.forEach((mesh, id) => {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const active = id === activeRegionId;
        mat.emissiveIntensity = active ? 1.35 : 0.38;
        mesh.scale.setScalar(active ? 1.38 : 0.92);
      });
    }
    requestRenderRef.current?.();
  }, [showTrigeminal, showConnectome, showCsd, activeRegionId]);

  const resetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(4.1, 1.5, 4.5);
    controlsRef.current.target.set(0, -0.05, 0);
    controlsRef.current.update();
    requestRenderRef.current?.();
  };

  const activeRegion = BRAIN_REGIONS.find((r) => r.id === activeRegionId) ?? BRAIN_REGIONS[0];

  return (
    <div
      className="relative w-full h-full overflow-hidden rounded-xl border border-ns-border bg-ns-surface"
      data-testid="neuro-brain-canvas-wrapper"
    >
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal top-left conceptual model caption (no backdrop blur over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 max-w-[calc(100%-116px)] truncate rounded-md border border-ns-border bg-ns-canvas/90 px-2.5 py-1.5 text-xs text-ns-muted">
        Conceptual 3D Model<span className="hidden sm:inline"> · Drag to orbit · Scroll to zoom</span>
      </div>

      {/* Reset camera affordance */}
      <button
        type="button"
        onClick={resetCamera}
        aria-label="Reset 3D camera view"
        className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-md border border-ns-border bg-ns-canvas/90 px-2.5 py-1.5 text-xs font-medium text-ns-ink hover:border-ns-accent transition-colors whitespace-nowrap shrink-0"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset view
      </button>

      {/* Collapsible unified bottom control dock (zero viewport center occlusion) */}
      {showDock && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center w-[min(94%,740px)]">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="mb-1 inline-flex items-center gap-1 rounded-md border border-ns-border bg-ns-canvas/92 px-2.5 py-1 text-[11px] font-medium text-ns-muted hover:text-ns-ink transition-colors whitespace-nowrap shrink-0"
          >
            {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            {dockOpen ? 'Hide controls' : 'Show controls'}
          </button>

          {dockOpen && (
            <div className="w-full rounded-lg border border-ns-border bg-ns-canvas/95 p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTrigeminal((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showTrigeminal
                      ? 'bg-ns-accent-soft text-ns-accent border border-ns-accent/40'
                      : 'border border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Trigeminal (CN V)
                </button>
                <button
                  type="button"
                  onClick={() => setShowConnectome((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showConnectome
                      ? 'bg-ns-accent-soft text-ns-accent border border-ns-accent/40'
                      : 'border border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  Fiber tracts
                </button>
                <button
                  type="button"
                  onClick={() => setShowCsd((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    showCsd
                      ? 'bg-violet-500/20 text-ns-violet border border-ns-violet/40'
                      : 'border border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  CSD wave
                </button>
              </div>
              <div className="text-ns-muted truncate max-w-[260px]">
                Selected: <span className="font-medium text-ns-ink">{activeRegion.name}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
