"use client";

import { useDialKit } from "dialkit";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import React, {
  type ComponentPropsWithoutRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

const INPUT_TYPE_OPTIONS = [
  { value: "text", label: "Text" },
  { value: "password", label: "Password" },
];

const inputWrapperClassName = cn(
  "bg-muted2 has-[:focus-visible]:outline-muted3 relative w-full max-w-[420px] rounded-2xl p-4",
  "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
);

const inputClassName =
  "w-full bg-transparent outline-none placeholder:text-foreground/40";

type InputFieldProps = ComponentPropsWithoutRef<"input"> & {
  wrapperClassName?: string;
};

type SmoothInputType = "text" | "password";

type SmoothInputProps = Omit<InputFieldProps, "type"> & {
  type?: SmoothInputType;
};

const Input = ({ className, wrapperClassName, ...props }: InputFieldProps) => {
  return (
    <div className={cn(inputWrapperClassName, wrapperClassName)}>
      <input className={cn(inputClassName, className)} {...props} />
    </div>
  );
};

function passwordCharacter() {
  return /firefox|fxios/i.test(navigator.userAgent) ? "\u25CF" : "\u2022";
}

const caretSpring = { stiffness: 500, damping: 30, mass: 0.5 };

const SmoothInput = ({
  className,
  wrapperClassName,
  value,
  defaultValue,
  onChange,
  onBlur,
  type = "text",
  placeholder,
  style,
  ...props
}: SmoothInputProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const caretX = useMotionValue(0);
  const caretOpacity = useMotionValue(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const isControlled = value !== undefined;

  const params = useDialKit(
    "Smooth Input",
    {
      inputType: {
        type: "select",
        options: INPUT_TYPE_OPTIONS,
        default: type,
      },
      placeholder: {
        type: "text",
        default: placeholder ?? "smooth input",
        placeholder: "Empty state text…",
      },
      fontSize: [24, 12, 48, 2],
      spring: {
        type: "spring",
        stiffness: 500,
        damping: 30,
        mass: 0.5,
      },
      clear: { type: "action", label: "Clear value" },
    },
    {
      onAction: (path) => {
        if (path !== "clear") return;

        if (!isControlled) {
          setInternalValue("");
        }

        onChange?.({
          target: { value: "" },
          currentTarget: { value: "" },
        } as React.ChangeEvent<HTMLInputElement>);
        caretOpacity.set(0);
      },
    },
  );

  const springCaretX = useSpring(
    caretX,
    prefersReducedMotion
      ? { stiffness: 10000, damping: 100, mass: 0.1 }
      : params.spring,
  );

  const inputValue = isControlled ? String(value) : internalValue;
  const activeType = params.inputType as SmoothInputType;
  const displayPlaceholder = params.placeholder || placeholder || "smooth input";

  const syncMeasureSpan = () => {
    const input = inputRef.current;
    const measureSpan = measureRef.current;
    if (!input || !measureSpan) return;

    const styles = window.getComputedStyle(input);
    const isPassword = input.type === "password";

    let fontSize = styles.fontSize;
    if (
      passwordCharacter() === "\u2022" &&
      isPassword &&
      !navigator.userAgent.match(/chrome|chromium|crios/i)
    ) {
      fontSize = `${parseFloat(fontSize) + 6.25}px`;
    }

    measureSpan.style.font = `${styles.fontStyle} ${styles.fontWeight} ${fontSize} ${styles.fontFamily}`;
    measureSpan.style.letterSpacing = styles.letterSpacing;
    measureSpan.style.fontFeatureSettings = styles.fontFeatureSettings;
    measureSpan.style.fontVariationSettings = styles.fontVariationSettings;
  };

  const measurePrefixWidth = (text: string) => {
    const input = inputRef.current;
    const measureSpan = measureRef.current;
    if (!input || !measureSpan) return null;

    syncMeasureSpan();
    measureSpan.textContent = text;

    const paddingLeft =
      parseFloat(window.getComputedStyle(input).paddingLeft) || 0;

    return text.length > 0
      ? measureSpan.offsetWidth + paddingLeft
      : paddingLeft - 1;
  };

  const scrollCaretIntoView = (
    target: HTMLInputElement,
    absoluteWidth: number,
  ) => {
    const styles = window.getComputedStyle(target);
    const paddingLeft = parseFloat(styles.paddingLeft) || 0;
    const paddingRight = parseFloat(styles.paddingRight) || 0;
    const maxScroll = Math.max(0, target.scrollWidth - target.clientWidth);
    const visibleRight = target.scrollLeft + target.clientWidth - paddingRight;
    const visibleLeft = target.scrollLeft + paddingLeft;

    if (absoluteWidth > visibleRight) {
      target.scrollLeft = Math.min(
        absoluteWidth - target.clientWidth + paddingRight,
        maxScroll,
      );
      return;
    }

    if (absoluteWidth < visibleLeft) {
      target.scrollLeft = Math.max(0, absoluteWidth - paddingLeft);
    }
  };

  const getCaretIndex = (target: HTMLInputElement) => {
    const selectionStart = target.selectionStart ?? 0;
    const selectionEnd = target.selectionEnd ?? 0;

    if (selectionStart === selectionEnd) {
      return selectionStart;
    }

    return target.selectionDirection === "backward"
      ? selectionStart
      : selectionEnd;
  };

  const updateCaretFromInput = (target: HTMLInputElement) => {
    const selectionStart = target.selectionStart ?? 0;
    const selectionEnd = target.selectionEnd ?? 0;
    const hasSelection = selectionStart !== selectionEnd;
    const caretIndex = getCaretIndex(target);
    const isPassword = target.type === "password";
    const textBeforeCaret = isPassword
      ? passwordCharacter().repeat(caretIndex)
      : target.value.slice(0, caretIndex);

    const absoluteWidth = measurePrefixWidth(textBeforeCaret);
    if (absoluteWidth === null) return;

    scrollCaretIntoView(target, absoluteWidth);

    const styles = window.getComputedStyle(target);
    const paddingLeft = parseFloat(styles.paddingLeft) || 0;
    const paddingRight = parseFloat(styles.paddingRight) || 0;
    const caretPosition = absoluteWidth - target.scrollLeft;
    const minX = paddingLeft - 1;
    const maxX = target.clientWidth - paddingRight;
    const isCaretVisible =
      caretPosition >= minX && caretPosition <= maxX + 1;

    caretX.set(Math.min(caretPosition, maxX));

    if (!isCaretVisible || hasSelection) {
      caretOpacity.set(0);
      return;
    }

    caretOpacity.set(1);
  };

  const updateCaretRef = useRef(updateCaretFromInput);
  updateCaretRef.current = updateCaretFromInput;
  const caretOpacityRef = useRef(caretOpacity);
  caretOpacityRef.current = caretOpacity;

  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement === input) {
      updateCaretRef.current(input);
    }
  }, [inputValue]);

  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement === input) {
      updateCaretRef.current(input);
    }
  }, [activeType, params.fontSize]);

  useEffect(() => {
    const input = inputRef.current;
    const container = containerRef.current;
    if (!input || !container) return;

    const updateCaretIfFocused = () => {
      if (document.activeElement === input) {
        updateCaretRef.current(input);
      }
    };

    const handleSelectionChange = () => {
      if (document.activeElement !== input) return;

      requestAnimationFrame(() => {
        if (document.activeElement === input) {
          updateCaretRef.current(input);
        }
      });
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    document.fonts.addEventListener("loadingdone", updateCaretIfFocused);
    void document.fonts.ready.then(updateCaretIfFocused);
    input.addEventListener("scroll", updateCaretIfFocused);

    const resizeObserver = new ResizeObserver(updateCaretIfFocused);
    resizeObserver.observe(container);

    updateCaretIfFocused();

    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.fonts.removeEventListener("loadingdone", updateCaretIfFocused);
      input.removeEventListener("scroll", updateCaretIfFocused);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className={cn(inputWrapperClassName, wrapperClassName)}>
      <div
        ref={containerRef}
        className="relative grid grid-cols-1 p-0"
        style={{ caretColor: "transparent", fontSize: params.fontSize }}
      >
        <input
          {...props}
          ref={inputRef}
          type={activeType}
          placeholder={displayPlaceholder}
          className={cn(
            inputClassName,
            "col-start-1 col-end-2 row-start-1 row-end-2 text-inherit",
            className,
          )}
          style={style}
          value={inputValue}
          onChange={(e) => {
            if (!isControlled) setInternalValue(e.target.value);
            onChange?.(e);
            requestAnimationFrame(() => {
              updateCaretRef.current(e.target);
            });
          }}
          onBlur={(e) => {
            caretOpacityRef.current.set(0);
            onBlur?.(e);
          }}
        />
        <span
          ref={measureRef}
          aria-hidden
          className="pointer-events-none invisible absolute top-0 left-0 whitespace-pre"
        />
        <motion.div
          className="bg-primary pointer-events-none col-start-1 col-end-2 row-start-1 row-end-2 h-[0.9em] w-0.5 self-center"
          style={{ x: springCaretX, opacity: caretOpacity }}
        />
      </div>
    </div>
  );
};

// The notes editor keeps native text editing and uses Skiper106's spring for
// the caret in both directions, including soft wraps in the description.
function SmoothCaretField({ children, className }: { children: ReactNode; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const x = useSpring(0, caretSpring);
  const y = useSpring(0, caretSpring);
  const opacity = useMotionValue(0);
  const height = useMotionValue(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const mirror = mirrorRef.current;
    const field = container?.querySelector<HTMLElement>("input, textarea, [contenteditable=true]");
    if (!container || !mirror || !field || reducedMotion) return;

    let composing = false;
    let visible = false;
    let frame = 0;

    function hide() {
      field?.style.removeProperty("caret-color");
      opacity.set(0);
      visible = false;
    }

    function measureNativeCaret(textField: HTMLInputElement | HTMLTextAreaElement, mirror: HTMLDivElement) {
      const field = textField;
      const index = field.selectionStart;
      if (document.activeElement !== field || index === null || index !== field.selectionEnd || composing) {
        return null;
      }

      const styles = getComputedStyle(field);
      const multiline = field instanceof HTMLTextAreaElement;
      Object.assign(mirror.style, {
        width: `${field.clientWidth}px`,
        font: styles.font,
        lineHeight: styles.lineHeight,
        letterSpacing: styles.letterSpacing,
        fontVariationSettings: styles.fontVariationSettings,
        fontFeatureSettings: styles.fontFeatureSettings,
        textAlign: styles.textAlign,
        direction: styles.direction,
        padding: styles.padding,
        whiteSpace: multiline ? "pre-wrap" : "pre",
        overflowWrap: multiline ? "break-word" : "normal",
      });

      // Keep the suffix in the mirror so wrapping matches the visible field.
      const text = document.createTextNode(field.value + "\u200b");
      mirror.replaceChildren(text);
      const range = document.createRange();
      range.setStart(text, index);
      range.collapse(true);
      const caret = range.getBoundingClientRect();
      const bounds = mirror.getBoundingClientRect();
      const fieldBounds = field.getBoundingClientRect();
      const left = caret.left - bounds.left - field.scrollLeft;
      const top = caret.top - bounds.top - field.scrollTop;
      if (!caret.height || left < -1 || left > field.clientWidth + 1 || top < -1 || top >= field.clientHeight) {
        return null;
      }

      return { left: fieldBounds.left + left, top: fieldBounds.top + top, height: caret.height };
    }

    function measureEditableCaret(field: HTMLElement) {
      const selection = document.getSelection();
      if (!selection?.isCollapsed || !selection.rangeCount || !field.contains(selection.anchorNode)) return null;
      return selection.getRangeAt(0).getBoundingClientRect();
    }

    function update() {
      if (!field || !mirror || !container) return;
      if (document.activeElement !== field || composing) {
        hide();
        return;
      }

      const caret = field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
        ? measureNativeCaret(field, mirror)
        : measureEditableCaret(field);
      if (!caret?.height) {
        hide();
        return;
      }
      const containerBounds = container.getBoundingClientRect();
      const nextX = caret.left - containerBounds.left;
      const nextY = caret.top - containerBounds.top;
      if (visible) {
        x.set(nextX);
        y.set(nextY);
      } else {
        x.jump(nextX);
        y.jump(nextY);
      }
      height.set(caret.height);
      field.style.caretColor = "transparent";
      opacity.set(1);
      visible = true;
    }

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const startComposition = () => { composing = true; hide(); };
    const endComposition = () => { composing = false; schedule(); };
    const events = ["focus", "input", "scroll", "select"] as const;
    events.forEach((event) => field.addEventListener(event, schedule));
    field.addEventListener("blur", hide);
    field.addEventListener("compositionstart", startComposition);
    field.addEventListener("compositionend", endComposition);
    document.addEventListener("selectionchange", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(field);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      events.forEach((event) => field.removeEventListener(event, schedule));
      field.removeEventListener("blur", hide);
      field.removeEventListener("compositionstart", startComposition);
      field.removeEventListener("compositionend", endComposition);
      document.removeEventListener("selectionchange", schedule);
      observer.disconnect();
      hide();
    };
  }, [height, opacity, reducedMotion, x, y]);

  return (
    <div ref={containerRef} className={cn("relative min-w-0", className)}>
      {children}
      <div ref={mirrorRef} aria-hidden="true" className="pointer-events-none invisible absolute top-0 left-0 overflow-hidden" />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-0.5 bg-current"
        style={{ x, y, opacity, height }}
      />
    </div>
  );
}

const Skiper106 = () => {
  return (
    <div className="bg-muted text-foreground flex h-full w-full flex-col items-center justify-center">
      <div className="-mt-10 mb-20 grid content-start justify-items-center gap-6 text-center">
        <span className="after:bg-linear-to-b after:to-foreground relative max-w-[12ch] text-xs uppercase leading-tight opacity-40 after:absolute after:left-1/2 after:top-full after:h-16 after:w-px after:from-transparent after:content-['']">
          Try typing below
        </span>
      </div>
      <div className="flex w-full flex-col items-center space-y-4">
        <SmoothInput aria-label="Smooth caret input" />
        <Input
          placeholder="normal input"
          className="caret-primary text-2xl"
          wrapperClassName="max-w-[420px] p-4"
          aria-label="Normal input"
        />
      </div>
    </div>
  );
};

export { Input, Skiper106, SmoothCaretField, SmoothInput };
