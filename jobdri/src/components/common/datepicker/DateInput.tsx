import clsx from "clsx";
import type { DateString } from "./calendarDate";
import DateField, { type DateFieldState } from "./DateField";

export type DateInputTarget = "start" | "end" | "both";

export interface DateInputProps {
  start: DateString | null;
  /** 종료일. 없으면 한 칸만 보여줍니다. */
  end?: DateString | null;
  /** 입력칸 아래 안내 문구 */
  helperText?: string;
  /** 값이 있으면 안내 문구 대신 에러로 표시합니다. */
  errorMessage?: string;
  /** 두 칸일 때 에러 테두리를 표시할 칸 */
  errorTarget?: DateInputTarget;
  className?: string;
}

/** 날짜 칸과 안내/에러 문구. 달력 없이 따로 쓸 수 있습니다. */
export default function DateInput({
  start,
  end = null,
  helperText,
  errorMessage,
  errorTarget = "both",
  className,
}: DateInputProps) {
  const isRange = end !== null;
  const message = errorMessage || helperText;

  const getFieldState = (field: "start" | "end"): DateFieldState => {
    if (!errorMessage) return "default";
    return !isRange || errorTarget === "both" || errorTarget === field
      ? "error"
      : "default";
  };

  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      <div className="flex items-center gap-2">
        <DateField value={start} state={getFieldState("start")} />
        {isRange && (
          <>
            <span
              aria-hidden="true"
              className="text-label14-med text-text-neutral-caption"
            >
              →
            </span>
            <DateField value={end} state={getFieldState("end")} />
          </>
        )}
      </div>
      {message && (
        <p
          role={errorMessage ? "alert" : undefined}
          className={clsx(
            "text-cap12-med",
            errorMessage
              ? "text-text-system-fail"
              : "text-text-neutral-caption",
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}
