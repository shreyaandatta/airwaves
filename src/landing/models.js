// Procedural low-poly placeholders in the Air palette, plus the scroll →
// transform mappings for each scene. These stand in until the Meshy .glb
// files land (public/models/headphone.glb, public/models/note.glb); the
// WebglScene swaps them out automatically and keeps these apply() fns.

// ── Headphone (hero) ────────────────────────────────────────────────────
export function buildHeadphone({ pivot, THREE }) {
  const body = new THREE.MeshStandardMaterial({ color: 0xeef1f6, roughness: 0.5, metalness: 0.1, flatShading: true });
  const pad = new THREE.MeshStandardMaterial({ color: 0xd7dde6, roughness: 0.75, metalness: 0.05, flatShading: true });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xbfc6d0, roughness: 0.3, metalness: 0.6, flatShading: true });
  const accent = new THREE.MeshStandardMaterial({ color: 0x2b7fff, emissive: 0x2b7fff, emissiveIntensity: 0.9, roughness: 0.4 });

  const g = new THREE.Group();

  // Headband — top semicircle (torus arc 0..π sweeps +X → +Y → −X).
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 10, 60, Math.PI), body);
  band.position.y = 0.02;
  g.add(band);

  for (const side of [-1, 1]) {
    const cup = new THREE.Group();
    cup.position.set(side * 1.15, 0, 0);

    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.34, 20, 1), body);
    outer.rotation.z = Math.PI / 2; // axis along X → faces sideways
    cup.add(outer);

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.61, 0.09, 20, 1, true), chrome);
    ring.rotation.z = Math.PI / 2;
    cup.add(ring);

    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.24, 20, 1), pad);
    cushion.rotation.z = Math.PI / 2;
    cushion.position.x = side * 0.16;
    cup.add(cushion);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.16), chrome);
    arm.position.y = 0.36;
    cup.add(arm);

    if (side === -1) {
      // Blue power ring, echoing the reference's glowing button.
      const dot = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 8, 24), accent);
      dot.position.set(side * 0.19, 0.02, 0);
      dot.rotation.y = Math.PI / 2;
      cup.add(dot);
    }
    g.add(cup);
  }

  g.position.y = -0.1;
  pivot.add(g);
}

// Vertical scroll spins the headphone through most of a turn, dollies in a
// touch, and lets it float — the whole animation.
export function applyHeadphone(p, { camera, pivot }) {
  pivot.rotation.y = -0.5 + p * Math.PI * 1.8;
  pivot.rotation.x = 0.08 + Math.sin(p * Math.PI) * 0.14;
  pivot.position.y = Math.sin(p * Math.PI) * 0.14;
  camera.position.set(0, 0.1, 5.8 - p * 1.4);
  camera.lookAt(0, 0, 0);
}

// ── Music note (horizontal-section accent) ──────────────────────────────
export function buildNote({ pivot, THREE }) {
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.6, metalness: 0.05, flatShading: true });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x2b4a9e, transparent: true, opacity: 0.9 });
  const g = new THREE.Group();

  const withEdges = (mesh) => {
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 25), edgeMat));
    return mesh;
  };

  const head = withEdges(new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), white));
  head.scale.set(1.15, 0.85, 0.6);
  head.rotation.z = -0.35;
  head.position.set(-0.35, -0.9, 0);
  g.add(head);

  const stem = withEdges(new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), white));
  stem.position.set(0.12, 0.1, 0);
  g.add(stem);

  const flag = withEdges(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.12), white));
  flag.position.set(0.42, 0.9, 0);
  flag.rotation.z = -0.5;
  flag.scale.y = 1.3;
  g.add(flag);

  g.position.y = 0.2;
  pivot.add(g);
}

// The note turns steadily and bobs as the horizontal panels advance.
export function applyNoteSpin(p, { camera, pivot }) {
  pivot.rotation.y = -0.6 + p * Math.PI * 2.2;
  pivot.position.y = Math.sin(p * Math.PI * 2) * 0.1;
  camera.position.set(0, 0, 5.4);
  camera.lookAt(0, 0, 0);
}
