// Endings for numbers written in digits. The owner: people say «арваас дөрвийг хасвал»,
// «гурвыг үржих нь дөрөв», not «арав хасах нь дөрөв», «гурав үржүүлэх нь дөрөв».
// The ending follows the last word of the number: 42 → хоёр → 42-оос, 42-ыг.
const UNIT = ["ээс ийг", "ээс ийг", "оос ыг", "аас ыг", "өөс ийг", "аас ыг", "аас г", "оос г", "аас ыг", "өөс ийг"];
const TEN = ["", "аас ыг", "оос ийг", "аас ийг", "өөс ийг", "аас ийг", "аас ыг", "аас ыг", "аас ыг", "ээс ийг"];
const ending = (n: number) => (!n || n % 10 ? UNIT[n % 10] : n % 100 ? TEN[(n / 10) % 10] : n % 1000 ? "аас г" : "аас ыг").split(" ");

/** 10 → 10-аас */
export const from = (n: number) => `${n}-${ending(n)[0]}`;
/** 4 → 4-ийг */
export const object = (n: number) => `${n}-${ending(n)[1]}`;
