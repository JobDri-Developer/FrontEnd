module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-case": [2, "always", "pascal-case"],
    "type-enum": [
      2,
      "always",
      [
        "Feat", // 새로운 기능 추가
        "Fix", // 버그 수정
        "Refactor", // 코드 리팩토링
        "Design", // UI / 퍼블리싱 작업
        "Chore", // 설정, 환경, 잡일
        "Hotfix", // 긴급 수정
        "Perf", // 성능 개선
        "Docs", // 문서 수정
        "Style", // 코드 포맷팅 (로직 변경 없음)
      ],
    ],
    // 한글 제목에 영어 고유명사(React Query, LNB 등)가 앞에 오는 경우가 많아 대소문자 규칙 해제
    "subject-case": [0],
  },
};
