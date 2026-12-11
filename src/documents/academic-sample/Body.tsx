import { Bibliography, Cite, DocHeader, Note, References, Section, type CslItem } from '@/blocks';
import { Ref } from '@/refs';
import { Callout, Code, Columns, Equation, KeyValue, List, Table, Tex, Text, type Column } from '@/primitives';

interface Row extends Record<string, unknown> {
  metric: string;
  before: string;
  after: string;
}

// Real sources, as CSL-JSON (Zotero and doi.org export this format).
const sources: CslItem[] = [
  {
    id: 'nishtala2013',
    type: 'paper-conference',
    title: 'Scaling Memcache at Facebook',
    author: [
      { family: 'Nishtala', given: 'Rajesh' },
      { family: 'Fugal', given: 'Hans' },
      { family: 'Grimm', given: 'Steven' },
      { family: 'Kwiatkowski', given: 'Marc' },
      { family: 'Lee', given: 'Herman' },
      { family: 'Li', given: 'Harry C.' },
      { family: 'McElroy', given: 'Ryan' },
      { family: 'Paleczny', given: 'Mike' },
      { family: 'Peek', given: 'Daniel' },
      { family: 'Saab', given: 'Paul' },
      { family: 'Stafford', given: 'David' },
      { family: 'Tung', given: 'Tony' },
      { family: 'Venkataramani', given: 'Venkateshwaran' },
    ],
    'container-title': '10th USENIX Symposium on Networked Systems Design and Implementation (NSDI 13)',
    publisher: 'USENIX Association',
    page: '385-398',
    issued: { 'date-parts': [[2013]] },
  },
  {
    id: 'little1961',
    type: 'article-journal',
    title: 'A proof for the queuing formula: L = λW',
    author: [{ family: 'Little', given: 'John D. C.' }],
    'container-title': 'Operations Research',
    volume: '9',
    issue: '3',
    page: '383-387',
    issued: { 'date-parts': [[1961]] },
    DOI: '10.1287/opre.9.3.383',
  },
];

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
    <References items={sources} style="apa">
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
              <Code>tenant_id</Code> so tenants never see each other’s data. Lease tokens against stale sets follow
              {' '}<Cite id="nishtala2013" />.<Note>Request coalescing is also called single-flight.</Note>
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
        <Text>
          <Ref to="tab-load" /> compares the service before and after the cache. By Little’s law{' '}
          <Cite id="little1961" />, the number of requests in flight is
        </Text>
        <Equation id="eq-little" tex="L = \lambda W" />
        <Text>
          so at <Tex tex="\lambda = 4750" /> requests per second and <Tex tex="W = 0.118" /> s about 560 requests are in
          flight, which <Ref to="eq-little" /> turns into a pool size.
        </Text>
        <Table id="tab-load" caption="Load test results" columns={columns} rows={rows} />
      </Section>

      <Bibliography />
    </References>
  );
}
