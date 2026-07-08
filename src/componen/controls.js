import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Fungsi untuk menginisialisasi kontrol kamera
export function initControls(camera, rendererElement) {
    const controls = new OrbitControls(camera, rendererElement);
    
    // Mengaktifkan efek redaman (damping) agar pergerakan kamera terasa halus/smooth
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    // Membatasi zoom agar pengguna tidak bisa terlalu dekat atau terlalu jauh keluar angkasa
    controls.minDistance = 1;
    controls.maxDistance = 50;
    
    // Menonaktifkan fungsi geser kanan-kiri (pan) agar posisi kamera tetap berpusat di tengah (0,0,0)
    controls.enablePan = false;

    return controls;
}