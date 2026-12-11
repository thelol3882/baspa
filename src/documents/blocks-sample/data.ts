// Every number here is made up for the sample; the references are real.
import type { CslItem, DiagramSpec, PricingOption, Risk, TimelineItem, Version } from '@/blocks';

export const references: CslItem[] = [
  {
    id: 'lamport1978',
    type: 'article-journal',
    title: 'Time, clocks, and the ordering of events in a distributed system',
    author: [{ family: 'Lamport', given: 'Leslie' }],
    'container-title': 'Communications of the ACM',
    volume: 21,
    issue: 7,
    page: '558-565',
    issued: { 'date-parts': [[1978]] },
    DOI: '10.1145/359545.359563',
  },
  {
    id: 'kleppmann2017',
    type: 'book',
    title: 'Designing data-intensive applications',
    author: [{ family: 'Kleppmann', given: 'Martin' }],
    publisher: "O'Reilly Media",
    issued: { 'date-parts': [[2017]] },
  },
  {
    id: 'dean2004',
    type: 'paper-conference',
    title: 'MapReduce: Simplified data processing on large clusters',
    author: [
      { family: 'Dean', given: 'Jeffrey' },
      { family: 'Ghemawat', given: 'Sanjay' },
    ],
    'container-title': '6th Symposium on Operating Systems Design and Implementation (OSDI)',
    page: '137-150',
    issued: { 'date-parts': [[2004]] },
  },
  {
    id: 'chromemargins',
    type: 'webpage',
    title: 'Add content to the margins of web pages when printed using CSS',
    'container-title': 'Chrome for Developers',
    URL: 'https://developer.chrome.com/blog/print-margins',
    issued: { 'date-parts': [[2024]] },
  },
];

export const architecture: DiagramSpec = {
  direction: 'right',
  groups: [{ id: 'core', label: 'Booking core' }],
  nodes: [
    { id: 'web', label: 'Web app', sub: 'Next.js', kind: 'external' },
    { id: 'mobile', label: 'Mobile app', sub: 'React Native', kind: 'external' },
    { id: 'gw', label: 'API gateway', sub: 'Go', kind: 'brand' },
    { id: 'booking', label: 'Booking service', sub: 'Go · gRPC', group: 'core' },
    { id: 'payments', label: 'Payments', sub: 'Go · gRPC', group: 'core' },
    { id: 'db', label: 'PostgreSQL', sub: 'primary + replica', kind: 'store', group: 'core' },
    { id: 'queue', label: 'Event queue', sub: 'NATS', kind: 'store' },
    { id: 'notify', label: 'Notifications', sub: 'Python worker' },
  ],
  edges: [
    { from: 'web', to: 'gw', label: 'HTTPS' },
    { from: 'mobile', to: 'gw' },
    { from: 'gw', to: 'booking' },
    { from: 'gw', to: 'payments' },
    { from: 'booking', to: 'db' },
    { from: 'payments', to: 'db' },
    { from: 'booking', to: 'queue', label: 'events', dashed: true },
    { from: 'queue', to: 'notify', dashed: true },
  ],
};

export const plan: TimelineItem[] = [
  { group: 'Discovery', label: 'Requirements workshop', start: '2027-01-11', end: '2027-01-22', progress: 1 },
  { group: 'Discovery', label: 'Scope signed off', start: '2027-01-25', tone: 'accent' },
  { group: 'Build', label: 'Booking service', start: '2027-01-25', end: '2027-03-05', progress: 0.4, note: 'Backend' },
  { group: 'Build', label: 'Payments integration', start: '2027-02-15', end: '2027-03-19', tone: 'info', note: 'Backend' },
  { group: 'Build', label: 'Web and mobile screens', start: '2027-02-01', end: '2027-03-26', tone: 'success', note: 'Frontend' },
  { group: 'Launch', label: 'Load test and fixes', start: '2027-03-22', end: '2027-04-02', tone: 'warning' },
  { group: 'Launch', label: 'Go-live', start: '2027-04-05', tone: 'danger' },
];

export const options: PricingOption[] = [
  {
    name: 'Essential',
    price: '2 400 000 ₸',
    period: 'one-off',
    summary: 'Booking and payments for one location.',
    includes: ['Web booking', 'Online payments', 'Admin panel'],
    excludes: ['Mobile app', 'Analytics'],
    facts: [
      ['Timeline', '8 weeks'],
      ['Support', '1 month'],
    ],
  },
  {
    name: 'Standard',
    price: '3 900 000 ₸',
    period: 'one-off',
    summary: 'Everything in Essential, for several locations, with a mobile app.',
    includes: ['Everything in Essential', 'Mobile app (iOS, Android)', 'Several locations'],
    excludes: ['Analytics'],
    facts: [
      ['Timeline', '12 weeks'],
      ['Support', '3 months'],
    ],
    recommended: true,
  },
  {
    name: 'Extended',
    price: '5 200 000 ₸',
    period: 'one-off',
    summary: 'Standard plus analytics and a loyalty programme.',
    includes: ['Everything in Standard', 'Analytics dashboard', 'Loyalty programme'],
    facts: [
      ['Timeline', '16 weeks'],
      ['Support', '6 months'],
    ],
  },
];

export const risks: Risk[] = [
  { risk: 'Payment provider changes its API during the build', likelihood: 1, impact: 3, mitigation: 'Wrap the provider behind one interface; keep a sandbox contract test in CI.', owner: 'Backend' },
  { risk: 'Requirements grow after sign-off', likelihood: 3, impact: 2, mitigation: 'Changes go through a written change request with a price and a date.', owner: 'Project lead' },
  { risk: 'Peak-hour load is higher than measured', likelihood: 2, impact: 3, mitigation: 'Load test at three times the measured peak before go-live.', owner: 'Backend' },
  { risk: 'App store review delays the mobile release', likelihood: 2, impact: 1, mitigation: 'Submit a first build two weeks before launch.', owner: 'Frontend' },
];

export const versions: Version[] = [
  { version: '1.2', date: '11 Dec 2026', author: 'Project lead', changes: 'Pricing options and risk register added.' },
  { version: '1.1', date: '4 Dec 2026', author: 'Project lead', changes: 'Architecture updated after the workshop.' },
  { version: '1.0', date: '27 Nov 2026', author: 'Project lead', changes: 'First version.' },
];

export const goCode = `
// Reserve a slot; the unique index on (slot_id) makes double booking impossible.
func (s *Service) Reserve(ctx context.Context, slotID, userID int64) (*Booking, error) {
	b := &Booking{SlotID: slotID, UserID: userID, Status: "held"}
	err := s.db.QueryRowContext(ctx,
		\`INSERT INTO bookings (slot_id, user_id, status) VALUES ($1, $2, $3) RETURNING id\`,
		b.SlotID, b.UserID, b.Status,
	).Scan(&b.ID)
	if isUniqueViolation(err) {
		return nil, ErrSlotTaken
	}
	return b, err
}
`;
