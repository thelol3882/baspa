import { CvEntry, CvHeader, CvSection, CvSkills } from '@/blocks';
import { Text } from '@/primitives';

// A made-up person: every name, company and number here is invented.
export function Body() {
  return (
    <>
      <CvHeader
        name="Aru Seitkali"
        headline="Backend engineer · Go, PostgreSQL, distributed systems"
        location="Almaty, Kazakhstan"
        contacts={[
          { text: 'aru.seitkali@example.com', href: 'mailto:aru.seitkali@example.com' },
          { text: '+7 700 000 00 00' },
          { text: 'github.com/example', href: 'https://github.com/example' },
        ]}
      />

      <CvSection title="Summary">
        <Text>
          Backend engineer with four years of Go in production. I build booking and payment services that stay fast
          under load, and I like making systems simple enough for the next person to change.
        </Text>
      </CvSection>

      <CvSection title="Experience">
        <CvEntry
          title="Backend engineer"
          org="Example Bookings"
          place="Almaty"
          dates="Mar 2024 – Present"
          bullets={[
            'Cut p95 latency of the booking API from 420 ms to 118 ms with a read-through cache and request coalescing.',
            'Moved slot reservation into one PostgreSQL transaction with a unique index, ending double bookings.',
            'Led the move from a monolith to four Go services behind one gRPC gateway, with no downtime.',
          ]}
          tags={['Go', 'gRPC', 'PostgreSQL', 'Redis', 'NATS', 'Kubernetes']}
        />
        <CvEntry
          title="Software engineer"
          org="Example Logistics"
          place="Astana"
          dates="Jul 2022 – Feb 2024"
          bullets={[
            'Built the route-pricing service that handles 3 million quotes a day.',
            'Added tracing and SLO dashboards; on-call pages fell by half in two quarters.',
          ]}
          tags={['Go', 'Python', 'ClickHouse', 'Prometheus']}
        />
      </CvSection>

      <CvSection title="Projects">
        <CvEntry
          title="Queue-backed notification worker"
          link={{ text: 'github.com/example/notify', href: 'https://github.com/example/notify' }}
          dates="2025"
        >
          Retries with backoff, idempotency keys and a dead-letter queue; sends 200 messages a second on one core.
        </CvEntry>
      </CvSection>

      <CvSection title="Education">
        <CvEntry
          title="BSc in Computer Science"
          org="Example University"
          place="Almaty"
          dates="Sep 2018 – Jun 2022"
        >
          Thesis: consistent caching for read-heavy APIs.
        </CvEntry>
      </CvSection>

      <CvSection title="Skills">
        <CvSkills
          groups={[
            ['Languages', ['Go', 'Python', 'SQL', 'TypeScript']],
            ['Systems', ['PostgreSQL', 'Redis', 'NATS', 'Kafka', 'Kubernetes', 'Docker']],
            ['Practices', ['Load testing', 'Tracing', 'Code review', 'Incident response']],
            ['Languages spoken', ['Kazakh (native)', 'Russian (fluent)', 'English (C1)']],
          ]}
        />
      </CvSection>
    </>
  );
}
