import { Cover, Section, StatGrid, SignatureBlock, Totals } from '@/blocks';
import { Badge, Callout, KeyValue, List, Mark, Table, Text, type Column } from '@/primitives';
import { paymentRows, sessionRows, tenge, type PaymentRow, type SessionRow } from './data';

const rateTone = (r: number) => (r >= 90 ? 'success' : r >= 78 ? 'neutral' : 'warning');

const sessionColumns: Column<SessionRow>[] = [
  { key: 'group', header: 'Группа', width: '34%' },
  { key: 'coach', header: 'Тренер', width: '22%' },
  { key: 'schedule', header: 'Дни', width: '16%' },
  { key: 'sessions', header: 'Занятий', align: 'right', width: '12%' },
  {
    key: 'rate',
    header: 'Посещаемость',
    align: 'right',
    render: (r) => <Badge tone={rateTone(r.rate)}>{r.rate}%</Badge>,
  },
];

const statusBadge = { paid: ['success', 'Оплачено'], partial: ['warning', 'Частично'], overdue: ['danger', 'Просрочено'] } as const;

const paymentColumns: Column<PaymentRow>[] = [
  { key: 'plan', header: 'Тариф' },
  { key: 'count', header: 'Счетов', align: 'right', width: '14%' },
  { key: 'amount', header: 'Сумма', align: 'right', width: '22%', render: (r) => tenge(r.amount) },
  {
    key: 'status',
    header: 'Статус',
    align: 'right',
    width: '18%',
    render: (r) => <Badge tone={statusBadge[r.status][0]}>{statusBadge[r.status][1]}</Badge>,
  },
];

const total = paymentRows.reduce((sum, r) => sum + r.amount, 0);

export function Body() {
  return (
    <>
      <Cover
        kicker="Ежемесячный отчёт"
        title="Итоги работы академии за ноябрь 2026"
        subtitle="Посещаемость, оплаты и планы на декабрь. Вымышленная академия и данные для проверки шаблона."
        meta={[
          ['Для', 'Руководство академии'],
          ['Период', '1–30 ноября 2026'],
          ['Подготовил', 'Администратор'],
          ['Дата', '11.12.2026'],
        ]}
      />

      <Section title="Главное за месяц" eyebrow="01 · Обзор">
        <Text variant="lead">
          В ноябре академия провела <Mark>412 тренировок</Mark> в 38 потоках. Средняя посещаемость выросла до 84%, а доля
          просроченных счетов упала ниже 5%.
        </Text>
        <StatGrid
          stats={[
            { label: 'Активных игроков', value: '318', note: '+14 к октябрю', tone: 'brand' },
            { label: 'Тренировок', value: '412', note: 'по 38 потокам' },
            { label: 'Посещаемость', value: '84%', note: '+3 п.п.', tone: 'success' },
            { label: 'Собрано', value: '7,18 млн ₸', note: '96% от плана', tone: 'success' },
          ]}
        />
        <Callout tone="warning" title="Требует внимания">
          <Text>
            У группы U-13 Сұңқар посещаемость ниже 75% третий месяц подряд. Предлагаем перенести занятия с субботы на
            вторник.
          </Text>
        </Callout>
        <KeyValue
          columns={2}
          items={[
            ['Новые игроки', '23'],
            ['Ушли', '9'],
            ['Пакетов закрыто', '6'],
            ['Маршрутов развозки', '4'],
          ]}
        />
      </Section>

      <Section title="Посещаемость по группам" eyebrow="02 · Тренировки">
        <Text variant="muted">
          Таблица длиннее одной страницы: шапка повторяется на каждой странице, строки не разрываются.
        </Text>
        <Table caption="Таблица 1. Посещаемость по потокам" columns={sessionColumns} rows={sessionRows} numbered />
      </Section>

      <Section title="Оплаты" eyebrow="03 · Финансы">
        <Table caption="Таблица 2. Счета за ноябрь" columns={paymentColumns} rows={paymentRows} />
        <Totals
          lines={[
            ['Абонементы и пакеты', tenge(6_268_000)],
            ['Развозка', tenge(555_000)],
            ['Индивидуальные', tenge(360_000)],
          ]}
          total={['Итого', tenge(total)]}
        />
        <Text variant="small">Суммы в тенге, без учёта перерасчётов, проведённых после 30 ноября.</Text>
      </Section>

      <Section title="Планы на декабрь" eyebrow="04 · Дальше">
        <List
          ordered
          items={[
            'Запустить зимний абонемент на январские каникулы.',
            'Перенести группу U-13 Сұңқар на вторник и четверг.',
            'Добавить в родительский кабинет уведомления о просроченных счетах.',
          ]}
        />
        <Text>
          Қазақ тіліндегі мәтін де дұрыс шығады: Әлем, Ғылым, Қала, Өнер, Ұлттық, Үміт, Һ, Ің.
        </Text>
        <SignatureBlock
          signers={[
            { role: 'Подготовил', name: 'Администратор' },
            { role: 'Согласовано', name: 'Директор академии', stamp: true },
          ]}
        />
      </Section>
    </>
  );
}
