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
        "Mod", // 기존 코드·UI 수정 (기능 변화 없는 소규모 수정)
        "Design", // 디자인(UI/CSS) 변경
        "Refactor", // 리팩토링
        "Perf", // 성능 개선
        "Style", // 코드 포맷팅, 세미콜론 등 (로직 변경 없음)
        "Docs", // 문서 수정
        "Test", // 테스트 코드
        "Chore", // 빌드·패키지 등 기타 작업
        "Build", // 빌드 시스템, 외부 의존성 변경
        "Ci", // CI 설정 변경
      ],
    ],
    // 한글 제목에 영어 고유명사(React Query, LNB 등)가 앞에 오는 경우가 많아 대소문자 규칙 해제
    "subject-case": [0],
  },
};
