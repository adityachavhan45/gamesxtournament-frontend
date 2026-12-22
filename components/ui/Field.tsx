"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Check, ChevronDown, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/format";

const controlBase =
  "w-full min-w-0 rounded-lg border bg-surface-2 px-3 text-base text-fg sm:text-sm placeholder:text-muted/70 transition focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 disabled:opacity-60";

interface FieldShellProps {
  id: string;
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

function FieldShell({ id, label, error, hint, required, children, className }: FieldShellProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
          {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string, hint?: ReactNode) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

interface InputProps extends ComponentProps<"input"> {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  containerClassName?: string;
  /** Icon inside the field, on the left. */
  leading?: ReactNode;
  /** Fixed text shown before the value in its own box, e.g. a URL path like "/games/". Any width. */
  addon?: ReactNode;
  /** Suggested values shown in a dropdown while typing (free text is still allowed). Replaces <datalist>. */
  suggestions?: string[];
}

export function Input({ label, error, hint, containerClassName, className, id, type, required, leading, addon, suggestions, ref, onKeyDown, onFocus, onInput, ...rest }: InputProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const listId = `${fieldId}-suggestions`;
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const hasSuggestions = !!suggestions && suggestions.length > 0;
  const q = query.trim().toLowerCase();
  const exact = suggestions?.some((x) => x.toLowerCase() === q);
  const matches = !suggestions ? [] : !q || exact ? suggestions : suggestions.filter((x) => x.toLowerCase().includes(q));
  const listOpen = open && hasSuggestions && matches.length > 0;
  const pos = useFloatingList(listOpen, inputRef, listRef, () => setOpen(false));

  // Pages stay mounted (Activity): close the list when this field is hidden or unmounted.
  useLayoutEffect(() => () => setOpen(false), []);
  useLayoutEffect(() => {
    if (!listOpen || active < 0) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [listOpen, active, pos]);

  const attachInput = useCallback(
    (el: HTMLInputElement | null) => {
      inputRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  function pick(v: string) {
    const el = inputRef.current;
    setOpen(false);
    setActive(-1);
    if (!el) return;
    // Native setter + input event so React / react-hook-form see the change like typing.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    setQuery(v);
    el.focus();
  }

  function suggestionKeys(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!hasSuggestions) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!listOpen) {
        setOpen(true);
        setActive(0);
        return;
      }
      setActive((i) => (e.key === "ArrowDown" ? Math.min(i + 1, matches.length - 1) : Math.max(i - 1, 0)));
    } else if (e.key === "Enter" && listOpen && active >= 0) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === "Escape" && listOpen) {
      e.preventDefault();
      e.stopPropagation(); // don't also close a surrounding dialog
      setOpen(false);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <div className={cn("relative", addon != null && "flex min-w-0")}>
        {addon && (
          <span
            className={cn(
              "flex h-10 max-w-[45%] shrink-0 items-center truncate rounded-l-lg border border-r-0 bg-surface px-3 text-sm text-muted select-none",
              error ? "border-danger" : "border-border",
            )}
          >
            {addon}
          </span>
        )}
        {leading && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted">{leading}</span>
        )}
        <input
          {...rest}
          ref={attachInput}
          id={fieldId}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(fieldId, error, hint)}
          required={required}
          {...(hasSuggestions
            ? {
                role: "combobox",
                autoComplete: "off",
                "aria-autocomplete": "list" as const,
                "aria-expanded": listOpen,
                "aria-controls": listId,
                "aria-activedescendant": listOpen && active >= 0 ? `${listId}-${active}` : undefined,
              }
            : {})}
          onFocus={(e) => {
            setQuery(e.currentTarget.value);
            if (hasSuggestions) setOpen(true);
            onFocus?.(e);
          }}
          onInput={(e) => {
            setQuery(e.currentTarget.value);
            setActive(-1);
            if (hasSuggestions) setOpen(true);
            onInput?.(e);
          }}
          onKeyDown={(e) => {
            suggestionKeys(e);
            onKeyDown?.(e);
          }}
          className={cn(
            controlBase,
            "h-10",
            error ? "border-danger" : "border-border",
            isPassword && "pr-10",
            leading ? "pl-10" : undefined,
            addon != null && "rounded-l-none",
            className,
          )}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted hover:text-fg"
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
        {listOpen && (
          <ul ref={listRef} id={listId} role="listbox" popover="manual" aria-labelledby={fieldId} tabIndex={-1} style={listStyle(pos)} className={listClass}>
            {matches.map((m, i) => (
              <li
                key={m}
                id={`${listId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => active !== i && setActive(i)}
                onPointerDown={(e) => e.preventDefault() /* keep focus in the input */}
                onClick={() => pick(m)}
                className={optionClass(i === active, m.toLowerCase() === q)}
              >
                <span className="min-w-0 break-words">{m}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </FieldShell>
  );
}

interface TextareaProps extends ComponentProps<"textarea"> {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  containerClassName?: string;
}

export function Textarea({ label, error, hint, containerClassName, className, id, required, rows = 4, ...rest }: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        required={required}
        className={cn(controlBase, "py-2", error ? "border-danger" : "border-border", className)}
        {...rest}
      />
    </FieldShell>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends ComponentProps<"select"> {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  options: SelectOption[];
  placeholder?: string;
  containerClassName?: string;
}

const LIST_GAP = 4;
const EDGE = 8;
const MAX_LIST_HEIGHT = 288;

type ListPos = { top: number; left: number; width: number; maxHeight: number };

/** Places the list under the trigger (or above it when there is more room there), always inside the viewport. */
function placeList(trigger: HTMLElement): ListPos {
  const r = trigger.getBoundingClientRect();
  const vv = typeof window !== "undefined" ? window.visualViewport : null;
  const vw = vv?.width ?? window.innerWidth;
  const vh = vv?.height ?? window.innerHeight;
  const width = Math.min(Math.max(r.width, 160), vw - EDGE * 2);
  const left = Math.min(Math.max(r.left, EDGE), vw - width - EDGE);
  const below = vh - r.bottom - LIST_GAP - EDGE;
  const above = r.top - LIST_GAP - EDGE;
  if (below >= Math.min(MAX_LIST_HEIGHT, 160) || below >= above) {
    return { top: r.bottom + LIST_GAP, left, width, maxHeight: Math.max(Math.min(MAX_LIST_HEIGHT, below), 80) };
  }
  const maxHeight = Math.min(MAX_LIST_HEIGHT, above);
  return { top: Math.max(r.top - LIST_GAP - maxHeight, EDGE), left, width, maxHeight };
}

/**
 * While `open`: shows `list` in the top layer (popover, so it also sits above modal dialogs), keeps it placed by
 * `anchor` inside the viewport on scroll/resize, and calls `onOutside` for a press outside both.
 */
function useFloatingList(open: boolean, anchorRef: React.RefObject<HTMLElement | null>, listRef: React.RefObject<HTMLElement | null>, onOutside: () => void) {
  const [pos, setPos] = useState<ListPos | null>(null);
  const outside = useRef(onOutside);
  useLayoutEffect(() => {
    outside.current = onOutside;
  });
  useLayoutEffect(() => {
    const list = listRef.current;
    const anchor = anchorRef.current;
    if (!open || !list || !anchor) return;
    const update = () => setPos(placeList(anchor));
    update();
    if (typeof list.showPopover === "function" && !list.matches(":popover-open")) list.showPopover();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!list.contains(t) && !anchor.contains(t)) outside.current();
    };
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      document.removeEventListener("pointerdown", onDown, true);
      if (typeof list.hidePopover === "function" && list.matches(":popover-open")) list.hidePopover();
    };
  }, [open, anchorRef, listRef]);
  return pos;
}

const listClass = "fixed inset-auto z-[100] m-0 overflow-y-auto overscroll-contain rounded-lg border border-border bg-surface p-1 text-fg shadow-2xl shadow-black/60";
const listStyle = (pos: ListPos | null) => (pos ? { top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight } : { visibility: "hidden" as const });
const optionClass = (active: boolean, selected = false) =>
  cn(
    "flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-base sm:min-h-9 sm:text-sm",
    active ? "bg-surface-2 text-fg" : "text-fg/85",
    selected && "font-medium text-primary",
  );

/**
 * Dropdown that looks and behaves the same on phones, tablets and desktops: the option list is drawn by the page
 * (not the browser), sized to the field and kept inside the screen. It opens in the top layer (popover), so it also
 * sits above modal dialogs. A hidden native <select> keeps the value, so react-hook-form `register`,
 * `value`/`onChange` and form submission work exactly as with a plain <select>.
 */
export function Select({ label, error, hint, options, placeholder, containerClassName, className, id, required, disabled, ref, onChange, ...rest }: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const listId = `${fieldId}-list`;
  const nativeRef = useRef<HTMLSelectElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [domValue, setValue] = useState<string>("");
  // Controlled use (`value` prop) wins; otherwise show what the native select holds (register / defaultValue).
  const value = rest.value !== undefined && rest.value !== null ? String(rest.value) : domValue;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef({ text: "", at: 0 });

  const items: SelectOption[] = placeholder !== undefined ? [{ value: "", label: placeholder }, ...options] : options;
  const selectedIndex = items.findIndex((o) => o.value === value);
  const shown = selectedIndex >= 0 ? items[selectedIndex] : items[0];
  const isPlaceholder = placeholder !== undefined && (shown?.value ?? "") === "";

  // Mirror every value change of the native select (user pick, React `value` prop, react-hook-form reset/setValue).
  const attachNative = useCallback(
    (el: HTMLSelectElement | null) => {
      nativeRef.current = el;
      if (el) {
        const proto = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!;
        Object.defineProperty(el, "value", {
          configurable: true,
          get: () => proto.get!.call(el),
          set: (v: string) => {
            proto.set!.call(el, v);
            setValue(proto.get!.call(el));
          },
        });
        // react-hook-form focuses the first invalid field: send that focus to the visible button.
        el.focus = () => triggerRef.current?.focus();
        setValue(el.value);
      }
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  // Options can arrive after mount (e.g. games loading): re-read what the select now holds.
  useLayoutEffect(() => {
    if (nativeRef.current) setValue(nativeRef.current.value);
  }, [options, placeholder]);

  const close = useCallback((focusTrigger = false) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }, []);

  // Pages stay mounted (Activity): close the list when this field is hidden or unmounted.
  useLayoutEffect(() => () => setOpen(false), []);

  const pos = useFloatingList(open, triggerRef, listRef, close);

  // Keep the highlighted option visible.
  useLayoutEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, pos]);

  function openList() {
    if (disabled) return;
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function choose(index: number) {
    const opt = items[index];
    const el = nativeRef.current;
    close(true);
    if (!opt || !el || opt.value === el.value) return;
    el.value = opt.value;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function typeahead(key: string) {
    const now = Date.now();
    const t = typed.current;
    t.text = now - t.at > 700 ? key.toLowerCase() : t.text + key.toLowerCase();
    t.at = now;
    const from = open ? active : selectedIndex;
    const order = [...items.keys()].map((i) => (i + Math.max(from, 0) + (t.text.length === 1 ? 1 : 0)) % items.length);
    const hit = order.find((i) => items[i].label.toLowerCase().startsWith(t.text));
    if (hit === undefined) return;
    if (open) setActive(hit);
    else choose(hit);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    const last = items.length - 1;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp":
        e.preventDefault();
        if (!open) return openList();
        setActive((i) => (e.key === "ArrowDown" ? Math.min(i + 1, last) : Math.max(i - 1, 0)));
        return;
      case "Home":
      case "End":
        if (!open) return;
        e.preventDefault();
        setActive(e.key === "Home" ? 0 : last);
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!open) return openList();
        if (e.key === " " && typed.current.text && Date.now() - typed.current.at < 700) return typeahead(" ");
        return choose(active);
      case "Escape":
        if (open) {
          e.preventDefault();
          e.stopPropagation(); // don't also close a surrounding dialog
          close(true);
        }
        return;
      case "Tab":
        if (open) close();
        return;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeahead(e.key);
    }
  }

  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <div className="relative">
        <select
          {...rest}
          ref={attachNative}
          id={`${fieldId}-native`}
          disabled={disabled}
          onChange={onChange}
          tabIndex={-1}
          aria-hidden
          className="sr-only"
        >
          {items.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button
          ref={triggerRef}
          id={fieldId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          aria-invalid={!!error || undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy(fieldId, error, hint)}
          aria-label={rest["aria-label"]}
          disabled={disabled}
          onClick={() => (open ? close() : openList())}
          onKeyDown={onKeyDown}
          className={cn(
            controlBase,
            "flex h-10 items-center pr-9 text-left disabled:cursor-not-allowed",
            open && "border-primary/60 ring-2 ring-primary/20",
            error ? "border-danger" : !open && "border-border",
            className,
          )}
        >
          <span className={cn("block truncate", isPlaceholder && "text-fg/90")}>{shown?.label ?? ""}</span>
        </button>
        <ChevronDown className={cn("pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted transition-transform", open && "rotate-180")} aria-hidden />
        {open && (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            popover="manual"
            aria-labelledby={fieldId}
            tabIndex={-1}
            style={listStyle(pos)}
            className={listClass}
          >
            {items.map((o, i) => {
              const selected = i === selectedIndex;
              return (
                <li
                  key={o.value}
                  id={`${listId}-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={selected}
                  onPointerMove={() => active !== i && setActive(i)}
                  onClick={() => choose(i)}
                  className={optionClass(i === active, selected)}
                >
                  <span className="min-w-0 break-words">{o.label}</span>
                  {selected && <Check className="size-4 shrink-0" aria-hidden />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </FieldShell>
  );
}

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  label: ReactNode;
  error?: string;
}

export function Checkbox({ label, error, id, className, ...rest }: CheckboxProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-start gap-2.5">
        <input
          id={fieldId}
          type="checkbox"
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-border bg-surface-2 accent-primary"
          {...rest}
        />
        <label htmlFor={fieldId} className="cursor-pointer text-sm text-fg/90">
          {label}
        </label>
      </div>
      {error && (
        <p id={`${fieldId}-error`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
