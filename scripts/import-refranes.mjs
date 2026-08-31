import { readFileSync, writeFileSync } from "node:fs";

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  throw new Error("Uso: node scripts/import-refranes.mjs <texto-plano> <salida-json>");
}

const familyOrder = [
  "OGBÈ",
  "ÒYÈKÚ",
  "ÌWÒRÌ",
  "ÒDÍ",
  "ÌRÒSÙN",
  "ÒWÒNRÍN",
  "ÒBÀRÀ",
  "ÒKÀNRÀN",
  "ÒGÚNDÁ",
  "ÒSÁ",
  "ÒTURA",
  "ÌRÈTÈ",
  "ÌKÁ",
  "ÒTÚRÚPÒN",
  "ÒŞÉ",
  "ÒFÚN",
];

const source = readFileSync(inputPath, "utf8");
const mainSection = source.split("REFRANES PRINCIPALES DE ESTUDIO POR CADA ODUN")[0];
const lines = mainSection.split(/\r?\n/).map((line) => line.trim());
const records = [];
let current = null;

for (const line of lines.slice(3)) {
  if (!line) continue;
  const numbered = line.match(/^(\d+)[.)]\s+(.*)$/u);
  if (numbered) {
    if (!current) throw new Error(`Refrán sin Odù: ${line}`);
    current.refranes.push(numbered[2].trim());
    continue;
  }

  const order = records.length + 1;
  const firstAlias = line.split(/\s+[–-]\s+/u)[0].replace(/\s+\(\d+\)$/u, "").trim();
  current = {
    orden: order,
    nombre: firstAlias.replace(/^BÀBÁ\s+/u, ""),
    titulo: line,
    familia:
      order <= 16 ? "MÉJÌ" : familyOrder[Math.floor((order - 17) / 15)],
    esMeji: order <= 16,
    refranes: [],
  };
  records.push(current);
}

const totalRefranes = records.reduce((sum, record) => sum + record.refranes.length, 0);
if (records.length !== 256 || totalRefranes !== 1281) {
  throw new Error(
    `Importación incompleta: ${records.length} Odù y ${totalRefranes} refranes`,
  );
}

writeFileSync(outputPath, `${JSON.stringify(records, null, 2)}\n`, "utf8");
console.log(`Importados ${records.length} Odù y ${totalRefranes} refranes.`);
