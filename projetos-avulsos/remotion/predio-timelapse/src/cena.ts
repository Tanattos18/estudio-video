import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";

// Prédio construído do zero em time-lapse (modelo do estúdio, 15/11/2026). Tudo em metros.
// 9 etapas de 10 s: terreno, escavação, fundações, estrutura (2 etapas), fachada, acabamento, testes, pronto.
// Todo o movimento deriva de t (segundos); nada é aleatório entre quadros (rnd é fixo por índice).

export const DURACAO = 90;
const ANDARES = 18;
const H = 3.4; // pé-direito
const TOPO = ANDARES * H; // 61,2 m
const PREDIO = { w: 24, d: 18 };
const CAVA = { w: 28, d: 22, prof: 7 };
const LOTE = 20; // meio lado do lote (40 x 40)
const QUADRA = 60; // passo da grade de ruas
const RUA = 14;

// ---------- utilidades ----------
export const liso = (x: number, a: number, b: number) => {
  const s = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return s * s * (3 - 2 * s);
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const janela = (t: number, a: number, b: number, c: number, d: number) => liso(t, a, b) * (1 - liso(t, c, d));
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const vnoise = (x: number, z: number, s = 0) => {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const l = (a: number, b: number) => rnd(a * 12.9898 + b * 78.233 + s * 37.719);
  const a = l(i, j), b = l(i + 1, j), c = l(i, j + 1), d = l(i + 1, j + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
};
const tela = (w: number, h: number, desenho: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  desenho(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
};
// Detalhe neutro (multiplica a cor): concreto, terra, asfalto
const texDetalhe = (s: number, contraste: number) => tela(256, 256, (g) => {
  const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const n = (vnoise(x / 32, y / 32, s) * 0.5 + vnoise(x / 8, y / 8, s + 1) * 0.3 + vnoise(x / 2, y / 2, s + 2) * 0.2);
    const v = 255 * (1 - contraste + contraste * n), k = (y * 256 + x) * 4;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
// Caixa com UV em metros: a textura se repete a cada tw x th metros nas laterais; topo/fundo usam um ponto liso
const caixaUV = (w: number, h: number, d: number, tw: number, th: number, v0 = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k, u = uv.getX(i), v = uv.getY(i);
    if (f === 2 || f === 3) uv.setXY(i, 0.01, 0.01 + v0);
    else uv.setXY(i, (u * (f < 2 ? d : w)) / tw, v0 + (v * h) / th);
  }
  return g;
};
const brilhoTex = tela(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const brilho = (cor: number, tam: number) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoTex, color: cor, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  s.scale.setScalar(tam);
  return s;
};

// ---------- texturas de fachada ----------
// Vizinhos: 8 vãos (4 m) x 8 andares (3,4 m) por textura; o mapa de emissão acende janelas ao anoitecer
const fachadaVizinho = (parede: string, vidro: string, s: number) => {
  const cor = tela(256, 256, (g) => {
    g.fillStyle = parede; g.fillRect(0, 0, 256, 256);
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      const x = b * 32, y = a * 32, v = rnd(s * 99 + a * 8 + b) * 0.25;
      g.fillStyle = vidro; g.globalAlpha = 1 - v; g.fillRect(x + 5, y + 6, 22, 18); g.globalAlpha = 1;
      g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x + 5, y + 23, 22, 2);
    }
  });
  const luz = tela(256, 256, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256);
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      if (rnd(s * 77 + a * 13 + b * 3) < 0.55) { g.fillStyle = rnd(a + b * 5 + s) < 0.8 ? "#ffcf86" : "#e9f1ff"; g.fillRect(b * 32 + 5, a * 32 + 6, 22, 18); }
    }
  });
  return { cor, luz };
};
// Pele de vidro do prédio novo: 16 painéis (1,5 m) x 18 andares; cada andar usa sua faixa de v
const peleVidro = () => {
  const L = 32, W = 512, Hh = ANDARES * L;
  const cor = tela(W, Hh, (g) => {
    for (let a = 0; a < ANDARES; a++) for (let p = 0; p < 16; p++) {
      const x = p * 32, y = a * L, k = rnd(a * 31 + p * 7) * 0.12;
      const gr = g.createLinearGradient(0, y, 0, y + L);
      gr.addColorStop(0, `rgb(${70 + k * 120},${104 + k * 120},${124 + k * 110})`);
      gr.addColorStop(1, `rgb(${38 + k * 90},${62 + k * 90},${82 + k * 90})`);
      g.fillStyle = gr; g.fillRect(x, y, 32, L);
    }
    g.fillStyle = "#c9ccd0";
    for (let p = 0; p <= 16; p++) g.fillRect(p * 32 - 1, 0, 2, Hh);
    for (let a = 0; a < ANDARES; a++) { g.fillStyle = "#2a3238"; g.fillRect(0, a * L + L - 6, W, 6); g.fillStyle = "#c9ccd0"; g.fillRect(0, a * L + L - 7, W, 1.5); }
  });
  const luz = tela(W, Hh, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, Hh);
    for (let a = 0; a < ANDARES; a++) for (let p = 0; p < 16; p++) {
      if (rnd(a * 17 + p * 5 + 3) < 0.72) { g.fillStyle = rnd(a * 3 + p) < 0.75 ? "#ffd59a" : "#eef4ff"; g.fillRect(p * 32 + 2, a * L + 3, 28, L - 11); }
    }
  });
  return { cor, luz };
};

type Veiculo = { g: THREE.Group; extra?: (t: number) => void };

export const construir = () => {
  const raiz = new THREE.Group();
  const caixa = (mat: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number, pai: THREE.Object3D = raiz) => {
    const m = new THREE.Mesh(BOX, mat);
    m.scale.set(sx, sy, sz); m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const std = (cor: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8, ...o });

  // Luzes
  const hemi = new THREE.HemisphereLight(0xd6e6ff, 0x5a5448, 0.7);
  const sol = new THREE.DirectionalLight(0xfff0dc, 2.8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  const sc = sol.shadow.camera as THREE.OrthographicCamera;
  sc.left = -110; sc.right = 110; sc.top = 110; sc.bottom = -110; sc.near = 1; sc.far = 600;
  sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.25;
  sol.target.position.set(0, 15, 0);
  raiz.add(hemi, sol, sol.target);

  const detAsf = texDetalhe(1, 0.25); detAsf.repeat.set(60, 60);
  const detConc = texDetalhe(2, 0.22);
  const detTerra = texDetalhe(3, 0.45); detTerra.repeat.set(4, 4);
  const asfalto = std(0x4b4e53, { map: detAsf, roughness: 0.95 });
  const calcada = std(0xb9b5ad, { map: detConc, roughness: 0.9 });
  const grama = std(0x5f8a3c, { map: detTerra, roughness: 1 });
  const concreto = std(0xb4b0a8, { map: detConc, roughness: 0.85 });
  const terraM = std(0x8a6a48, { map: detTerra, roughness: 1 });
  const amarelo = std(0xf2b21c, { roughness: 0.5 });
  const escuro = std(0x26282b, { roughness: 0.85 });
  const vidroCab = std(0x9fc4dc, { roughness: 0.1, metalness: 0.5 });
  const aco = std(0x6a7684, { metalness: 0.7, roughness: 0.35 });

  // ---------- chão: asfalto com o buraco da cava ----------
  const E = 900;
  const ax = CAVA.w / 2, az = CAVA.d / 2;
  [[-(E + ax) / 2, 0, E - ax, 2 * E], [(E + ax) / 2, 0, E - ax, 2 * E], [0, (E + az) / 2, 2 * ax, E - az], [0, -(E + az) / 2, 2 * ax, E - az]].forEach(([x, z, w, d]) => {
    caixa(asfalto, w, 1, d, x, -0.5, z);
  });
  // Faixas das ruas (tracejado)
  const N_TRACO = 2600;
  const tracos = new THREE.InstancedMesh(BOX, std(0xe8e4d8, { roughness: 0.7 }), N_TRACO);
  const d = new THREE.Object3D();
  let nt = 0;
  for (let k = -6; k <= 6; k++) {
    const c = k * QUADRA + QUADRA / 2;
    for (let s = -E * 0.8; s < E * 0.8 && nt < N_TRACO - 2; s += 8) {
      if (Math.abs(((s % QUADRA) + QUADRA) % QUADRA - QUADRA / 2) < RUA / 2 + 1) continue; // cruzamentos
      d.position.set(c, 0.02, s); d.scale.set(0.25, 0.04, 3.5); d.rotation.set(0, 0, 0); d.updateMatrix(); tracos.setMatrixAt(nt++, d.matrix);
      d.position.set(s, 0.02, c); d.scale.set(3.5, 0.04, 0.25); d.updateMatrix(); tracos.setMatrixAt(nt++, d.matrix);
    }
  }
  tracos.count = nt;
  raiz.add(tracos);

  // ---------- cidade em volta ----------
  const MEIA = (QUADRA - RUA) / 2; // 23
  const fachadas = [
    fachadaVizinho("#d8d0c2", "#3d4b57", 1), fachadaVizinho("#ece9e3", "#34444f", 2),
    fachadaVizinho("#a8664c", "#2e3a44", 3), fachadaVizinho("#9aa3ab", "#25333e", 4), fachadaVizinho("#c7b49a", "#3a4651", 5),
  ];
  const matVizinhos = fachadas.map((f) => new THREE.MeshStandardMaterial({ map: f.cor, emissiveMap: f.luz, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.75 }));
  const telhado = std(0x6b6e72, { roughness: 0.9 });
  const arvoresPos: [number, number, number][] = [];
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
    const cx = i * QUADRA, cz = j * QUADRA;
    if (i === 0 && j === 0) continue;
    caixa(calcada, 2 * MEIA, 0.25, 2 * MEIA, cx, 0.125, cz);
    const parque = rnd(i * 13 + j * 7) < 0.12;
    if (parque) {
      caixa(grama, 2 * MEIA - 4, 0.1, 2 * MEIA - 4, cx, 0.3, cz);
      for (let k = 0; k < 14; k++) arvoresPos.push([cx + (rnd(i * 3 + j + k) - 0.5) * 36, 0.3, cz + (rnd(i + j * 3 + k * 2) - 0.5) * 36]);
      continue;
    }
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      const k = (i * 31 + j * 17) * 4 + a * 2 + b;
      if (rnd(k * 1.3) < 0.08) continue;
      const dist = Math.hypot(cx, cz);
      const alto = rnd(k * 2.1) < 0.18 && dist > 100;
      // Perto da obra, prédios baixos (o novo se destaca e a câmera enxerga o lote)
      const h = dist < 90 ? 7 + rnd(k * 5) * 8 : dist < 150 ? 9 + rnd(k * 5) * 18 : alto ? 35 + rnd(k * 3) * 40 : 10 + rnd(k * 5) * 26;
      const w = 15 + rnd(k * 7) * 6, dd = 15 + rnd(k * 9) * 6;
      const x = cx + (a ? 1 : -1) * (MEIA / 2 + 0.3), z = cz + (b ? 1 : -1) * (MEIA / 2 + 0.3);
      const hh = Math.round(h / H) * H;
      const m = new THREE.Mesh(caixaUV(w, hh, dd, 32, 8 * H, 0), matVizinhos[Math.floor(rnd(k * 11) * matVizinhos.length)]);
      m.position.set(x, 0.25 + hh / 2, z);
      raiz.add(m);
      caixa(telhado, w - 0.6, 0.6, dd - 0.6, x, 0.25 + hh + 0.3, z);
      if (rnd(k * 4) < 0.5) caixa(std(0x8d9196), 3 + rnd(k) * 3, 2.2, 3 + rnd(k * 2) * 2, x + (rnd(k * 6) - 0.5) * 6, 0.25 + hh + 1.4, z);
    }
    // árvores de calçada
    for (let k = 0; k < 6; k++) {
      const lado = k % 4, f = (k / 6 - 0.5) * 2 * (MEIA - 4);
      const p: [number, number] = lado === 0 ? [cx + f, cz + MEIA - 1.5] : lado === 1 ? [cx + f, cz - MEIA + 1.5] : lado === 2 ? [cx + MEIA - 1.5, cz + f] : [cx - MEIA + 1.5, cz + f];
      if (rnd(i * 5 + j * 9 + k) < 0.6) arvoresPos.push([p[0], 0.25, p[1]]);
    }
  }
  // Morros ao longe
  // Serra baixa e larga, apagada pela névoa (silhueta, não pirâmides)
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2 + rnd(i) * 0.1, r = 1050 + rnd(i * 3) * 150, h = 45 + rnd(i * 5) * 75;
    const m = new THREE.Mesh(new THREE.ConeGeometry(190 + rnd(i * 7) * 120, h, 10), std(0x7d9488, { roughness: 1 }));
    m.position.set(Math.cos(a) * r, h / 2 - 6, Math.sin(a) * r);
    raiz.add(m);
  }

  // ---------- nosso quarteirão: calçada, lote, cava ----------
  [[0, LOTE + 1.5, 2 * MEIA, 3], [0, -LOTE - 1.5, 2 * MEIA, 3], [LOTE + 1.5, 0, 3, 2 * LOTE], [-LOTE - 1.5, 0, 3, 2 * LOTE]].forEach(([x, z, w, dd]) => caixa(calcada, w, 0.25, dd, x, 0.125, z));
  const chaoLote = std(0x5f8a3c, { map: detTerra, roughness: 1 });
  const zf = (az + LOTE) / 2, xf = (ax + LOTE) / 2;
  [[0, zf, 2 * LOTE, LOTE - az], [0, -zf, 2 * LOTE, LOTE - az], [xf, 0, LOTE - ax, 2 * az], [-xf, 0, LOTE - ax, 2 * az]].forEach(([x, z, w, dd]) => caixa(chaoLote, w, 0.2, dd, x, 0.1, z));
  // Terra que sai da cava (encolhe de cima para baixo)
  const recheio = caixa(chaoLote, CAVA.w, CAVA.prof + 0.2, CAVA.d, 0, -CAVA.prof / 2 + 0.1, 0);
  const paredesCava = new THREE.Group();
  raiz.add(paredesCava);
  const contencao = std(0x8f8a80, { map: detConc, roughness: 0.95 });
  caixa(terraM, CAVA.w, 0.4, CAVA.d, 0, -CAVA.prof - 0.2, 0, paredesCava);
  [[0, az, CAVA.w, 0.5], [0, -az, CAVA.w, 0.5], [ax, 0, 0.5, CAVA.d], [-ax, 0, 0.5, CAVA.d]].forEach(([x, z, w, dd]) => caixa(contencao, w, CAVA.prof, dd, x, -CAVA.prof / 2, z, paredesCava));
  // Árvores do terreno vazio (somem na limpeza)
  const arvoresLote: THREE.Group[] = [];
  const copaM = std(0xffffff, { roughness: 0.9, flatShading: true });
  const troncoM = std(0x5a4030, { roughness: 1 });
  const arvore = (x: number, y: number, z: number, s: number, cor: THREE.Color) => {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.4, 6), troncoM); tr.position.y = 1.2; g.add(tr);
    const m = copaM.clone(); m.color.copy(cor);
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), m); c.position.y = 3.6; c.scale.set(1, 1.15, 1); g.add(c);
    g.position.set(x, y, z); g.scale.setScalar(s);
    raiz.add(g);
    return g;
  };
  for (let k = 0; k < 16; k++) arvoresLote.push(arvore((rnd(k * 3.3) - 0.5) * 34, 0.2, (rnd(k * 5.1) - 0.5) * 34, 0.9 + rnd(k) * 0.5, new THREE.Color().setRGB(0.18 + rnd(k) * 0.08, 0.38 + rnd(k * 2) * 0.12, 0.16, THREE.SRGBColorSpace)));
  // Árvores da cidade (instanciadas)
  const NA = arvoresPos.length;
  const copas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.2, 1), copaM, NA);
  const troncos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 2.8, 6), troncoM, NA);
  arvoresPos.forEach(([x, y, z], i) => {
    const s = 0.8 + rnd(i * 1.7) * 0.5;
    d.position.set(x, y + 4 * s, z); d.scale.set(s, s * 1.15, s); d.updateMatrix(); copas.setMatrixAt(i, d.matrix);
    copas.setColorAt(i, new THREE.Color().setRGB(0.17 + rnd(i * 5) * 0.1, 0.36 + rnd(i * 6) * 0.14, 0.15 + rnd(i * 8) * 0.06, THREE.SRGBColorSpace));
    d.position.set(x, y + 1.4 * s, z); d.scale.setScalar(s); d.updateMatrix(); troncos.setMatrixAt(i, d.matrix);
  });
  raiz.add(copas, troncos);
  // Paisagismo final (aparece na etapa 7)
  const arvoresPraca: THREE.Group[] = [];
  [[-17, 15], [-11, 16], [11, 16], [17, 15], [-17, -15], [17, -15], [-17, 4], [17, 4], [-17, -5], [17, -5]].forEach(([x, z], k) => arvoresPraca.push(arvore(x, 0.2, z, 0.85, new THREE.Color().setRGB(0.2, 0.42 + rnd(k) * 0.1, 0.18, THREE.SRGBColorSpace))));
  const canteiros = [[-14, 16.5, 8, 4], [14, 16.5, 8, 4]].map(([x, z, w, dd]) => caixa(grama, w, 0.35, dd, x, 0.25, z));
  const tampaCava = caixa(chaoLote, CAVA.w, 0.2, CAVA.d, 0, 0.1, 0);

  // ---------- tapume, contêineres ----------
  const tapumeTex = tela(256, 64, (g) => { g.fillStyle = "#f2f2ef"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#1f5aa6"; g.fillRect(0, 44, 256, 12); g.fillStyle = "#d6d6d2"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 2, 64); });
  tapumeTex.repeat.set(5, 1);
  const tapumeM = std(0xffffff, { map: tapumeTex, roughness: 0.7 });
  const tapume = new THREE.Group();
  [[0, LOTE, 2 * LOTE, 0.15], [0, -LOTE, 2 * LOTE, 0.15], [LOTE, 0, 0.15, 2 * LOTE], [-LOTE, -16, 0.15, 8], [-LOTE, 18.5, 0.15, 3]].forEach(([x, z, w, dd]) => caixa(tapumeM, w, 2.4, dd, x, 1.4, z, tapume));
  raiz.add(tapume);
  const conteineres = new THREE.Group();
  [[0, 0, 0x2b62a8], [0, 2.7, 0xe8e8e4], [6.3, 0, 0xe8e8e4]].forEach(([x, y, c]) => caixa(std(c, { roughness: 0.6 }), 6, 2.6, 2.4, x, y + 1.5, 0, conteineres));
  conteineres.position.set(17.5, 0, 12);
  conteineres.rotation.y = Math.PI / 2;
  raiz.add(conteineres);

  // ---------- fundações ----------
  const estacasPos: [number, number][] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) estacasPos.push([-11 + i * 4.4, -7.5 + j * 5]);
  const estacas = estacasPos.map(([x, z]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1, 14), concreto);
    m.position.set(x, -CAVA.prof, z);
    raiz.add(m);
    return m;
  });
  const ferragemTex = tela(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = "#7a4a2a"; g.lineWidth = 3; for (let k = 0; k <= 128; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); } }, true);
  ferragemTex.repeat.set(10, 8);
  const ferragem = new THREE.Mesh(new THREE.PlaneGeometry(CAVA.w - 1, CAVA.d - 1), new THREE.MeshStandardMaterial({ map: ferragemTex, transparent: true, alphaTest: 0.4, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }));
  ferragem.rotation.x = -Math.PI / 2;
  ferragem.position.y = -CAVA.prof + 0.9;
  raiz.add(ferragem);
  const radierM = std(0x8f8c86, { map: detConc, roughness: 0.9 });
  const radier = caixa(radierM, CAVA.w - 1, 1.5, CAVA.d - 1, 0, -CAVA.prof + 0.75, 0);

  // ---------- estrutura: pilares, lajes, núcleo ----------
  const NIVEIS = ANDARES + 1; // subsolo + 18 andares
  const baseNivel = (k: number) => (k === 0 ? -CAVA.prof + 1.5 : (k - 1) * H);
  const altNivel = (k: number) => (k === 0 ? CAVA.prof - 1.5 : H);
  const colX = [-11.4, -5.7, 0, 5.7, 11.4], colZ = [-8.4, -2.8, 2.8, 8.4];
  const NP = NIVEIS * colX.length * colZ.length;
  const pilares = new THREE.InstancedMesh(BOX, std(0xffffff, { map: detConc, roughness: 0.85 }), NP);
  pilares.frustumCulled = false;
  raiz.add(pilares);
  const lajes = Array.from({ length: NIVEIS }, (_, k) => {
    const m = caixa(std(0xb4b0a8, { map: detConc, roughness: 0.85 }), PREDIO.w + 0.6, 0.35, PREDIO.d + 0.6, 0, baseNivel(k) + altNivel(k), 0);
    return m;
  });
  const terreo = caixa(std(0xb4b0a8, { map: detConc }), PREDIO.w + 0.6, 0.35, PREDIO.d + 0.6, 0, 0, 0); // laje do térreo (nível 0)
  terreo.visible = false;
  const nucleo = caixa(std(0xa9a59d, { map: detConc, roughness: 0.9 }), 7, 1, 5.5, 0, 0, 0);
  const formaM = std(0xb07a3e, { roughness: 0.8 });
  const forma = caixa(formaM, PREDIO.w + 0.8, 0.3, PREDIO.d + 0.8, 0, 0, 0);
  // Tela de proteção verde nos andares em obra
  const telaM = new THREE.MeshStandardMaterial({ color: 0x2f6a45, transparent: true, opacity: 0.6, roughness: 0.9, side: THREE.DoubleSide, depthWrite: false });
  const protecao = new THREE.Group();
  [[0, PREDIO.d / 2 + 0.6, PREDIO.w + 1.4, 0.05], [0, -PREDIO.d / 2 - 0.6, PREDIO.w + 1.4, 0.05], [PREDIO.w / 2 + 0.6, 0, 0.05, PREDIO.d + 1.2], [-PREDIO.w / 2 - 0.6, 0, 0.05, PREDIO.d + 1.2]].forEach(([x, z, w, dd]) => caixa(telaM, w, 1, dd, x, 0, z, protecao));
  raiz.add(protecao);

  // ---------- fachada de vidro ----------
  const pele = peleVidro();
  const vidroM = new THREE.MeshStandardMaterial({ map: pele.cor, emissiveMap: pele.luz, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.08, metalness: 0.85, envMapIntensity: 1.25 });
  const vidros = Array.from({ length: ANDARES }, (_, a) => {
    const g = new THREE.BoxGeometry(PREDIO.w + 0.4, H - 0.02, PREDIO.d + 0.4);
    const uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
      const i = f * 4 + k, u = uv.getX(i), v = uv.getY(i);
      if (f === 2 || f === 3) uv.setXY(i, 0.5, (a + 0.9) / ANDARES);
      else uv.setXY(i, (u * (f < 2 ? PREDIO.d : PREDIO.w)) / 24, (a + v) / ANDARES);
    }
    const m = new THREE.Mesh(g, vidroM);
    m.position.set(0, a * H + H / 2 + 0.18, 0);
    raiz.add(m);
    return m;
  });
  // Coroamento: platibanda, casa de máquinas, antena, luz no topo
  const coroa = new THREE.Group();
  const metalClaro = std(0xd7d9dc, { metalness: 0.6, roughness: 0.35 });
  [[0, PREDIO.d / 2 + 0.2, PREDIO.w + 0.4, 0.4], [0, -PREDIO.d / 2 - 0.2, PREDIO.w + 0.4, 0.4], [PREDIO.w / 2 + 0.2, 0, 0.4, PREDIO.d + 0.4], [-PREDIO.w / 2 - 0.2, 0, 0.4, PREDIO.d + 0.4]].forEach(([x, z, w, dd]) => caixa(metalClaro, w, 1.6, dd, x, TOPO + 1, z, coroa));
  caixa(std(0xc9c6bf, { map: detConc }), 9, 3.6, 6.5, 0, TOPO + 1.8, 0, coroa);
  [[-7, -5], [-7, 4], [7, -5], [7, 4]].forEach(([x, z]) => caixa(std(0x9aa0a6, { metalness: 0.5 }), 2.4, 1.6, 2.4, x, TOPO + 0.9, z, coroa));
  caixa(aco, 0.25, 10, 0.25, 2.5, TOPO + 8, 1.5, coroa);
  const luzTopo = brilho(0xff3b30, 3);
  luzTopo.position.set(2.5, TOPO + 13.2, 1.5);
  coroa.add(luzTopo);
  const contornoLuz = Array.from({ length: 24 }, (_, k) => {
    const s = brilho(0xfff0d0, 2.2);
    const per = k / 24, L = 2 * (PREDIO.w + PREDIO.d), p = per * L;
    const [x, z] = p < PREDIO.w ? [-PREDIO.w / 2 + p, PREDIO.d / 2 + 0.3] : p < PREDIO.w + PREDIO.d ? [PREDIO.w / 2 + 0.3, PREDIO.d / 2 - (p - PREDIO.w)] : p < 2 * PREDIO.w + PREDIO.d ? [PREDIO.w / 2 - (p - PREDIO.w - PREDIO.d), -PREDIO.d / 2 - 0.3] : [-PREDIO.w / 2 - 0.3, -PREDIO.d / 2 + (p - 2 * PREDIO.w - PREDIO.d)];
    s.position.set(x, TOPO + 1.9, z);
    coroa.add(s);
    return s;
  });
  raiz.add(coroa);
  // Marquise da entrada
  const marquise = caixa(metalClaro, 9, 0.4, 3.2, 0, 4.4, PREDIO.d / 2 + 1.8);

  // ---------- grua (guindaste de torre) ----------
  const grua = new THREE.Group();
  grua.position.set(15.5, 0.2, -13.5);
  raiz.add(grua);
  const mastro = new THREE.Group();
  grua.add(mastro);
  const pernas = [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].map(([a, b]) => caixa(amarelo, 0.22, 1, 0.22, a, 0, b, mastro));
  const travas = Array.from({ length: 34 }, (_, k) => {
    const g = new THREE.Group();
    caixa(amarelo, 2, 0.16, 0.16, 0, 0, 0.9, g); caixa(amarelo, 2, 0.16, 0.16, 0, 0, -0.9, g);
    caixa(amarelo, 0.16, 0.16, 2, 0.9, 0, 0, g); caixa(amarelo, 0.16, 0.16, 2, -0.9, 0, 0, g);
    const diag = caixa(amarelo, 0.12, 2.7, 0.12, 0, 1.5, 0.9, g); diag.rotation.z = 0.73;
    g.position.y = k * 3;
    mastro.add(g);
    return g;
  });
  const topoGrua = new THREE.Group();
  grua.add(topoGrua);
  const lanca = new THREE.Group();
  topoGrua.add(lanca);
  const LANCA = 42;
  caixa(amarelo, LANCA, 1.1, 1.1, LANCA / 2, 0.6, 0, lanca);
  caixa(amarelo, 14, 0.9, 1.1, -7, 0.6, 0, lanca);
  caixa(std(0x8a8d90, { map: detConc }), 3.4, 2.4, 2, -12, -0.4, 0, lanca); // contrapeso
  caixa(amarelo, 1.2, 6, 1.2, 0, 3.8, 0, lanca); // torre do topo
  const tirante1 = caixa(aco, 0.08, 1, 0.08, 0, 0, 0, lanca);
  const tirante2 = caixa(aco, 0.08, 1, 0.08, 0, 0, 0, lanca);
  const ligar = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    m.position.copy(a).lerp(b, 0.5); m.scale.y = a.distanceTo(b);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  };
  ligar(tirante1, new THREE.Vector3(0, 6.8, 0), new THREE.Vector3(28, 1.1, 0));
  ligar(tirante2, new THREE.Vector3(0, 6.8, 0), new THREE.Vector3(-12, 1.1, 0));
  caixa(vidroCab, 1.6, 1.8, 1.6, 1.4, -1, 1.2, lanca); // cabine
  const carrinho = caixa(escuro, 1.4, 0.5, 1.4, 20, 0, 0, lanca);
  const cabo = caixa(std(0x1d1d1d), 0.07, 1, 0.07, 20, 0, 0, lanca);
  const carga = new THREE.Group();
  lanca.add(carga);
  caixa(std(0xd9822b), 0.9, 0.5, 0.9, 0, 0.25, 0, carga);
  const pacote = caixa(std(0x8a6a48, { roughness: 0.7 }), 5, 0.8, 1.2, 0, -1.2, 0, carga);

  // ---------- máquinas ----------
  const escavadeira = (): Veiculo => {
    const g = new THREE.Group();
    caixa(escuro, 0.8, 0.9, 4.4, -1.3, 0.45, 0, g); caixa(escuro, 0.8, 0.9, 4.4, 1.3, 0.45, 0, g);
    const giro = new THREE.Group(); giro.position.y = 1; g.add(giro);
    caixa(amarelo, 2.8, 1.2, 3.2, 0, 0.7, -0.4, giro);
    caixa(amarelo, 1.2, 1.5, 1.4, -0.8, 2, 0.6, giro); caixa(vidroCab, 1.1, 0.9, 0.05, -0.8, 2.2, 1.32, giro);
    const braco = new THREE.Group(); braco.position.set(0.5, 1.3, 1); giro.add(braco);
    caixa(amarelo, 0.45, 0.5, 5, 0, 0, 2.5, braco);
    const haste = new THREE.Group(); haste.position.set(0, 0, 5); braco.add(haste);
    caixa(amarelo, 0.35, 3.4, 0.35, 0, -1.6, 0, haste);
    caixa(escuro, 1, 0.8, 0.9, 0, -3.4, 0.3, haste);
    return { g, extra: (t) => { giro.rotation.y = Math.sin(t * 2.4) * 1.3; braco.rotation.x = -0.55 + Math.sin(t * 4.8) * 0.25; haste.rotation.x = 0.4 + Math.sin(t * 4.8 + 1) * 0.35; } };
  };
  const caminhao = (corCab: number, tipo: "basculante" | "betoneira"): Veiculo => {
    const g = new THREE.Group();
    const cab = std(corCab, { roughness: 0.5 });
    caixa(cab, 2.5, 2.3, 2, 0, 1.75, 3.2, g); caixa(vidroCab, 2.3, 0.8, 0.05, 0, 2.3, 4.22, g);
    caixa(escuro, 2.2, 0.4, 7.6, 0, 0.75, 0.4, g);
    [[-1.15, 3.1], [1.15, 3.1], [-1.15, -0.8], [1.15, -0.8], [-1.15, -2.3], [1.15, -2.3]].forEach(([x, z]) => {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 14), escuro); r.rotation.z = Math.PI / 2; r.position.set(x, 0.55, z); g.add(r);
    });
    let tambor: THREE.Mesh | null = null;
    if (tipo === "basculante") { caixa(std(0xc9a227, { roughness: 0.6 }), 2.5, 1.5, 5, 0, 1.8, -0.9, g); caixa(terraM, 2.2, 0.3, 4.6, 0, 2.5, -0.9, g); }
    else {
      const tm = new THREE.MeshStandardMaterial({ map: tela(128, 32, (c) => { c.fillStyle = "#e7e3da"; c.fillRect(0, 0, 128, 32); c.fillStyle = "#d9572b"; for (let x = 0; x < 128; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 14, 0); c.lineTo(x + 30, 32); c.lineTo(x + 16, 32); c.fill(); } }), roughness: 0.5 });
      tambor = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 4.6, 20), tm);
      tambor.rotation.x = Math.PI / 2 - 0.22; tambor.position.set(0, 2.5, -0.8); g.add(tambor);
    }
    return { g, extra: (t) => { if (tambor) tambor.rotation.y = t * 6; } };
  };
  const perfuratriz = (): Veiculo => {
    const g = new THREE.Group();
    caixa(escuro, 0.8, 0.9, 5, -1.4, 0.45, 0, g); caixa(escuro, 0.8, 0.9, 5, 1.4, 0.45, 0, g);
    caixa(std(0xd23a2a, { roughness: 0.5 }), 3, 1.6, 3.6, 0, 1.7, -0.6, g);
    caixa(vidroCab, 1.2, 1.2, 1.2, -0.9, 2.9, 0.8, g);
    caixa(std(0xd23a2a), 0.6, 17, 0.6, 0, 9, 1.8, g);
    const helice = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 6, 10), aco); helice.position.set(0, 3.5, 2.4); g.add(helice);
    return { g, extra: (t) => { helice.rotation.y = t * 9; helice.position.y = 3 + Math.sin(t * 2.2) * 1.6; } };
  };
  const exc = [escavadeira(), escavadeira()];
  const basc = [caminhao(0xe4e1da, "basculante"), caminhao(0x2b62a8, "basculante"), caminhao(0xe4e1da, "basculante")];
  const bet = [caminhao(0xd9572b, "betoneira"), caminhao(0xe4e1da, "betoneira")];
  const perf = [perfuratriz(), perfuratriz()];
  [...exc, ...basc, ...bet, ...perf].forEach((v) => raiz.add(v.g));
  // Caminho dos caminhões: rua -> portão (lado oeste) -> beira da cava -> volta
  const rotaBasc = new THREE.CatmullRomCurve3([[-30, 0, 90], [-30, 0, 20], [-27, 0, 12], [-19, 0, 13], [-9, 0, 15], [-2, 0, 15.5], [-9, 0, 16.5], [-19, 0, 14.5], [-27, 0, 15], [-30, 0, 5], [-30, 0, -90]].map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "catmullrom", 0.3);
  const rotaBet = new THREE.CatmullRomCurve3([[-30, 0, -90], [-30, 0, -20], [-27, 0, -8], [-19, 0, -9], [-10, 0, -15.5], [-19, 0, -10], [-27, 0, -6], [-30, 0, 4], [-30, 0, 90]].map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "catmullrom", 0.3);

  // ---------- trânsito ----------
  const NC = 170;
  const carros = new THREE.InstancedMesh(BOX, std(0xffffff, { roughness: 0.35, metalness: 0.45 }), NC);
  const tetos = new THREE.InstancedMesh(BOX, std(0x22272c, { roughness: 0.2, metalness: 0.5 }), NC);
  carros.frustumCulled = tetos.frustumCulled = false;
  const coresCarro = [0xf0f0ee, 0x1e1f22, 0x8a9096, 0xb3271e, 0x264d8c, 0xc9ccd0, 0x3a3d40, 0xe8e8e8];
  const infoCarro = Array.from({ length: NC }, (_, i) => {
    const eixo = rnd(i * 3.7) < 0.5 ? "x" : "z";
    const rua = Math.round((rnd(i * 5.3) - 0.5) * 10) * QUADRA + QUADRA / 2;
    const sentido = rnd(i * 7.1) < 0.5 ? 1 : -1;
    carros.setColorAt(i, new THREE.Color(coresCarro[Math.floor(rnd(i * 9.7) * coresCarro.length)]));
    return { eixo, rua, sentido, v: 22 + rnd(i * 2.9) * 14, s0: rnd(i * 4.1) * 1400 };
  });
  raiz.add(carros, tetos);
  const estacionados = new THREE.InstancedMesh(BOX, std(0xffffff, { roughness: 0.35, metalness: 0.45 }), 10);
  for (let i = 0; i < 10; i++) {
    d.position.set(-6 + (i % 5) * 3, 0.95, (i < 5 ? 1 : -1) * 17.5); d.scale.set(1.9, 1.4, 4.4); d.rotation.set(0, 0, 0); d.updateMatrix();
    estacionados.setMatrixAt(i, d.matrix);
    estacionados.setColorAt(i, new THREE.Color(coresCarro[(i * 3) % coresCarro.length]));
  }
  raiz.add(estacionados);

  // ---------- operários (escala real: 1,75 m) ----------
  const NO = 60;
  const operarios = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.27, 1.2, 3, 8), std(0xffffff, { roughness: 0.7 }), NO);
  operarios.frustumCulled = false;
  raiz.add(operarios);
  const capacetes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), std(0xffffff, { roughness: 0.5 }), NO);
  capacetes.frustumCulled = false;
  raiz.add(capacetes);

  // ---------- postes e luzes da rua (ao anoitecer) ----------
  const postes: THREE.Sprite[] = [];
  for (let k = -4; k <= 4; k++) for (let s = -240; s <= 240; s += 30) {
    const c = k * QUADRA + QUADRA / 2;
    [[c - RUA / 2 + 0.5, s], [s, c - RUA / 2 + 0.5]].forEach(([x, z]) => { const p = brilho(0xffc070, 5); p.position.set(x, 7, z); raiz.add(p); postes.push(p); });
  }

  // ---------- nuvens (andam rápido: é time-lapse) ----------
  const nuvemTex = tela(256, 128, (g) => {
    for (let k = 0; k < 14; k++) {
      const x = 40 + rnd(k) * 176, y = 50 + rnd(k * 3) * 40, r = 22 + rnd(k * 5) * 30;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
  const nuvens = Array.from({ length: 40 }, (_, k) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nuvemTex, transparent: true, depthWrite: false, opacity: 0.75, fog: false }));
    s.scale.set(220 + rnd(k * 2) * 180, 90 + rnd(k * 4) * 60, 1);
    raiz.add(s);
    const a = rnd(k * 11) * Math.PI * 2, r = 900 + rnd(k * 17) * 700; // longe da câmera, perto do horizonte
    return { s, a, r, y: 220 + rnd(k * 13) * 160 };
  });

  // ---------- sombras: tudo projeta e recebe, menos brilhos ----------
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && !(m.material as THREE.Material).transparent) { m.castShadow = true; m.receiveShadow = true; }
  });

  // Céu com atmosfera
  const ceu = new Sky();
  ceu.scale.setScalar(4000);
  const cu = ceu.material.uniforms;
  cu.turbidity.value = 3.2; cu.rayleigh.value = 2.2; cu.mieCoefficient.value = 0.004; cu.mieDirectionalG.value = 0.8;
  raiz.add(ceu);

  // ================= animação =================
  const corGrama = new THREE.Color(0x5f8a3c), corTerra = new THREE.Color(0x8a6a48), corPiso = new THREE.Color(0xcfc9bd);
  const solDir = new THREE.Vector3();
  const cor = new THREE.Color();
  const colocar = (v: Veiculo, rota: THREE.CatmullRomCurve3, s: number, visivel: boolean, t: number) => {
    v.g.visible = visivel;
    if (!visivel) return;
    const u = ((s % 1) + 1) % 1;
    const p = rota.getPointAt(u), tg = rota.getTangentAt(u);
    v.g.position.set(p.x, 0.2, p.z);
    v.g.rotation.y = Math.atan2(tg.x, tg.z);
    v.extra?.(t);
  };

  const atualizar = (t: number, cam: THREE.Camera) => {
    // ----- sol, céu e noite -----
    const noite = liso(t, 72, 87);
    const elev = THREE.MathUtils.degToRad(54 - 50 * liso(t, 62, 88));
    const azim = -2.3 + t * 0.028;
    solDir.set(Math.cos(elev) * Math.cos(azim), Math.sin(elev), Math.cos(elev) * Math.sin(azim));
    cu.sunPosition.value.copy(solDir);
    sol.position.copy(solDir).multiplyScalar(260).add(sol.target.position);
    const baixo = liso(t, 66, 86);
    sol.intensity = 2.8 * (1 - 0.55 * baixo) * (1 - 0.6 * liso(t, 84, 89));
    sol.color.setRGB(1, 0.95 - 0.28 * baixo, 0.88 - 0.5 * baixo);
    hemi.intensity = 0.7 - 0.38 * noite;
    ceu.position.copy(cam.position);
    nuvens.forEach((n) => {
      const a = n.a + t * 0.012;
      n.s.position.set(Math.cos(a) * n.r, n.y, Math.sin(a) * n.r);
      (n.s.material as THREE.SpriteMaterial).color.setRGB(1, 1 - 0.25 * baixo, 1 - 0.45 * baixo).multiplyScalar(1 - 0.45 * noite);
    });
    matVizinhos.forEach((m) => { m.emissiveIntensity = 1.4 * noite; });
    postes.forEach((p) => { p.visible = noite > 0.02; (p.material as THREE.SpriteMaterial).opacity = noite; });

    // ----- etapa 2: limpeza e escavação -----
    arvoresLote.forEach((g, k) => { const s = 1 - liso(t, 10 + k * 0.12, 10.6 + k * 0.12); g.visible = s > 0.01; g.scale.setScalar(Math.max(0.01, s) * (0.9 + rnd(k) * 0.5)); });
    const limpo = liso(t, 10.5, 13), piso = liso(t, 63, 66);
    (chaoLote.color as THREE.Color).copy(corGrama).lerp(corTerra, limpo).lerp(corPiso, piso);
    chaoLote.map = piso > 0.5 ? detConc : detTerra;
    const cava = liso(t, 12.5, 20.5);
    const hR = (CAVA.prof + 0.2) * (1 - cava);
    recheio.visible = hR > 0.05;
    recheio.scale.y = Math.max(0.05, hR);
    recheio.position.y = -CAVA.prof + hR / 2 - 0.0;
    paredesCava.visible = t > 12;
    tampaCava.visible = t > 52;
    const obra = janela(t, 10, 11, 64.5, 66);
    tapume.visible = obra > 0.01;
    tapume.scale.y = Math.max(0.01, obra);
    conteineres.visible = obra > 0.5;
    exc.forEach((v, i) => {
      const ativo = t > 11.5 && t < 21.5;
      v.g.visible = ativo;
      if (!ativo) return;
      v.g.position.set(-6 + i * 11, -CAVA.prof + hR + 0.2, -4 + i * 5 + Math.sin(t * 0.7 + i) * 3);
      v.g.rotation.y = i ? Math.PI * 0.85 : 0.2;
      v.extra?.(t);
    });
    basc.forEach((v, i) => colocar(v, rotaBasc, t / 3.2 + i / 3, t > 11 && t < 22, t));

    // ----- etapa 3: fundações -----
    perf.forEach((v, i) => {
      const ativo = t > 20.5 && t < 26;
      v.g.visible = ativo;
      if (!ativo) return;
      const alvo = estacasPos[Math.min(estacasPos.length - 1, Math.floor((t - 20.5) * 2.2) * 2 + i)];
      v.g.position.set(alvo[0] - 0.2, -CAVA.prof + 0.2, alvo[1] - 2.4);
      v.extra?.(t);
    });
    estacas.forEach((m, k) => {
      const s = liso(t, 20.6 + k * 0.2, 21.2 + k * 0.2);
      m.visible = s > 0.01 && t < 27.5;
      m.scale.y = Math.max(0.01, 2.2 * s);
      m.position.y = -CAVA.prof + m.scale.y / 2;
    });
    ferragem.visible = t > 25.3 && t < 27.6;
    const rad = liso(t, 26.4, 28.2);
    radier.visible = rad > 0.01;
    radier.scale.y = Math.max(0.01, 1.5 * rad);
    radier.position.y = -CAVA.prof + radier.scale.y / 2;
    radierM.color.setRGB(0.48 + 0.22 * liso(t, 28, 31), 0.47 + 0.22 * liso(t, 28, 31), 0.45 + 0.21 * liso(t, 28, 31));
    bet.forEach((v, i) => colocar(v, rotaBet, t / 4 + i / 2, (t > 25.5 && t < 49.5) || (t > 51 && t < 53), t));

    // ----- etapas 4 e 5: estrutura sobe andar por andar -----
    const fp = NIVEIS * clamp01((t - 29.5) / 20);
    let ip = 0;
    for (let k = 0; k < NIVEIS; k++) {
      const u = clamp01(fp - k);
      const sp = liso(u, 0, 0.55); // pilares
      const fresco = clamp01((fp - k - 1) / 3); // concreto clareia nos andares de baixo
      for (const x of colX) for (const z of colZ) {
        const h = altNivel(k) * sp;
        d.position.set(x, baseNivel(k) + h / 2, z);
        d.scale.set(sp > 0 ? 0.7 : 0, Math.max(0.001, h), sp > 0 ? 0.7 : 0);
        d.rotation.set(0, 0, 0);
        d.updateMatrix();
        pilares.setMatrixAt(ip, d.matrix);
        const v = 0.66 + 0.22 * fresco + (rnd(ip) - 0.5) * 0.04;
        pilares.setColorAt(ip, cor.setRGB(v, v * 0.985, v * 0.96));
        ip++;
      }
      const sl = liso(u, 0.55, 0.9);
      const laje = lajes[k];
      laje.visible = sl > 0.01;
      laje.scale.set(PREDIO.w + 0.6, 0.35, (PREDIO.d + 0.6) * Math.max(0.01, sl));
      const vv = 0.62 + 0.26 * fresco;
      (laje.material as THREE.MeshStandardMaterial).color.setRGB(vv, vv * 0.985, vv * 0.955);
    }
    pilares.instanceMatrix.needsUpdate = true;
    if (pilares.instanceColor) pilares.instanceColor.needsUpdate = true;
    const kAtual = Math.min(NIVEIS - 1, Math.floor(fp));
    const topoObra = fp >= NIVEIS ? TOPO : baseNivel(kAtual) + altNivel(kAtual) * clamp01(fp - kAtual);
    const alturaNucleo = Math.min(TOPO + 3.4, topoObra + 3.6 * liso(t, 30, 31)) + CAVA.prof - 1.5;
    nucleo.visible = t > 30;
    nucleo.scale.y = Math.max(0.01, alturaNucleo);
    nucleo.position.y = -CAVA.prof + 1.5 + alturaNucleo / 2;
    const emObra = t > 30 && t < 50.2;
    forma.visible = emObra;
    forma.position.y = baseNivel(kAtual) + altNivel(kAtual) + 0.05;
    protecao.visible = emObra && fp > 2;
    protecao.scale.y = 2 * H;
    protecao.position.y = Math.max(H, topoObra - H + 0.6);

    // ----- etapa 6: fachada de vidro de baixo para cima -----
    const gp = ANDARES * clamp01((t - 50) / 9.6);
    vidros.forEach((m, a) => {
      const s = clamp01(gp - a);
      m.visible = s > 0.01;
      m.scale.set(Math.max(0.01, s), 1, 1);
    });
    coroa.visible = t > 50.3;

    // ----- grua: monta, sobe com o prédio, desmonta -----
    const montaGrua = liso(t, 26.5, 29.5), desmonta = liso(t, 60, 64);
    const alturaGrua = Math.max(32, Math.min(TOPO + 14, topoObra + 14)) * montaGrua * (1 - desmonta);
    grua.visible = alturaGrua > 0.5;
    pernas.forEach((p) => { p.scale.y = Math.max(0.01, alturaGrua); p.position.y = alturaGrua / 2; });
    travas.forEach((g) => { g.visible = g.position.y < alturaGrua - 1; });
    topoGrua.position.y = alturaGrua;
    const lancaV = liso(t, 28.5, 29.8) * (1 - liso(t, 59.5, 61));
    topoGrua.visible = lancaV > 0.01;
    topoGrua.scale.setScalar(Math.max(0.01, lancaV));
    const ativa = t > 29 && t < 59;
    const fase = t * 0.55;
    const alvoX = Math.sin(fase * 2.1) * 9, alvoZ = Math.cos(fase * 1.3) * 6;
    const dx = alvoX - grua.position.x, dz = alvoZ - grua.position.z;
    lanca.rotation.y = Math.atan2(-dz, dx) + (ativa ? Math.sin(t * 1.7) * 0.15 : 0);
    const alcance = Math.min(LANCA - 2, Math.max(6, Math.hypot(dx, dz)));
    carrinho.position.x = alcance;
    const altCarga = (ativa ? topoObra + 3 + (Math.sin(t * 2.6) * 0.5 + 0.5) * 18 : alturaGrua - 6);
    const desce = Math.max(1, alturaGrua - altCarga);
    cabo.scale.y = desce; cabo.position.set(alcance, -desce / 2, 0);
    carga.position.set(alcance, -desce, 0);
    pacote.visible = ativa;
    (pacote.material as THREE.MeshStandardMaterial).color.set(t < 50 ? 0x8a6a48 : 0x5a7a8c);

    // ----- etapa 7: acabamento e paisagismo -----
    arvoresPraca.forEach((g, k) => { const s = liso(t, 64.5 + k * 0.2, 65.4 + k * 0.2); g.visible = s > 0.01; g.scale.setScalar(Math.max(0.01, s) * 0.85); });
    canteiros.forEach((c) => { c.visible = t > 64.5; });
    marquise.visible = t > 63;
    estacionados.visible = t > 67;

    // ----- etapas 8 e 9: luzes acendem andar por andar, prédio pronto -----
    const luzes = clamp01((t - 74) / 8);
    vidroM.emissiveIntensity = 1.8 * noite * (0.35 + 0.65 * luzes);
    contornoLuz.forEach((s) => { s.visible = t > 78; (s.material as THREE.SpriteMaterial).opacity = liso(t, 78, 80); });
    luzTopo.visible = t > 50 && Math.sin(t * 5) > 0;

    // ----- operários -----
    for (let i = 0; i < NO; i++) {
      let x = 0, y = -100, z = 0, corpo = 0xff7a1a, chapeu = 0xf5f5f0;
      const a = rnd(i * 3.1), b = rnd(i * 5.7), mexe = Math.sin(t * 2.6 + i) * 1.4, mexe2 = Math.cos(t * 2.1 + i * 2) * 1.4;
      if (t > 10.5 && t < 21) { if (i < 18) { x = (a - 0.5) * 30 + mexe; z = (b < 0.5 ? 1 : -1) * (12.5 + b * 5) + mexe2 * 0.4; y = 0.2; } }
      else if (t >= 21 && t < 29.5) { if (i < 26) { x = (a - 0.5) * 24 + mexe; z = (b - 0.5) * 18 + mexe2; y = -CAVA.prof + (t > 28 ? 1.5 : 0) + 0.05; } }
      else if (t >= 29.5 && t < 50) { if (i < 34) { x = (a - 0.5) * 22 + mexe; z = (b - 0.5) * 16 + mexe2; y = baseNivel(kAtual) + 0.4; } }
      else if (t >= 50 && t < 60) { if (i < 24) { x = (a - 0.5) * 34 + mexe; z = (b < 0.5 ? 1 : -1) * (11 + b * 6); y = 0.2; } }
      else if (t >= 60 && t < 70) { if (i < 20) { x = (a - 0.5) * 34 + mexe; z = (b < 0.5 ? 1 : -1) * (12 + b * 6) + mexe2 * 0.5; y = 0.2; } }
      else if (t >= 70 && t < 80) { if (i < 10) { x = -4 + a * 8 + mexe; z = 11.5 + b * 6; y = 0.2; corpo = 0xf2f2ee; chapeu = 0xffffff; } }
      else if (t >= 80) { if (i < 30) { x = (a - 0.5) * 36 + mexe * 2; z = (b < 0.5 ? 1 : -1) * (11 + b * 9); y = 0.2; corpo = [0x2b4a7a, 0x8a2b2b, 0xd9d4c7, 0x3a3a3a, 0x6a8a4a][i % 5]; chapeu = 0x2a2018; } }
      d.position.set(x, y + 0.87, z); d.scale.setScalar(1); d.rotation.set(0, 0, 0); d.updateMatrix();
      operarios.setMatrixAt(i, d.matrix); operarios.setColorAt(i, cor.set(corpo));
      d.position.y = y + 1.72; d.updateMatrix();
      capacetes.setMatrixAt(i, d.matrix); capacetes.setColorAt(i, cor.set(chapeu));
    }
    operarios.instanceMatrix.needsUpdate = capacetes.instanceMatrix.needsUpdate = true;
    if (operarios.instanceColor) operarios.instanceColor.needsUpdate = true;
    if (capacetes.instanceColor) capacetes.instanceColor.needsUpdate = true;

    // ----- trânsito rápido (time-lapse) -----
    for (let i = 0; i < NC; i++) {
      const c = infoCarro[i];
      const s = ((((c.s0 + t * c.v * c.sentido) % 1400) + 1400) % 1400) - 700;
      const faixa = c.sentido * 3.4;
      if (c.eixo === "x") { d.position.set(s, 0.85, c.rua + faixa); d.rotation.set(0, Math.PI / 2, 0); }
      else { d.position.set(c.rua - faixa, 0.85, s); d.rotation.set(0, 0, 0); }
      d.scale.set(1.9, 1.1, 4.5); d.updateMatrix(); carros.setMatrixAt(i, d.matrix);
      d.position.y = 1.65; d.scale.set(1.7, 0.6, 2.4); d.updateMatrix(); tetos.setMatrixAt(i, d.matrix);
    }
    carros.instanceMatrix.needsUpdate = tetos.instanceMatrix.needsUpdate = true;
    return noite;
  };
  return { raiz, atualizar };
};

// ---------- câmera de drone: um movimento contínuo, contornando a obra ----------
type V3 = [number, number, number];
const POS: V3[] = [[-135, 100, 175], [-118, 78, 150], [-86, 60, 112], [-80, 62, 108], [-74, 70, 112], [-46, 84, 124], [-2, 86, 128], [44, 78, 116], [72, 66, 104], [150, 150, 225]];
const ALVO: V3[] = [[0, 2, 0], [0, -1, 0], [0, -2, 0], [0, 6, 0], [0, 16, 0], [0, 26, 0], [0, 31, 0], [0, 33, 0], [0, 40, 0], [0, 52, 0]];
const FOV = [32, 29, 27, 27, 29, 33, 35, 35, 37, 42];
const cPos = new THREE.CatmullRomCurve3(POS.map((p) => new THREE.Vector3(...p)), false, "centripetal");
const cAlvo = new THREE.CatmullRomCurve3(ALVO.map((p) => new THREE.Vector3(...p)), false, "centripetal");
export const drone = (t: number) => {
  const u = clamp01(t / DURACAO);
  const f = u * (FOV.length - 1), i = Math.min(FOV.length - 2, Math.floor(f)), k = f - i, e = k * k * (3 - 2 * k);
  return { pos: cPos.getPoint(u), alvo: cAlvo.getPoint(u), fov: FOV[i] + (FOV[i + 1] - FOV[i]) * e };
};
