// Data from Linear Non-Gaussian Acyclic Model (LiNGAM)
export const lingamEdges = [
  { source: "NOISMK", target: "TLB", coefficient: 0.8405, type: "indirect" },
  { source: "NOISMK", target: "IKE", coefficient: 0.3649, type: "indirect" },
  { source: "PDRB", target: "IKE", coefficient: 0.4811, type: "indirect" },
  { source: "TLB", target: "IKTE", coefficient: 0.2234, type: "direct" },
  { source: "IKE", target: "IKTE", coefficient: 0.6822, type: "direct" },
  { source: "IKTE", target: "KEBTT", coefficient: -0.3923, type: "outcome" },
  { source: "IKTE", target: "IIEB", coefficient: 4.6257, type: "outcome" },
  { source: "IKTE", target: "IKP", coefficient: 1.5048, type: "outcome" }
];

export const directEffects = [
  { variabel: "IKE", efek: 0.6822 },
  { variabel: "TLB", efek: 0.2234 }
];

export const totalEffects = [
  { variabel: "IKE", efek: 0.6822 },
  { variabel: "NOISMK", efek: 0.4367 },
  { variabel: "PDRB", efek: 0.3282 },
  { variabel: "TLB", efek: 0.2234 },
  { variabel: "IKP", efek: 0.0000 },
  { variabel: "IIEB", efek: 0.0000 },
  { variabel: "IPM", efek: 0.0000 }
];

export const pathEffects = [
  { variabel: "IKE", directEffect: 0.6822, indirectEffect: 0.0000, totalEffect: 0.6822 },
  { variabel: "NOISMK", directEffect: 0.0000, indirectEffect: 0.4367, totalEffect: 0.4367 },
  { variabel: "PDRB", directEffect: 0.0000, indirectEffect: 0.3282, totalEffect: 0.3282 },
  { variabel: "TLB", directEffect: 0.2234, indirectEffect: 0.0000, totalEffect: 0.2234 },
  { variabel: "IKP", directEffect: 0.0000, indirectEffect: 0.0000, totalEffect: 0.0000 },
  { variabel: "IIEB", directEffect: 0.0000, indirectEffect: 0.0000, totalEffect: 0.0000 },
  { variabel: "IPM", directEffect: 0.0000, indirectEffect: 0.0000, totalEffect: 0.0000 }
];

export const implikasi = `Berdasarkan analisis kausalitas LiNGAM, strategi intervensi optimum untuk meningkatkan Indeks Kesiapan Transisi Energi (IKTE) perlu difokuskan pada dua pendekatan. Untuk dampak instan (jangka pendek), kebijakan harus secara eksklusif menyasar peningkatan IKE (bobot efek 0.68) dan TLB (bobot 0.22) yang terbukti menjadi satu-satunya jalur langsung pendorong IKTE. Sementara itu, untuk pertumbuhan struktural (jangka panjang), intervensi strategis wajib diarahkan pada perbaikan NOISMK (bobot 0.43) dan peningkatan ekonomi PDRB (bobot 0.32). Keduanya berfungsi sebagai pemicu hulu dengan efek domino (indirect effect) yang sangat kuat untuk menggerakkan IKTE. Sebaliknya, anggaran dan program intervensi sebaiknya tidak difokuskan pada IKP, IIEB, maupun IPM, karena berdasarkan pemodelan kausalitas, ketiga sektor tersebut terbukti tidak memiliki pengaruh (bobot 0.00) terhadap capaian IKTE.`;

export const lingamVariables = ["IIEB", "IKE", "IKP", "IPM", "TLB", "PDRB", "NOISMK", "IKTE"];

// Node positions for path diagram
export const nodePositions = {
  NOISMK: { x: 80, y: 120, layer: "exogenous" },
  PDRB: { x: 80, y: 360, layer: "exogenous" },
  TLB: { x: 300, y: 120, layer: "mediating" },
  IKE: { x: 300, y: 360, layer: "mediating" },
  IKTE: { x: 500, y: 240, layer: "mediating2" },
  KEBTT: { x: 720, y: 80, layer: "outcome" },
  IIEB: { x: 720, y: 240, layer: "outcome" },
  IKP: { x: 720, y: 400, layer: "outcome" }
};
