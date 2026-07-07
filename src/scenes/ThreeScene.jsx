import { useEffect, useRef } from "react";
import * as THREE from "three";

const BONE_PAIRS = [
  [0, 1], [1, 2], [2, 3],       // spine: pelvis-torso-neck-head
  [2, 4], [4, 5], [5, 6],       // left arm
  [2, 7], [7, 8], [8, 9],       // right arm
  [0, 10], [10, 11], [11, 12],  // left leg
  [0, 13], [13, 14], [14, 15],  // right leg
];

function getJointPositions(pose, t) {
  const breathOffset = Math.sin(t * 1.8) * 0.025;
  const walkOffset = Math.sin(t * 3) * 0.08;

  const base = {
    standing: [
      [0, 0, 0],     [0, 0.55, 0],   [0, 1.1, 0],   [0, 1.55, 0],
      [-0.28, 1.0, 0], [-0.52, 0.6, 0], [-0.5, 0.2, 0],
      [0.28, 1.0, 0],  [0.52, 0.6, 0],  [0.5, 0.2, 0],
      [-0.18, -0.02, 0], [-0.2, -0.58, 0], [-0.2, -1.1, 0],
      [0.18, -0.02, 0],  [0.2, -0.58, 0],  [0.2, -1.1, 0],
    ],
    walking: [
      [0, 0, 0],     [0, 0.55+breathOffset, 0],   [0, 1.1+breathOffset, 0],   [0, 1.55+breathOffset, 0],
      [-0.28+walkOffset*0.3, 0.95, 0], [-0.45, 0.55, 0], [-0.4, 0.15, 0],
      [0.28-walkOffset*0.3, 0.95, 0],  [0.45, 0.55, 0],  [0.4, 0.15, 0],
      [-0.2, -0.02, walkOffset], [-0.2, -0.6, walkOffset*0.5], [-0.2, -1.1, 0],
      [0.2, -0.02, -walkOffset], [0.2, -0.6, -walkOffset*0.5], [0.2, -1.1, 0],
    ],
    fallen: [
      [0, -1.0, 0],   [0.5, -1.0, 0],   [1.0, -1.0, 0],   [1.45, -1.0, 0],
      [0.9, -0.72, 0], [1.2, -0.45, 0], [1.0, -0.18, 0],
      [0.9, -1.28, 0], [1.2, -1.55, 0], [1.0, -1.82, 0],
      [-0.2, -1.02, 0], [-0.4, -1.0, 0.3], [-0.5, -1.0, 0.8],
      [0.2, -1.02, 0], [0.5, -1.0, -0.3], [0.6, -1.0, -0.7],
    ],
    lying: [
      [0, -0.95, 0], [0.55, -0.95, 0], [1.1, -0.95, 0], [1.55, -0.95, 0],
      [1.0, -0.68+breathOffset, 0], [1.35, -0.4, 0], [1.2, -0.12, 0],
      [1.0, -1.22-breathOffset, 0], [1.35, -1.5, 0], [1.2, -1.78, 0],
      [-0.18, -0.97, 0], [-0.2, -0.97, 0.55], [-0.2, -0.97, 1.1],
      [0.18, -0.97, 0], [0.2, -0.97, -0.55], [0.2, -0.97, -1.1],
    ],
    exercise: [
      [0, 0, 0], [0, 0.5, 0], [0, 1.0, 0], [0, 1.45, 0],
      [-0.3+walkOffset*0.5, 0.85, 0], [-0.5, 0.4+walkOffset*0.4, 0], [-0.3, 0.1, 0],
      [0.3-walkOffset*0.5, 0.85, 0], [0.5, 0.4-walkOffset*0.4, 0], [0.3, 0.1, 0],
      [-0.2, 0, walkOffset], [-0.25, -0.5, walkOffset*0.5], [-0.2, -1.05, 0],
      [0.2, 0, -walkOffset], [0.25, -0.5, -walkOffset*0.5], [0.2, -1.05, 0],
    ],
    crouching: [
      [0, -0.4, 0], [0, 0.15, 0], [0, 0.65, 0], [0, 1.05, 0],
      [-0.28, 0.55, 0], [-0.5, 0.25, 0], [-0.45, -0.05, 0],
      [0.28, 0.55, 0], [0.5, 0.25, 0], [0.45, -0.05, 0],
      [-0.22, -0.42, 0], [-0.4, -0.65, 0.25], [-0.3, -0.42, 0.55],
      [0.22, -0.42, 0], [0.4, -0.65, -0.25], [0.3, -0.42, -0.55],
    ],
    gesturing: [
      [0, 0, 0], [0, 0.55, 0], [0, 1.1, 0], [0, 1.55, 0],
      [-0.28, 0.95, 0], [-0.6+Math.sin(t*2)*0.3, 1.2+Math.cos(t*2)*0.2, 0.4+Math.sin(t*1.5)*0.3], [-0.5+Math.sin(t*2.5)*0.2, 1.5, 0.6],
      [0.28, 0.95, 0], [0.52, 0.6, 0], [0.5, 0.2, 0],
      [-0.18, -0.02, 0], [-0.2, -0.58, 0], [-0.2, -1.1, 0],
      [0.18, -0.02, 0], [0.2, -0.58, 0], [0.2, -1.1, 0],
    ],
  };

  return (base[pose] || base.standing).map(([x, y, z]) => new THREE.Vector3(x, y + 1.1, z));
}

export default function ThreeScene({ scenario, paused }) {
  const mountRef = useRef(null);
  const stateRef = useRef({});

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const W = el.clientWidth, H = el.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 1);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.07);

    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 100);
    camera.position.set(4, 3.5, 5.5);
    camera.lookAt(0, 0.5, 0);

    // Room grid floor
    const gridHelper = new THREE.GridHelper(10, 20, 0x1a3a4a, 0x0a1f2a);
    gridHelper.position.y = -1.15;
    scene.add(gridHelper);

    // Room boundary wireframe box
    const roomGeo = new THREE.BoxGeometry(8, 4, 6);
    const roomEdges = new THREE.EdgesGeometry(roomGeo);
    const roomMat = new THREE.LineBasicMaterial({ color: 0x0e2635, linewidth: 1 });
    const roomLines = new THREE.LineSegments(roomEdges, roomMat);
    roomLines.position.y = 0.85;
    scene.add(roomLines);

    // WiFi wave rings (floor plane expanding circles)
    const waveRings = [];
    for (let i = 0; i < 4; i++) {
      const geo = new THREE.RingGeometry(0.1, 0.15, 48);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee, transparent: true, opacity: 0.6, side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -1.1;
      ring.userData.phase = i * 0.85;
      scene.add(ring);
      waveRings.push(ring);
    }

    // Ambient + directional lights
    scene.add(new THREE.AmbientLight(0x112233, 2));
    const dirLight = new THREE.DirectionalLight(0x22d3ee, 0.4);
    dirLight.position.set(2, 5, 3);
    scene.add(dirLight);

    // Skeleton group (rebuilt on scenario change)
    const skeletonGroup = new THREE.Group();
    scene.add(skeletonGroup);

    // Point light that orbits
    const pointLight = new THREE.PointLight(0x22d3ee, 2, 12);
    scene.add(pointLight);

    stateRef.current = { renderer, scene, camera, skeletonGroup, waveRings, pointLight, clock: new THREE.Clock() };

    // Auto-orbit
    let angle = 0;
    let animId;

    function buildSkeletons(sc) {
      while (skeletonGroup.children.length) skeletonGroup.remove(skeletonGroup.children[0]);

      sc.skeletons.forEach((sk) => {
        const group = new THREE.Group();
        group.position.set(sk.x, 0, sk.z);
        group.userData.sk = sk;

        const jointMat = new THREE.MeshBasicMaterial({ color: sc.accentColor });
        const boneMat = new THREE.LineBasicMaterial({ color: sc.accentColor, linewidth: 2 });
        const jointGeo = new THREE.SphereGeometry(0.04, 8, 8);

        const joints = getJointPositions(sk.pose, 0);
        const jointMeshes = joints.map((pos) => {
          const m = new THREE.Mesh(jointGeo, jointMat.clone());
          m.position.copy(pos);
          group.add(m);
          return m;
        });

        const boneLines = BONE_PAIRS.map(([a, b]) => {
          const pts = [joints[a].clone(), joints[b].clone()];
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          const line = new THREE.Line(geo, boneMat.clone());
          group.add(line);
          return { line, a, b };
        });

        // Aura sphere around person
        const auraGeo = new THREE.SphereGeometry(0.8, 16, 16);
        const auraMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(sc.accentColor), transparent: true, opacity: 0.04, wireframe: true,
        });
        const aura = new THREE.Mesh(auraGeo, auraMat);
        aura.position.y = 1.1;
        group.add(aura);

        group.userData.jointMeshes = jointMeshes;
        group.userData.boneLines = boneLines;
        skeletonGroup.add(group);
      });
    }

    buildSkeletons(scenario);
    stateRef.current.buildSkeletons = buildSkeletons;

    function animate() {
      animId = requestAnimationFrame(animate);
      if (paused) return;

      const t = stateRef.current.clock.getElapsedTime();

      // Orbit camera
      angle += 0.003;
      camera.position.x = Math.cos(angle) * 6.5;
      camera.position.z = Math.sin(angle) * 6.5;
      camera.position.y = 3.5 + Math.sin(angle * 0.3) * 0.5;
      camera.lookAt(0, 0.5, 0);

      // Orbiting point light
      pointLight.position.x = Math.cos(t * 0.7) * 4;
      pointLight.position.z = Math.sin(t * 0.7) * 4;
      pointLight.position.y = 2.5;
      pointLight.color.setHex(new THREE.Color(stateRef.current.accentColor || "#22d3ee").getHex());

      // Animate WiFi waves
      waveRings.forEach((ring) => {
        const ph = (t * 0.6 + ring.userData.phase) % 1;
        const scale = 0.5 + ph * 9;
        ring.scale.set(scale, scale, scale);
        ring.material.opacity = (1 - ph) * 0.5;
      });

      // Animate skeletons
      skeletonGroup.children.forEach((group) => {
        const sk = group.userData.sk;
        if (!sk) return;
        const joints = getJointPositions(sk.pose, t);
        group.userData.jointMeshes?.forEach((m, i) => m.position.copy(joints[i]));
        group.userData.boneLines?.forEach(({ line, a, b }) => {
          const pts = [joints[a], joints[b]];
          line.geometry.setFromPoints(pts);
          line.geometry.attributes.position.needsUpdate = true;
        });
        // Breathing aura pulse
        const aura = group.children.find((c) => c.geometry?.type === "SphereGeometry" && c.material.wireframe);
        if (aura && sk.breathing) {
          const s = 1 + Math.sin(t * 1.6) * 0.07;
          aura.scale.set(s, s, s);
          aura.material.opacity = 0.03 + Math.sin(t * 1.6) * 0.02;
        }
      });

      renderer.render(scene, camera);
    }

    animate();

    const onResize = () => {
      const W = el.clientWidth, H = el.clientHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  // Update skeletons + accent when scenario changes
  useEffect(() => {
    stateRef.current.accentColor = scenario.accentColor;
    stateRef.current.buildSkeletons?.(scenario);

    // Update wave ring colors
    stateRef.current.waveRings?.forEach((ring) => {
      ring.material.color.set(scenario.accentColor);
    });
  }, [scenario]);

  return <div ref={mountRef} className="w-full h-full" />;
}
