"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  formatDateString,
  getToday,
  type DateRange,
  type DateString,
} from "@/components/common/datepicker/calendarDate";
import DateField from "@/components/common/datepicker/DateField";
import DateInput from "@/components/common/datepicker/DateInput";
import DatePicker, {
  type DatePickerHandle,
} from "@/components/common/datepicker/DatePicker";
import DayCell from "@/components/common/datepicker/DayCell";
import useOutsideClick from "@/hooks/useOutsideClick";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-t20-semibold text-text-neutral-title">{title}</h2>
      <div className="flex flex-wrap items-start gap-6">{children}</div>
    </section>
  );
}

function Example({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-label14-semibold text-text-neutral-description">
        {label}
      </span>
      {children}
      {value !== undefined && (
        <code className="text-cap12-med text-text-neutral-caption">
          {value}
        </code>
      )}
    </div>
  );
}

function SinglePopoverExample() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<DateString | null>(null);

  useOutsideClick(containerRef, () => setOpen(false), open);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="rounded-cta-s border border-line-neutral-default bg-fill-quaternary-default px-4 py-2 text-label14-med text-text-neutral-title hover:bg-fill-quaternary-default-hover"
      >
        {date ? formatDateString(date) : "면접일 선택"}
      </button>
      {open && (
        <div className="absolute top-[calc(100%+4px)] left-0 z-20">
          <DatePicker
            type="single"
            value={date}
            onChange={(nextDate) => {
              setDate(nextDate);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

function RangePopoverExample() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<DatePickerHandle>(null);
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | null>(null);

  // 종료일을 고르지 않았으면 닫지 않고 에러를 보여줍니다.
  const handleClose = () => {
    if (pickerRef.current?.validate()) setOpen(false);
  };

  useOutsideClick(containerRef, handleClose, open);

  const label = range
    ? `${formatDateString(range.start).slice(2)} ~ ${formatDateString(range.end).slice(2)}`
    : "기간 선택";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => (open ? handleClose() : setOpen(true))}
        className="rounded-cta-s border border-line-neutral-default bg-fill-quaternary-default px-4 py-2 text-label14-med text-text-neutral-title hover:bg-fill-quaternary-default-hover"
      >
        {label}
      </button>
      {open && (
        <div className="absolute top-[calc(100%+4px)] left-0 z-20">
          <DatePicker
            ref={pickerRef}
            type="range"
            value={range}
            onChange={(nextRange) => {
              setRange(nextRange);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

export default function DatePickerPreview() {
  const [date, setDate] = useState<DateString | null>(null);
  const [range, setRange] = useState<DateRange | null>(null);
  const [futureRange, setFutureRange] = useState<DateRange | null>(null);

  return (
    <main className="flex flex-col gap-12 p-10">
      <h1 className="text-h24-bold text-text-neutral-title">DatePicker</h1>

      <Section title="직접 눌러보기">
        <Example label="단일 선택" value={`value: ${JSON.stringify(date)}`}>
          <DatePicker type="single" value={date} onChange={setDate} />
        </Example>
        <Example label="기간 선택" value={`value: ${JSON.stringify(range)}`}>
          <DatePicker type="range" value={range} onChange={setRange} />
        </Example>
        <Example
          label="지난 날짜 막기 (minDate)"
          value={`value: ${JSON.stringify(futureRange)}`}
        >
          <DatePicker
            type="range"
            value={futureRange}
            onChange={setFutureRange}
            minDate={getToday()}
          />
        </Example>
        <Example label="버튼을 눌러 여닫기">
          <div className="flex gap-3">
            <SinglePopoverExample />
            <RangePopoverExample />
          </div>
        </Example>
      </Section>

      <Section title="에러 (모양 확인용, 값은 바뀌지 않아요)">
        <Example label="날짜 미선택">
          <DatePicker
            type="single"
            value={null}
            onChange={() => {}}
            errorMessage="날짜를 선택해 주세요."
          />
        </Example>
        <Example label="종료일만 에러">
          <DatePicker
            type="range"
            value={{ start: "2026-11-10", end: "2026-11-17" }}
            onChange={() => {}}
            errorTarget="end"
            errorMessage="종료일을 선택해 주세요."
          />
        </Example>
        <Example label="두 칸 모두 에러">
          <DatePicker
            type="range"
            value={{ start: "2026-08-01", end: "2026-12-15" }}
            onChange={() => {}}
            errorMessage="최대 90일까지 선택할 수 있어요."
          />
        </Example>
      </Section>

      <Section title="DateInput">
        <Example label="한 칸">
          <DateInput
            start="2026-11-12"
            helperText="시작일과 종료일을 선택해 주세요."
            className="w-[280px]"
          />
        </Example>
        <Example label="한 칸 에러">
          <DateInput
            start="2026-11-12"
            errorMessage="시작일과 종료일을 선택해 주세요."
            className="w-[280px]"
          />
        </Example>
        <Example label="두 칸">
          <DateInput
            start="2026-11-10"
            end="2026-11-17"
            helperText="시작일과 종료일을 선택해 주세요."
            className="w-[280px]"
          />
        </Example>
        <Example label="두 칸 에러">
          <DateInput
            start="2026-11-10"
            end="2026-11-17"
            errorMessage="시작일과 종료일을 선택해 주세요."
            className="w-[280px]"
          />
        </Example>
      </Section>

      <Section title="DayCell">
        <div className="flex gap-4 rounded-card-s bg-bg-white p-6">
          <DayCell day={15} />
          <DayCell day={15} isToday />
          <DayCell day={15} state="selected" />
          <DayCell day={15} state="start" />
          <DayCell day={15} state="inRange" />
          <DayCell day={15} state="end" />
          <DayCell day={15} disabled />
        </div>
      </Section>

      <Section title="DateField">
        <div className="flex gap-4 rounded-card-s bg-bg-white p-6 [&>*]:w-[126px] [&>*]:flex-none">
          <DateField value={null} />
          <DateField value="2026-11-12" />
          <DateField value="2026-11-12" state="focus" />
          <DateField value="2026-11-12" state="error" />
          <DateField value="2026-11-12" state="disabled" />
        </div>
      </Section>
    </main>
  );
}
