"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import clsx from "clsx";
import Icon from "@/components/common/icons/Icon";
import useOutsideClick from "@/hooks/useOutsideClick";
import Calendar from "./Calendar";
import { toDateRange, type DateRange, type DateString } from "./calendarDate";
import DateInput, { type DateInputTarget } from "./DateInput";

export interface DatePickerHandle {
  /**
   * 닫거나 저장하기 전에 호출합니다.
   * 기간 선택에서 종료일을 아직 고르지 않았으면 에러를 표시하고 false를 반환합니다.
   * 단일 선택은 항상 true입니다.
   */
  validate: () => boolean;
}

interface DatePickerBaseProps {
  ref?: Ref<DatePickerHandle>;
  minDate?: DateString;
  maxDate?: DateString;
  /** 입력칸 아래 안내 문구. 기간 선택에서 시작일만 고르고 나가면 에러로 표시됩니다. */
  helperText?: string;
  /** 값이 있으면 안내 문구 대신 에러로 표시합니다. */
  errorMessage?: string;
  clearLabel?: string;
  className?: string;
}

/** 날짜 하나만 고릅니다. 면접일 선택 등에 사용합니다. */
interface SingleDatePickerProps extends DatePickerBaseProps {
  type: "single";
  value: DateString | null;
  onChange: (value: DateString | null) => void;
}

/** 시작일과 종료일을 고릅니다. 기간 필터 등에 사용합니다. */
interface RangeDatePickerProps extends DatePickerBaseProps {
  type: "range";
  value: DateRange | null;
  /** 시작일과 종료일이 모두 정해졌을 때, 또는 삭제했을 때만 호출됩니다. */
  onChange: (value: DateRange | null) => void;
  /** 에러 테두리를 표시할 칸 */
  errorTarget?: DateInputTarget;
}

const RANGE_HELPER_TEXT = "시작일과 종료일을 선택해 주세요.";

export type DatePickerProps = SingleDatePickerProps | RangeDatePickerProps;

export default function DatePicker(props: DatePickerProps) {
  const {
    ref,
    minDate,
    maxDate,
    helperText = props.type === "range" ? RANGE_HELPER_TEXT : undefined,
    errorMessage,
    clearLabel = "필터 삭제",
    className,
  } = props;
  // 기간 선택에서 시작일만 고른 상태. 종료일까지 골라야 onChange로 내보냅니다.
  const [pendingStart, setPendingStart] = useState<DateString | null>(null);
  const [showIncompleteError, setShowIncompleteError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const validate = () => {
    if (!pendingStart) return true;

    setShowIncompleteError(true);
    return false;
  };

  useOutsideClick(containerRef, validate, pendingStart !== null);
  useImperativeHandle(ref, () => ({ validate }));

  let start: DateString | null;
  let end: DateString | null = null;

  if (props.type === "single") {
    start = props.value;
  } else if (pendingStart) {
    start = pendingStart;
  } else {
    start = props.value?.start ?? null;
    end = props.value?.end ?? null;
  }

  const handleSelect = (date: DateString) => {
    setShowIncompleteError(false);

    if (props.type === "single") {
      props.onChange(date);
    } else if (pendingStart) {
      props.onChange(toDateRange(pendingStart, date));
      setPendingStart(null);
    } else {
      setPendingStart(date);
    }
  };

  const handleClear = () => {
    setShowIncompleteError(false);
    setPendingStart(null);
    props.onChange(null);
  };

  return (
    <div
      ref={containerRef}
      className={clsx(
        "flex w-[298px] flex-col gap-2 rounded-card border border-line-neutral-default bg-fill-quaternary-default p-[15px] shadow-card",
        className,
      )}
    >
      <DateInput
        start={start}
        end={end}
        helperText={helperText}
        errorMessage={
          errorMessage ?? (showIncompleteError ? helperText : undefined)
        }
        errorTarget={props.type === "range" ? props.errorTarget : undefined}
      />

      <Calendar
        start={start}
        end={end}
        onSelect={handleSelect}
        minDate={minDate}
        maxDate={maxDate}
      />

      <button
        type="button"
        onClick={handleClear}
        className="flex items-center self-end rounded-chip-m px-0.5 text-text-system-fail hover:bg-fill-state-hover-light active:bg-fill-state-hover-light"
      >
        <Icon type="TRASH_16" className="h-4 w-4 shrink-0" />
        <span className="flex h-[22px] items-center px-0.5 text-cap12-semibold">
          {clearLabel}
        </span>
      </button>
    </div>
  );
}
