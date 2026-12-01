import { PlusIcon } from "@radix-ui/react-icons";
import React from "react";

import { Button } from "./Button";
import styles from "./Header.module.css";

type HeaderProps = {
    children: React.ReactNode;
    onItemAdd: (label: string) => void;
};

export const Header = (props: HeaderProps) => {
    const { children } = props;

    return (
        <header className={styles.header}>
            <h1 className={styles.title}>{children}</h1>
            <Button variant="primary" size="md" shape="round" aria-label="Add todo item">
                <PlusIcon aria-hidden="true" />
            </Button>
        </header>
    );
};
