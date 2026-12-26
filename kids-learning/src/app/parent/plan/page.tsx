import { Pic } from "@/components/Rich";
import { SUBJECTS, lessonsFor, textbookFor, type SubjectId } from "@/lib/curriculum";

export default function PlanPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold">Хичээлийн төлөвлөгөө</h1>
        <p className="text-slate-600">
          Хичээлүүд <a className="underline" href="https://econtent.edu.mn/book/1rangi">1-р анги</a>,{" "}
          <a className="underline" href="https://econtent.edu.mn/book/2rangi">2-р анги</a>-ийн сурах бичгийн дарааллыг дагана.
          Тоглохын өмнө эсвэл дараа нь номынхоо тухайн хуудсыг хамт үзээрэй. Өдөрт 15–20 минут, 7 хоногт 2–3 сэдэв үзэхийг зөвлөж байна.
          «{SUBJECTS.gaihal.name}» нь сурах бичигт байхгүй, хүүхдийн сонирхолд тулгуурласан нэмэлт хэсэг.
        </p>
      </div>
      {([1, 2] as const).map((g) => (
        <section key={g} className="space-y-4">
          <h2 className="text-2xl font-extrabold">{g}-р анги</h2>
          {(Object.keys(SUBJECTS) as SubjectId[]).map((s) => {
            const ls = lessonsFor(g, s);
            if (!ls.length) return null;
            return (
              <div key={s} className="card">
                <h3 className="mb-3 text-lg font-extrabold"><Pic e={SUBJECTS[s].icon} size={26} /> {SUBJECTS[s].name}</h3>
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-slate-500"><th className="w-10">№</th><th>Сэдэв</th><th>Зорилго</th><th>Сурах бичиг</th></tr></thead>
                  <tbody>
                    {ls.map((l, i) => {
                      const book = textbookFor(l);
                      return (
                        <tr key={l.id} className="border-t">
                          <td className="py-2">{i + 1}</td><td className="pr-3 font-bold">{l.title}</td><td className="pr-3">{l.goal}</td>
                          <td>{book && <a className="underline" href={book.url} target="_blank" rel="noreferrer">{book.label}</a>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
