import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DatePickerPreview from "./DatePickerPreview";

export const metadata: Metadata = {
  title: "DatePicker 미리보기 | JobDri",
};

/** 개발용 미리보기 페이지. 배포 환경에서는 404로 응답합니다. */
export default function DatePickerPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <DatePickerPreview />;
}
