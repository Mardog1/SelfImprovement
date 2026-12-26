import type { SkillId } from "./skills";

// Original practice questions written in the style of the matching cert exams.
// They are not real exam questions.
export type Question = {
  id: string;
  skill: SkillId;
  level: 1 | 2 | 3; // 1 = суурь, 2 = дунд, 3 = гэрчилгээний түвшин
  text: string;
  choices: string[];
  answer: number; // index in choices
  why: string;
};

export const PLACEMENT: Question[] = [
  // ── Компьютерын суурь ──
  { id: "hw1", skill: "hardware", level: 1, text: "Компьютер унтарсны дараа хадгалагдсан мэдээлэл алга болдог санах ой аль нь вэ?", choices: ["SSD", "RAM", "HDD", "USB флаш"], answer: 1, why: "RAM нь түр санах ой (volatile). Тэжээл тасрахад доторх өгөгдөл устна." },
  { id: "hw2", skill: "hardware", level: 1, text: "1 гигабайт (GB) нь ойролцоогоор хэдэн мегабайт (MB) вэ?", choices: ["100", "1 000", "10 000", "1 000 000"], answer: 1, why: "1 GB ≈ 1000 MB (хоёртын системд 1024 MiB)." },
  { id: "hw3", skill: "hardware", level: 2, text: "Хэрэглэгчийн компьютер асаахад дохио дуугарч, дэлгэц огт гарахгүй байна. Хамгийн түрүүнд юуг шалгах вэ?", choices: ["Үйлдлийн системийг дахин суулгах", "RAM болон видео картын холболтыг шалгах", "Хатуу дискийг солих", "Интернэт холболтыг шалгах"], answer: 1, why: "POST үед гарах beep код ихэвчлэн RAM эсвэл видео картын асуудлыг заадаг. Үйлдлийн систем ачаалагдахаас өмнө гардаг алдаа." },
  { id: "hw4", skill: "hardware", level: 2, text: "Зөөврийн компьютерын зай (battery) хурдан дуусч, бага зэрэг хавдсан харагдаж байна. Зөв алхам аль вэ?", choices: ["Цэнэглэгчийг солих", "Ашиглахаа зогсоож, зайг аюулгүй сольж, зохих журмаар хаях", "BIOS шинэчлэх", "Зайг хөргөгчинд хийх"], answer: 1, why: "Хавдсан литийн зай гал гарах эрсдэлтэй. Шууд ашиглахаа болиод солих хэрэгтэй." },
  { id: "hw5", skill: "hardware", level: 3, text: "Сервер дээр нэг диск эвдэрсэн ч өгөгдөл алдагдахгүй, мөн уншилт хурдан байх хэрэгтэй. Хамгийн багадаа 4 дисктэй. Аль RAID тохирох вэ?", choices: ["RAID 0", "RAID 1", "RAID 10", "JBOD"], answer: 2, why: "RAID 10 нь толин хуулбар (1) ба хуваалт (0)-ыг хослуулж, найдвартай байдал болон хурдыг хоёуланг нь өгнө. Хамгийн багадаа 4 диск хэрэгтэй." },

  // ── Үйлдлийн систем ──
  { id: "os1", skill: "os", level: 1, text: "Windows дээр хариу өгөхгүй байгаа програмыг хаахад аль хэрэгслийг ашигладаг вэ?", choices: ["Control Panel", "Task Manager", "Disk Cleanup", "Notepad"], answer: 1, why: "Task Manager (Ctrl+Shift+Esc)-ээр ажиллаж буй процессыг хүчээр зогсоож болно." },
  { id: "os2", skill: "os", level: 1, text: "Linux дээр одоо байгаа хавтасны файлуудыг жагсаах команд аль вэ?", choices: ["cd", "ls", "rm", "pwd"], answer: 1, why: "ls нь файл, хавтсыг жагсаана. pwd нь одоогийн байршлыг, cd нь хавтас солиход хэрэглэгдэнэ." },
  { id: "os3", skill: "os", level: 2, text: "Linux дээр script.sh файлын эзэмшигчид ажиллуулах (execute) эрх нэмдэг команд аль вэ?", choices: ["chown script.sh", "chmod u+x script.sh", "sudo script.sh", "ls -l script.sh"], answer: 1, why: "chmod u+x нь эзэмшигчид (u) ажиллуулах (x) эрх нэмнэ." },
  { id: "os4", skill: "os", level: 2, text: "Хэрэглэгчийн Windows компьютер шинэчлэлт суулгасны дараа асахгүй болжээ. Өгөгдөл хадгалан хамгийн хурдан сэргээх арга аль вэ?", choices: ["Дискийг форматлах", "System Restore эсвэл шинэчлэлтийг буцаах", "Шинэ компьютер авах", "BIOS-ийг тэглэх"], answer: 1, why: "System Restore эсвэл шинэчлэлтийг устгаснаар хэрэглэгчийн файлд хүрэхгүйгээр өмнөх ажилладаг төлөвт буцаана." },
  { id: "os5", skill: "os", level: 3, text: "Ажилтан бүрт зөвхөн ажилд нь хэрэгтэй эрхийг өгөх зарчмыг юу гэдэг вэ?", choices: ["Defense in depth", "Least privilege (хамгийн бага эрх)", "Single sign-on", "Zero day"], answer: 1, why: "Least privilege: хэрэглэгч ажлаа хийхэд шаардлагатай хамгийн бага эрхтэй байна." },

  // ── Програмчлал ──
  { id: "pr1", skill: "programming", level: 1, text: "Python дээр print(3 + 2 * 2) юу хэвлэх вэ?", choices: ["10", "7", "12", "3+2*2"], answer: 1, why: "Үржүүлэх үйлдэл эхэлж хийгдэнэ: 2*2=4, дараа нь 3+4=7." },
  { id: "pr2", skill: "programming", level: 1, text: "Програмд олон удаа давтагдах үйлдлийг хийхэд юу хэрэглэдэг вэ?", choices: ["Хувьсагч", "Давталт (loop)", "Тайлбар (comment)", "Импорт"], answer: 1, why: "for, while зэрэг давталт нь кодыг олон удаа ажиллуулна." },
  { id: "pr3", skill: "programming", level: 2, text: "Python: x = [1, 2, 3]; x.append(4); print(len(x)) юу хэвлэх вэ?", choices: ["3", "4", "5", "Алдаа"], answer: 1, why: "append нь жагсаалтын төгсгөлд 1 элемент нэмнэ. Урт нь 4 болно." },
  { id: "pr4", skill: "programming", level: 2, text: "Python: for i in range(1, 4): print(i) хэдэн мөр хэвлэх вэ?", choices: ["2", "3", "4", "5"], answer: 1, why: "range(1, 4) нь 1, 2, 3 гэсэн утга үүсгэнэ. 4 орохгүй." },
  { id: "pr5", skill: "programming", level: 3, text: "Эрэмбэлэгдсэн 1 000 000 элементтэй жагсаалтаас утга хайхад хамгийн хурдан арга аль вэ?", choices: ["Шугаман хайлт, O(n)", "Хоёртын хайлт, O(log n)", "Санамсаргүй хайлт", "Бүгдийг хэвлээд нүдээр харах"], answer: 1, why: "Хоёртын хайлт нь хэсгийг алхам бүрт хоёр хувааж, ~20 алхамд олно." },

  // ── Сүлжээ ──
  { id: "nw1", skill: "network", level: 1, text: "google.com гэх мэт нэрийг IP хаяг руу хөрвүүлдэг үйлчилгээ аль вэ?", choices: ["DHCP", "DNS", "FTP", "HTTP"], answer: 1, why: "DNS нь домэйн нэрийг IP хаяг руу хөрвүүлдэг." },
  { id: "nw2", skill: "network", level: 1, text: "Сүлжээнд холбогдсон төхөөрөмжид IP хаягийг автоматаар олгодог протокол аль вэ?", choices: ["DNS", "DHCP", "SSH", "SMTP"], answer: 1, why: "DHCP сервер нь IP хаяг, gateway, DNS-ийг автоматаар өгнө." },
  { id: "nw3", skill: "network", level: 2, text: "HTTPS ихэвчлэн аль портыг ашигладаг вэ?", choices: ["21", "80", "443", "3389"], answer: 2, why: "HTTPS: 443, HTTP: 80, FTP: 21, RDP: 3389." },
  { id: "nw4", skill: "network", level: 2, text: "Компьютерын IP хаяг 169.254.x.x болсон байна. Энэ юуг илтгэх вэ?", choices: ["Интернэт хурдан байна", "DHCP сервертэй холбогдож чадаагүй", "VPN ажиллаж байна", "DNS зөв тохируулагдсан"], answer: 1, why: "169.254.x.x бол APIPA хаяг. DHCP-ээс хаяг авч чадаагүй үед өөрөө олгодог." },
  { id: "nw5", skill: "network", level: 3, text: "192.168.10.0/26 сүлжээнд хэдэн хэрэглэгдэх хост хаяг байх вэ?", choices: ["30", "62", "126", "254"], answer: 1, why: "/26 нь 6 хост бит үлдээнэ: 2^6 = 64. Сүлжээ ба broadcast хаягийг хасахад 62." },

  // ── Өгөгдлийн сан ──
  { id: "db1", skill: "database", level: 1, text: "Хүснэгтээс өгөгдөл унших SQL команд аль вэ?", choices: ["INSERT", "SELECT", "DELETE", "DROP"], answer: 1, why: "SELECT нь өгөгдлийг уншина. INSERT нэмнэ, DELETE мөр устгана, DROP хүснэгтийг бүхэлд нь устгана." },
  { id: "db2", skill: "database", level: 1, text: "Хүснэгтийн мөр бүрийг давтагдашгүйгээр ялгах баганыг юу гэдэг вэ?", choices: ["Foreign key", "Primary key", "Index", "View"], answer: 1, why: "Primary key нь мөр бүрийг давтагдахгүйгээр тодорхойлно." },
  { id: "db3", skill: "database", level: 2, text: "students хүснэгтээс насыг (age) 18-аас дээш сурагчдыг гаргах зөв SQL аль вэ?", choices: ["SELECT * FROM students IF age > 18", "SELECT * FROM students WHERE age > 18", "GET students WHERE age > 18", "SELECT age > 18 FROM students"], answer: 1, why: "Нөхцөлийг WHERE-ээр бичнэ." },
  { id: "db4", skill: "database", level: 2, text: "Хоёр хүснэгтээс зөвхөн хоёуланд нь тохирох мөрүүдийг нэгтгэх JOIN аль вэ?", choices: ["LEFT JOIN", "INNER JOIN", "FULL OUTER JOIN", "CROSS JOIN"], answer: 1, why: "INNER JOIN нь хоёр талд тохирох мөрүүдийг л буцаана." },
  { id: "db5", skill: "database", level: 3, text: "Нэвтрэх формын оролтыг шууд SQL мөрөнд залгаж бичсэн байна. Хамгийн зөв хамгаалалт аль вэ?", choices: ["Оролтыг том үсэг болгох", "Параметртэй query (prepared statement) ашиглах", "Нууц үгийг уртасгах", "Хүснэгтийн нэрийг өөрчлөх"], answer: 1, why: "Параметртэй query нь SQL injection-оос хамгаалах үндсэн арга." },

  // ── Аюулгүй байдал ──
  { id: "sc1", skill: "security", level: 1, text: "Банкнаас ирсэн мэт имэйл таны нууц үгийг линкээр орж оруулахыг хүсэж байна. Энэ ямар халдлага вэ?", choices: ["DDoS", "Phishing", "Brute force", "Man-in-the-middle"], answer: 1, why: "Phishing: итгэмжлэгдсэн байгууллагын нэрийг ашиглан мэдээлэл залилж авах." },
  { id: "sc2", skill: "security", level: 1, text: "Нууц үгээс гадна утсанд ирсэн кодыг оруулдаг хамгаалалтыг юу гэдэг вэ?", choices: ["VPN", "Олон хүчин зүйлийн баталгаажуулалт (MFA)", "Firewall", "Antivirus"], answer: 1, why: "MFA нь мэдэх зүйл (нууц үг) болон эзэмших зүйл (утас)-ийг хослуулна." },
  { id: "sc3", skill: "security", level: 2, text: "Файлуудыг шифрлээд, тайлахын тулд мөнгө нэхдэг хортой програм аль вэ?", choices: ["Spyware", "Ransomware", "Adware", "Worm"], answer: 1, why: "Ransomware нь өгөгдлийг шифрлэж, золиос нэхдэг." },
  { id: "sc4", skill: "security", level: 2, text: "Нууц үгийг өгөгдлийн санд хадгалах хамгийн зөв арга аль вэ?", choices: ["Ил текстээр", "Base64 болгож", "Давстай (salt) удаан hash (bcrypt, Argon2)", "AES-ээр шифрлээд түлхүүрийг хажууд нь"], answer: 2, why: "Нууц үгийг буцааж тайлагдахгүй, давстай удаан hash-аар хадгална." },
  { id: "sc5", skill: "security", level: 3, text: "CIA гурвалын \"A\" нь юуг илэрхийлэх вэ?", choices: ["Authentication", "Availability (хүртээмж)", "Authorization", "Auditing"], answer: 1, why: "CIA: Confidentiality (нууцлал), Integrity (бүрэн бүтэн байдал), Availability (хүртээмж)." },

  // ── Контейнер ба DevOps ──
  { id: "ct1", skill: "containers", level: 1, text: "Кодын өөрчлөлтийн түүхийг хадгалж, багаар хамтран ажиллахад хэрэглэдэг хэрэгсэл аль вэ?", choices: ["Docker", "Git", "Nginx", "Excel"], answer: 1, why: "Git бол хувилбарын хяналтын систем: commit, branch, merge." },
  { id: "ct2", skill: "containers", level: 1, text: "Програмыг хэрэгтэй бүх сан, тохиргоотой нь нэг багцад хийж, хаана ч ижил ажиллуулдаг технологи аль вэ?", choices: ["Контейнер (Docker)", "Антивирус", "DNS", "RAID"], answer: 0, why: "Контейнер нь програм ба хамаарлыг нь хамт багцалж, \"миний компьютер дээр ажилласан\" асуудлыг арилгана." },
  { id: "ct3", skill: "containers", level: 2, text: "Docker image ба container хоёрын ялгаа юу вэ?", choices: ["Ялгаагүй", "Image бол загвар (template), container бол түүнээс ажиллаж буй хувь", "Container бол загвар, image бол ажиллаж буй хувь", "Image зөвхөн Windows дээр ажиллана"], answer: 1, why: "Image нь өөрчлөгдөхгүй загвар. docker run хийхэд түүнээс container үүснэ." },
  { id: "ct4", skill: "containers", level: 2, text: "Dockerfile-ийн аль мөр суурь image-ийг заадаг вэ?", choices: ["RUN", "COPY", "FROM", "CMD"], answer: 2, why: "FROM python:3.12 гэх мэтээр суурь image-ийг сонгоно. Dockerfile ихэвчлэн FROM-оор эхэлнэ." },
  { id: "ct5", skill: "containers", level: 3, text: "Kubernetes дээр нэг pod унахад автоматаар шинээр үүсгэж, үргэлж 3 хувь ажиллуулж байх объект аль вэ?", choices: ["Service", "ConfigMap", "Deployment", "Namespace"], answer: 2, why: "Deployment нь хүссэн тооны replica-г барьж, унасан pod-ыг солино. Service бол сүлжээний хандалт өгнө." },

  // ── Cloud ──
  { id: "cl1", skill: "cloud", level: 1, text: "Cloud computing-ийн гол давуу тал аль вэ?", choices: ["Сервер заавал өөрөө худалдаж авна", "Хэрэгцээгээрээ нөөцийг нэмж хасаж, ашигласнаараа төлнө", "Интернэтгүй ажиллана", "Үргэлж үнэгүй"], answer: 1, why: "Cloud-ийн гол санаа: уян хатан өргөжилт ба pay-as-you-go төлбөр." },
  { id: "cl2", skill: "cloud", level: 1, text: "AWS дээр файл, зураг хадгалах объект хадгалалтын үйлчилгээ аль вэ?", choices: ["EC2", "S3", "RDS", "Lambda"], answer: 1, why: "S3 нь объект хадгалалт. EC2 бол виртуал сервер, RDS өгөгдлийн сан, Lambda serverless функц." },
  { id: "cl3", skill: "cloud", level: 2, text: "Vercel эсвэл Gmail шиг програмыг бэлэн ашигладаг загвар аль вэ?", choices: ["IaaS", "PaaS", "SaaS", "On-premises"], answer: 2, why: "Gmail бол SaaS (бэлэн програм). Vercel нь PaaS-д ойр: кодоо байршуулахад платформ бусдыг нь хариуцна." },
  { id: "cl4", skill: "cloud", level: 2, text: "AWS-ийн Shared Responsibility загвараар хэрэглэгч юуг хариуцах вэ?", choices: ["Дата төвийн физик хамгаалалт", "Өөрийн өгөгдөл ба хандах эрхийн тохиргоо", "Серверийн техник хангамж", "Дата төвийн цахилгаан"], answer: 1, why: "AWS cloud-ийн дэд бүтцийг, хэрэглэгч cloud доторх өгөгдөл, IAM тохиргоогоо хариуцна." },
  { id: "cl5", skill: "cloud", level: 3, text: "Нэг бүс (region) дотор нэг дата төв унасан ч програм ажиллаж байх хэрэгтэй. Юу хийх вэ?", choices: ["Нэг том сервер ашиглах", "Олон Availability Zone-д байршуулах", "Илүү их RAM нэмэх", "Өдөр бүр нөөц хуулбар хийх л хангалттай"], answer: 1, why: "Олон AZ-д тараах нь нэг дата төв унахад ч ажиллагааг хадгална (high availability)." },
];
