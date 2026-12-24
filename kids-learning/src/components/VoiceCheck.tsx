"use client";
import { speak, useOwnVoice, useVoice } from "@/lib/speech";

/** Tells the parent whether this browser can read Mongolian aloud, and lets them try it. */
export default function VoiceCheck() {
  const voice = useVoice(), own = useOwnVoice();
  return (
    <section className="card space-y-3">
      <h2 className="text-xl font-extrabold">Дуу хоолой</h2>
      {own ? (
        <>
          <p>1-р ангийн хичээл, тоглоомын зааврыг гэр бүлийнхээ бичүүлсэн хоолойгоор уншина. Аль ч хөтөч, утсан дээр ажиллана. Хүүхдийн дэлгэцийн баруун дээд талын товчоор автомат уншилтыг унтрааж болно.</p>
          <button className="btn" onClick={() => speak("Сайн уу! Хамтдаа тоглоё.")}>Сонсож үзэх</button>
        </>
      ) : voice === "none" ? (
        <p>Энэ хөтөч монголоор уншиж чадахгүй байна. Хүүхэд уншиж сурах хооронд асуултыг сонсох нь чухал тул сайтыг <strong>Microsoft Edge</strong> хөтчөөр нээгээрэй. Windows дээр суусан байдаг, үнэгүй.</p>
      ) : (
        <>
          <p>Монгол дуу хоолой ажиллаж байна. Асуулт бүрийг автоматаар уншина. Хүүхдийн дэлгэцийн баруун дээд талын товчоор унтрааж болно.</p>
          <button className="btn" onClick={() => speak("Сайн уу! Хамтдаа тоглоё.")}>Сонсож үзэх</button>
        </>
      )}
    </section>
  );
}
