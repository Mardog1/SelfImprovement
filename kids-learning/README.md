# Тоглоод сурцгаая — хүүхдийн тоглоомон сургалт

1–2-р ангийн хичээлийг (улсын сурах бичгийн дарааллаар) тоглоом болгосон сайт.
Next.js 16 + Supabase (Auth, Postgres, RLS) + Claude API. Vercel дээр байршуулахад бэлэн.

## Эрхүүд
| Эрх | Юу хийх вэ |
|---|---|
| `child` | Нэр дээрээ дарж орно (нууц үггүй). Хичээлийн тоглоом, шалгалтын тоглоом, сэтгэл санааны тоглоом тоглоно. Сэтгэл санааны дүнгээ харахгүй. |
| `parent` | Имэйлээр бүртгүүлнэ. Хүүхэд нэмнэ, ахиц, сэтгэл санааны дүн, AI зөвлөмж харна. Зөвхөн өөрийн хүүхдийг. |
| `admin` | Бүх хэрэглэгч, дүнг харна. SQL-ээр олгоно (доор). |

Эрхийг өгөгдлийн сангийн RLS хамгаалдаг: хэрэглэгч өөрийн эрхийг өөрчлөх боломжгүй.

## Локал дээр ажиллуулах
Docker Desktop, Node 20+ хэрэгтэй.

```bash
npm install
npx supabase start          # локал Supabase асааж, migration-ийг ажиллуулна
cp .env.example .env.local  # supabase start-ын хэвлэсэн ANON_KEY, SERVICE_ROLE_KEY-г хуулна
npm run dev                 # http://localhost:3000
```

AI зөвлөмж ажиллуулахын тулд `.env.local`-д `ANTHROPIC_API_KEY=` түлхүүрээ нэмнэ (зөвхөн сервер дээр ашиглагдана, хүүхдийн нэр илгээгдэхгүй).

### Монгол дуу хоолой
- Сайтыг **Microsoft Edge** дээр нээвэл хөтчийн монгол хоолойгоор уншина. Нэмэлт тохиргоо хэрэггүй.
- Бусад хөтчид `.env.local`-д `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` нэмбэл сервер дуу үүсгэнэ.
- Аль нь ч байхгүй бол чанга яригчийн товч харагдахгүй.

### Emoji зураг
3D зургууд (Microsoft Fluent Emoji, MIT) `public/emoji` дотор бэлэн. Кодод шинэ emoji нэмсэн бол `npm run emoji` ажиллуулна.

### Өөрийгөө админ болгох
Эхлээд сайт дээр эцэг эхээр бүртгүүлээд, дараа нь (локал: http://127.0.0.1:54323 Studio → SQL, эсвэл `psql`):

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'таны@имэйл.mn');
```

## Vercel + Supabase cloud руу гаргах (дараа нь)
0. **Эхлээд хүүхдийн нэвтрэлтийг хамгаална.** Одоо сайтад орсон хэн ч нэр дээр дараад хүүхдээр нэвтэрч чадна. Зөвхөн гэрийн компьютер дээр л тохиромжтой.
1. supabase.com дээр төсөл үүсгээд `npx supabase link --project-ref <ref>` → `npx supabase db push`.
2. GitHub repo-гоо Vercel-д import хийж, Environment Variables-д `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY` нэмнэ.
3. Supabase → Authentication → URL Configuration-д Vercel домэйнээ нэмнэ.

## Бүтэц
- `src/lib/curriculum.ts` — хичээлийн төлөвлөгөө (140 сэдэв, сурах бичгийн хуудасны хамт) ба сэдэв бүрийн тоглоом
- `src/lib/games.ts` — асуулт үүсгэгчид (хооллох, үсрэх, үг угсрах, үсэг зурах, хос олох, ангилах, төлөх, цаг тавих, хэмнэл давтах, өнгө холих, хөдөлгөөн...)
- `src/lib/mood.ts` — сэтгэл санааны тоглоомон асуулга (оношилгоо биш)
- `src/components/Game.tsx`, `src/components/game/` — тоглоомын UI
- `src/lib/mood-analysis.ts` — сэтгэл санааны дүнг Claude-аар тайлбарлуулах
- `src/app/parent/suggest.ts` — Claude-аар эцэг эхэд зөвлөмж гаргах
- `supabase/migrations/` — хүснэгт, эрх, RLS
- `docs/hicheeliin-tuluvluguu.md` — төлөвлөгөө

## Анхаарах
- Сэтгэл зүйн асуулга нь эмнэлгийн оношилгоо биш, эцэг эх хүүхэдтэйгээ ярилцах эхлэл юм.
