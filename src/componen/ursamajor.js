import * as THREE from 'three';

// Data Edukasi Bintang Ursa Major (Diposisikan agak ke kiri atas)
const ursaStarsData = [
    { name: 'Dubhe', scientific: 'Alpha Ursae Majoris', type: 'Raksasa Oranye', distance: '123 Tahun Cahaya', pos: [ -4, 3, -4 ], color: 0xffa500 },
    { name: 'Merak', scientific: 'Beta Ursae Majoris', type: 'Bintang Utama Putih', distance: '79 Tahun Cahaya', pos: [ -4.2, 2, -4 ], color: 0xffffff },
    { name: 'Phecda', scientific: 'Gamma Ursae Majoris', type: 'Bintang Utama Putih', distance: '83 Tahun Cahaya', pos: [ -3, 1.8, -4 ], color: 0xffffff },
    { name: 'Megrez', scientific: 'Delta Ursae Majoris', type: 'Bintang Utama Putih', distance: '81 Tahun Cahaya', pos: [ -2.8, 2.6, -4 ], color: 0xffffff },
    { name: 'Alioth', scientific: 'Epsilon Ursae Majoris', type: 'Subraksasa Putih', distance: '81 Tahun Cahaya', pos: [ -2, 3, -4 ], color: 0xffffff },
    { name: 'Mizar', scientific: 'Zeta Ursae Majoris', type: 'Sistem Multi-Bintang', distance: '83 Tahun Cahaya', pos: [ -1.3, 3.5, -4 ], color: 0xffffff },
    { name: 'Alkaid', scientific: 'Eta Ursae Majoris', type: 'Bintang Utama Biru-Putih', distance: '101 Tahun Cahaya', pos: [ -0.5, 3.8, -4 ], color: 0xadd8e6 }
];

const ursaGroup = new THREE.Group();
const ursaMeshes = [];

export function createUrsaMajor(scene) {
    ursaStarsData.forEach(data => {
        const geometry = new THREE.SphereGeometry(0.07, 16, 16);
        const material = new THREE.MeshBasicMaterial({ color: data.color });
        const starMesh = new THREE.Mesh(geometry, material);
        
        starMesh.position.set(data.pos[0], data.pos[1], data.pos[2]);
        starMesh.userData = data;

        ursaGroup.add(starMesh);
        ursaMeshes.push(starMesh);
    });

    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 });

    function drawLine(posA, posB) {
        const points = [new THREE.Vector3(...posA), new THREE.Vector3(...posB)];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        ursaGroup.add(line);
    }

    // Hubungkan membentuk mangkok gayung
    drawLine([ -4, 3, -4 ], [ -4.2, 2, -4 ]);   // Dubhe ke Merak
    drawLine([ -4.2, 2, -4 ], [ -3, 1.8, -4 ]);  // Merak ke Phecda
    drawLine([ -3, 1.8, -4 ], [ -2.8, 2.6, -4 ]);// Phecda ke Megrez
    drawLine([ -2.8, 2.6, -4 ], [ -4, 3, -4 ]);  // Megrez ke Dubhe
    
    // Hubungkan ke gagang gayung
    drawLine([ -2.8, 2.6, -4 ], [ -2, 3, -4 ]);  // Megrez ke Alioth
    drawLine([ -2, 3, -4 ], [ -1.3, 3.5, -4 ]);  // Alioth ke Mizar
    drawLine([ -1.3, 3.5, -4 ], [ -0.5, 3.8, -4 ]);// Mizar ke Alkaid

    scene.add(ursaGroup);
}

export { ursaGroup, ursaMeshes };