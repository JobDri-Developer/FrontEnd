import clsx from "clsx";
import Icon from "@/components/common/icons/Icon";
import { formatDateString, type DateString } from "./calendarDate";

export type DateFieldState = "default" | "focus" | "error" | "disabled";

interface DateFieldProps {
  value: DateString | null;
  state?: DateFieldState;
  placeholder?: string;
  className?: string;
}

const stateStyles: Record<DateFieldState, string> = {
  default: "border-line-neutral-default bg-fill-quaternary-default",
  focus: "border-line-primary-default bg-fill-quaternary-default",
  error: "border-line-system-fail-default bg-fill-quaternary-default",
  disabled: "border-line-neutral-default bg-fill-state-disabled",
};

/** 선택한 날짜를 보여주는 칸입니다. 직접 입력은 받지 않습니다. */
export default function DateField({
  value,
  state = "default",
  placeholder = "YYYY.MM.DD",
  className,
}: DateFieldProps) {
  return (
    <div
      className={clsx(
        "flex h-[37px] min-w-0 flex-1 items-center gap-1.5 rounded-8 border px-2",
        stateStyles[state],
        className,
      )}
    >
      <Icon
        type="CALENDAR_16"
        className="h-4 w-4 shrink-0 text-icon-neutral-assistive"
      />
      <span
        className={clsx(
          "whitespace-nowrap text-label14-med",
          value && state !== "disabled"
            ? "text-text-neutral-title"
            : "text-text-neutral-caption",
        )}
      >
        {value ? formatDateString(value) : placeholder}
      </span>
    </div>
  );
}
