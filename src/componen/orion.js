import * as THREE from 'three';

// 1. Data Edukasi Bintang Orion (Koordinat x, y, z buatan agar membentuk Orion)
const orionStarsData = [
    { name: 'Betelgeuse', scientific: 'Alpha Orionis', type: 'Superraksasa Merah', distance: '640 Tahun Cahaya', pos: [ -1, 2, -5 ], color: 0xffa500 }, // Agak Oranye/Merah
    { name: 'Rigel', scientific: 'Beta Orionis', type: 'Superraksasa Biru', distance: '860 Tahun Cahaya', pos: [ 1, -2, -5 ], color: 0xadd8e6 },      // Agak Biru/Putih
    { name: 'Bellatrix', scientific: 'Gamma Orionis', type: 'Raksasa Biru', distance: '250 Tahun Cahaya', pos: [ 1.2, 1.8, -5 ], color: 0xffffff },
    { name: 'Saiph', scientific: 'Kappa Orionis', type: 'Superraksasa Biru', distance: '720 Tahun Cahaya', pos: [ -1.2, -2.1, -5 ], color: 0xffffff },
    
    // Tiga Bintang Sabuk Orion (Orion's Belt)
    { name: 'Alnitak', scientific: 'Zeta Orionis', type: 'Superraksasa Biru', distance: '700 Tahun Cahaya', pos: [ -0.4, 0, -5 ], color: 0xffffff },
    { name: 'Alnilam', scientific: 'Epsilon Orionis', type: 'Superraksasa Biru', distance: '1300 Tahun Cahaya', pos: [ 0, 0, -5 ], color: 0xffffff },
    { name: 'Mintaka', scientific: 'Delta Orionis', type: 'Raksasa Biru', distance: '900 Tahun Cahaya', pos: [ 0.4, 0, -5 ], color: 0xffffff }
];

// Group untuk menampung semua objek rasi bintang agar mudah dikelola bersamaan
const orionGroup = new THREE.Group();
const starMeshes = []; // Menyimpan mesh bintang untuk kebutuhan Raycaster nanti


export function createOrion(scene) {
    // 2. Membuat Objek Fisik Bintang (Mesh)
    orionStarsData.forEach(data => {
        // Geometri berbentuk bola kecil untuk bintang
        const geometry = new THREE.SphereGeometry(0.08, 16, 16);
        
        // Material bercahaya (MeshBasicMaterial tidak dipengaruhi bayangan/gelap)
        const material = new THREE.MeshBasicMaterial({ color: data.color });
        const starMesh = new THREE.Mesh(geometry, material);
        
        // Atur posisi bintang berdasarkan data koordinat
        starMesh.position.set(data.pos[0], data.pos[1], data.pos[2]);
        
        // Simpan data edukasi bintang langsung ke dalam objek 3D-nya agar mudah diambil saat diklik
        starMesh.userData = data;

        orionGroup.add(starMesh);
        starMeshes.push(starMesh);
    });

    // 3. Membuat Garis Hubung Rasi Bintang (Constellation Lines)
    const lineMaterial = new THREE.LineBasicMaterial({ 
        color: 0x38bdf8, // Warna biru langit estetik
        transparent: true,
        opacity: 0.4 
    });

    // Fungsi pembantu untuk menarik garis antar dua posisi bintang
    function drawLine(posA, posB) {
        const points = [
            new THREE.Vector3(...posA),
            new THREE.Vector3(...posB)
        ];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        orionGroup.add(line);
    }

    // Hubungkan bintang-bintang membentuk rasi Orion yang kita kenal
    drawLine([ -1, 2, -5 ], [ 1.2, 1.8, -5 ]);   // Betelgeuse ke Bellatrix
    drawLine([ 1.2, 1.8, -5 ], [ 0.4, 0, -5 ]);  // Bellatrix ke Mintaka (Sabuk)
    drawLine([ -1, 2, -5 ], [ -0.4, 0, -5 ]);    // Betelgeuse ke Alnitak (Sabuk)
    
    // Garis tiga bintang sabuk (Belt)
    drawLine([ -0.4, 0, -5 ], [ 0, 0, -5 ]);     // Alnitak ke Alnilam
    drawLine([ 0, 0, -5 ], [ 0.4, 0, -5 ]);      // Alnilam ke Mintaka
    
    drawLine([ -0.4, 0, -5 ], [ -1.2, -2.1, -5 ]);// Alnitak ke Saiph
    drawLine([ 0.4, 0, -5 ], [ 1, -2, -5 ]);     // Mintaka ke Rigel
    drawLine([ -1.2, -2.1, -5 ], [ 1, -2, -5 ]);  // Saiph ke Rigel

    // Tambahkan seluruh grup orion ke dalam scene utama
    scene.add(orionGroup);
}

// Export group dan array bintang agar bisa dipakai di main.js dan raycaster.js
export { orionGroup, starMeshes };