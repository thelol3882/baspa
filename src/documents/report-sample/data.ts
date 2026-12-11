// Demo data only: invented groups and numbers to show long tables across pages.
const groups = ['U-7 Ақ', 'U-8 Көк', 'U-9 Қызыл', 'U-10 Жасыл', 'U-11 Сары', 'U-12 Барыс', 'U-13 Сұңқар', 'U-14 Тұлпар'];
const coaches = ['А. Сериков', 'Д. Нурланов', 'Е. Ахметова', 'Б. Жумабаев', 'М. Касымов', 'Р. Омаров'];
const days = ['Пн/Ср/Пт', 'Вт/Чт', 'Вт/Чт/Сб', 'Пн/Ср', 'Сб/Вс'];

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export interface SessionRow extends Record<string, unknown> {
  group: string;
  coach: string;
  schedule: string;
  sessions: number;
  rate: number;
}

export const sessionRows: SessionRow[] = Array.from({ length: 38 }, (_, i) => ({
  group: `${groups[i % groups.length]} · поток ${Math.floor(i / groups.length) + 1}`,
  coach: coaches[i % coaches.length]!,
  schedule: days[i % days.length]!,
  sessions: 8 + Math.floor(rand() * 6),
  rate: Math.round((0.68 + rand() * 0.3) * 100),
}));

export interface PaymentRow extends Record<string, unknown> {
  plan: string;
  count: number;
  amount: number;
  status: 'paid' | 'partial' | 'overdue';
}

export const paymentRows: PaymentRow[] = [
  { plan: 'Месячный абонемент · 12 занятий', count: 142, amount: 3_550_000, status: 'paid' },
  { plan: 'Месячный абонемент · 8 занятий', count: 61, amount: 1_098_000, status: 'paid' },
  { plan: 'Пакет · 24 занятия', count: 18, amount: 1_620_000, status: 'partial' },
  { plan: 'Развозка (трансфер)', count: 37, amount: 555_000, status: 'paid' },
  { plan: 'Индивидуальные тренировки', count: 24, amount: 360_000, status: 'overdue' },
];

export const tenge = (n: number) => `${n.toLocaleString('ru-RU')} ₸`;
