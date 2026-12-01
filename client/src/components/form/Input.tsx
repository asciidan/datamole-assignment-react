import styles from "./Input.module.css";

type InputProps = {
    value: string;
    onValueChange: (value: string) => void;
};

export const Input = (props: InputProps) => {
    const { value, onValueChange } = props;

    return (
        <input
            type="text"
            className={styles.input}
            aria-label="Todo item label"
            placeholder="What needs to be done?"
            value={value}
            onChange={(e) => {
                onValueChange(e.currentTarget.value);
            }}
        />
    );
};
