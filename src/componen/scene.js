import * as THREE from 'three';

// Buat wadah utama (Scene)
const scene = new THREE.Scene();

// Inisialisasi TextureLoader untuk memuat gambar
const textureLoader = new THREE.TextureLoader();

// TAMBAHKAN /src/ SEBELUM /assets/
textureLoader.load('./src/assets/8k_stars_milky_way.jpg', (texture) => {
    // Mengubah metode pemetaan gambar menjadi lingkaran/sferis 360 derajat (Equirectangular)
    texture.mapping = THREE.EquirectangularReflectionMapping;
    
    // Pasang tekstur tersebut sebagai background scene
    scene.background = texture;
    console.log('Background berhasil dimuat!');
}, 
undefined, 
(error) => {
    console.error('Gagal memuat gambar latar belakang. Periksa path filenya:', error);
});

export { scene };