// Uso (na raiz do estúdio): node programas/painel/registrar.mjs id "titulo" etapa "notas" [roteiro] [arquivo...]
// Arquivos: caminho relativo a videos-prontos/ (ex.: akylla/turbo.mp4) ou a partir da raiz (videos-prontos/akylla/turbo.mp4).
import fs from "node:fs";
import path from "node:path";
const [id, titulo, etapa, notas, roteiro, ...arquivos] = process.argv.slice(2);
const p = new URL("./dados.json", import.meta.url);
const d = JSON.parse(fs.readFileSync(p, "utf8"));
const ROTULO = { ".mp4": "Vídeo", ".webm": "Vídeo", ".txt": "Texto de postagem", ".jpg": "Capa", ".png": "Capa" };
const item = (c) => {
  const caminho = c.replace(/\\/g, "/").replace(/^videos-prontos\//, "");
  return { rotulo: ROTULO[path.extname(caminho).toLowerCase()] || "Arquivo", caminho };
};
let v = d.videos.find((x) => x.id === id);
if (!v) { v = { id, empresa: "pessoal", titulo, etapa, ferramenta: "Remotion (3D com Three.js)", voz: "Antônio", roteiro: roteiro || "", notas, atualizado: "", arquivos: [] }; d.videos.unshift(v); }
Object.assign(v, { titulo: titulo || v.titulo, etapa, notas, atualizado: new Date().toISOString().slice(0, 10) });
if (roteiro) v.roteiro = roteiro;
if (arquivos.length) v.arquivos = arquivos.map(item);
fs.writeFileSync(p, JSON.stringify(d, null, 2) + "\n");
console.log("painel:", id, etapa);
