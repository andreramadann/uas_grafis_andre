import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; 
import { scene } from './componen/scene.js';
import { camera } from './componen/camera.js';
import { renderer, labelRenderer } from './componen/renderer.js';
import { initControls } from './componen/controls.js';

import { createOrion, orionGroup, starMeshes as orionMeshes } from './componen/orion.js';
import { createUrsaMajor, ursaGroup, ursaMeshes } from './componen/ursamajor.js';
import { createCrux, cruxGroup, cruxMeshes } from './componen/crux.js';
import { createCassiopeia, cassGroup, cassMeshes } from './componen/cassiopeia.js';
import { createScorpius, scorpGroup, scorpMeshes } from './componen/scorpius.js';

// INITIALIZE CONTROLS & ADD CONSTRAINTS
const controls = initControls(camera, renderer.domElement);
controls.enableDamping = true;      
controls.dampingFactor = 0.05;
controls.minDistance = 5.0;         
controls.maxDistance = 35.0;        

// --- CONFIG INTRO CINEMATIC ---
camera.position.set(15, 35, 45); 
controls.enabled = false; 

const targetCameraPos = new THREE.Vector3(0, 0, 22); 
const targetControlsTarget = new THREE.Vector3(0, 0, 0);

let isIntroActive = true; 
let isZooming = false;
let isClosingRasi = false; 

// --- CONFIG AUTOPILOT TOUR SYSTEM ---
let isTourActive = false;
let currentTourIndex = 0;
const tourSequence = ['orion', 'ursa', 'crux', 'cass', 'scorp'];

const allGroups = [orionGroup, ursaGroup, cruxGroup, cassGroup, scorpGroup];
const textureLoader = new THREE.TextureLoader();

// =========================================================================
// --- SISTEM PENCAHAYAAN BARU (REALISTIS MATAHARI) ---
// =========================================================================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.05); // Redup untuk angkasa luar
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 5.0, 300); // Cahaya matahari konstan
sunLight.position.set(40, 10, 20); 
scene.add(sunLight);

// --- OBJEK MATAHARI ---
const sunTexture = textureLoader.load('/src/assets/8k_sun.jpg');
sunTexture.colorSpace = THREE.SRGBColorSpace;
const sunGeometry = new THREE.SphereGeometry(6.0, 32, 32);
const sunMaterial = new THREE.MeshBasicMaterial({ 
    map: sunTexture,
    toneMapped: false 
});
const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
sunMesh.position.copy(sunLight.position);
scene.add(sunMesh);

// --- OBJEK BULAN (MOON) ---
const moonTexture = textureLoader.load('/src/assets/8k_moon.jpg');
moonTexture.colorSpace = THREE.SRGBColorSpace;
const moonGeometry = new THREE.SphereGeometry(0.9, 32, 32); // Skala proporsional lebih kecil dari bumi
const moonMaterial = new THREE.MeshStandardMaterial({ 
    map: moonTexture,
    roughness: 0.9,
    metalness: 0.1
});
const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
scene.add(moonMesh);

// Variabel animasi orbit bulan
let moonOrbitAngle = 0;
const moonOrbitRadius = 8.5; // Jarak orbit dari bumi
// =========================================================================

// LOAD TEXTURE BUMI (SIANG & MALAM)
const earthDayTexture = textureLoader.load('/src/assets/8k_earth_daymap.jpg');
const earthNightTexture = textureLoader.load('/src/assets/8k_earth_nightmap.jpg');
earthDayTexture.colorSpace = THREE.SRGBColorSpace;
earthNightTexture.colorSpace = THREE.SRGBColorSpace;

// LOAD MODEL GLB BUMI
let earthMesh = null; 
const gltfLoader = new GLTFLoader();
gltfLoader.load(
    '/src/assets/simple_earth_planet.glb', 
    (gltf) => {
        earthMesh = gltf.scene;
        earthMesh.scale.set(3.5, 3.5, 3.5); 
        earthMesh.position.set(0, 0, 0);

        earthMesh.traverse((child) => {
            if (child.isMesh) {
                // Menggabungkan tekstur siang dan malam secara dinamis berdasarkan cahaya matahari
                child.material = new THREE.MeshStandardMaterial({ 
                    map: earthDayTexture,               // Tekstur saat terkena cahaya (Siang)
                    emissiveMap: earthNightTexture,     // Tekstur saat gelap (Malam / Lampu kota)
                    emissive: new THREE.Color(0xffffff),// Warna pijar lampu malam
                    emissiveIntensity: 1.8,             // Kekuatan binar lampu kota
                    roughness: 0.6,
                    metalness: 0.1
                });
                child.material.needsUpdate = true;
            }
        });

        scene.add(earthMesh);
    },
    undefined,
    (error) => {
        console.error("Gagal memuat GLB Bumi, menggunakan bola cadangan:", error);
        const earthGeometry = new THREE.SphereGeometry(3.5, 32, 32);
        const earthMaterial = new THREE.MeshStandardMaterial({ 
            map: earthDayTexture,
            emissiveMap: earthNightTexture,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: 1.8,
            roughness: 0.6,
            metalness: 0.1
        });
        earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
        scene.add(earthMesh);
    }
);

// KONFIGURASI UNIK PER RASI BINTANG
const rasiConfig = {
    orion: { color: 0x00d2ff, speed: 0.05, textureUrl: 'https://threejs.org/examples/textures/lensflare/lensflare0_alpha.png' },  
    ursa:  { color: 0xffd700, speed: 0.02, textureUrl: 'https://threejs.org/examples/textures/sprites/spark1.png' },  
    crux:  { color: 0x00ff88, speed: 0.06, textureUrl: 'https://threejs.org/examples/textures/sprites/snowflake1.png' },  
    cass:  { color: 0xff00ff, speed: 0.03, textureUrl: 'https://threejs.org/examples/textures/sprites/ball.png' },  
    scorp: { color: 0xff4500, speed: 0.025, textureUrl: 'https://threejs.org/examples/textures/lensflare/lensflare3.png' }  
};

const loadedTextures = {};
Object.keys(rasiConfig).forEach(key => {
    loadedTextures[key] = textureLoader.load(rasiConfig[key].textureUrl);
});

createOrion(scene); 
createUrsaMajor(scene); 
createCrux(scene); 
createCassiopeia(scene); 
createScorpius(scene);

const allStarMeshes = [...orionMeshes, ...ursaMeshes, ...cruxMeshes, ...cassMeshes, ...scorpMeshes];

function applyUniqueTextures() {
    const rasiMap = { orion: orionMeshes, ursa: ursaMeshes, crux: cruxMeshes, cass: cassMeshes, scorp: scorpMeshes };
    Object.keys(rasiMap).forEach(key => {
        const starArray = rasiMap[key];
        const texture = loadedTextures[key];
        starArray.forEach(star => {
            if (star.material) {
                star.material.map = texture;
                star.material.transparent = true;
                star.material.color.setHex(rasiConfig[key].color); 
                star.material.blending = THREE.AdditiveBlending;
                star.material.opacity = 0.8; 
                star.material.needsUpdate = true;
                
                star.userData.originalScale = star.scale.clone();
                star.userData.targetScale = star.scale.clone();
                star.userData.targetOpacity = 0.8;
                star.userData.rasiKey = key;
            }
        });
    });
}
setTimeout(applyUniqueTextures, 100);

setTimeout(() => {
    scene.traverse((child) => { if (child instanceof THREE.Line) child.visible = false; });
}, 50);

const rasiCenters = { orion: null, ursa: null, crux: null, cass: null, scorp: null };
const radiusJauh = 15.0; 

rasiCenters.orion = new THREE.Vector3(radiusJauh, 0, 0);
rasiCenters.ursa = new THREE.Vector3(-radiusJauh, 0, 0);
rasiCenters.crux = new THREE.Vector3(0, radiusJauh, 0);
rasiCenters.cass = new THREE.Vector3(0, 0, radiusJauh);
rasiCenters.scorp = new THREE.Vector3(0, -2.0, -radiusJauh);

orionMeshes.forEach(star => star.position.add(rasiCenters.orion));
ursaMeshes.forEach(star => star.position.add(rasiCenters.ursa));
cruxMeshes.forEach(star => star.position.add(rasiCenters.crux));
cassMeshes.forEach(star => star.position.add(rasiCenters.cass));
scorpMeshes.forEach(star => star.position.add(rasiCenters.scorp));

const customRasiLines = { orion: [], ursa: [], crux: [], cass: [], scorp: [] };

let activeLinesToDraw = [];
let currentLineIndex = 0;
let currentAnimationSpeed = 0.04; 
let hoveredStar = null; 

function createAnimatedLine(starA, starB, rasiKey, color) {
    const posA = new THREE.Vector3(); const posB = new THREE.Vector3();
    starA.getWorldPosition(posA); starB.getWorldPosition(posB);
    const geometry = new THREE.BufferGeometry().setFromPoints([posA, posB]);
    
    const material = new THREE.LineDashedMaterial({ 
        color: color, 
        dashSize: 0, 
        gapSize: 1000, 
        transparent: true, 
        opacity: 0.9,
        blending: THREE.AdditiveBlending 
    });
    const line = new THREE.Line(geometry, material);
    line.computeLineDistances();
    
    const lineDistances = line.geometry.attributes.lineDistance.array;
    line.userData.totalLength = lineDistances[lineDistances.length - 1];
    
    scene.add(line);
    customRasiLines[rasiKey].push(line);
}

setTimeout(() => {
    const pairs = {
        orion: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,6], [6,0], [2,5], [0,4], [1,6]],
        ursa: [[0,1], [1,2], [2,3], [3,0], [3,4], [4,5], [5,6]],
        crux: [[0,1], [1,2], [2,3], [3,0], [0,2], [1,3]],
        cass: [[0,1], [1,2], [2,3], [3,4]],
        scorp: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,6], [6,7], [7,8], [8,9], [2,10], [10,11]]
    };
    Object.keys(pairs).forEach(key => {
        pairs[key].forEach(pair => {
            const meshes = { orion: orionMeshes, ursa: ursaMeshes, crux: cruxMeshes, cass: cassMeshes, scorp: scorpMeshes };
            if(meshes[key][pair[0]] && meshes[key][pair[1]]) {
                const rasiColor = rasiConfig[key] ? rasiConfig[key].color : 0xffffff;
                createAnimatedLine(meshes[key][pair[0]], meshes[key][pair[1]], key, rasiColor);
            }
        });
    });
}, 200);

function createGlobalStarfield() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(12000);
    for (let i = 0; i < 12000; i++) positions[i] = (Math.random() - 0.5) * 80; 
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({ 
        color: 0xffffff, 
        size: 0.12, 
        map: textureLoader.load('https://threejs.org/examples/textures/sprites/ball.png'),
        transparent: true, 
        opacity: 0.5, 
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const starfield = new THREE.Points(geometry, material);
    scene.add(starfield); return starfield;
}
createGlobalStarfield();

let currentActiveLabel = null;

const rasiDataText = {
    orion: { title: "Rasi Orion (Sang Pemburu)", desc: "Salah satu rasi bintang paling terkenal di langit malam yang terletak di ekuator langit. Bagi masyarakat Jawa tradisional, rasi ini dikenal sebagai 'Luku' atau 'Bintang Waluku' yang berfungsi sebagai penanda praktis untuk memulai musim tanam padi di sawah." },
    ursa: { title: "Rasi Ursa Major (Beruang Besar)", desc: "Rasi bintang yang mendominasi langit utara ini memiliki pola tujuh bintang terang yang dikenal sebagai 'Biduk'. Dua bintang di ujung mangkuknya berfungsi menunjuk tepat ke Polaris (Bintang Utara) sebagai kompas navigasi utama pelaut." },
    crux: { title: "Rasi Crux (Salib Selatan)", desc: "Crux adalah rasi bintang terkecil, namun paling terang di belahan bumi selatan. Berbentuk menyerupai layang-layang, rasi ini dinamai 'Gubug Penceng' oleh masyarakat Nusantara untuk menemukan arah kutub selatan geografis." },
    cass: { title: "Rasi Cassiopeia (Ratu Langit Utara)", desc: "Rasi bintang di langit utara yang membentuk pola huruf 'W' atau 'M'. Rasi ini terletak di seberang Ursa Major, menjadikannya alternatif navigasi terbaik untuk mencari arah utara ketika rasi Beruang Besar sedang tenggelam." },
    scorp: { title: "Rasi Scorpius (Kalajengking)", desc: "Rasi bintang megah yang terletak di dekat pusat galaksi Bima Sakti dengan bintang Antares sebagai jantungnya. Kemunculannya di langit timur menandakan berakhirnya musim hujan dan datangnya awal kemarau di Indonesia." }
};

// --- DATA INFORMASI BENDA LANGIT BARU ---
const planetDataText = {
    sun: { title: "Matahari (The Sun)", desc: "Bintang pusat tata surya kita. Energi Matahari dalam bentuk cahaya dan panas memicu kehidupan di Bumi serta mengendalikan cuaca dan iklim global." },
    moon: { title: "Bulan (The Moon)", desc: "Satu-satunya satelit alami Bumi. Gaya gravitasi Bulan memicu fenomena pasang surut air laut dan menjaga stabilitas kemiringan sumbu rotasi Bumi." },
    earth: { title: "Bumi (The Earth)", desc: "Planet ketiga dari Matahari dan satu-satunya objek astronomi yang diketahui menampung kehidupan. Memiliki rotasi dinamis dengan pembagian zona siang dan malam." }
};

function getRasiCenterPoint(starArray) {
    const bounds = new THREE.Box3();
    starArray.forEach(star => {
        const globalPos = new THREE.Vector3();
        star.getWorldPosition(globalPos);
        bounds.expandByPoint(globalPos);
    });
    const center = new THREE.Vector3();
    bounds.getCenter(center);
    return center;
}

// UPDATE PARAMETER KELIMA (isCelestialBody) UNTUK FLEKSIBILITAS DETEKSI POSISI
function handleRasiSelection(rasiKey, starArray, data, group, isCelestialBody = false) {
    if (isIntroActive) return; 
    
    if (!isCelestialBody && group) {
        allGroups.forEach(g => g.visible = (g === group));
    } else {
        allGroups.forEach(g => g.visible = true);
    }
    
    let rasiCenter;
    if (isCelestialBody) {
        rasiCenter = new THREE.Vector3();
        starArray.getWorldPosition(rasiCenter); // Mengambil koordinat posisi global dari mesh benda langit
    } else {
        rasiCenter = getRasiCenterPoint(starArray);
    }

    targetControlsTarget.copy(rasiCenter);
    const zoomDistance = rasiKey === 'sun' ? 14.0 : 7.5; // Jarak zoom matahari disesuaikan karena skalanya besar
    targetCameraPos.copy(rasiCenter).add(new THREE.Vector3(0, 0, zoomDistance)); 
    isZooming = true;
    isClosingRasi = false;

    if (currentActiveLabel) { scene.remove(currentActiveLabel); currentActiveLabel = null; }
    
    Object.keys(customRasiLines).forEach(key => {
        customRasiLines[key].forEach(line => { 
            line.visible = false; 
            line.material.dashSize = 0; 
            line.material.opacity = 0.9; 
        });
    });

    if (!isCelestialBody) {
        activeLinesToDraw = customRasiLines[rasiKey];
        currentLineIndex = 0; 
        currentAnimationSpeed = rasiConfig[rasiKey] ? rasiConfig[rasiKey].speed : 0.04;

        if(activeLinesToDraw.length > 0) {
            activeLinesToDraw[currentLineIndex].visible = true;
        }
    } else {
        activeLinesToDraw = [];
    }

    const labelDiv = document.createElement('div');
    labelDiv.className = 'label-container show';
    
    let themeColor = '#ffffff';
    if (!isCelestialBody && rasiConfig[rasiKey]) {
        themeColor = '#' + rasiConfig[rasiKey].color.toString(16).padStart(6, '0');
    } else if (rasiKey === 'sun') themeColor = '#ffaa00';
    else if (rasiKey === 'earth') themeColor = '#00aaff';
    else if (rasiKey === 'moon') themeColor = '#aaaaaa';
    
    let buttonHtml = '';
    if (isTourActive && !isCelestialBody) {
        if (currentTourIndex < tourSequence.length - 1) {
            buttonHtml = `<button class="btn-next-tour" style="margin-top:10px; background:${themeColor}; border:none; color:black; padding:5px 12px; font-weight:bold; border-radius:5px; cursor:pointer;">Lanjut Rasi Berikutnya</button>`;
        } else {
            buttonHtml = `<button class="btn-end-tour" style="margin-top:10px; background:#ff4500; border:none; color:white; padding:5px 12px; font-weight:bold; border-radius:5px; cursor:pointer;">Selesaikan Tur</button>`;
        }
    }

   labelDiv.innerHTML = `
    <div class="label-line" style="background-color: ${themeColor}"></div>
    <div class="floating-info-card" style="border-left: 4px solid ${themeColor}; background: rgba(5,10,20,0.9); padding:15px; border-radius:8px; color:white;">
        <h4 style="color: #ffffff; margin-top: 0; margin-bottom: 8px;">${data.title}</h4>
        <p style="font-size:13px; max-width:280px; margin: 0;">${data.desc}</p>
        ${buttonHtml}
    </div>`;
    
    setTimeout(() => {
        labelDiv.querySelector('.btn-next-tour')?.addEventListener('click', () => {
            currentTourIndex++;
            triggerTourStep();
        });
        labelDiv.querySelector('.btn-end-tour')?.addEventListener('click', () => {
            isTourActive = false;
            isClosingRasi = true;
            scene.remove(currentActiveLabel); currentActiveLabel = null;
            targetControlsTarget.set(0,0,0); targetCameraPos.set(0,0,22); isZooming = true;
            document.getElementById('btn-start-tour').style.display = 'block'; 
        });
    }, 50);

    const label = new CSS2DObject(labelDiv);
    label.position.copy(rasiCenter);
    scene.add(label); currentActiveLabel = label;
}

function triggerTourStep() {
    const key = tourSequence[currentTourIndex];
    const meshes = { orion: orionMeshes, ursa: ursaMeshes, crux: cruxMeshes, cass: cassMeshes, scorp: scorpMeshes };
    const groups = { orion: orionGroup, ursa: ursaGroup, crux: cruxGroup, cass: cassGroup, scorp: scorpGroup };
    
    handleRasiSelection(key, meshes[key], rasiDataText[key], groups[key]);
}

// INTERAKSI HOVER
window.addEventListener('mousemove', (event) => {
    if (isIntroActive || isTourActive) return; 
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(allStarMeshes);

    if (intersects.length > 0) {
        const obj = intersects[0].object;
        if (hoveredStar !== obj) {
            if (hoveredStar) {
                hoveredStar.userData.targetScale.copy(hoveredStar.userData.originalScale);
                hoveredStar.userData.targetOpacity = 0.8;
            }
            hoveredStar = obj;
            hoveredStar.userData.targetScale.copy(hoveredStar.userData.originalScale).multiplyScalar(1.6);
            hoveredStar.userData.targetOpacity = 1.0;
            document.body.style.cursor = 'pointer';
        }
    } else {
        if (hoveredStar) {
            hoveredStar.userData.targetScale.copy(hoveredStar.userData.originalScale);
            hoveredStar.userData.targetOpacity = 0.8;
            hoveredStar = null;
        }
        document.body.style.cursor = 'default';
    }
});

// UPDATE INTERAKSI KLIK: MEMASUKKAN MATAHARI, BULAN, DAN BUMI DALAM PROSES RAYCASTING
window.addEventListener('click', (event) => {
    if (isIntroActive || isTourActive || event.target.closest('#control-panel') || event.target.closest('.label-container') || event.target.closest('#welcome-overlay')) return;

    if (currentActiveLabel) {
        isClosingRasi = true;
        scene.remove(currentActiveLabel); currentActiveLabel = null;
        targetControlsTarget.set(0,0,0); targetCameraPos.set(0,0,22); isZooming = true; 
        return;
    }

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2((event.clientX/window.innerWidth)*2-1, -(event.clientY/window.innerHeight)*2+1);
    raycaster.setFromCamera(mouse, camera);
    
    // Gabungkan mesh rasi bintang dengan objek Matahari, Bulan, dan Bumi
    const selectableObjects = [...allStarMeshes, sunMesh, moonMesh];
    if (earthMesh) selectableObjects.push(earthMesh);

    // Argumen kedua 'true' agar melacak child mesh (khusus untuk hierarki GLTF Bumi)
    const intersects = raycaster.intersectObjects(selectableObjects, true);
    
    if (intersects.length > 0) {
        const clickedObj = intersects[0].object;
        
        let isEarthClicked = false;
        if (earthMesh) {
            earthMesh.traverse((child) => {
                if (child === clickedObj) isEarthClicked = true;
            });
        }

        if (clickedObj === sunMesh) {
            handleRasiSelection('sun', sunMesh, planetDataText.sun, null, true);
        } else if (clickedObj === moonMesh) {
            handleRasiSelection('moon', moonMesh, planetDataText.moon, null, true);
        } else if (isEarthClicked) {
            handleRasiSelection('earth', earthMesh, planetDataText.earth, null, true);
        } 
        // Penjagaan logika rasi bintang bawaan
        else if(orionMeshes.includes(clickedObj)) handleRasiSelection('orion', orionMeshes, rasiDataText.orion, orionGroup);
        else if(ursaMeshes.includes(clickedObj)) handleRasiSelection('ursa', ursaMeshes, rasiDataText.ursa, ursaGroup);
        else if(cruxMeshes.includes(clickedObj)) handleRasiSelection('crux', cruxMeshes, rasiDataText.crux, cruxGroup);
        else if(cassMeshes.includes(clickedObj)) handleRasiSelection('cass', cassMeshes, rasiDataText.cass, cassGroup);
        else if(scorpMeshes.includes(clickedObj)) handleRasiSelection('scorp', scorpMeshes, rasiDataText.scorp, scorpGroup);
    }
});

function setupNavButton(buttonId, rasiKey, starArray, data, group) {
    const button = document.getElementById(buttonId);
    if (button) {
        button.addEventListener('click', () => { 
            isTourActive = false; 
            handleRasiSelection(rasiKey, starArray, data, group); 
        });
    }
}

setTimeout(() => {
    setupNavButton('btn-orion', 'orion', orionMeshes, rasiDataText.orion, orionGroup);
    setupNavButton('btn-ursamajor', 'ursa', ursaMeshes, rasiDataText.ursa, ursaGroup);
    setupNavButton('btn-crux', 'crux', cruxMeshes, rasiDataText.crux, cruxGroup);
    setupNavButton('btn-cassiopeia', 'cass', cassMeshes, rasiDataText.cass, cassGroup);
    setupNavButton('btn-scorpius', 'scorp', scorpMeshes, rasiDataText.scorp, scorpGroup);
}, 300);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// EVENT LISTENER POP-UP AWAL SIKLUS UTAMA
document.getElementById('btn-start-explore')?.addEventListener('click', () => {
    document.getElementById('welcome-overlay')?.classList.remove('show');
    controls.enabled = true; 
    document.getElementById('btn-start-tour').style.display = 'block';
});

// EVENT LISTENER PEMICU TUR OTOMATIS
document.getElementById('btn-start-tour')?.addEventListener('click', function() {
    this.style.display = 'none'; 
    isTourActive = true;
    currentTourIndex = 0;
    triggerTourStep(); 
});

const tick = () => {
    // ROTASI BUMI
    if(earthMesh) {
        earthMesh.rotation.y += 0.0015; 
    }

    // ROTASI MATAHARI
    if(sunMesh) {
        sunMesh.rotation.y += 0.0005;
    }

    // ANIMASI ORBIT & ROTASI BULAN
    if(moonMesh) {
        moonOrbitAngle += 0.003; // Kecepatan revolusi bulan mengelilingi bumi
        moonMesh.position.x = Math.cos(moonOrbitAngle) * moonOrbitRadius;
        moonMesh.position.z = Math.sin(moonOrbitAngle) * moonOrbitRadius;
        moonMesh.rotation.y += 0.001; // Rotasi bulan pada porosnya sendiri
    }

    // LOGIKA INTRO CINEMATIC
    if (isIntroActive) {
        camera.position.lerp(targetCameraPos, 0.02);
        controls.target.lerp(targetControlsTarget, 0.02);

        if (camera.position.distanceTo(targetCameraPos) < 0.1) {
            isIntroActive = false;
            document.getElementById('welcome-overlay')?.classList.add('show');
        }
    }

    // PADA SAAT POP-UP BENDA LANGIT AKTIF, UPDATE POSISI POP-UP SECARA REAL-TIME (KHUSUS BULAN YANG BERGERAK)
    if (currentActiveLabel && !isIntroActive && isZooming === false) {
        // Jika label aktif milik Bulan atau Bumi, update target agar pop-up terus menempel di atasnya
        if (targetControlsTarget.distanceTo(earthMesh.position) < 0.01) {
            // Jika Bumi terpilih, biarkan di 0,0,0
        } else if (targetControlsTarget.distanceTo(sunMesh.position) < 0.01) {
            // Jika Matahari terpilih
        } else {
            // Asumsi objek bergerak adalah Bulan, update dinamis
            let checkLabelColor = currentActiveLabel.element.querySelector('.label-line').style.backgroundColor;
            if (checkLabelColor === 'rgb(170, 170, 170)' || checkLabelColor === 'aaaaaa') { 
                let currentMoonPos = new THREE.Vector3();
                moonMesh.getWorldPosition(currentMoonPos);
                currentActiveLabel.position.copy(currentMoonPos);
                controls.target.copy(currentMoonPos);
            }
        }
    }

    // ANIMASI JALAR MASUK RASI
    if (!isIntroActive && !isClosingRasi && activeLinesToDraw.length > 0 && currentLineIndex < activeLinesToDraw.length) {
        const currentLine = activeLinesToDraw[currentLineIndex];
        const maxLen = currentLine.userData.totalLength || 0;

        if (currentLine.material.dashSize < maxLen) {
            currentLine.material.dashSize += currentAnimationSpeed; 
            if (currentLine.material.dashSize >= maxLen) {
                currentLine.material.dashSize = maxLen;
                currentLineIndex++;
                if (currentLineIndex < activeLinesToDraw.length) {
                    activeLinesToDraw[currentLineIndex].visible = true; 
                }
            }
        }
    }

    // ANIMASI FADE OUT KELUAR
    if (isClosingRasi) {
        let allLinesCollapsed = true;
        Object.keys(customRasiLines).forEach(key => {
            customRasiLines[key].forEach(l => {
                if (l.visible && l.material.opacity > 0) {
                    l.material.opacity -= 0.05; 
                    allLinesCollapsed = false;
                }
            });
        });

        if (allLinesCollapsed) {
            isClosingRasi = false;
            activeLinesToDraw = [];
            currentLineIndex = 0;
            allGroups.forEach(g => g.visible = true);
            Object.keys(customRasiLines).forEach(key => customRasiLines[key].forEach(l => {
                l.visible = true;
                l.material.opacity = 0.9;
                l.material.dashSize = l.userData.totalLength || 10;
            }));
        }
    }

    // INTERPOLASI SMOOTH UNTUK HOVER BINTANG
    allStarMeshes.forEach(star => {
        if(star.userData.targetScale) {
            star.scale.lerp(star.userData.targetScale, 0.15);
            star.material.opacity += (star.userData.targetOpacity - star.material.opacity) * 0.15;
        }
    });

    // ZOOMING INTERAKTIF RASI BINTANG / BENDA LANGIT
    if (!isIntroActive && isZooming) {
        camera.position.lerp(targetCameraPos, 0.06); 
        controls.target.lerp(targetControlsTarget, 0.06);
        if (camera.position.distanceTo(targetCameraPos) < 0.05) isZooming = false;
    }

    controls.update(); 
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
    requestAnimationFrame(tick);
};
tick();