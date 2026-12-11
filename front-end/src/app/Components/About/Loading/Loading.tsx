import styles from "./Loading.module.scss";

export default function Loading() {
    return (
        <main className={styles.loading} aria-busy="true" aria-label="Loading">
            <section className={styles.heroSkeleton}>
                <div className={styles.container}>
                    <div className={styles.textCol}>
                        <div className={`${styles.bar} ${styles.sm}`} />
                        <div className={`${styles.bar} ${styles.lg}`} />
                        <div className={`${styles.bar} ${styles.md}`} />
                        <div className={`${styles.bar} ${styles.btn}`} />
                    </div>
                    <div className={styles.mediaBox} />
                </div>
            </section>
        </main>
    );
}
