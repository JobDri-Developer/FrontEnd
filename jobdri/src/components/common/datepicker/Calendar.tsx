"use client";

import { useState } from "react";
import IconButton from "@/components/common/buttons/IconButton";
import {
  addMonths,
  getCalendarDays,
  getToday,
  getYearMonth,
  type DateString,
} from "./calendarDate";
import DayCell, { type DayCellState } from "./DayCell";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

interface CalendarProps {
  start: DateString | null;
  end?: DateString | null;
  onSelect: (date: DateString) => void;
  minDate?: DateString;
  maxDate?: DateString;
}

function getDayState(
  date: DateString,
  start: DateString | null,
  end: DateString | null,
): DayCellState {
  if (!start) return "default";
  if (!end || start === end) return date === start ? "selected" : "default";
  if (date === start) return "start";
  if (date === end) return "end";
  return start < date && date < end ? "inRange" : "default";
}

export default function Calendar({
  start,
  end = null,
  onSelect,
  minDate,
  maxDate,
}: CalendarProps) {
  const today = getToday();
  // 처음에는 선택된 날짜의 달을, 없으면 이번 달을 보여줍니다.
  const [viewMonth, setViewMonth] = useState(() =>
    getYearMonth(start ?? today),
  );
  const { year, month } = viewMonth;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <IconButton
          iconType="ARROW_LEFT_24"
          styleType="normal"
          size="m"
          aria-label="이전 달"
          onClick={() => setViewMonth(addMonths(viewMonth, -1))}
        />
        <span
          aria-live="polite"
          className="text-label14-semibold text-text-neutral-title"
        >
          {year}년 {month}월
        </span>
        <IconButton
          iconType="ARROW_RIGHT_24"
          styleType="normal"
          size="m"
          aria-label="다음 달"
          onClick={() => setViewMonth(addMonths(viewMonth, 1))}
        />
      </div>

      <div className="grid grid-cols-[repeat(7,38px)]">
        {WEEKDAYS.map((weekday) => (
          <span
            key={weekday}
            className="flex h-6 items-center justify-center text-cap12-med text-text-neutral-caption"
          >
            {weekday}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-[repeat(7,38px)] gap-y-1">
        {getCalendarDays(viewMonth).map((date, index) => {
          if (!date) return <span key={`blank-${index}`} />;

          const day = Number(date.slice(-2));

          return (
            <DayCell
              key={date}
              day={day}
              state={getDayState(date, start, end)}
              isToday={date === today}
              disabled={
                (minDate !== undefined && date < minDate) ||
                (maxDate !== undefined && date > maxDate)
              }
              aria-label={`${year}년 ${month}월 ${day}일`}
              onClick={() => onSelect(date)}
            />
          );
        })}
      </div>
    </div>
  );
}
