// What the learner sees. The scripts that prepare and check a lab are in lab-scripts.ts.
export type LabTask = { text: string; hint: string };
export type Lab = { id: string; unitId: string; title: string; story: string; tasks: LabTask[] };

export const LABS: Lab[] = [
  {
    id: "linux-files",
    unitId: "os-1",
    title: "Файл ба хавтас",
    story: "Хамт ажиллагч чинь `/lab/inbox` хавтсыг замбараагүй орхижээ. Эмхэлж, лог файлаас алдааг нь тоол.",
    tasks: [
      { text: "`/lab/archive/2026` хавтсыг үүсгэ. `archive` хавтас өөрөө ч одоохондоо байхгүй.", hint: "`mkdir`-ийн `-p` сонголт дундын хавтсуудыг хамт үүсгэнэ." },
      { text: "`inbox/report1.txt`-ийг `archive/2026` дотор хуул. Эх файл нь байрандаа үлдэнэ.", hint: "Зөөх биш, хуулах команд хэрэгтэй: `cp`." },
      { text: "`inbox/draft.txt`-ийн нэрийг `final.txt` болго.", hint: "Linux дээр нэр солих, зөөх хоёрт нэг команд хэрэглэнэ: `mv`." },
      { text: "`inbox` дотор `.tmp`-ээр төгссөн бүх файлыг устга. Бусад файлд бүү хүр.", hint: "`*` тэмдэг дурын нэрийг орлоно. Устгахаас өмнө `ls`-ээр яг юу таарахыг хар." },
      { text: "`inbox/app.log` дотор `ERROR` гэсэн үгтэй хэдэн мөр байна вэ? Зөвхөн тоог нь `/lab/errors.txt` файлд бич.", hint: "`grep`-ийн `-c` сонголт мөрийг тоолно. `>` тэмдэг үр дүнг файл руу бичнэ." },
    ],
  },
  {
    id: "linux-permissions",
    unitId: "os-2",
    title: "Файлын эрх",
    story: "Серверийн файлуудын эрх буруу тохируулагдсан. Одоогийн эрхийг `ls -l /lab`-аар хараад зас.",
    tasks: [
      { text: "`/lab/backup.sh`-ийг ажиллуулах эрхтэй болгоод ажиллуул. Гаралтыг нь `/lab/backup.out` файлд хадгал.", hint: "`chmod u+x` эрх нэмнэ. Дараа нь `./backup.sh > backup.out` хэлбэрээр ажиллуулна." },
      { text: "`/lab/secret.key`-г зөвхөн эзэмшигч нь уншиж, бичдэг болго.", hint: "Унших 4, бичих 2. Бүлэг болон бусдад 0." },
      { text: "`/lab/public.txt`-г эзэмшигч нь уншиж бичдэг, бусад бүгд зөвхөн уншдаг болго.", hint: "Гурван цифр: эзэмшигч, бүлэг, бусад. Зөвхөн унших эрх бол 4." },
      { text: "`/lab/team` хавтас: эзэмшигч бүх эрхтэй, бүлэг нь уншиж, дотогш орж чадна, бусад нь юу ч чадахгүй.", hint: "Хавтас руу орох эрх нь `x` (1). Бүлэгт унших ба орох нь 4 + 1." },
      { text: "`/lab/report.txt` нь root-ийн эзэмшилд байна. Эзэмшигчийг нь өөрийн хэрэглэгч болго.", hint: "`whoami`-гаар нэрээ мэд. Эзэмшигч солиход `sudo` ба `chown` хэрэгтэй." },
    ],
  },
  {
    id: "linux-processes",
    unitId: "os-3",
    title: "Процесс удирдах",
    story: "Сервер дээр `runaway` болон `stubborn` нэртэй хоёр хэрэггүй процесс ажиллаж байна. Олоод зогсоо.",
    tasks: [
      { text: "`runaway` процессын дугаарыг (PID) олоод, зөвхөн тоог нь `/lab/pid.txt` файлд бич. Зогсоохоосоо өмнө хийгээрэй.", hint: "`ps -ef` бүх процессыг харуулна. `grep`-ээр шүүж болно. PID нь хоёр дахь багана." },
      { text: "`runaway` процессыг зогсоо.", hint: "`kill` команд PID авдаг." },
      { text: "`stubborn` процесс ердийн `kill`-ийг үл тооно. Хүчээр зогсоо.", hint: "`kill`-д дохионы дугаар өгч болно. 9 дэх дохиог (KILL) процесс үл тоож чадахгүй." },
      { text: "`sleep 3000` командыг ард (background) ажиллуул, ингэснээр терминал чинь чөлөөтэй үлдэнэ.", hint: "Командын төгсгөлд `&` тавина. `jobs`-оор шалга." },
      { text: "Бүх процессын жагсаалтыг толгойн мөртэй нь `/lab/processes.txt` файлд хадгал.", hint: "`ps -ef`-ийн гаралтыг `>` тэмдгээр файл руу чиглүүл." },
    ],
  },
];

export const labById = (id: string) => LABS.find((x) => x.id === id);
export const labForUnit = (unitId: string) => LABS.find((x) => x.unitId === unitId);
