"use client";

import { Children, cloneElement, createContext, isValidElement, useContext, type ComponentProps, type ReactElement } from "react";
import { cn } from "@/lib/format";

/**
 * Responsive table.
 * - Default: horizontally scrollable on small screens.
 * - `labels` given: on phones (< md) every row becomes a card and each cell
 *   shows its column label (labels[i] for the i-th cell of a row).
 */
const StackedContext = createContext<string[] | null>(null);

interface TableProps extends ComponentProps<"table"> {
  caption?: string;
  /** Column labels; enables the stacked card layout on phones. */
  labels?: string[];
}

export function Table({ className, caption, labels, children, ...rest }: TableProps) {
  const stacked = !!labels;
  return (
    <StackedContext.Provider value={labels ?? null}>
      <div className={cn("overflow-x-auto rounded-xl border border-border", stacked && "max-md:overflow-visible max-md:rounded-none max-md:border-0")}>
        <table className={cn("w-full border-collapse text-left text-sm md:min-w-max", !stacked && "min-w-max", stacked && "max-md:block", className)} {...rest}>
          {caption && <caption className="sr-only">{caption}</caption>}
          {children}
        </table>
      </div>
    </StackedContext.Provider>
  );
}

export function THead({ className, ...rest }: ComponentProps<"thead">) {
  const stacked = !!useContext(StackedContext);
  return <thead className={cn("bg-surface text-xs font-medium text-muted", stacked && "max-md:sr-only", className)} {...rest} />;
}

export function TBody({ className, ...rest }: ComponentProps<"tbody">) {
  const stacked = !!useContext(StackedContext);
  return <tbody className={cn("divide-y divide-border bg-surface", stacked && "max-md:block max-md:space-y-3 max-md:divide-y-0 max-md:bg-transparent", className)} {...rest} />;
}

export function TR({ className, children, ...rest }: ComponentProps<"tr">) {
  const labels = useContext(StackedContext);
  let i = 0;
  const cells = labels
    ? Children.map(children, (child) => {
        if (!isValidElement(child)) return child;
        const label = labels[i++];
        return cloneElement(child as ReactElement<{ "data-label"?: string }>, { "data-label": label });
      })
    : children;
  return (
    <tr
      className={cn(
        "transition hover:bg-surface-2/50",
        labels && "max-md:block max-md:rounded-xl max-md:border max-md:border-border max-md:bg-surface max-md:px-3 max-md:py-2",
        className,
      )}
      {...rest}
    >
      {cells}
    </tr>
  );
}

export function TH({ className, ...rest }: ComponentProps<"th">) {
  return <th scope="col" className={cn("px-4 py-3 font-semibold", className)} {...rest} />;
}

export function TD({ className, ...rest }: ComponentProps<"td">) {
  const stacked = !!useContext(StackedContext);
  return (
    <td
      className={cn(
        "px-4 py-3 align-middle",
        stacked &&
          "max-md:flex max-md:min-h-10 max-md:items-center max-md:justify-between max-md:gap-4 max-md:px-0 max-md:py-1.5 max-md:text-right max-md:before:shrink-0 max-md:before:text-left max-md:before:text-xs max-md:before:font-medium max-md:before:text-muted max-md:before:content-[attr(data-label)] max-md:[&+td]:border-t max-md:[&+td]:border-border/60 max-md:[overflow-wrap:anywhere]",
        className,
      )}
      {...rest}
    />
  );
}
