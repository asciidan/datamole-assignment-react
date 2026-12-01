import { CheckIcon, Cross1Icon, Pencil1Icon, TrashIcon } from "@radix-ui/react-icons";
import React, { useEffect, useId, useRef, useState } from "react";

import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Form } from "./form";
import styles from "./ListItem.module.css";

export type LiteeItemProp = {
    label: string;
    isDone: boolean;
    onItemLabelEdit: (label: string) => void;
    onItemDoneToggle: (isDone: boolean) => void;
    onItemDelete: () => void;
};

export type ListItemProps = LiteeItemProp;

export const ListItem = (props: LiteeItemProp) => {
    const { label, isDone, onItemLabelEdit, onItemDoneToggle, onItemDelete } = props;
    const [isEditing, setIsEditing] = useState(false);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const wasEditingRef = useRef(false);
    const shouldRestoreDeleteFocusRef = useRef(false);
    const editButtonRef = useRef<HTMLButtonElement>(null);
    const deleteButtonRef = useRef<HTMLButtonElement>(null);
    const cancelDeleteButtonRef = useRef<HTMLButtonElement>(null);
    const checkboxId = useId();

    useEffect(() => {
        if (wasEditingRef.current && !isEditing) {
            editButtonRef.current?.focus();
        }
        wasEditingRef.current = isEditing;
    }, [isEditing]);

    useEffect(() => {
        if (isConfirmingDelete) {
            cancelDeleteButtonRef.current?.focus();
            return;
        }
        if (shouldRestoreDeleteFocusRef.current) {
            shouldRestoreDeleteFocusRef.current = false;
            deleteButtonRef.current?.focus();
        }
    }, [isConfirmingDelete]);

    const handleEditSubmit = (nextLabel: string) => {
        const trimmedLabel = nextLabel.trim();
        if (trimmedLabel.length === 0) {
            return;
        }
        onItemLabelEdit(trimmedLabel);
        setIsEditing(false);
    };

    const handleEditCancel = () => {
        setIsEditing(false);
    };

    const handleDeleteCancel = () => {
        if (isDeleting) {
            return;
        }
        shouldRestoreDeleteFocusRef.current = true;
        setIsConfirmingDelete(false);
    };

    const handleDeleteConfirm = () => {
        if (isDeleting) {
            return;
        }
        shouldRestoreDeleteFocusRef.current = false;
        setIsDeleting(true);
        onItemDelete();
    };

    const handleConfirmKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "Escape") {
            return;
        }
        event.preventDefault();
        handleDeleteCancel();
    };

    if (isEditing) {
        return (
            <div className={styles.item} data-done={isDone ? "true" : "false"}>
                <Form initialValue={label} onSubmit={handleEditSubmit} onCancel={handleEditCancel} />
            </div>
        );
    }

    if (isConfirmingDelete) {
        return (
            <div className={styles.item} data-done={isDone ? "true" : "false"}>
                <div className={styles.confirmDelete} onKeyDown={handleConfirmKeyDown}>
                    <span className={styles.confirmText}>Delete &quot;{label}&quot;?</span>
                    <Button
                        ref={cancelDeleteButtonRef}
                        variant="secondary"
                        size="sm"
                        disabled={isDeleting}
                        aria-label={`Cancel delete ${label}`}
                        onClick={handleDeleteCancel}
                    >
                        <Cross1Icon aria-hidden="true" />
                    </Button>
                    <Button
                        variant="danger"
                        size="sm"
                        disabled={isDeleting}
                        aria-label={`Confirm delete ${label}`}
                        onClick={handleDeleteConfirm}
                    >
                        <CheckIcon aria-hidden="true" />
                    </Button>
                </div>
            </div>
        );
    }

    const labelClassName = isDone ? `${styles.label} ${styles.labelDone}` : styles.label;

    return (
        <div className={styles.item} data-done={isDone ? "true" : "false"}>
            <Checkbox
                id={checkboxId}
                checked={isDone}
                onCheckedChange={(checked) => {
                    // Radix emits boolean | "indeterminate"; narrow to a strict boolean for domain toggles.
                    onItemDoneToggle(checked === true);
                }}
            />
            <label htmlFor={checkboxId} className={labelClassName}>
                {label}
            </label>
            <div className={styles.actions}>
                <Button
                    ref={editButtonRef}
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit ${label}`}
                    onClick={() => setIsEditing(true)}
                >
                    <Pencil1Icon aria-hidden="true" />
                </Button>
                <Button
                    ref={deleteButtonRef}
                    variant="ghost"
                    size="sm"
                    className={styles.deleteButton}
                    aria-label={`Delete ${label}`}
                    onClick={() => setIsConfirmingDelete(true)}
                >
                    <TrashIcon aria-hidden="true" />
                </Button>
            </div>
        </div>
    );
};
