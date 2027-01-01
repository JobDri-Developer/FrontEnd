import type { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

export type DayCellState = "default" | "selected" | "start" | "inRange" | "end";

interface DayCellProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  day: number;
  state?: DayCellState;
  isToday?: boolean;
}

const stateStyles: Record<DayCellState, string> = {
  default: "rounded-tap-contents",
  selected: "rounded-tap-contents bg-fill-tertiary-default",
  start: "rounded-l-tap-contents bg-fill-tertiary-default",
  inRange: "bg-fill-quaternary-default-pressed",
  end: "rounded-r-tap-contents bg-fill-tertiary-default",
};

function getTextStyle(
  state: DayCellState,
  isToday: boolean,
  disabled: boolean,
) {
  if (state === "selected" || state === "start" || state === "end") {
    return "text-label14-semibold text-text-neutral-white";
  }
  if (disabled) return "text-sub14-med text-text-neutral-disabled";
  if (isToday) return "text-label14-semibold text-text-primary-default";
  return "text-sub14-med text-text-neutral-title";
}

export default function DayCell({
  day,
  state = "default",
  isToday = false,
  disabled = false,
  className,
  ...buttonProps
}: DayCellProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={state !== "default"}
      aria-current={isToday ? "date" : undefined}
      className={clsx(
        "flex h-[38px] w-[38px] items-center justify-center",
        stateStyles[state],
        getTextStyle(state, isToday, disabled),
        state === "default" &&
          !disabled &&
          "hover:bg-fill-quaternary-default-hover",
        className,
      )}
      {...buttonProps}
    >
      {day}
    </button>
  );
}
