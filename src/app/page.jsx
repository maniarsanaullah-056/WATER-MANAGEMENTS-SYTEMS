import Link from 'next/link';
import WaterSplash from './WaterSplash';
import styles from './landing.module.css';

export const metadata = {
  title: 'Smart Water Management System',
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

const deliveries = [
  ['09:00', 'Morning route', '19L · 12 cans', 'Delivered', 'done'],
  ['11:30', 'Market route', '12L · 8 cans', 'On route', 'active'],
  ['14:00', 'Afternoon route', '19L · 6 cans', 'Scheduled', 'pending'],
];

function Preview() {
  return (
    <figure className={styles.preview} aria-label="Illustrative Water Management dashboard">
      <div className={styles.previewTop}><span className={styles.previewMark}><Icon name="drop" size={19} /></span><strong>Operations dashboard</strong><span className={styles.sample}>Sample data</span></div>
      <div className={styles.previewBody}>
        <div className={styles.boardTitle}><div><span>TODAY’S OPERATIONS</span><strong>Dispatch board</strong></div><Icon name="route" size={24} /></div>
        <div className={styles.previewGrid}>
          {[['Scheduled stops', '24'], ['Delivered', '18'], ['Counter pickups', '6']].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
        </div>
        <div className={styles.queue}>
          <h2>Delivery schedule</h2>
          <ul>{deliveries.map(([time, route, load, status, tone]) => <li key={time}><time>{time}</time><div><strong>{route}</strong><span>{load}</span></div><span className={styles[tone]}>{status}</span></li>)}</ul>
        </div>
        <div className={styles.previewFoot}><div><Icon name="stock" size={18}/><strong>Warehouse stock</strong></div><span><b>36</b> × 12L</span><span><b>58</b> × 19L</span></div>
      </div>
      <figcaption>Illustrative preview. No customer or business data is shown.</figcaption>
    </figure>
  );
}


const financeWeeks = [
  [9600, 7100], [11400, 7800], [12800, 9100], [14200, 9600],
];
const pkr = (value) => `PKR ${value.toLocaleString('en-PK')}`;

function FinancePreview() {
  const [revenue, expenses] = financeWeeks.reduce(([sales, costs], [weekSales, weekCosts]) => [sales + weekSales, costs + weekCosts], [0, 0]);
  return (
    <section id="financials" className={styles.finance} aria-labelledby="finance-title">
      <div className={styles.section}>
        <div className={styles.financeLead}>
          <div><p className={styles.sectionEyebrow}>Business performance</p><h2 id="finance-title">See what the business earns.</h2></div>
          <p>Compare billed sales with expenses, see what’s left as profit, and keep collections separate from what customers still owe.</p>
        </div>
        <div className={styles.financePanel}>
          <div className={styles.financeTotal}>
            <span className={styles.financeLabel}>Sample month</span>
            <p>Net profit</p><strong>{pkr(revenue - expenses)}</strong>
            <dl><div><dt>Billed revenue</dt><dd>{pkr(revenue)}</dd></div><div><dt>Expenses</dt><dd>{pkr(expenses)}</dd></div></dl>
            <small>Net profit = billed revenue minus expenses.</small>
          </div>
          <figure className={styles.financeChart}>
            <figcaption><strong>Revenue vs. expenses</strong><span>Weekly breakdown · PKR</span></figcaption>
            <div className={styles.chartBody}>
              <div className={styles.chartScale} aria-hidden="true"><span>15k</span><span>10k</span><span>5k</span><span>0</span></div>
              <ol className={styles.chartBars}>
                {financeWeeks.map(([sales, costs], index) => <li key={index}><div className={styles.barPair} role="img" aria-label={`Week ${index + 1}: revenue ${pkr(sales)}, expenses ${pkr(costs)}`}><span style={{height: `${sales / 150}%`}}/><span style={{height: `${costs / 150}%`}}/></div><span>W{index + 1}</span></li>)}
              </ol>
            </div>
            <div className={styles.chartLegend}><span>Revenue</span><span>Expenses</span></div>
          </figure>
        </div>
        <p className={styles.financeNote}>Illustrative figures only. Actual reports are private to the admin workspace.</p>
      </div>
    </section>
  );
}


function WaterHeroArt() {
  return (
    <figure className={styles.waterArt}>
      <svg viewBox="0 0 620 470" role="img" aria-labelledby="water-art-title">
        <title id="water-art-title">A 12-litre and a 19-litre water can surrounded by flowing water</title>
        <defs>
          <linearGradient id="can-glass" x1="0" x2="1">
            <stop stopColor="#95ecff" stopOpacity=".92"/><stop offset=".32" stopColor="#d7f9ff" stopOpacity=".57"/><stop offset=".68" stopColor="#50c5f6" stopOpacity=".8"/><stop offset="1" stopColor="#0e70c7" stopOpacity=".97"/>
          </linearGradient>
          <linearGradient id="can-water" x2="0" y2="1">
            <stop stopColor="#62dcfe"/><stop offset="1" stopColor="#096fc4"/>
          </linearGradient>
          <linearGradient id="can-band" x2="1" y2="0">
            <stop stopColor="#054496"/><stop offset=".51" stopColor="#0e69cd"/><stop offset="1" stopColor="#063a82"/>
          </linearGradient>
          <linearGradient id="hero-water" x1="0" x2="1" y1=".4" y2=".6">
            <stop stopColor="#47d9ff" stopOpacity="0"/><stop offset=".32" stopColor="#45dfff" stopOpacity=".85"/><stop offset=".72" stopColor="#a6f4ff" stopOpacity=".9"/><stop offset="1" stopColor="#59dafe" stopOpacity="0"/>
          </linearGradient>
          <path id="can-body" d="M62 36h42v21c0 7 4 11 12 15l24 13c12 7 19 19 19 33v172c0 19-13 34-34 34H41c-21 0-34-15-34-34V118c0-14 7-26 19-33l24-13c8-4 12-8 12-15Z"/>
          <clipPath id="can-clip"><use href="#can-body"/></clipPath>
          <g id="can-shell">
            <use href="#can-body" fill="url(#can-glass)" stroke="#b7f4ff" strokeWidth="2"/>
            <g clipPath="url(#can-clip)">
              <path className={styles.canSurface} d="M-100 123Q-68 108-35 123T30 123T95 123T160 123T225 123T290 123V337H-100Z" fill="url(#can-water)" opacity=".82"/>
              <path d="M16 116Q83 130 151 116M12 141Q83 156 154 141M13 252Q83 268 153 252M13 275Q83 292 153 275M20 299Q83 313 145 299" fill="none" stroke="#a7eeff" opacity=".57" strokeWidth="3"/>
              <path d="M32 105Q22 112 22 129v148M135 112v166" fill="none" stroke="#d4faff" opacity=".46" strokeWidth="5" strokeLinecap="round"/>
              <path d="M6 165Q83 178 159 165v59q-76 13-153 0Z" fill="url(#can-band)"/>
              <path d="M7 171Q83 183 159 171M7 219Q83 232 159 219" fill="none" stroke="#58d9fa" opacity=".8"/>
            </g>
            <rect x="57" y="25" width="52" height="17" rx="4" fill="#083e84" stroke="#68cce9"/>
            <rect x="62" y="20" width="42" height="10" rx="4" fill="#5adfff"/>
            <path d="M68 30v8m8-8v8m8-8v8m8-8v8m8-8v8" stroke="#55aee3" opacity=".7"/>
          </g>
        </defs>
        <ellipse cx="350" cy="404" rx="216" ry="29" fill="#053e8e" opacity=".3"/>
        <g className={styles.waveBack}>
          <path d="M-64 274C44 357 149 341 231 266S393 116 516 168s110 64 171 25" fill="none" stroke="url(#hero-water)" strokeWidth="37" strokeLinecap="round" opacity=".65"/>
          <path d="M-40 279C30 307 151 330 233 253S405 119 513 160s119 52 175 17" fill="none" stroke="#a0efff" strokeWidth="2" opacity=".75"/>
        </g>
        <g transform="translate(315 21) scale(1.13)"><g className={styles.floatLarge}><use href="#can-shell"/><text x="83" y="209" textAnchor="middle" fill="white" fontSize="34" fontWeight="800">19L</text></g></g>
        <g transform="translate(148 124) scale(.86)"><g className={styles.floatSmall}><use href="#can-shell"/><text x="83" y="209" textAnchor="middle" fill="white" fontSize="34" fontWeight="800">12L</text></g></g>
        <g className={styles.waveFront}>
          <path d="M-65 413C11 390 66 365 143 384s128 50 222 17 128-64 191-73 87-1 133 26" fill="none" stroke="url(#hero-water)" strokeWidth="24" strokeLinecap="round"/>
          <path d="M-30 413C59 376 86 369 149 387s126 43 214 12 149-71 220-72" fill="none" stroke="#c6f9ff" strokeWidth="2" opacity=".9"/>
          <path d="M120 423q70-4 112 3t88 5m40-10q60-9 94-27m-398-14q-38 8-76 23" fill="none" stroke="#70eaff" strokeWidth="3" strokeLinecap="round" opacity=".75"/>
        </g>
        <g className={styles.droplets} fill="#b9f6ff"><circle cx="104" cy="266" r="6"/><circle cx="140" cy="212" r="3"/><circle cx="499" cy="114" r="6"/><circle cx="549" cy="226" r="4"/><circle cx="498" cy="292" r="3"/><circle cx="93" cy="352" r="4"/><circle cx="567" cy="281" r="3"/></g>
      </svg>
    </figure>
  );
}


export default function LandingPage() {
  return (
    <div className={styles.site}>
      <a className={styles.skip} href="#content">Skip to content</a>
      <header className={styles.header}>
        <div className={styles.nav}>
          <Link href="/" className={styles.brand}><span className={styles.brandMark}><Icon name="drop" size={24} /></span><span className={styles.brandName}>Smart Water Management System</span></Link>
          <nav aria-label="Main navigation" className={styles.navLinks}><a href="#features">Operations</a><a href="#financials">Financials</a><a href="#workflow">Workflow</a></nav>
          <AdminLink outlined />
        </div>
      </header>

      <main id="content">
        <section className={styles.hero} aria-labelledby="main-title">
          <div className={styles.heroInner}>
            <div className={styles.heroGlass}>
              <p className={styles.eyebrow}><span /> WATER DELIVERY OPERATIONS</p>
              <h1 id="main-title">Smart Water <em>Management System</em></h1>
              <p className={styles.intro}>One workspace for water delivery businesses. Plan routes, track 12L and 19L can stock, and manage pickups, payments, and profit.</p>
              <div className={styles.heroActions}><AdminLink/><a className={styles.secondary} href="#features">Explore the workspace <Icon name="arrow" size={17}/></a></div>
              <p className={styles.privateNote}><Icon name="shield" size={15}/> Business records are visible only after admin sign-in.</p>
            </div>
            <WaterSplash />
          </div>
        </section>

        <section className={`${styles.section} ${styles.operations}`} id="features" aria-labelledby="features-title">
          <div className={styles.opsHead}>
            <p className={styles.sectionEyebrow}>From order to handover</p>
            <h2 id="features-title">One workspace for your whole water operation.</h2>
            <p className={styles.sectionIntro}>Keep orders, drivers, can movements and accounts in the same place, from the morning dispatch to the last collection.</p>
          </div>
          <div className={styles.features}>
            {features.map(([icon, title, description]) => <article key={title} className={styles.feature}><span className={styles.featureIcon}><Icon name={icon}/></span><h3>{title}</h3><p>{description}</p></article>)}
          </div>
          <div className={styles.dispatchSection}>
            <div><p className={styles.sectionEyebrow}>Inside the workspace</p><h2>Know what’s out, what’s back, and what’s next.</h2><p className={styles.sectionIntro}>See today’s jobs, what riders have delivered, and how many full cans are still at the warehouse.</p><a className={styles.secondary} href="#financials">See the numbers <Icon name="arrow" size={17}/></a></div>
            <Preview />
          </div>
        </section>
        <section id="can-sizes" className={`${styles.section} ${styles.canShelf}`} aria-labelledby="can-title">
          <div><p className={styles.sectionEyebrow}>Can inventory</p><h2 id="can-title">Two sizes. One clear stock count.</h2><p className={styles.sectionIntro}>Track full cans, empties, returns, and damaged stock separately for both sizes.</p></div>
          <WaterHeroArt />
        </section>
        <FinancePreview />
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
      <footer className={styles.footer}><span>Smart Water Management System</span><span>Deliveries, inventory, and payments</span></footer>
    </div>
  );
}
