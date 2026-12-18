import Link from 'next/link';
import styles from './landing.module.css';

export const metadata = {
  title: 'Pure Water | Water Delivery Management',
  description: 'Manage water deliveries, customer pickups, riders, can inventory, payments and reports in one admin workspace.',
};

const features = [
  ['route', 'Deliveries & scheduling', 'Schedule deliveries, assign riders, and track each order from pending to delivered in the delivery calendar.'],
  ['people', 'Customers & riders', 'Keep contacts, delivery history, outstanding balances, and rider collections together.'],
  ['drop', 'Counter pickups', 'Record walk-in sales, handover times, empty can returns, and collections without assigning a rider.'],
  ['stock', '12L & 19L inventory', 'Track full, empty, and damaged cans, review movements, and see when stock needs attention.'],
  ['wallet', 'Payments & refunds', 'Record cash, bank, and online payments. Track advance credit, partial payments, and eligible refunds.'],
  ['reports', 'Reports & expenses', 'Separate billed sales from money collected, track expenses and profit, and export reports as CSV.'],
];

const steps = [
  ['01', 'Plan the day', 'Add customers, schedule deliveries, and assign the right riders.'],
  ['02', 'Deliver or hand over', 'Mark finished deliveries, record counter pickups, and keep can stock up to date.'],
  ['03', 'Reconcile collections', 'Match payments to customer balances and review expenses and collections by payment method.'],
];

const shapes = {
  drop: <path d="M12 2.8C9.6 6.5 5.5 10.6 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10.6 14.4 6.5 12 2.8Z M9 15a3 3 0 0 0 3 3"/>,
  route: <><circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h8a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8"/></>,
  people: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M17 5a3 3 0 0 1 0 6m4 9v-2a4 4 0 0 0-3-3.9"/></>,
  stock: <path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10M7.5 5 17 9"/>,
  wallet: <><path d="M20 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M4 8h15a2 2 0 0 1 2 2v4h-5a3 3 0 0 1 0-6h4"/><path d="M16 11h.01"/></>,
  reports: <path d="M4 4v16h16M8 15v-3m4 3V8m4 7v-5m4 5V6"/>,
  arrow: <path d="M4.5 12h14m-5-5 5 5-5 5"/>,
  shield: <path d="M12 22s7-3.5 7-9V5l-7-3-7 3v8c0 5.5 7 9 7 9Zm-3-10 2 2 4-4"/>,
};

function Icon({ name, size = 21 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}

function AdminLink({ outlined = false }) {
  return <Link href="/admin/login" prefetch={false} className={outlined ? styles.navLogin : styles.primary}>Admin Login <Icon name="arrow" size={18} /></Link>;
}

function Preview() {
  return (
    <figure className={styles.preview} aria-label="Example of the admin workspace, using sample figures">
      <div className={styles.previewTop}><span className={styles.previewMark}><Icon name="drop" size={17} /></span><strong>Daily operations</strong><span className={styles.sample}>Sample view</span></div>
      <div className={styles.previewGrid}>
        {[['Scheduled', '24'], ['Delivered', '18'], ['Pickups', '06']].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
      </div>
      <div className={styles.graph}>
        <div className={styles.graphTitle}><strong>Delivery activity</strong><span>Mon – Sat</span></div>
        <svg aria-hidden="true" viewBox="0 0 420 98" preserveAspectRatio="none">
          <path d="M0 18h420M0 45h420M0 72h420M0 97h420" stroke="#234957" strokeWidth="1" strokeDasharray="4 5"/>
          <path d="M0 80C35 77 51 69 80 70c33 2 52-29 83-25 30 5 60 19 83 5 38-24 46 9 84-17 28-19 54-12 90-32v97H0Z" fill="#57d4c7" fillOpacity=".12"/>
          <path d="M0 80C35 77 51 69 80 70c33 2 52-29 83-25 30 5 60 19 83 5 38-24 46 9 84-17 28-19 54-12 90-32" stroke="#78ead2" strokeWidth="3" fill="none"/>
        </svg>
      </div>
      <div className={styles.previewFoot}><Icon name="stock" size={18}/><span>Can inventory</span><strong>12L / 19L</strong></div>
    </figure>
  );
}

export default function LandingPage() {
  return (
    <div className={styles.site}>
      <a className={styles.skip} href="#content">Skip to content</a>
      <header className={styles.header}>
        <div className={styles.nav}>
          <Link href="/" className={styles.brand}><span className={styles.brandMark}><Icon name="drop" size={24} /></span>Pure Water<span className={styles.brandDetail}>Management</span></Link>
          <nav aria-label="Main navigation" className={styles.navLinks}><a href="#features">Features</a><a href="#workflow">How it works</a></nav>
          <AdminLink outlined />
        </div>
      </header>

      <main id="content">
        <section className={styles.hero} aria-labelledby="main-title">
          <div className={styles.heroInner}>
            <div>
              <p className={styles.eyebrow}><span /> WATER DELIVERY MANAGEMENT</p>
              <h1 id="main-title">Run your water deliveries <em>from one place.</em></h1>
              <p className={styles.intro}>Schedule routes, manage can stock, and keep track of money collected. Built for teams that deliver water and serve walk-in customers.</p>
              <div className={styles.heroActions}><AdminLink/><a className={styles.secondary} href="#features">Explore features <Icon name="arrow" size={17}/></a></div>
              <p className={styles.privateNote}><Icon name="shield" size={15}/> Business records are visible only after admin sign-in.</p>
            </div>
            <Preview />
          </div>
        </section>

        <section className={styles.section} id="features" aria-labelledby="features-title">
          <p className={styles.sectionEyebrow}>What you can manage</p>
          <h2 id="features-title">From the first delivery to the last payment.</h2>
          <p className={styles.sectionIntro}>Keep operations and accounting in sync without tracking customers, cans, and cash in separate sheets.</p>
          <div className={styles.features}>
            {features.map(([icon, title, description]) => <article key={title} className={styles.feature}><span className={styles.featureIcon}><Icon name={icon}/></span><h3>{title}</h3><p>{description}</p></article>)}
          </div>
        </section>
        <section className={styles.workflow} id="workflow" aria-labelledby="workflow-title">
          <div className={styles.section}>
            <p className={styles.sectionEyebrow}>Daily workflow</p>
            <h2 id="workflow-title">Plan, deliver, and close the books.</h2>
            <ol className={styles.steps}>{steps.map(([number, title, description]) => <li key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></li>)}</ol>
          </div>
        </section>
        <section className={styles.section}>
          <div className={styles.signInBox}><div><p className={styles.sectionEyebrow}>Private admin workspace</p><h2>Ready to start your day?</h2><p>Sign in to see today’s deliveries, check stock, and record collections.</p></div><AdminLink/></div>
        </section>
      </main>
      <footer className={styles.footer}><span>Pure Water Management</span><span>Deliveries, inventory, and payments</span></footer>
    </div>
  );
}
