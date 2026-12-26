// Dinosaurs found in Mongolia. There is no emoji for them, so the site draws its own (components/DinoPic).
// Each one is a single private-use character and can stand in a text wherever an emoji can.
export const DINO = { tarbo: "\uE001", veloci: "\uE002", proto: "\uE003", therizino: "\uE004", deino: "\uE005", saikhania: "\uE006" } as const;

export const DINO_NAMES: Record<string, string> = {
  [DINO.tarbo]: "Тарбозавр",
  [DINO.veloci]: "Велоцираптор",
  [DINO.proto]: "Протоцератопс",
  [DINO.therizino]: "Теризинозавр",
  [DINO.deino]: "Дейнохейрус",
  [DINO.saikhania]: "Сайхания",
};
