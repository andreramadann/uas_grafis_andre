import * as THREE from 'three';

// Data Edukasi Bintang Crux (Diposisikan agak ke kanan bawah)
const cruxStarsData = [
    { name: 'Acrux', scientific: 'Alpha Crucis', type: 'Sistem Multi-Bintang Biru', distance: '320 Tahun Cahaya', pos: [ 3, -3, -4 ], color: 0xadd8e6 },
    { name: 'Mimosa', scientific: 'Beta Crucis', type: 'Raksasa Biru', distance: '280 Tahun Cahaya', pos: [ 2.2, -2.2, -4 ], color: 0xadd8e6 },
    { name: 'Gacrux', scientific: 'Gamma Crucis', type: 'Raksasa Merah', distance: '88 Tahun Cahaya', pos: [ 3, -1.2, -4 ], color: 0xffa500 },
    { name: 'Imai', scientific: 'Delta Crucis', type: 'Subraksasa Biru', distance: '360 Tahun Cahaya', pos: [ 3.8, -2.1, -4 ], color: 0xadd8e6 }
];

const cruxGroup = new THREE.Group();
const cruxMeshes = [];

export function createCrux(scene) {
    cruxStarsData.forEach(data => {
        const geometry = new THREE.SphereGeometry(0.07, 16, 16);
        const material = new THREE.MeshBasicMaterial({ color: data.color });
        const starMesh = new THREE.Mesh(geometry, material);
        
        starMesh.position.set(data.pos[0], data.pos[1], data.pos[2]);
        starMesh.userData = data;

        cruxGroup.add(starMesh);
        cruxMeshes.push(starMesh);
    });

    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 });

    function drawLine(posA, posB) {
        const points = [new THREE.Vector3(...posA), new THREE.Vector3(...posB)];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        cruxGroup.add(line);
    }

    // Hubungkan garis membentuk salib (Crux)
    drawLine([ 3, -1.2, -4 ], [ 3, -3, -4 ]);   // Gacrux (Atas) ke Acrux (Bawah)
    drawLine([ 2.2, -2.2, -4 ], [ 3.8, -2.1, -4 ]);// Mimosa (Kiri) ke Imai (Kanan)

    scene.add(cruxGroup);
}

export { cruxGroup, cruxMeshes };