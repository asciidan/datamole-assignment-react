import styles from "./Footer.module.css";

type FooterProps = {
    todoItems?: number;
    doneItems?: number;
};

export const Footer = (props: FooterProps) => {
    const { todoItems = 0, doneItems = 0 } = props;

    return (
        <footer className={styles.footer}>
            <span className={styles.counter}>
                Todo: <span className={styles.value}>{todoItems}</span>
            </span>
            <span className={styles.divider} aria-hidden="true" />
            <span className={styles.counter}>
                Done: <span className={styles.value}>{doneItems}</span>
            </span>
        </footer>
    );
};
