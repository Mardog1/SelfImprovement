import { setDeviceTrust } from "@/app/actions";
import { deviceTrusted } from "@/lib/family";

/** Parent corner: may children enter on this device by tapping their picture? */
export default async function DeviceCard() {
  const on = await deviceTrusted();
  return (
    <section className="card space-y-3">
      <h2 className="text-xl font-extrabold">Энэ төхөөрөмж</h2>
      <p>{on ? "Хүүхдүүд энэ төхөөрөмж дээр нэрээ дараад шууд орно." : "Хүүхдүүд энэ төхөөрөмж дээр орох боломжгүй."}</p>
      <form action={setDeviceTrust.bind(null, !on)}>
        <button className="rounded-xl border px-4 py-2 font-bold">{on ? "Энэ төхөөрөмж дээр болиулах" : "Энэ төхөөрөмж дээр зөвшөөрөх"}</button>
      </form>
    </section>
  );
}
