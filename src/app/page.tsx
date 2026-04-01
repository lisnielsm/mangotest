import Link from "next/link";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <h1 className={styles.title}>Mango Test</h1>
        <p className={styles.subtitle}>
          Two quick exercises exploring a dual-handle range slider: continuous
          (normal) and discrete (fixed).
        </p>
      </header>

      <ul className={styles.grid}>
        <li>
          <Link className={styles.card} href="/exercise1">
            <div className={styles.cardTitleRow}>
              <h2 className={styles.cardTitle}>Exercise 1</h2>
              <span className={styles.pill}>Normal</span>
            </div>
            <p className={styles.cardDesc}>
              Continuous axis. Drag handles or use keyboard to adjust.
            </p>
          </Link>
        </li>
        <li>
          <Link className={styles.card} href="/exercise2">
            <div className={styles.cardTitleRow}>
              <h2 className={styles.cardTitle}>Exercise 2</h2>
              <span className={styles.pill}>Fixed</span>
            </div>
            <p className={styles.cardDesc}>
              Discrete options. Snaps to values and prevents crossing.
            </p>
          </Link>
        </li>
      </ul>
    </main>
  );
}

