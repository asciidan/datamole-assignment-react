import React from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";
export type ButtonShape = "default" | "round";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    shape?: ButtonShape;
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
    const {
        variant = "secondary",
        size = "md",
        shape = "default",
        type = "button",
        className,
        children,
        ...rest
    } = props;

    const classNames = [
        styles.button,
        styles[variant],
        styles[size],
        shape === "round" ? styles.round : undefined,
        className,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <button ref={ref} type={type} className={classNames} {...rest}>
            {children}
        </button>
    );
});
