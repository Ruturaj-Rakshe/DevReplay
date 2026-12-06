"use client";

import { ArrowUpRight } from "lucide-react";
import { TransitionLink as Link } from "@/components/ui/page-transition";
import { useState } from "react";
import { cn } from "@/lib/utils";
import "./skiper52.css";

export type Skiper52Item = {
  id: number;
  href: string;
  title: string;
  description: string;
  dateTime: string;
  dateLabel: string;
  status: string;
};

function HoverExpand_001({ items }: { items: Skiper52Item[] }) {
  const [selected, setSelected] = useState(items[0]?.id);
  const active = items.some(({ id }) => id === selected) ? selected : items[0]?.id;

  return (
    <ul className="skiper52-row">
      {items.map((item) => {
        const expanded = item.id === active;

        return (
          <li
            key={item.id}
            className="skiper52-card"
            data-expanded={expanded}
            data-tone={item.id % 4}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setSelected(item.id);
            }}
          >
            <Link
              href={item.href}
              className="skiper52-link"
              aria-label={item.title}
              title={item.title}
              onFocus={() => setSelected(item.id)}
            >
              <div className="skiper52-content">
                <div className="skiper52-heading">
                  <h3>{item.title}</h3>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </div>
                <div className="skiper52-preview">
                  <p>{item.description}</p>
                  <div className="skiper52-meta">
                    <span>{item.status}</span>
                    <time dateTime={item.dateTime}>{item.dateLabel}</time>
                  </div>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function Skiper52({ items, className }: { items: Skiper52Item[]; className?: string }) {
  const rows = [];
  for (let start = 0; start < items.length; start += 3) {
    const row = items.slice(start, start + 3);
    rows.push(<HoverExpand_001 key={row[0].id} items={row} />);
  }

  return (
    <div className={cn("skiper52", className)} tabIndex={0} role="region" aria-label="Saved sessions">
      {rows}
    </div>
  );
}

/**
 * Skiper 52 HoverExpand_001 — React + Framer Motion
 * Illustrations by AarzooAly - https://x.com/AarzooAly
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 * - No attribution required with Skiper UI Pro.
 *
 * Feedback and contributions are welcome.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.me
 * Twitter: https://x.com/gxuri__
 */
