import * as THREE from 'three';

// Data Edukasi Bintang Cassiopeia (Diposisikan agak ke kanan atas)
const cassStarsData = [
    { name: 'Segin', scientific: 'Epsilon Cassiopeiae', type: 'Raksasa Biru', distance: '440 Tahun Cahaya', pos: [ 2.5, 3.5, -4 ], color: 0xadd8e6 },
    { name: 'Ruchbah', scientific: 'Delta Cassiopeiae', type: 'Bintang Utama Putih', distance: '99 Tahun Cahaya', pos: [ 3.1, 2.8, -4 ], color: 0xffffff },
    { name: 'Gamma Cassiopeiae', scientific: 'Gamma Cassiopeiae', type: 'Bintang Eruptif Biru', distance: '550 Tahun Cahaya', pos: [ 3.7, 3.3, -4 ], color: 0xadd8e6 },
    { name: 'Schedar', scientific: 'Alpha Cassiopeiae', type: 'Raksasa Oranye', distance: '228 Tahun Cahaya', pos: [ 4.1, 2.4, -4 ], color: 0xffa500 },
    { name: 'Caph', scientific: 'Beta Cassiopeiae', type: 'Raksasa Putih', distance: '54 Tahun Cahaya', pos: [ 4.8, 2.7, -4 ], color: 0xffffff }
];

const cassGroup = new THREE.Group();
const cassMeshes = [];

export function createCassiopeia(scene) {
    cassStarsData.forEach(data => {
        const geometry = new THREE.SphereGeometry(0.07, 16, 16);
        const material = new THREE.MeshBasicMaterial({ color: data.color });
        const starMesh = new THREE.Mesh(geometry, material);
        
        starMesh.position.set(data.pos[0], data.pos[1], data.pos[2]);
        starMesh.userData = data;

        cassGroup.add(starMesh);
        cassMeshes.push(starMesh);
    });

    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 });

    function drawLine(posA, posB) {
        const points = [new THREE.Vector3(...posA), new THREE.Vector3(...posB)];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        cassGroup.add(line);
    }

    // Hubungkan garis membentuk huruf "W"
    drawLine([ 2.5, 3.5, -4 ], [ 3.1, 2.8, -4 ]); // Segin ke Ruchbah
    drawLine([ 3.1, 2.8, -4 ], [ 3.7, 3.3, -4 ]); // Ruchbah ke Gamma
    drawLine([ 3.7, 3.3, -4 ], [ 4.1, 2.4, -4 ]); // Gamma ke Schedar
    drawLine([ 4.1, 2.4, -4 ], [ 4.8, 2.7, -4 ]); // Schedar ke Caph

    scene.add(cassGroup);
}

export { cassGroup, cassMeshes };