// ==========================================
// INTERAKSI 1: RAYCASTER (KLIK INTERAKTIF RASI BINTANG)
// ==========================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

const infoCard = document.getElementById('info-card');
const infoTitle = document.getElementById('info-title');
const infoScientific = document.getElementById('info-scientific');
const infoType = document.getElementById('info-type');
const infoDistance = document.getElementById('info-distance');
const infoDescription = document.getElementById('info-description');
const closeBtn = document.getElementById('close-btn');

window.addEventListener('click', (event) => {
    // Abaikan klik jika pengguna menekan area menu/panel HTML
    if (event.target.closest('#control-panel') || event.target.closest('#info-card') || event.target.closest('#app-header')) {
        return;
    }

    // Normalisasi posisi mouse
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    
    // Kita cek deteksi klik pada objek bintang
    const intersects = raycaster.intersectObjects(allStarMeshes);

    if (intersects.length > 0) {
        const clickedStar = intersects[0].object;
        const starData = clickedStar.userData;

        // Mendeteksi rasi bintang berdasarkan nama bintang yang diklik
        // dan langsung memunculkan informasi edukasi skala rasi bintang secara otomatis!
        if (orionMeshes.includes(clickedStar)) {
            infoTitle.innerText = "Rasi Bintang Orion (Sang Pemburu)";
            infoScientific.innerText = "Orion";
            infoType.innerText = "Rasi Bintang Langit Khatulistiwa";
            infoDistance.innerText = "Terang & Mudah Dilihat";
            infoDescription.innerHTML = "<strong>Edukasi Rasi:</strong> Orion atau rasi Waluku adalah rasi bintang tertua yang paling dikenal manusia. Di Indonesia, kemunculannya menjadi penanda tradisional **musim bercocok tanam (membajak sawah)**. Rasi ini memiliki dua bintang superraksasa, yaitu Betelgeuse (bahu kanan) dan Rigel (kaki kiri).";
            
        } else if (ursaMeshes.includes(clickedStar)) {
            infoTitle.innerText = "Rasi Ursa Major (Beruang Besar)";
            infoScientific.innerText = "Ursa Major / Big Dipper";
            infoType.innerText = "Rasi Bintang Langit Utara";
            infoDistance.innerText = "Penunjuk Arah Utara";
            infoDescription.innerHTML = "<strong>Edukasi Rasi:</strong> Rasi ini memiliki bentuk khas seperti gayung besar atau biduk. Fungsi edukasi utamanya sejak zaman purba adalah sebagai **kompas navigasi alami**; dua bintang ujungnya (Merak dan Dubhe) selalu menunjuk tepat ke arah Bintang Utara (Polaris).";
            
        } else if (cruxMeshes.includes(clickedStar)) {
            infoTitle.innerText = "Rasi Crux (Salib Selatan)";
            infoScientific.innerText = "Crux / Southern Cross";
            infoType.innerText = "Rasi Bintang Langit Selatan";
            infoDistance.innerText = "Penunjuk Arah Selatan";
            infoDescription.innerHTML = "<strong>Edukasi Rasi:</strong> Crux (Gubuk Penceng) adalah rasi bintang terkecil namun paling terang. Di Indonesia dan belahan bumi selatan, rasi ini sangat penting karena berfungsi sebagai **penunjuk arah Selatan** yang akurat bagi para nelayan dan pelaut pada malam hari.";
            
        } else if (cassMeshes.includes(clickedStar)) {
            infoTitle.innerText = "Rasi Cassiopeia (Sang Ratu)";
            infoScientific.innerText = "Cassiopeia";
            infoType.innerText = "Rasi Bintang Berbentuk 'W'";
            infoDistance.innerText = "Mudah Dikenali";
            infoDescription.innerHTML = "<strong>Edukasi Rasi:</strong> Berbentuk menyerupai huruf 'W' atau 'M' yang mencolok di langit utara. Dalam mitologi Yunani, rasi ini melambangkan ratu Cassiopeia yang sombong. Rasi ini sering digunakan astronom amatir untuk menemukan posisi Galaksi Andromeda.";
            
        } else if (scorpMeshes.includes(clickedStar)) {
            infoTitle.innerText = "Rasi Scorpius (Kalajengking)";
            infoScientific.innerText = "Scorpius";
            infoType.innerText = "Rasi Bintang Zodiak";
            infoDistance.innerText = "Memiliki Bintang Antares";
            infoDescription.innerHTML = "<strong>Edukasi Rasi:</strong> Salah satu rasi bintang yang bentuk jalurnya paling mirip dengan nama aslinya (Kalajengking). Di bagian jantungnya terdapat bintang raksasa merah bernama Antares. Kemunculannya di langit timur menandakan datangnya musim kemarau di Indonesia.";
        }

        // Otomatis memunculkan kartu informasi di pojok kanan bawah
        infoCard.style.display = 'block';
    }
});