"use client";

import { useEffect, useRef } from "react";
import { buttonClass } from "@/components/ButtonLink";
import { PencilIcon, TrashIcon } from "@/components/Icons";
import {
  adminCardClass,
  adminRemoveButtonClass,
  adminRowButtonClass,
} from "@/components/admin-preview/adminStyles";

/**
 * A row's two actions, stacked beside it: each is an icon with its word and
 * at least 44px tall, so they are easy to hit on a phone. `label` names the
 * row for screen readers ("Edit Adult clinic, Tuesday 6–7 PM").
 */
export function RowActions({
  label,
  onEdit,
  onRemove,
}: {
  label: string;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex shrink-0 flex-col gap-2">
      <button type="button" onClick={onEdit} aria-label={`Edit ${label}`} className={adminRowButtonClass}>
        <PencilIcon />
        Edit
      </button>
      <button type="button" onClick={onRemove} aria-label={`Remove ${label}`} className={adminRowButtonClass}>
        <TrashIcon />
        Remove
      </button>
    </div>
  );
}

/**
 * Takes the row's place after a tap on Remove, so removing always takes a
 * second, deliberate tap. Focus starts on "Keep it", the safe answer.
 */
export function RemoveConfirm({
  question,
  detail,
  onConfirm,
  onCancel,
}: {
  question: string;
  detail: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    keep.current?.focus();
  }, []);
  return (
    <div role="group" aria-label={question} className={`${adminCardClass} ring-2 ring-slate-800`}>
      <p className="text-base font-semibold text-slate-800">{question}</p>
      <p className="mt-1 text-base text-ink-muted">{detail}</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onConfirm} className={adminRemoveButtonClass}>
          Remove
        </button>
        <button ref={keep} type="button" onClick={onCancel} className={buttonClass("quiet", "md", "flex-1")}>
          Keep it
        </button>
      </div>
    </div>
  );
}
