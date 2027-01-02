/** "YYYY-MM-DD" 형식의 날짜. 시간대 영향을 받지 않고, 문자열 비교로 앞뒤를 알 수 있습니다. */
export type DateString = string;

export interface DateRange {
  start: DateString;
  end: DateString;
}

export interface YearMonth {
  year: number;
  /** 1 ~ 12 */
  month: number;
}

export function toDateString(
  year: number,
  month: number,
  day: number,
): DateString {
  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

export function getToday(): DateString {
  const now = new Date();
  return toDateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function getYearMonth(date: DateString): YearMonth {
  const [year, month] = date.split("-").map(Number);
  return { year, month };
}

export function addMonths(
  { year, month }: YearMonth,
  amount: number,
): YearMonth {
  const date = new Date(year, month - 1 + amount, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

/** 일요일부터 시작하는 달력 칸. 1일 앞의 빈칸은 null입니다. */
export function getCalendarDays({
  year,
  month,
}: YearMonth): (DateString | null)[] {
  const leadingBlankCount = new Date(year, month - 1, 1).getDay();
  const dayCount = new Date(year, month, 0).getDate();

  return [
    ...Array.from({ length: leadingBlankCount }, () => null),
    ...Array.from({ length: dayCount }, (_, index) =>
      toDateString(year, month, index + 1),
    ),
  ];
}

/** 순서와 관계없이 두 날짜로 기간을 만듭니다. 종료일이 더 빠르면 맞바꿉니다. */
export function toDateRange(a: DateString, b: DateString): DateRange {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

/** "2026-11-12" → "2026.11.12" */
export function formatDateString(date: DateString): string {
  return date.replaceAll("-", ".");
}
