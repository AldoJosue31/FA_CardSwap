import type { CSSProperties } from 'react';

// Coordenadas y medidas en porcentajes del PNG original con transparencia.
type PortraitMeasurements = [
  eyeCenter: number,
  eyeLine: number,
  chin: number,
  chestCenter: number,
  chestWidth: number,
];

const PORTRAIT_MEASUREMENTS: Record<string, PortraitMeasurements> = {
  'Aranvarez.png': [60, 39.5, 66, 46.5, 71.5],
  'Beckenburger.png': [61, 38.5, 62.5, 48, 85.5],
  'Bellocampo.png': [59, 34, 57, 50, 94.5],
  'Bufon.png': [58.5, 32, 60, 49, 87.5],
  'Carlitos.png': [58, 34.5, 60.5, 47, 83],
  'Carnivaro.png': [60, 33, 58.5, 48, 79.5],
  'Casitas.png': [57.2, 32.5, 55.5, 50.5, 94],
  'ChaviMeriendas.png': [57, 39, 60.5, 49, 83],
  'Cortado.png': [56.5, 32.5, 56.5, 50, 83.5],
  'DePong.png': [52, 34.5, 55, 51.5, 85],
  'Dembelectrico.png': [59, 34.5, 63.5, 47, 78.5],
  'DonaRumores.png': [59, 31.5, 61.5, 49.5, 92.5],
  'Golazo.png': [63, 37, 62.5, 49, 88.5],
  'Hakimelo.png': [60, 38, 63.5, 50, 79],
  'Holanda.png': [61, 33.5, 58, 48.5, 82.5],
  'Huracan.png': [60, 32.5, 60, 50.5, 81.5],
  'Kvaratsalsa.png': [55.5, 37, 61, 49.5, 86],
  'Lewangolski.png': [57, 34, 59, 52, 88],
  'Macarrona.png': [58.5, 39, 62, 49, 90.5],
  'Maldino.png': [62, 37.5, 61, 48.5, 78],
  'Mbague.png': [56.5, 31, 51.5, 50, 93],
  'Musicala.png': [55.5, 40, 64, 46.5, 72],
  'Nazareno.png': [57.5, 36, 62.5, 50, 90.5],
  'Neymarte.png': [61.5, 38.5, 63, 48, 74],
  'Pamperzy.png': [50, 34, 56, 52.5, 80.5],
  'Pessi.png': [59, 34, 62, 49.5, 83.5],
  'Piedri.png': [58, 31, 54.5, 46, 83.5],
  'PulpoSic.png': [59.5, 32.5, 59, 49, 91],
  'Ramones.png': [56.5, 33, 59, 52, 71.5],
  'Ribera.png': [56.5, 33, 60, 50, 86],
  'Rodillo.png': [59.5, 37, 59.5, 48, 76.5],
  'Rolando.png': [60, 35, 61.5, 47, 83],
  'Ronaldinbro.png': [54.5, 31.5, 57.5, 46, 80],
  'Rushford.png': [60, 34.5, 58, 50, 84],
  'Saca.png': [59, 40, 63.5, 49.5, 75],
  'Saliva.png': [51.5, 36, 65, 50, 80],
  'Siesta.png': [58.5, 35.5, 57, 48.5, 85],
  'Tamal.png': [58, 33.5, 61.5, 51.5, 90.5],
  'Valleverde.png': [52, 37, 60, 50, 88.5],
  'VanDique.png': [58, 35, 61, 50, 91.5],
  'ViniSenior.png': [57.5, 35, 59.5, 49.5, 87],
  'Vitino.png': [61.5, 37, 65, 48.5, 71.5],
  'Wurst.png': [59, 38.5, 62.5, 47, 71],
  'Yolo.png': [55.5, 34.5, 59.5, 46.5, 82],
  'Zaneta.png': [58, 34.5, 61, 47.5, 85.5],
  'Zinedin.png': [61.5, 34.5, 61, 49.5, 90.5],
};

const EYE_LINE = 53;
const FACE_HEIGHT = 25.8;
const CHEST_WIDTH = 85;

type PortraitFraming = Pick<CSSProperties, 'width' | 'top' | 'left'>;

const framesByFilename = new Map<string, PortraitFraming>();

for (const [filename, [eyeCenter, eyeLine, chin, chestCenter, chestWidth]] of Object.entries(PORTRAIT_MEASUREMENTS)) {
  // La escala de la cara predomina y el ancho del cuerpo modera el recorte de hombros.
  const faceScale = FACE_HEIGHT / (chin - eyeLine);
  const chestScale = CHEST_WIDTH / chestWidth;
  const width = Math.max(92, Math.min(117, (faceScale * 0.78 + chestScale * 0.22) * 100));
  const center = (eyeCenter * 0.4 + chestCenter * 0.6) / 100;

  framesByFilename.set(filename, {
    width: `${width.toFixed(2)}cqw`,
    left: `calc(50% - ${(width * center).toFixed(2)}cqw)`,
    top: `${(EYE_LINE - width * eyeLine / 100).toFixed(2)}cqw`,
  });
}

export function getPortraitFraming(filename: string) {
  const [asset] = filename.split(/[?#]/, 1);
  return framesByFilename.get(asset);
}
