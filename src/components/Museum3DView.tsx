import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Move,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import type { ExhibitItem } from '../data/museumData';

interface Museum3DViewProps {
  exhibits: ExhibitItem[];
  onInspect: (item: ExhibitItem) => void;
}

interface FramePose {
  pos: THREE.Vector3;
  rotY: number;
  viewPos: THREE.Vector3;
  lookAt: THREE.Vector3;
}

function computeFramePoses(count: number): FramePose[] {
  // Arrange frames around Left Wall, Back Wall, and Right Wall of a 16m x 14m hall
  const poses: FramePose[] = [];
  const wallY = 2.05;
  const viewDist = 2.55;

  const slots: { pos: [number, number, number]; rotY: number }[] = [
    // Left wall (facing +X)
    { pos: [-7.75, wallY, 2.8], rotY: Math.PI / 2 },
    { pos: [-7.75, wallY, -1.6], rotY: Math.PI / 2 },
    // Back wall (facing +Z)
    { pos: [-3.8, wallY, -6.75], rotY: 0 },
    { pos: [0, wallY, -6.75], rotY: 0 },
    { pos: [3.8, wallY, -6.75], rotY: 0 },
    // Right wall (facing -X)
    { pos: [7.75, wallY, -1.6], rotY: -Math.PI / 2 },
    { pos: [7.75, wallY, 2.8], rotY: -Math.PI / 2 },
  ];

  for (let i = 0; i < count; i++) {
    const slot = slots[i % slots.length];
    const pos = new THREE.Vector3(...slot.pos);
    const normal = new THREE.Vector3(Math.sin(slot.rotY), 0, Math.cos(slot.rotY));
    const viewPos = pos.clone().addScaledVector(normal, viewDist);
    viewPos.y = 1.9;
    poses.push({
      pos,
      rotY: slot.rotY,
      viewPos,
      lookAt: pos.clone(),
    });
  }
  return poses;
}

export const Museum3DView: React.FC<Museum3DViewProps> = ({ exhibits, onInspect }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [isOverview, setIsOverview] = useState<boolean>(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Refs for imperative camera control from React buttons
  const cameraTargetRef = useRef<{ pos: THREE.Vector3; lookAt: THREE.Vector3; active: boolean }>({
    pos: new THREE.Vector3(0, 2.1, 5.8),
    lookAt: new THREE.Vector3(0, 1.9, -2),
    active: true,
  });
  const yawPitchRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });
  const keysRef = useRef<Record<string, boolean>>({});
  const posesRef = useRef<FramePose[]>([]);

  const goToExhibit = (index: number) => {
    const poses = posesRef.current;
    if (!poses[index]) return;
    setIsOverview(false);
    setFocusedIndex(index);
    cameraTargetRef.current = {
      pos: poses[index].viewPos.clone(),
      lookAt: poses[index].lookAt.clone(),
      active: true,
    };
  };

  const goOverview = () => {
    setIsOverview(true);
    cameraTargetRef.current = {
      pos: new THREE.Vector3(0, 2.3, 6.2),
      lookAt: new THREE.Vector3(0, 1.9, -4.5),
      active: true,
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070b14');
    scene.fog = new THREE.FogExp2('#070b14', 0.032);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 60);
    camera.position.set(0, 2.2, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Ambient & hemisphere museum lighting
    const hemiLight = new THREE.HemisphereLight('#dbeafe', '#0f172a', 1.1);
    scene.add(hemiLight);

    const centerLight = new THREE.PointLight('#fbbf24', 1.6, 22);
    centerLight.position.set(0, 4.1, 0);
    scene.add(centerLight);

    // Floor (polished dark marble with subtle golden grid)
    const floorGeo = new THREE.PlaneGeometry(16, 14);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#0b1220',
      roughness: 0.25,
      metalness: 0.35,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 16, '#fbbf24', '#1e293b');
    grid.position.y = 0.005;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.16;
    scene.add(grid);

    // Ceiling
    const ceilGeo = new THREE.PlaneGeometry(16, 14);
    const ceilMat = new THREE.MeshStandardMaterial({ color: '#060a12', roughness: 0.9 });
    const ceiling = new THREE.Mesh(ceilGeo, ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 4.5;
    scene.add(ceiling);

    // Walls
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#10192d',
      roughness: 0.85,
      metalness: 0.1,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#d4af37',
      metalness: 0.78,
      roughness: 0.28,
    });

    const addWall = (w: number, h: number, x: number, y: number, z: number, ry: number) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
      wall.position.set(x, y, z);
      wall.rotation.y = ry;
      scene.add(wall);

      // Golden baseboard
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.08), trimMat);
      base.position.set(x, 0.07, z);
      base.rotation.y = ry;
      scene.add(base);

      // Golden top cornice
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.08), trimMat);
      topTrim.position.set(x, h - 0.05, z);
      topTrim.rotation.y = ry;
      scene.add(topTrim);
    };

    addWall(16, 4.5, 0, 2.25, -7, 0); // Back
    addWall(14, 4.5, -8, 2.25, 0, Math.PI / 2); // Left
    addWall(14, 4.5, 8, 2.25, 0, -Math.PI / 2); // Right
    addWall(16, 4.5, 0, 2.25, 7, Math.PI); // Front (behind starting camera)

    // Central museum pedestal & floating golden star
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.8, 1.05, 32),
      new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.3, metalness: 0.5 })
    );
    pedestal.position.set(0, 0.525, 0);
    scene.add(pedestal);

    const pedestalRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.03, 16, 48), trimMat);
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.set(0, 1.05, 0);
    scene.add(pedestalRing);

    const starShape = new THREE.OctahedronGeometry(0.32, 0);
    const floatingTrophy = new THREE.Mesh(
      starShape,
      new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        emissive: '#b45309',
        emissiveIntensity: 0.35,
        metalness: 0.9,
        roughness: 0.15,
      })
    );
    floatingTrophy.position.set(0, 1.55, 0);
    scene.add(floatingTrophy);

    // Build 3D Diploma Frames
    const poses = computeFramePoses(exhibits.length);
    posesRef.current = poses;

    const textureLoader = new THREE.TextureLoader();
    const clickableMeshes: THREE.Object3D[] = [];
    const frameGroups: THREE.Group[] = [];

    exhibits.forEach((item, idx) => {
      const pose = poses[idx];
      const group = new THREE.Group();
      group.position.copy(pose.pos);
      group.rotation.y = pose.rotY;

      const isPortrait = item.aspect === 'portrait';
      const artW = isPortrait ? 1.55 : 2.15;
      const artH = isPortrait ? 2.05 : 1.6;

      // Outer golden frame
      const outerFrame = new THREE.Mesh(
        new THREE.BoxGeometry(artW + 0.28, artH + 0.28, 0.08),
        trimMat
      );
      group.add(outerFrame);

      // Passe-partout cream mat
      const matBoard = new THREE.Mesh(
        new THREE.BoxGeometry(artW + 0.12, artH + 0.12, 0.09),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 })
      );
      group.add(matBoard);

      // Diploma Artwork Plane
      const artMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.45,
        metalness: 0.05,
      });
      textureLoader.load(item.image, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        artMat.map = tex;
        artMat.needsUpdate = true;
      });

      const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(artW, artH), artMat);
      artMesh.position.z = 0.052;
      artMesh.userData = { exhibitIndex: idx };
      group.add(artMesh);
      clickableMeshes.push(artMesh);

      // Brass plaque below frame
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.18, 0.04),
        trimMat
      );
      plaque.position.set(0, -(artH / 2 + 0.32), 0.02);
      plaque.userData = { exhibitIndex: idx };
      group.add(plaque);
      clickableMeshes.push(plaque);

      // Warm museum light bar above frame
      const lightBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.05, 0.14),
        new THREE.MeshStandardMaterial({
          color: '#fef08a',
          emissive: '#fbbf24',
          emissiveIntensity: 0.9,
        })
      );
      lightBar.position.set(0, artH / 2 + 0.28, 0.18);
      group.add(lightBar);

      const frameLight = new THREE.PointLight('#fde68a', 1.4, 5.5);
      frameLight.position.set(0, artH / 2 + 0.35, 0.7);
      group.add(frameLight);

      scene.add(group);
      frameGroups.push(group);
    });

    // Focus first diploma smoothly on start
    if (poses[0]) {
      cameraTargetRef.current = {
        pos: poses[0].viewPos.clone(),
        lookAt: poses[0].lookAt.clone(),
        active: true,
      };
    }

    // Raycaster for clicking/hovering 3D frames
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        dragDistance += Math.hypot(dx, dy);
        prevX = e.clientX;
        prevY = e.clientY;

        if (dragDistance > 6) {
          cameraTargetRef.current.active = false;
          yawPitchRef.current.yaw -= dx * 0.0045;
          yawPitchRef.current.pitch = Math.max(
            -0.55,
            Math.min(0.55, yawPitchRef.current.pitch - dy * 0.0045)
          );
        }
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.exhibitIndex as number;
        setHoveredIndex(idx);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredIndex(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      // Tap / Click (minimal drag) -> Focus or Inspect frame
      if (dragDistance < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.exhibitIndex as number;
          if (!isOverview && idx === focusedIndex && cameraTargetRef.current.active) {
            onInspect(exhibits[idx]);
          } else {
            goToExhibit(idx);
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();
    const dummyCam = new THREE.PerspectiveCamera();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Rotate central floating trophy
      floatingTrophy.rotation.y = elapsed * 0.7;
      floatingTrophy.position.y = 1.55 + Math.sin(elapsed * 2) * 0.06;

      // Keyboard / on-screen movement
      const keys = keysRef.current;
      const moveSpeed = 3.6 * dt;
      const forward = new THREE.Vector3(0, 0, -1).applyEuler(
        new THREE.Euler(0, yawPitchRef.current.yaw, 0)
      );
      const right = new THREE.Vector3(1, 0, 0).applyEuler(
        new THREE.Euler(0, yawPitchRef.current.yaw, 0)
      );

      let movedManually = false;
      if (keys['KeyW'] || keys['ArrowUp']) {
        camera.position.addScaledVector(forward, moveSpeed);
        movedManually = true;
      }
      if (keys['KeyS'] || keys['ArrowDown']) {
        camera.position.addScaledVector(forward, -moveSpeed);
        movedManually = true;
      }
      if (keys['KeyA'] || keys['ArrowLeft']) {
        camera.position.addScaledVector(right, -moveSpeed);
        movedManually = true;
      }
      if (keys['KeyD'] || keys['ArrowRight']) {
        camera.position.addScaledVector(right, moveSpeed);
        movedManually = true;
      }

      if (movedManually) {
        cameraTargetRef.current.active = false;
        // Clamp inside museum walls
        camera.position.x = Math.max(-6.8, Math.min(6.8, camera.position.x));
        camera.position.z = Math.max(-5.8, Math.min(6.0, camera.position.z));
      }

      if (cameraTargetRef.current.active) {
        camera.position.lerp(cameraTargetRef.current.pos, 0.075);
        dummyCam.position.copy(camera.position);
        dummyCam.lookAt(cameraTargetRef.current.lookAt);
        camera.quaternion.slerp(dummyCam.quaternion, 0.09);

        // Sync yaw/pitch from slerped quaternion so dragging starts smoothly from current view
        const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
        yawPitchRef.current.yaw = euler.y;
        yawPitchRef.current.pitch = euler.x;
      } else {
        const targetEuler = new THREE.Euler(
          yawPitchRef.current.pitch,
          yawPitchRef.current.yaw,
          0,
          'YXZ'
        );
        camera.quaternion.setFromEuler(targetEuler);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [exhibits]);

  const currentItem = exhibits[focusedIndex];

  const holdKey = (code: string, pressed: boolean) => {
    keysRef.current[code] = pressed;
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-[#070b14] shadow-[0_25px_70px_-15px_rgba(0,0,0,0.95)]">
      {/* 3D WebGL Canvas */}
      <div
        ref={mountRef}
        className="h-[62vh] min-h-[420px] w-full touch-none sm:h-[68vh]"
      />

      {/* Top-Left Hint Badge */}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md sm:left-4 sm:top-4 sm:text-xs">
        <Move className="h-3.5 w-3.5 text-amber-300" />
        <span>Arrastra para mirar · Toca un cuadro para acercarte</span>
      </div>

      {/* Top-Right Overview Button */}
      <button
        onClick={goOverview}
        className={`absolute right-3 top-3 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition sm:right-4 sm:top-4 ${
          isOverview
            ? 'border-amber-300 bg-amber-400 text-slate-950'
            : 'border-white/15 bg-slate-950/75 text-slate-200 hover:border-amber-400/60'
        }`}
      >
        <Compass className="h-3.5 w-3.5" />
        <span>Vista General</span>
      </button>

      {/* Mobile / Quick Walk Controls (bottom-right above bar) */}
      <div className="absolute bottom-24 right-3 hidden flex-col items-center gap-1 sm:flex">
        <button
          onPointerDown={() => holdKey('KeyW', true)}
          onPointerUp={() => holdKey('KeyW', false)}
          onPointerLeave={() => holdKey('KeyW', false)}
          className="rounded-lg border border-white/15 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur hover:border-amber-400/60"
        >
          ▲ Avanzar
        </button>
        <button
          onPointerDown={() => holdKey('KeyS', true)}
          onPointerUp={() => holdKey('KeyS', false)}
          onPointerLeave={() => holdKey('KeyS', false)}
          className="rounded-lg border border-white/15 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur hover:border-amber-400/60"
        >
          ▼ Retroceder
        </button>
      </div>

      {/* Hover Tooltip */}
      {hoveredIndex !== null && exhibits[hoveredIndex] && (
        <div className="pointer-events-none absolute left-1/2 top-14 -translate-x-1/2 rounded-full border border-amber-300/40 bg-slate-950/85 px-3.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-md">
          <Sparkles className="mr-1.5 inline h-3 w-3 text-amber-400" />
          {exhibits[hoveredIndex].title}
        </div>
      )}

      {/* Bottom Guided Tour & Inspect Bar */}
      {currentItem && (
        <div className="border-t border-amber-400/20 bg-slate-950/90 px-3 py-3 backdrop-blur-xl sm:px-5">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            {/* Prev / Current / Next */}
            <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start">
              <button
                onClick={() =>
                  goToExhibit((focusedIndex - 1 + exhibits.length) % exhibits.length)
                }
                aria-label="Cuadro anterior"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-slate-900 text-slate-200 transition hover:border-amber-400/60 hover:text-amber-200"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center gap-2 sm:justify-start">
                  <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                    {focusedIndex + 1} / {exhibits.length}
                  </span>
                  <span className="truncate text-[11px] font-medium text-slate-400">
                    {currentItem.date}
                  </span>
                </div>
                <p className="truncate font-display text-sm font-bold text-white sm:text-base">
                  {currentItem.title}
                </p>
              </div>

              <button
                onClick={() => goToExhibit((focusedIndex + 1) % exhibits.length)}
                aria-label="Siguiente cuadro"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-slate-900 text-slate-200 transition hover:border-amber-400/60 hover:text-amber-200"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Inspect HD Button */}
            <button
              onClick={() => onInspect(currentItem)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 active:scale-[0.98] sm:w-auto sm:text-sm"
            >
              <ZoomIn className="h-4 w-4" />
              <span>Ver Diploma en HD (Zoom)</span>
              <Eye className="h-4 w-4 opacity-75" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
