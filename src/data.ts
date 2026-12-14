export const initial = {
  name: "Ulliboy Botirov",
  photo: "/ulliboy.png",
  telegram: "https://t.me/botirov_1221",
  github: "https://github.com/Ulliboy711",
  instagram: "https://www.instagram.com/bat1rov.u/",
  channel: "https://t.me/botirovulliboy",
  cv: "",
  available: true,
  bio: "Biznes uchun saytlar, internet-do‘konlar va Telegram Mini App yarataman.|I build websites, online stores and Telegram Mini Apps for businesses.|Создаю сайты, интернет-магазины и Telegram Mini Apps для бизнеса.",
  skills: "HTML / CSS, JavaScript, React, UI / UX, Node.js, Git, Supabase",
  projects: [
    [
      "kafolat-luxe",
      "Kafolat Luxe",
      "Web",
      160056,
      "JavaScript, CSS",
      "Mebel katalogi|Furniture catalog|Каталог мебели",
      "Oshxona va TV zonalari uchun mebellarni toifa bo‘yicha saralash.|Filter furniture by category for kitchens and TV areas.|Фильтры мебели по категориям для кухонь и ТВ-зон.",
    ],
    [
      "xonatir",
      "Xonatir Shop",
      "Commerce",
      154164,
      "React, UI / UX",
      "Atir do‘koni|Perfume shop|Магазин парфюмерии",
      "Atir qidirish, savatga qo‘shish va buyurtma berish.|Find a fragrance, add it to the cart and order.|Поиск аромата, корзина и оформление заказа.",
    ],
    [
      "student-crm",
      "Student CRM",
      "CRM",
      152220,
      "Dashboard, CRM",
      "O‘quv markazi|Training center|Учебный центр",
      "O‘quvchilar, to‘lovlar va oylik hisobotlarni bir joyda boshqarish.|Manage students, payments and monthly reports together.|Управление учениками, платежами и отчетами в одном месте.",
    ],
    [
      "school-code",
      "School Code Lab",
      "Web",
      151632,
      "React, Firebase",
      "Ta’lim platformasi|Education platform|Платформа обучения",
      "Darslar, mashqlar va natijalarni kuzatish.|Track lessons, exercises and student progress.|Уроки, задания и отслеживание результатов.",
    ],
    [
      "furniture",
      "Furniture Store",
      "Commerce",
      155504,
      "React, CSS",
      "Mebel do‘koni|Furniture store|Магазин мебели",
      "Sevimlilar ro‘yxati, savat va buyurtma.|Wishlist, cart and checkout.|Избранное, корзина и оформление заказа.",
    ],
    [
      "qarzbook",
      "QarzBook",
      "Mobile",
      155422,
      "Mobile UI",
      "Qarz hisobi|Debt tracker|Учёт долгов",
      "Qarzlar, to‘lov tarixi va eslatmalar.|Track debts, payment history and reminders.|Долги, история платежей и напоминания.",
    ],
  ].map(([slug, title, category, id, stack, subtitle, description], i) => ({
    slug: String(slug),
    title: String(title),
    category: String(category),
    stack: String(stack),
    subtitle: String(subtitle),
    description: String(description),
    image: "/" + id + ".jpg",
    demo: "",
    source: "",
    video: "",
    gallery: "",
    result: "",
    duration: "",
    status: "Portfolio",
    featured: i < 3,
  })),
  services: [
    "Landing Page",
    "Biznes sayti|Business website|Бизнес-сайт",
    "Internet-do‘kon|Online store|Интернет-магазин",
    "Telegram Bot",
    "Telegram Mini App",
    "CRM",
    "UI / UX",
  ].map((title, i) => ({ title, price: [1500000, 2500000, 4000000][i] || 0 })),
  achievements: [
    {
      title: "AI Leaders",
      description:
        "HP noutbuk sovrindori|HP laptop prize winner|Призёр конкурса, ноутбук HP",
      url: "",
      image: "",
    },
  ],
  reviews: [] as { title: string; description: string }[],
  experience: [
    {
      title: "Frontend Developer",
      description:
        "Kataloglar, do‘konlar va boshqaruv tizimlari|Catalogs, shops and dashboards|Каталоги, магазины и панели управления",
    },
  ],
};
export type Site = typeof initial;
export function safe(s: unknown) {
  return typeof s === "string" && /^(https:\/\/|\/(?![\/\\]))[^\s\\]+$/i.test(s)
    ? s
    : "";
}
export function estimate(
  price: number,
  pages: number,
  langs: number,
  extra: number,
) {
  return price
    ? Math.round(
        (price *
          (1 +
            Math.max(0, pages - 1) * 0.08 +
            (langs - 1) * 0.2 +
            extra * 0.25)) /
          1000,
      ) * 1000
    : 0;
}
