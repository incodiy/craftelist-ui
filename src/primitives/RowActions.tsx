"use client";

import { Eye, History, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export interface RowOverflowItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  title?: string;
  onSelect: () => void;
}

export interface RowActionsProps {
  primaryAction?: ReactNode;
  onView?: () => void;
  viewLabel?: string;
  onHistory?: () => void;
  historyLabel?: string;
  onEdit?: () => void;
  editLabel?: string;
  editDisabled?: boolean;
  editDisabledReason?: string;
  onDelete?: () => void;
  deleteLabel?: string;
  deleteDisabled?: boolean;
  deleteDisabledReason?: string;
  overflowItems?: RowOverflowItem[];
}

export function RowActions({
  primaryAction,
  onView,
  viewLabel = "Lihat detail",
  onHistory,
  historyLabel = "Riwayat perubahan & pembayaran",
  onEdit,
  editLabel = "Edit",
  editDisabled = false,
  editDisabledReason,
  onDelete,
  deleteLabel = "Hapus",
  deleteDisabled = false,
  deleteDisabledReason,
  overflowItems = [],
}: RowActionsProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const iconBtnClass =
    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:border-[var(--primary)]/50 hover:bg-[var(--surface-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-nowrap items-center justify-end gap-1.5">
      {primaryAction ? <div className="shrink-0">{primaryAction}</div> : null}

      {onView ? (
        <button
          type="button"
          onClick={onView}
          title={viewLabel}
          aria-label={viewLabel}
          className={iconBtnClass}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {onHistory ? (
        <button
          type="button"
          onClick={onHistory}
          title={historyLabel}
          aria-label={historyLabel}
          className={iconBtnClass}
        >
          <History className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          disabled={editDisabled}
          title={editDisabled && editDisabledReason ? editDisabledReason : editLabel}
          aria-label={editDisabled && editDisabledReason ? editDisabledReason : editLabel}
          className={iconBtnClass}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {onDelete ? (
        <button
          type="button"
          onClick={onDelete}
          disabled={deleteDisabled}
          title={deleteDisabled && deleteDisabledReason ? deleteDisabledReason : deleteLabel}
          aria-label={deleteDisabled && deleteDisabledReason ? deleteDisabledReason : deleteLabel}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--danger)]/35 bg-[var(--danger-bg)]/50 text-[var(--danger-fg)] transition hover:border-[var(--danger)]/60 hover:bg-[var(--danger-bg)] focus:outline-none focus:ring-2 focus:ring-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {overflowItems.length > 0 ? (
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label="Aksi lainnya"
            title="Aksi lainnya"
            className={iconBtnClass}
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>

          {open ? (
            <div
              role="menu"
              className="absolute right-0 z-40 mt-1.5 w-44 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[0_12px_32px_rgba(35,23,18,0.16)]"
            >
              {overflowItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  title={item.title}
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    item.danger
                      ? "text-[var(--danger-fg)] hover:bg-[var(--danger-bg)]"
                      : "text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                  }`}
                >
                  {item.icon ? <span className="shrink-0" aria-hidden="true">{item.icon}</span> : null}
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
