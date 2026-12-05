/**
 * Procedural 3D human brain-inspired neural topology builder.
 * Generates asymmetric bilateral cerebral hemispheres (frontal, parietal, temporal,
 * occipital lobes with gyral folds), corpus callosum bridges, cerebellum, and
 * subcortical brainstem/thalamus hubs without requiring WebGL libraries.
 */

function createSeededRandom(initialSeed = 4219) {
  let state = initialSeed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function addGyralRelief(x, y, z) {
  const waveA = Math.sin(6.8 * z + 4.2 * y) * Math.cos(5.4 * x - 3.1 * z);
  const waveB = Math.sin(10.5 * x + 7.2 * z - 5.1 * y);
  const offset = 0.046 * waveA + 0.022 * waveB;
  const invLen = 1 / (Math.hypot(x, y, z) || 1);
  return {
    x: x + x * invLen * offset,
    y: y + y * invLen * offset,
    z: z + z * invLen * offset,
  };
}

export function createBrainTopology() {
  const rand = createSeededRandom(202612);
  const nodes = [];

  const pushNode = (x, y, z, region, hemisphere = 0, radiusBias = 1) => {
    nodes.push({
      id: nodes.length,
      x,
      y,
      z,
      region,
      hemisphere,
      radiusBias,
      excitation: 0,
      phase: rand() * Math.PI * 2,
      outEdges: [],
    });
  };

  // 1. Left (-1) and Right (+1) Cerebral Hemispheres (~138 cortical nodes) via Fibonacci dome
  const cortexPerHemisphere = 69;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (const side of [-1, 1]) {
    for (let i = 0; i < cortexPerHemisphere; i += 1) {
      const u = (i + 0.5) / cortexPerHemisphere; // [0..1] center lateral belly -> midline sagittal rim
      const sagR = Math.sqrt(u);
      const theta = i * goldenAngle + (side > 0 ? 0.35 : 0);

      const rawSagX = Math.cos(theta) * sagR; // anterior (+) to posterior (-)
      const rawSagY = Math.sin(theta) * sagR; // superior (+) to inferior (-)
      const outward = Math.sqrt(Math.max(0.02, 1 - u * 0.94)); // smooth convex depth lateral -> midline

      // Anterior-Posterior envelope (Frontal narrower pole vs Parieto-Occipital curve)
      const z = rawSagX * (rawSagX > 0 ? 1.15 : 1.12);
      const frontTaper =
        z > 0 ? 1 - 0.24 * Math.pow(z / 1.15, 1.8) : 1 - 0.16 * Math.pow(-z / 1.12, 1.8);

      // Sculpt inferior base contour: orbital floor, temporal bulge, cerebellar tentorium cradle
      let y = rawSagY * 0.84;
      if (y < 0) {
        if (z > 0.32) {
          y *= 0.26;
        } else if (z > -0.34) {
          y *= 0.68;
          y -= 0.08 * outward;
        } else {
          y *= 0.32;
        }
      } else {
        y *= 0.96 - 0.08 * Math.max(0, z);
      }

      // Lateral hemisphere contour with unmistakable midline longitudinal fissure
      const temporalBulge = z > -0.3 && z < 0.45 && y < 0.12 ? 0.12 * outward : 0;
      const width = (0.88 * outward * frontTaper + temporalBulge) * (0.94 + rand() * 0.09);
      const fissureGap = 0.072 + 0.028 * Math.abs(z);
      const x = side * (fissureGap + width);

      const folded = addGyralRelief(x, y, z);
      pushNode(folded.x, folded.y, folded.z, 'cortex', side, 0.92 + rand() * 0.35);
    }
  }

  // 2. Striated Bilateral Cerebellum nested beneath occipital lobes (~34 nodes)
  for (const side of [-1, 1]) {
    const count = 17;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + (side > 0 ? 0.25 : 0);
      const layer = ((i % 3) + 1) / 3;
      const cx = side * (0.14 + (0.18 + layer * 0.24) * Math.abs(Math.cos(a)));
      const cy = -0.43 + 0.16 * Math.sin(a) * (0.7 + 0.3 * layer) + (rand() - 0.5) * 0.03;
      const cz = -0.66 + 0.28 * Math.cos(a * 1.1) * (0.65 + 0.35 * layer);
      pushNode(cx, cy, cz, 'cerebellum', side, 0.8 + rand() * 0.25);
    }
  }

  // 3. Thalamus Core & Brainstem Taper (~18 deep relay hubs)
  for (let i = 0; i < 10; i += 1) {
    const ang = (i / 10) * Math.PI * 2;
    const r = 0.14 + rand() * 0.15;
    pushNode(
      Math.cos(ang) * r * 1.1,
      -0.06 + (rand() - 0.5) * 0.22,
      -0.04 + Math.sin(ang) * r,
      'core',
      0,
      1.25 + rand() * 0.35
    );
  }
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    const rad = 0.16 * (1 - t * 0.32);
    const ang = i * 1.8;
    pushNode(
      Math.cos(ang) * rad,
      -0.28 - t * 0.56,
      -0.16 - t * 0.14 + Math.sin(ang) * rad * 0.6,
      'brainstem',
      0,
      0.88 + (1 - t) * 0.22
    );
  }

  // 4. Construct Synaptic Connections
  const edges = [];
  const edgeKeys = new Set();

  const addEdge = (aIdx, bIdx, kind = 'cortex', curvature = 0.12) => {
    if (aIdx === bIdx) return;
    const lo = Math.min(aIdx, bIdx);
    const hi = Math.max(aIdx, bIdx);
    const key = `${lo}:${hi}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);

    const a = nodes[aIdx];
    const b = nodes[bIdx];
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    const invM = 1 / (Math.hypot(mx, my, mz) || 1);

    // Quadratic Bezier control point bows subtly outward cleanly (or upward for corpus callosum)
    const archY = kind === 'commissure' ? 0.16 : 0;
    const edgeIdx = edges.length;
    edges.push({
      id: edgeIdx,
      a: aIdx,
      b: bIdx,
      kind,
      cx: mx + mx * invM * curvature,
      cy: my + my * invM * curvature + archY,
      cz: mz + mz * invM * curvature,
    });
    a.outEdges.push(edgeIdx);
    b.outEdges.push(edgeIdx);
  };

  // Intra-hemisphere local gyral associations & cerebellar foliage meshes
  for (let i = 0; i < nodes.length; i += 1) {
    const origin = nodes[i];
    const maxLinks = origin.region === 'cortex' ? 3 : origin.region === 'core' ? 5 : 2;
    const candidates = [];

    for (let j = 0; j < nodes.length; j += 1) {
      if (i === j) continue;
      const target = nodes[j];
      // Prevent raw cross-fissure short-circuiting except explicit commissures/core bridges
      if (
        origin.region === 'cortex' &&
        target.region === 'cortex' &&
        origin.hemisphere !== target.hemisphere
      ) {
        continue;
      }
      const dist = Math.hypot(origin.x - target.x, origin.y - target.y, origin.z - target.z);
      const distLimit = origin.region === 'core' ? 0.92 : origin.region === 'cortex' ? 0.56 : 0.44;
      if (dist < distLimit) {
        candidates.push({ j, dist, region: target.region });
      }
    }

    candidates.sort((m, n) => m.dist - n.dist);
    for (let k = 0; k < Math.min(maxLinks, candidates.length); k += 1) {
      const kind =
        origin.region === 'core' || origin.region === 'brainstem' ? 'core' : origin.region;
      addEdge(i, candidates[k].j, kind, origin.region === 'cortex' ? 0.11 : 0.05);
    }
  }

  // Corpus Callosum commissural bridges connecting Left <-> Right dorsal/medial cortices
  const leftMedial = nodes.filter(
    n => n.region === 'cortex' && n.hemisphere === -1 && Math.abs(n.x) < 0.52
  );
  const rightMedial = nodes.filter(
    n => n.region === 'cortex' && n.hemisphere === 1 && Math.abs(n.x) < 0.52
  );

  leftMedial.slice(0, 14).forEach(ln => {
    let best = null;
    let bestScore = Infinity;
    rightMedial.forEach(rn => {
      const d = Math.abs(ln.z - rn.z) + Math.abs(ln.y - rn.y);
      if (d < bestScore) {
        bestScore = d;
        best = rn;
      }
    });
    if (best) addEdge(ln.id, best.id, 'commissure', 0.08);
  });

  // Ensure every node has at least one connected axon edge
  nodes.forEach(node => {
    if (node.outEdges.length > 0) return;
    let nearest = -1;
    let bestDist = Infinity;
    nodes.forEach(other => {
      if (other.id === node.id) return;
      const d = Math.hypot(node.x - other.x, node.y - other.y, node.z - other.z);
      if (d < bestDist) {
        bestDist = d;
        nearest = other.id;
      }
    });
    if (nearest >= 0) addEdge(node.id, nearest, node.region, 0.08);
  });

  // 5. Initial Continuous Electrical Action Potentials
  const signals = [];
  const signalCount = Math.min(36, Math.max(18, Math.floor(edges.length * 0.13)));
  for (let i = 0; i < signalCount; i += 1) {
    const edgeIdx = Math.floor(rand() * edges.length);
    signals.push({
      edgeIdx,
      direction: rand() > 0.5 ? 1 : -1,
      progress: rand(),
      speed: 0.34 + rand() * 0.38,
    });
  }

  // 6. Subtle Ambient Orbital Micro-Particles
  const particles = [];
  for (let i = 0; i < 42; i += 1) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const radius = 1.05 + rand() * 0.42;
    particles.push({
      baseX: Math.sin(phi) * Math.cos(theta) * radius,
      baseY: Math.cos(phi) * radius * 0.72,
      baseZ: Math.sin(phi) * Math.sin(theta) * radius * 1.12,
      driftPhase: rand() * Math.PI * 2,
      driftSpeed: 0.4 + rand() * 0.5,
      size: 1.0 + rand() * 1.5,
      warm: rand() > 0.42,
    });
  }

  return { nodes, edges, signals, particles };
}
