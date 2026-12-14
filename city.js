import { RENKLER, boyAt } from "./data.js";
const T = window.THREE;

function pencereler(isik) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, 64, 128);
  x.fillStyle = "#ffe27a";
  for (let i = 0; i < 40; i++)
    if (((i * 37) % 100) / 100 < isik) x.fillRect(6 + (i % 4) * 15, 6 + Math.floor(i / 4) * 12, 8, 6);
  return new T.CanvasTexture(c);
}

function etiket(metin) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 96;
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, 512, 96);
  x.fillStyle = "#14213d"; x.font = "bold 44px sans-serif"; x.textAlign = "center";
  x.fillText(metin, 256, 62, 490);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c) }));
  s.scale.set(64, 12, 1);
  return s;
}

export function sahneKur(kap, secildi) {
  const sahne = new T.Scene();
  const kamera = new T.PerspectiveCamera(50, 1, 1, 5000);
  const cizici = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  kap.append(cizici.domElement);
  const kontrol = new T.OrbitControls(kamera, cizici.domElement);
  kontrol.maxPolarAngle = Math.PI / 2.1;
  const gunes = new T.DirectionalLight(0xffffff, 0.7);
  gunes.position.set(1, 2, 0.5);
  const ortam = new T.AmbientLight(0xffffff, 0.45);
  const dokular = [0.1, 0.5, 0.9].map(pencereler);
  const kutu = new T.BoxGeometry(14, 1, 14).translate(0, 0.5, 0);
  let grup = new T.Group(), binalar = [], an = Date.now(), gece = true;
  sahne.add(gunes, ortam, grup);

  function tema(yeni) {
    gece = yeni;
    sahne.background = new T.Color(gece ? 0x14213d : 0xbfe3f5);
    gunes.intensity = gece ? 0.3 : 0.8;
    binalar.forEach(m => m.material.forEach(k => { if (k.emissiveMap) k.emissiveIntensity = gece ? 1 : 0.15; }));
  }

  function zaman(t) { an = t; }

  function kur(sehirler) {
    grup.traverse(o => {
      [].concat(o.material || []).forEach(m => { if (o.isSprite) m.map.dispose(); m.dispose(); });
    });
    sahne.remove(grup);
    grup = new T.Group(); sahne.add(grup); binalar = [];
    let x0 = 0;
    for (const s of sehirler) {
      const n = Math.max(1, Math.ceil(Math.sqrt(s.binalar.length))), en = n * 24;
      const zemin = new T.Mesh(new T.BoxGeometry(en + 12, 2, en + 12), new T.MeshLambertMaterial({ color: 0x45624e }));
      zemin.position.set(x0 + en / 2, -1, en / 2);
      const ad = etiket(s.ad);
      ad.position.set(x0 + en / 2, 10, en + 20);
      grup.add(zemin, ad);
      s.binalar.forEach((b, i) => {
        const renk = RENKLER[b.dil] || RENKLER.diger;
        const yan = new T.MeshLambertMaterial({ color: renk, emissive: 0xffffff, emissiveMap: dokular[b.isik > 0.8 ? 2 : b.isik > 0.3 ? 1 : 0] });
        const cati = new T.MeshLambertMaterial({ color: b.yildiz ? 0xffd166 : renk });
        const m = new T.Mesh(kutu, [yan, yan, cati, cati, yan, yan]);
        m.position.set(x0 + (i % n) * 24 + 12, 0, Math.floor(i / n) * 24 + 12);
        m.scale.y = 0.01;
        m.userData = b;
        grup.add(m); binalar.push(m);
      });
      x0 += en + 50;
    }
    const orta = x0 / 2 - 25, uzak = Math.max(160, x0 * 0.8);
    kontrol.target.set(orta, 10, uzak * 0.15);
    kamera.position.set(orta + uzak * 0.5, uzak * 0.65, uzak);
    tema(gece);
  }

  const isin = new T.Raycaster(), fare = new T.Vector2();
  let basX = 0, basY = 0;
  cizici.domElement.onpointerdown = e => { basX = e.clientX; basY = e.clientY; };
  cizici.domElement.onpointerup = e => {
    if (Math.hypot(e.clientX - basX, e.clientY - basY) > 5) return; // sürükleme, tıklama değil
    const r = cizici.domElement.getBoundingClientRect();
    fare.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    isin.setFromCamera(fare, kamera);
    const bulunan = isin.intersectObjects(binalar.filter(m => m.visible))[0];
    if (bulunan) secildi(bulunan.object.userData);
  };

  const basili = new Set();
  addEventListener("keydown", e => { if (e.target.tagName !== "INPUT") basili.add(e.code); });
  addEventListener("keyup", e => basili.delete(e.code));

  function boyutla() {
    cizici.setSize(kap.clientWidth, kap.clientHeight);
    kamera.aspect = kap.clientWidth / kap.clientHeight;
    kamera.updateProjectionMatrix();
  }
  addEventListener("resize", boyutla);
  boyutla();

  cizici.setAnimationLoop(() => {
    const ileri = new T.Vector3();
    kamera.getWorldDirection(ileri); ileri.y = 0; ileri.normalize();
    const sag = new T.Vector3(-ileri.z, 0, ileri.x), adim = new T.Vector3();
    if (basili.has("KeyW")) adim.add(ileri);
    if (basili.has("KeyS")) adim.sub(ileri);
    if (basili.has("KeyD")) adim.add(sag);
    if (basili.has("KeyA")) adim.sub(sag);
    adim.multiplyScalar(2);
    kamera.position.add(adim); kontrol.target.add(adim);
    for (const m of binalar) {
      const hedef = boyAt(m.userData, an);
      m.scale.y += (Math.max(0.01, hedef) - m.scale.y) * 0.12;
      m.visible = hedef > 0;
    }
    kontrol.update();
    cizici.render(sahne, kamera);
  });

  return { kur, tema, zaman, resim: () => cizici.domElement.toDataURL("image/png") };
}