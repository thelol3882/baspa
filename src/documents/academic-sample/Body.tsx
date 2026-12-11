import { DocHeader, Section } from '@/blocks';
import { Callout, Code, Columns, KeyValue, List, Table, Text, type Column } from '@/primitives';

interface Row extends Record<string, unknown> {
  metric: string;
  before: string;
  after: string;
}

const columns: Column<Row>[] = [
  { key: 'metric', header: 'Metric' },
  { key: 'before', header: 'Before', align: 'right', width: '22%' },
  { key: 'after', header: 'After', align: 'right', width: '22%' },
];

const rows: Row[] = [
  { metric: 'p95 latency, booking API', before: '420 ms', after: '118 ms' },
  { metric: 'Throughput, requests per second', before: '1,200', after: '4,750' },
  { metric: 'Error rate under load', before: '2.1%', after: '0.07%' },
  { metric: 'Cold start, worker pod', before: '9.4 s', after: '2.2 s' },
];

export function Body() {
  return (
    <>
      <DocHeader
        title="Caching layer for a read-heavy booking API"
        subtitle="Course project report · sample document"
        meta={[
          ['Course', 'Distributed Systems'],
          ['Date', '11 December 2026'],
        ]}
      />

      <Section title="Abstract" level={3}>
        <Text variant="lead">
          This sample shows the neutral preset: a letterhead instead of a cover, a header line in the top margin and
          plain page numbers in the footer.
        </Text>
        <Callout tone="info" title="Аңдатпа (қазақша)">
          <Text>
            Бұл жоба көп оқылатын API үшін кэштеу қабатын сипаттайды. Мәтінде Ә, Ғ, Қ, Ң, Ө,
            Ұ, Ү, Һ, І әріптері дұрыс көрсетілуі керек.
          </Text>
        </Callout>
      </Section>

      <Section title="Approach" level={3}>
        <Columns template="3fr 2fr">
          <div>
            <Text>
              The cache sits in front of the booking API and is invalidated by events from the write path, keyed by
              <Code>tenant_id</Code> so tenants never see each other’s data.
            </Text>
            <List
              items={[
                'Read-through cache with a short TTL for hot keys.',
                'Write events invalidate exactly the keys they touch.',
                'Request coalescing stops a stampede on cold keys.',
              ]}
            />
          </div>
          <KeyValue
            items={[
              ['Language', 'Go 1.25'],
              ['Transport', 'gRPC'],
              ['Storage', 'PostgreSQL 17'],
              ['Cache', 'Redis 8'],
            ]}
          />
        </Columns>
      </Section>

      <Section title="Results" level={3}>
        <Table caption="Table 1. Load test results" columns={columns} rows={rows} />
      </Section>
    </>
  );
}
