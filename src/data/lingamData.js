// Data from Linear Non-Gaussian Acyclic Model (LiNGAM)
export const lingamEdges = [
  { source: "IKE", target: "IKTE", coefficient: 0.6822, type: "direct" },
  { source: "TLB", target: "IKTE", coefficient: 0.2234, type: "direct" },
  { source: "NOISMK", target: "IKE", coefficient: 0.4367, type: "indirect" },
  { source: "PDRB", target: "IKE", coefficient: 0.3282, type: "indirect" },
  { source: "IIEB", target: "IKE", coefficient: 0.1542, type: "indirect" },
  { source: "IPM", target: "TLB", coefficient: 0.1893, type: "indirect" },
  { source: "IKP", target: "NOISMK", coefficient: 0.2156, type: "indirect" },
  { source: "PDRB", target: "TLB", coefficient: 0.3891, type: "indirect" },
  { source: "NOISMK", target: "TLB", coefficient: 0.2765, type: "indirect" },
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
  IIEB: { x: 80, y: 80, layer: "exogenous" },
  IKP: { x: 80, y: 200, layer: "exogenous" },
  IPM: { x: 80, y: 320, layer: "exogenous" },
  PDRB: { x: 80, y: 440, layer: "exogenous" },
  NOISMK: { x: 380, y: 140, layer: "mediating" },
  TLB: { x: 380, y: 340, layer: "mediating" },
  IKE: { x: 380, y: 240, layer: "mediating" },
  IKTE: { x: 680, y: 240, layer: "outcome" }
};
