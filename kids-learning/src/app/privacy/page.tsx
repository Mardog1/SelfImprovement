import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Сайт юу хадгалдаг вэ" };

/** Keep this true: change it whenever the site starts or stops keeping something. */
export default function Privacy() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 p-6">
      <div className="card space-y-5 leading-relaxed [&_h2]:text-xl [&_h2]:font-extrabold [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6">
        <h1 className="text-2xl font-extrabold">Сайт юу хадгалдаг вэ</h1>
        <section className="space-y-2">
          <h2>Бүртгэлгүй тоглоход</h2>
          <p>Нэр, имэйл асуухгүй. Од, ахиц зөвхөн таны утас, компьютерын хөтөч дээр үлдэнэ.</p>
        </section>
        <section className="space-y-2">
          <h2>Бүртгүүлсэн бол</h2>
          <ul>
            <li>Эцэг эхийн имэйл. Нууц үгийг хэн ч уншиж болохгүй хэлбэрт хувиргаж хадгална.</li>
            <li>Хүүхдийн нэр, анги, сонгосон зураг. Овог, төрсөн өдөр асуухгүй. Жинхэнэ нэрийн оронд хоч бичиж болно.</li>
            <li>Хичээл, шалгалтын дүн, зарцуулсан хугацаа, алдсан асуулт.</li>
            <li>Нэвтрэх оролдлогын тоо. Нууц үг таахаас хамгаалах зорилготой, нэг хоногийн дараа хэрэггүй болж, арилна.</li>
          </ul>
          <p>Сэтгэл санааны асуулга, AI зөвлөмж зөвхөн сайтын эзний гэр бүлд нээлттэй.</p>
        </section>
        <section className="space-y-2">
          <h2>Хэн харах вэ</h2>
          <p>Танай гэр бүлийн эцэг эх, мөн сайтыг ажиллуулдаг эзэн нь харна. Өөр айл харахгүй. Зар сурталчилгаа байхгүй. Мэдээлэл Supabase, Vercel гэсэн үйлчилгээний сервер дээр хадгалагдаж, дамжина. Нууц үгээ сэргээвэл линк имэйлээр очно.</p>
        </section>
        <section className="space-y-2">
          <h2>Хэрхэн устгах вэ</h2>
          <p>Эцэг эхийн булангаас хүүхдээ эсвэл бүртгэлээ хэдийд ч өөрөө устгана. Устгасан мэдээллийг буцаах боломжгүй.</p>
        </section>
        <Link href="/" className="inline-block font-bold text-sky-600">Нүүр хуудас</Link>
      </div>
    </main>
  );
}
