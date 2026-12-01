import { CheckIcon, Cross1Icon } from "@radix-ui/react-icons";
import React, { useEffect, useRef, useState } from "react";

import { Button } from "../Button";
import styles from "./Form.module.css";
import { Input } from "./Input";

type FormProps = {
    initialValue: string;
    onSubmit: (value: string) => void;
    onCancel: () => void;
};

export const Form = (props: FormProps) => {
    const { initialValue, onSubmit, onCancel } = props;

    const [inputValue, setInputValue] = useState(initialValue);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        const input = formRef.current?.querySelector("input");
        if (!input) {
            return;
        }
        input.focus();
        const endOffset = input.value.length;
        input.setSelectionRange(endOffset, endOffset);
    }, []);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmedValue = inputValue.trim();
        if (trimmedValue.length === 0) {
            return;
        }
        onSubmit(trimmedValue);
    };

    const handleReset = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setInputValue(initialValue);
        onCancel();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
        if (event.key !== "Escape") {
            return;
        }
        event.preventDefault();
        setInputValue(initialValue);
        onCancel();
    };

    return (
        <form
            ref={formRef}
            className={styles.form}
            onSubmit={handleSubmit}
            onReset={handleReset}
            onKeyDown={handleKeyDown}
        >
            <Input value={inputValue} onValueChange={setInputValue} />
            <Button type="submit" variant="primary" size="sm" aria-label="Save">
                <CheckIcon aria-hidden="true" />
            </Button>
            <Button type="reset" variant="secondary" size="sm" aria-label="Cancel">
                <Cross1Icon aria-hidden="true" />
            </Button>
        </form>
    );
};
