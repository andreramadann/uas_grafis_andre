import * as THREE from 'three';

// Data Edukasi Bintang Scorpius (Diposisikan agak ke kiri bawah)
const scorpStarsData = [
    { name: 'Antares', scientific: 'Alpha Scorpii', type: 'Superraksasa Merah', distance: '550 Tahun Cahaya', pos: [ -3, -1.5, -4 ], color: 0xff4500 }, // Merah Menyala
    { name: 'Graffias', scientific: 'Beta1 Scorpii', type: 'Sistem Bintang Ganda Biru', distance: '400 Tahun Cahaya', pos: [ -3.5, -0.5, -4 ], color: 0xadd8e6 },
    { name: 'Dschubba', scientific: 'Delta Scorpii', type: 'Bintang Utama Biru', distance: '400 Tahun Cahaya', pos: [ -3.1, -0.8, -4 ], color: 0xadd8e6 },
    { name: 'Wei', scientific: 'Epsilon Scorpii', type: 'Raksasa Oranye', distance: '64 Tahun Cahaya', pos: [ -2.5, -2.2, -4 ], color: 0xffa500 },
    { name: 'Shaula', scientific: 'Lambda Scorpii', type: 'Subraksasa Biru (Ujung Ekor)', distance: '700 Tahun Cahaya', pos: [ -1.5, -3, -4 ], color: 0xadd8e6 }
];

const scorpGroup = new THREE.Group();
const scorpMeshes = [];

export function createScorpius(scene) {
    scorpStarsData.forEach(data => {
        const geometry = new THREE.SphereGeometry(0.07, 16, 16);
        const material = new THREE.MeshBasicMaterial({ color: data.color });
        const starMesh = new THREE.Mesh(geometry, material);
        
        starMesh.position.set(data.pos[0], data.pos[1], data.pos[2]);
        starMesh.userData = data;

        scorpGroup.add(starMesh);
        scorpMeshes.push(starMesh);
    });

    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 });

    function drawLine(posA, posB) {
        const points = [new THREE.Vector3(...posA), new THREE.Vector3(...posB)];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        scorpGroup.add(line);
    }

    // Hubungkan garis membentuk pola Kalajengking
    drawLine([ -3.5, -0.5, -4 ], [ -3.1, -0.8, -4 ]); // Graffias ke Dschubba (Bagian Kepala)
    drawLine([ -3.1, -0.8, -4 ], [ -3, -1.5, -4 ]);   // Dschubba ke Antares (Badan)
    drawLine([ -3, -1.5, -4 ], [ -2.5, -2.2, -4 ]);   // Antares ke Wei (Tubuh Menurun)
    drawLine([ -2.5, -2.2, -4 ], [ -1.5, -3, -4 ]);    // Wei ke Shaula (Lengkungan Ekor)

    scene.add(scorpGroup);
}

export { scorpGroup, scorpMeshes };