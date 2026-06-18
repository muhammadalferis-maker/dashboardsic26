// Dummy industry data - realistic for Indonesia context
const sektors = [
  "Makanan & Minuman", "Tekstil & Pakaian", "Kimia & Petrokimia",
  "Logam Dasar", "Otomotif & Komponen", "Elektronik", "Farmasi",
  "Semen & Non-Logam", "Kayu & Furnitur", "Kertas & Pulp",
  "Karet & Plastik", "Pengolahan Kelapa Sawit", "Pengolahan Nikel"
];

const statuses = ["Siap", "Proses", "Belum"];
const kotaByProv = {
  "DKI Jakarta": ["Jakarta Utara", "Jakarta Pusat", "Jakarta Selatan", "Jakarta Barat", "Jakarta Timur"],
  "Jawa Barat": ["Bandung", "Bekasi", "Karawang", "Bogor", "Purwakarta", "Sukabumi", "Cianjur"],
  "Jawa Tengah": ["Semarang", "Surakarta", "Cilacap", "Kudus", "Pekalongan", "Magelang"],
  "Jawa Timur": ["Surabaya", "Gresik", "Sidoarjo", "Pasuruan", "Malang", "Mojokerto"],
  "Banten": ["Tangerang", "Serang", "Cilegon", "Tangerang Selatan"],
  "DI Yogyakarta": ["Sleman", "Bantul", "Yogyakarta", "Gunung Kidul"],
  "Sumatera Utara": ["Medan", "Deli Serdang", "Langkat", "Simalungun", "Asahan"],
  "Riau": ["Pekanbaru", "Dumai", "Bengkalis", "Siak", "Kampar"],
  "Kalimantan Timur": ["Balikpapan", "Samarinda", "Kutai Kartanegara", "Bontang"],
  "Sulawesi Selatan": ["Makassar", "Maros", "Pangkep", "Gowa"],
  "Bali": ["Denpasar", "Gianyar", "Badung", "Tabanan"],
  "Lampung": ["Bandar Lampung", "Lampung Tengah", "Way Kanan"],
  "Kepulauan Riau": ["Batam", "Bintan", "Karimun"],
  "Kalimantan Barat": ["Pontianak", "Singkawang", "Sambas"],
  "Papua": ["Jayapura", "Mimika", "Merauke"],
  "Aceh": ["Banda Aceh", "Lhokseumawe", "Langsa"],
};

const namaPerusahaan = [
  "PT Indofood Sukses Makmur", "PT Astra International", "PT Unilever Indonesia",
  "PT Semen Indonesia", "PT Krakatau Steel", "PT Chandra Asri Pacific",
  "PT Pupuk Indonesia", "PT Wilmar Nabati", "PT Mayora Indah",
  "PT Garudafood Putra Putri Jaya", "PT Wings Surya", "PT Kalbe Farma",
  "PT Sinar Mas Agro", "PT Japfa Comfeed", "PT Charoen Pokphand",
  "PT Pan Brothers", "PT Sri Rejeki Isman", "PT Mulia Industrindo",
  "PT Vale Indonesia", "PT Freeport Indonesia", "PT Inalum",
  "PT Petrokimia Gresik", "PT Toyota Motor Manufacturing",
  "PT Honda Prospect Motor", "PT Samsung Electronics Indonesia",
  "PT LG Electronics Indonesia", "PT Suzuki Indomobil",
  "PT Smelter Nikel Indonesia", "PT Bumi Resources Minerals",
  "PT Pertamina Petrochemical", "PT Salim Ivomas Pratama",
  "PT Gudang Garam", "PT HM Sampoerna", "PT Djarum",
  "PT Tjiwi Kimia", "PT Pabrik Kertas Tjiwi", "PT Holcim Indonesia",
  "PT Medco Energi", "PT Bukit Asam", "PT Aneka Tambang",
  "PT Timah", "PT Elnusa", "PT Adaro Energy",
  "PT Matahari Putra Prima", "PT Paragon Technology",
  "PT Bio Farma", "PT Kimia Farma", "PT Tempo Scan Pacific",
  "PT Siantar Top", "PT Nippon Indosari Corpindo"
];

function seededRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function generateIndustryData() {
  const data = [];
  let id = 1;
  
  for (let i = 0; i < 200; i++) {
    const seed = i * 13 + 7;
    const provKeys = Object.keys(kotaByProv);
    const provIdx = Math.floor(seededRandom(seed) * provKeys.length);
    const prov = provKeys[provIdx];
    const kotas = kotaByProv[prov];
    const kotaIdx = Math.floor(seededRandom(seed + 1) * kotas.length);
    const sektor = sektors[Math.floor(seededRandom(seed + 2) * sektors.length)];
    const status = statuses[Math.floor(seededRandom(seed + 3) * statuses.length)];
    const skor = Math.round(seededRandom(seed + 4) * 80 + 10);
    const produksi = Math.round(seededRandom(seed + 5) * 500000 + 1000);
    const emisi = Math.round(seededRandom(seed + 6) * 200000 + 500);
    const ebt = Math.round(seededRandom(seed + 7) * 60 + 2);
    const tahunBerdiri = Math.round(seededRandom(seed + 8) * 40 + 1980);
    const namaIdx = Math.floor(seededRandom(seed + 9) * namaPerusahaan.length);
    const suffix = id > 50 ? ` Unit ${Math.ceil(id / 50)}` : "";

    data.push({
      id,
      nama: namaPerusahaan[namaIdx] + suffix,
      provinsi: prov,
      kota: kotas[kotaIdx],
      sektor,
      produksi,
      emisi,
      ebt,
      status,
      skor,
      tahunBerdiri,
      emisiTrend: Array.from({ length: 5 }, (_, j) =>
        Math.round(emisi * (1 + (seededRandom(seed + 10 + j) - 0.5) * 0.3))
      ),
      energyMix: {
        fosil: 100 - ebt,
        ebt: ebt
      },
      skorBreakdown: {
        energi: Math.round(seededRandom(seed + 15) * 80 + 10),
        teknologi: Math.round(seededRandom(seed + 16) * 80 + 10),
        sdm: Math.round(seededRandom(seed + 17) * 80 + 10),
        kebijakan: Math.round(seededRandom(seed + 18) * 80 + 10),
        pendanaan: Math.round(seededRandom(seed + 19) * 80 + 10),
      }
    });
    id++;
  }
  return data;
}

// Generate dummy company locations (on land)
export function generateCompanyLocations() {
  const locations = [];
  const provinceCoords = {
    "DKI Jakarta": { latRange: [-6.35, -6.1], lngRange: [106.7, 106.95] },
    "Jawa Barat": { latRange: [-7.5, -6.4], lngRange: [106.5, 108.3] },
    "Jawa Tengah": { latRange: [-7.7, -6.7], lngRange: [109.2, 111.0] },
    "Jawa Timur": { latRange: [-8.0, -7.0], lngRange: [111.0, 114.0] },
    "Banten": { latRange: [-6.8, -6.1], lngRange: [105.8, 106.5] },
    "DI Yogyakarta": { latRange: [-8.0, -7.6], lngRange: [110.2, 110.6] },
    "Sumatera Utara": { latRange: [1.5, 3.5], lngRange: [98.0, 100.0] },
    "Riau": { latRange: [-0.5, 1.5], lngRange: [100.5, 103.0] },
    "Kalimantan Timur": { latRange: [-1.0, 2.0], lngRange: [115.5, 117.5] },
    "Sulawesi Selatan": { latRange: [-5.5, -2.8], lngRange: [119.2, 121.0] },
    "Bali": { latRange: [-8.8, -8.1], lngRange: [114.4, 115.7] },
    "Lampung": { latRange: [-5.8, -4.3], lngRange: [104.3, 106.0] },
    "Kepulauan Riau": { latRange: [0.5, 1.5], lngRange: [104.0, 104.5] },
    "Kalimantan Barat": { latRange: [-1.5, 1.0], lngRange: [108.5, 110.5] },
    "Papua": { latRange: [-5.0, -2.5], lngRange: [137.0, 141.0] },
    "Aceh": { latRange: [3.5, 5.5], lngRange: [95.0, 98.0] },
  };

  let id = 1;
  Object.entries(provinceCoords).forEach(([prov, coords]) => {
    const count = prov === "DKI Jakarta" ? 25 : prov.startsWith("Jawa") ? 20 : 8;
    for (let i = 0; i < count; i++) {
      const seed = id * 17 + 3;
      locations.push({
        id,
        provinsi: prov,
        lat: coords.latRange[0] + seededRandom(seed) * (coords.latRange[1] - coords.latRange[0]),
        lng: coords.lngRange[0] + seededRandom(seed + 1) * (coords.lngRange[1] - coords.lngRange[0]),
        nama: namaPerusahaan[Math.floor(seededRandom(seed + 2) * namaPerusahaan.length)],
        sektor: sektors[Math.floor(seededRandom(seed + 3) * sektors.length)],
        status: statuses[Math.floor(seededRandom(seed + 4) * statuses.length)]
      });
      id++;
    }
  });
  return locations;
}

export const subSektorByProvince = {
  "DKI Jakarta": ["Elektronik & Teknologi", "Farmasi", "Makanan & Minuman"],
  "Jawa Barat": ["Tekstil & Pakaian", "Otomotif & Komponen", "Elektronik"],
  "Jawa Tengah": ["Makanan & Minuman", "Kayu & Furnitur", "Tekstil & Pakaian"],
  "Jawa Timur": ["Makanan & Minuman", "Kimia & Petrokimia", "Kertas & Pulp"],
  "Banten": ["Logam Dasar", "Kimia & Petrokimia", "Semen & Non-Logam"],
  "DI Yogyakarta": ["Makanan & Minuman", "Kerajinan & Furnitur", "Tekstil"],
  "Sumatera Utara": ["Pengolahan Kelapa Sawit", "Karet & Plastik", "Makanan & Minuman"],
  "Riau": ["Pengolahan Kelapa Sawit", "Kertas & Pulp", "Karet & Plastik"],
  "Kalimantan Timur": ["Pengolahan Nikel", "Kimia & Petrokimia", "Kayu"],
  "Sulawesi Selatan": ["Makanan & Minuman", "Semen & Non-Logam", "Kayu"],
  "Bali": ["Makanan & Minuman", "Kerajinan", "Tekstil"],
  "Lampung": ["Pengolahan Kelapa Sawit", "Makanan & Minuman", "Karet"],
  "Kepulauan Riau": ["Elektronik", "Logam", "Kimia"],
  "Kalimantan Barat": ["Pengolahan Kelapa Sawit", "Karet", "Kayu"],
  "Papua": ["Pengolahan Nikel", "Logam Dasar", "Kayu"],
  "Aceh": ["Pengolahan Gas", "Makanan & Minuman", "Semen"],
};

export const recentActivities = [
  { date: "17 Jun 2025", text: "Pemerintah merilis Perpres Net-Zero Industry 2050", type: "policy" },
  { date: "12 Jun 2025", text: "Data BPS: Industri manufaktur tumbuh 4,1% YoY", type: "data" },
  { date: "5 Jun 2025", text: "KLHK update emisi GRK sektor industri Q1 2025", type: "data" },
  { date: "28 Mei 2025", text: "Kemenperin: 42 industri baru bergabung program transisi", type: "policy" },
  { date: "20 Mei 2025", text: "World Bank: Indonesia peringkat 3 emisi manufaktur ASEAN", type: "report" },
  { date: "15 Mei 2025", text: "Dashboard v2.1: update data provinsi Papua Barat Daya", type: "system" }
];
