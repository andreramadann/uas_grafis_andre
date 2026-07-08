import * as THREE from 'three';

// Buat kamera dengan sudut pandang (FOV) 75 derajat
const camera = new THREE.PerspectiveCamera(
    75, 
    window.innerWidth / window.innerHeight, // Aspek rasio layar
    0.1,                                    // Batas jarak terdekat yang bisa dilihat kamera
    1000                                    // Batas jarak terjauh yang bisa dilihat kamera
);

// Posisikan kamera sedikit mundur di sumbu Z agar objek di tengah (0,0,0) bisa terlihat
camera.position.set(0, 0, 5);

// Update aspek rasio kamera jika jendela browser diubah ukurannya
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

export { camera };