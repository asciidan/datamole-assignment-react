import styles from "./Footer.module.css";

type FooterProps = {
    todoItems?: number;
    doneItems?: number;
};

export const Footer = (props: FooterProps) => {
    const { todoItems = 0, doneItems = 0 } = props;

    return (
        <footer className={styles.footer}>
            <span className={`${styles.counter} ${styles.counterTodo}`}>Todo: {todoItems}</span>
            <span className={`${styles.counter} ${styles.counterDone}`}>Done: {doneItems}</span>
        </footer>
    );
};
