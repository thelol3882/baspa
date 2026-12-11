import {
  BarChart,
  Bibliography,
  ChangeLog,
  Cite,
  CodeBlock,
  Diagram,
  DocHeader,
  DonutChart,
  Glossary,
  KeyPoints,
  LineChart,
  Note,
  PricingOptions,
  Raci,
  References,
  RiskMatrix,
  RiskTable,
  Section,
  Timeline,
  Toc,
  VersionBox,
} from '@/blocks';
import { Callout, Columns, Equation, QrCode, Tex, Text } from '@/primitives';
import { Ref } from '@/refs';
import { architecture, goCode, options, plan, references, risks, versions } from './data';

const tenge = (n: number) => `${n.toLocaleString('en-US').replace(/,/g, ' ')} ₸`;

/** Exercises every block added for proposals, specs and reports. All figures are made up. */
export function Body() {
  return (
    <References items={references} style="ieee">
      <DocHeader
        title="Booking platform: technical proposal"
        subtitle="Sample document for the baspa kit · every figure here is made up"
        meta={[
          ['Prepared for', 'Sample client'],
          ['Date', '11 December 2026'],
        ]}
      />
      <VersionBox
        version="1.2"
        date="11 Dec 2026"
        status="For review"
        statusTone="warning"
        fields={[
          ['Prepared by', 'Project lead'],
          ['Approved by', 'Pending'],
        ]}
      />
      <Toc />

      <Section title="Summary" newPage>
        <KeyPoints
          items={[
            { title: 'One booking core for web and mobile', body: 'Go services behind one gateway; see the architecture in the next section.' },
            { title: 'Live in 12 weeks with the Standard option', body: 'Three options are priced in the Pricing section.', tone: 'success' },
            { title: 'Scope changes go through change requests', body: 'The largest risk is scope growth, not technology.', tone: 'warning' },
          ]}
        />
        <Text>
          This proposal follows the usual structure of a statement of work: scope, plan, price, risks and who does
          what.<Note>Every number in this sample is invented to show the blocks; the four references are real.</Note>{' '}
          Each block reads only design tokens, so the same document restyles with another preset.
        </Text>
      </Section>

      <Section title="Architecture">
        <Text>
          Clients talk to one gateway, and the booking core owns its data (<Ref to="fig-arch" />). Ordering events
          between services follows the happened-before relation of logical clocks <Cite id="lamport1978" />, and the
          storage choices follow the trade-offs described in <Cite id="kleppmann2017" />.
        </Text>
        <Diagram spec={architecture} id="fig-arch" caption="Services and data flow. Dashed lines are asynchronous." />

        <Section title="Capacity estimate" level={3}>
          <Text>
            Peak load is estimated from daily bookings <Tex tex="B" />, the share of them in the busiest hour{' '}
            <Tex tex="p" /> and a safety factor <Tex tex="k" />, as in <Ref to="eq-peak" />:
          </Text>
          <Equation id="eq-peak" tex="\lambda_{\text{peak}} = \frac{k \cdot p \cdot B}{3600}\ \text{requests/s}" />
          <Text>
            With <Tex tex="B = 40\,000" />, <Tex tex="p = 0.18" /> and <Tex tex="k = 3" /> that gives about six
            requests per second, far below what one PostgreSQL primary serves.
          </Text>
        </Section>

        <Section title="Reserving a slot" level={3}>
          <Text>
            Double booking is prevented by the database, not by application locks (<Ref to="lst-reserve" />).
          </Text>
          <CodeBlock code={goCode} lang="go" title="booking/service.go" lineNumbers highlightLines={[6]} id="lst-reserve" caption="Reserve inserts a held booking." />
        </Section>
      </Section>

      <Section title="Plan">
        <Text>
          Twelve weeks from the workshop to go-live (<Ref to="fig-plan" />). Solid parts of a bar are done.
        </Text>
        <Timeline items={plan} today="2027-02-17" id="fig-plan" caption="Delivery plan with milestones." />
        <Raci
          taskHeader="Task"
          roles={['Client', 'Project lead', 'Backend', 'Frontend']}
          rows={[
            { task: 'Requirements and sign-off', cells: ['A', 'R', 'C', 'C'] },
            { task: 'Booking and payments services', cells: ['I', 'A', 'R', 'C'] },
            { task: 'Web and mobile screens', cells: ['C', 'A', 'C', 'R'] },
            { task: 'Acceptance testing', cells: ['RA', 'R', 'C', 'C'] },
          ]}
        />
      </Section>

      <Section title="Pricing" newPage>
        <PricingOptions options={options} note="Prices are in tenge without VAT. Payment: 40% at start, 40% at the beta, 20% at go-live." />
        <DonutChart
            title="Where the Standard budget goes"
            totalLabel="tenge"
            format={tenge}
            data={[
              { label: 'Backend', value: 1_560_000 },
              { label: 'Mobile and web', value: 1_365_000 },
              { label: 'Design', value: 585_000 },
              { label: 'Testing and launch', value: 390_000 },
            ]}
        />
      </Section>

      <Section title="Risks">
        <Columns template="auto 1fr">
          <RiskMatrix risks={risks} />
          <Text variant="muted">
            Level is likelihood times impact, from 1 to 9. Risks at 6 or above get a named owner and a weekly check.
          </Text>
        </Columns>
        <RiskTable risks={risks} id="tab-risks" caption="Risk register, highest level first." />
      </Section>

      <Section title="Measurements from the pilot">
        <Text>
          The pilot location ran on the current system for six months. <Ref to="fig-bookings" /> shows bookings per
          month and <Ref to="fig-latency" /> the response times the new services must beat.
        </Text>
        <LineChart
          id="fig-bookings"
          caption="Bookings per month at the pilot location, by channel."
          categories={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
          series={[
            { name: 'Web', values: [820, 910, 1040, 1180, 1260, 1390] },
            { name: 'Phone', values: [640, 610, 590, 540, 520, 470] },
          ]}
          heightPt={150}
        />
        <BarChart
          id="fig-latency"
          caption="p95 response time today and the target, by endpoint."
          horizontal
          categories={['Search slots', 'Create booking', 'Pay', 'Cancel']}
          series={[
            { name: 'Today', values: [640, 910, 1320, 480] },
            { name: 'Target', values: [150, 200, 400, 150] },
          ]}
          format={(n) => `${n} ms`}
          valueLabels
        />
        <Text>
          Batch reports keep the MapReduce-style split of map and reduce steps <Cite id="dean2004" />.
        </Text>
      </Section>

      <Section title="Glossary">
        <Glossary
          terms={[
            ['Slot', 'A time a resource can be booked for, e.g. a court from 18:00 to 19:00.'],
            ['Held booking', 'A booking waiting for payment; released after 15 minutes.'],
            ['p95', 'The response time 95% of requests are faster than.'],
            ['Change request', 'A written change to the signed scope, with its own price and date.'],
          ]}
        />
        <Callout tone="info" title="Қазақша және орысша мәтін / Текст на казахском и русском">
          <Text variant="small">
            Брондау платформасы барлық филиалдар үшін бір жүйеде жұмыс істейді. Ә, Ғ, Қ, Ң, Ө, Ұ, Ү, Һ, І. Платформа
            бронирования работает в одной системе для всех филиалов.
          </Text>
        </Callout>
      </Section>

      <Section title="Document history">
        <ChangeLog versions={versions} />
        <Columns template="auto 1fr">
          <QrCode value="https://github.com/thelol3882/baspa" label="Source of this sample" />
          <Text variant="muted">
            Page numbers in the contents come from a first print, as Chromium has no target-counter()
            <Cite id="chromemargins" />.
          </Text>
        </Columns>
        <Bibliography />
      </Section>
    </References>
  );
}
