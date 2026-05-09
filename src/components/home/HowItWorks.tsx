import styles from './HowItWorks.module.css'

const STEPS = [
  {
    step: '1',
    title: 'Create a free account',
    desc: 'Sign up in seconds. No credit card, no commitment. Get 50 AI uses per day immediately.',
    icon: '👤',
  },
  {
    step: '2',
    title: 'Pick any tool',
    desc: 'Browse AI tools and utility tools. Each one is built for a specific job — fast and focused.',
    icon: '🛠️',
  },
  {
    step: '3',
    title: 'Get instant results',
    desc: 'Paste your input, hit run. Results in seconds. Copy, use, move on.',
    icon: '⚡',
  },
]

export default function HowItWorks() {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 className={styles.title}>Simple as it gets</h2>
          <p className={styles.subtitle}>No learning curve. Up and running in under a minute.</p>
        </div>

        <div className={styles.grid}>
          {STEPS.map(({ step, title, desc, icon }, i) => (
            <div key={step} className={styles.step}>
              {i < STEPS.length - 1 && <div className={styles.connector} />}
              <div className={styles.iconBox}>{icon}</div>
              <div className={styles.stepNumber}>{step}</div>
              <p className={styles.stepTitle}>{title}</p>
              <p className={styles.stepDesc}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}