import { PlusIcon } from "@radix-ui/react-icons";
import React, { useEffect, useRef, useState } from "react";

import { Button } from "./Button";
import { Form } from "./form";
import styles from "./Header.module.css";

type HeaderProps = {
    children: React.ReactNode;
    onItemAdd: (label: string) => void;
};

export const Header = (props: HeaderProps) => {
    const { children, onItemAdd } = props;
    const [isAdding, setIsAdding] = useState(false);
    const wasAddingRef = useRef(false);
    const addButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (wasAddingRef.current && !isAdding) {
            addButtonRef.current?.focus();
        }
        wasAddingRef.current = isAdding;
    }, [isAdding]);

    const handleAddSubmit = (label: string) => {
        const trimmedLabel = label.trim();
        if (trimmedLabel.length === 0) {
            return;
        }
        onItemAdd(trimmedLabel);
        setIsAdding(false);
    };

    const handleCancel = () => {
        setIsAdding(false);
    };

    return (
        <header className={styles.header}>
            <h1 className={styles.title}>{children}</h1>
            {isAdding ? (
                <div className={styles.formWrapper}>
                    <Form initialValue="" onSubmit={handleAddSubmit} onCancel={handleCancel} />
                </div>
            ) : (
                <Button
                    ref={addButtonRef}
                    variant="primary"
                    size="md"
                    shape="round"
                    aria-label="Add todo item"
                    onClick={() => setIsAdding(true)}
                >
                    <PlusIcon aria-hidden="true" />
                </Button>
            )}
        </header>
    );
};
