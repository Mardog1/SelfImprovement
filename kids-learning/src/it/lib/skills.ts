// Skill tree: each node is a topic. Exam = the international cert it prepares for.
export type SkillId = "hardware" | "os" | "network" | "security" | "programming" | "database" | "containers" | "cloud";

export type Skill = {
  id: SkillId;
  name: string;
  short: string;
  exam: string;
  requires: SkillId[];
  // position on the board, in % of width/height
  x: number;
  y: number;
};

export const SKILLS: Skill[] = [
  { id: "hardware", name: "Компьютерын суурь", short: "Техник хангамж, засвар", exam: "CompTIA Tech+ / A+ Core 1", requires: [], x: 50, y: 88 },
  { id: "os", name: "Үйлдлийн систем", short: "Windows, Linux, командын мөр", exam: "CompTIA A+ Core 2", requires: ["hardware"], x: 25, y: 66 },
  { id: "programming", name: "Програмчлал", short: "Python, логик, алгоритм", exam: "PCEP (Python Institute)", requires: ["hardware"], x: 75, y: 66 },
  { id: "network", name: "Сүлжээ", short: "TCP/IP, DNS, чиглүүлэлт", exam: "CompTIA Network+", requires: ["os"], x: 18, y: 40 },
  { id: "database", name: "Өгөгдлийн сан", short: "SQL, хүснэгт, индекс", exam: "SQL суурь (Microsoft DP-900 хэсэг)", requires: ["programming"], x: 82, y: 40 },
  { id: "containers", name: "Контейнер ба DevOps", short: "Git, Docker, Kubernetes, CI/CD", exam: "CNCF KCNA → CKAD", requires: ["os", "programming"], x: 50, y: 40 },
  { id: "security", name: "Аюулгүй байдал", short: "Аюул заналхийлэл, хамгаалалт", exam: "CompTIA Security+", requires: ["network"], x: 30, y: 14 },
  { id: "cloud", name: "Cloud", short: "AWS үйлчилгээ, архитектур", exam: "AWS Cloud Practitioner", requires: ["network", "database", "containers"], x: 70, y: 14 },
];

export const skillById = (id: SkillId) => SKILLS.find((s) => s.id === id)!;
