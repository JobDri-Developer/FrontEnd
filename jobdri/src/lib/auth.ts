const DEFAULT_API_BASE_URL = "https://api.jobdri.site";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL
).replace(/\/$/, "");

export const AUTH_STORAGE_KEYS = {
  accessToken: "jobdri.accessToken",
  refreshToken: "jobdri.refreshToken",
  userEmail: "jobdri.userEmail",
} as const;

export const AUTH_COOKIE_KEYS = {
  accessToken: "jobdri_accessToken",
} as const;

interface ApiResponse<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T | null;
  error: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

interface LogoutRequest {
  accessToken: string;
  refreshToken: string;
}

export interface SignupRequest {
  name?: string | null;
  email: string;
  password: string;
}

export interface EmailVerificationRequest {
  email: string;
}

export interface EmailVerificationConfirmationRequest {
  email: string;
  code: string;
}

interface AuthApiErrorOptions {
  status?: number;
  code?: string;
  error?: string | null;
}

export class AuthApiError extends Error {
  status?: number;
  code?: string;
  errorDetail?: string | null;

  constructor(message: string, options: AuthApiErrorOptions = {}) {
    super(message);
    this.name = "AuthApiError";
    this.status = options.status;
    this.code = options.code;
    this.errorDetail = options.error;
  }
}

async function postAuth<T>(
  path: string,
  body: unknown,
  fallbackAction: string,
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  let data: ApiResponse<T> | null = null;

  try {
    data = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new AuthApiError(`${fallbackAction} 응답을 확인할 수 없습니다.`, {
      status: response.status,
    });
  }

  if (!data) {
    throw new AuthApiError(`${fallbackAction} 응답을 확인할 수 없습니다.`, {
      status: response.status,
    });
  }

  if (!response.ok || !data.isSuccess) {
    throw new AuthApiError(
      data.message || `${fallbackAction}에 실패했습니다.`,
      {
        status: response.status,
        code: data.code,
        error: data.error,
      },
    );
  }

  return data;
}

export async function loginWithEmail({
  email,
  password,
}: LoginRequest): Promise<AuthTokens> {
  const data = await postAuth<AuthTokens>(
    "/api/auth/login",
    { email, password },
    "로그인",
  );

  if (!data.result) {
    throw new AuthApiError("로그인 토큰을 확인할 수 없습니다.", {
      code: data.code,
      error: data.error,
    });
  }

  return data.result;
}

export async function sendEmailVerification({
  email,
}: EmailVerificationRequest) {
  await postAuth<null>(
    "/api/auth/email-verifications",
    { email },
    "인증번호 발송",
  );
}

export async function confirmEmailVerification({
  email,
  code,
}: EmailVerificationConfirmationRequest) {
  await postAuth<null>(
    "/api/auth/email-verifications/confirmations",
    { email, code },
    "이메일 인증",
  );
}

export async function signupWithEmail({
  name = null,
  email,
  password,
}: SignupRequest) {
  const fallbackName = email.split("@")[0] || "회원";

  await postAuth<null>(
    "/api/auth/signup",
    { name: name ?? fallbackName, email, password },
    "회원가입",
  );
}

export function saveAuthTokens(tokens: AuthTokens, email?: string) {
  if (typeof window === "undefined") {
    return;
  }

  // middleware에서 읽을 수 있도록 쿠키에 저장
  const maxAge = 60 * 60 * 24 * 7; // 7일
  document.cookie = `${AUTH_COOKIE_KEYS.accessToken}=${tokens.accessToken}; path=/; max-age=${maxAge}; SameSite=Lax`;

  window.localStorage.setItem(
    AUTH_STORAGE_KEYS.accessToken,
    tokens.accessToken,
  );
  window.localStorage.setItem(
    AUTH_STORAGE_KEYS.refreshToken,
    tokens.refreshToken,
  );

  if (email) {
    window.localStorage.setItem(AUTH_STORAGE_KEYS.userEmail, email);
  }
}

export function clearAuthTokens() {
  if (typeof window === "undefined") {
    return;
  }

  document.cookie = `${AUTH_COOKIE_KEYS.accessToken}=; path=/; max-age=0`;
  window.localStorage.removeItem(AUTH_STORAGE_KEYS.accessToken);
  window.localStorage.removeItem(AUTH_STORAGE_KEYS.refreshToken);
  window.localStorage.removeItem(AUTH_STORAGE_KEYS.userEmail);
}

export function getStoredAuthEmail() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(AUTH_STORAGE_KEYS.userEmail);
}

export interface AccessTokenPayload {
  sub?: unknown;
  email?: unknown;
  userId?: unknown;
  role?: unknown;
  iat?: unknown;
  exp?: unknown;
}

/**
 * JWT의 payload(두 번째 조각)를 디코딩한다.
 *
 * JWT는 base64url로 인코딩돼 있어서 atob에 그대로 넣으면 실패한다.
 * `-`와 `_`를 `+`와 `/`로 되돌리고, 길이가 4의 배수가 되도록 `=` 패딩을 채워야 한다.
 *
 * 서명 검증은 하지 않는다. 서버가 이미 검증하며, 여기서 얻은 값은
 * 화면 표시와 분석 용도로만 쓴다.
 */
export function decodeAccessToken(
  accessToken: string,
): AccessTokenPayload | null {
  if (typeof window === "undefined") {
    return null;
  }

  const [, payload] = accessToken.split(".");

  if (!payload) {
    return null;
  }

  try {
    const normalizedPayload = payload.replace(/-/g, "+").replace(/_/g, "/");
    const paddedPayload = normalizedPayload.padEnd(
      Math.ceil(normalizedPayload.length / 4) * 4,
      "=",
    );

    return JSON.parse(window.atob(paddedPayload)) as AccessTokenPayload;
  } catch {
    return null;
  }
}

export function getEmailFromAccessToken(accessToken: string) {
  const decodedPayload = decodeAccessToken(accessToken);

  if (!decodedPayload) {
    return null;
  }

  if (typeof decodedPayload.email === "string") {
    return decodedPayload.email;
  }

  if (
    typeof decodedPayload.sub === "string" &&
    decodedPayload.sub.includes("@")
  ) {
    return decodedPayload.sub;
  }

  return null;
}

export function getStoredAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
}

export function getStoredRefreshToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(AUTH_STORAGE_KEYS.refreshToken);
}

export interface AnalyticsIdentity {
  userId: number;
  role: string | null;
}

/**
 * 분석 도구에 넘길 식별 정보만 추출한다.
 *
 * sub는 이메일(PII)이라 의도적으로 제외한다. 여기서 새어나가면
 * 외부 서비스에 개인정보가 영구히 남는다.
 */
export function getAnalyticsIdentity(
  accessToken: string,
): AnalyticsIdentity | null {
  const decodedPayload = decodeAccessToken(accessToken);

  if (!decodedPayload || typeof decodedPayload.userId !== "number") {
    return null;
  }

  return {
    userId: decodedPayload.userId,
    role: typeof decodedPayload.role === "string" ? decodedPayload.role : null,
  };
}

export function getGoogleAuthorizationUrl() {
  return `${API_BASE_URL}/oauth2/authorization/google`;
}

export function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};

  const cookieToken = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${AUTH_COOKIE_KEYS.accessToken}=`))
    ?.split("=")[1];

  const token =
    cookieToken ?? window.localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);

  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function requestLogout(accessToken: string, refreshToken: string) {
  const logoutRequest: LogoutRequest = { accessToken, refreshToken };

  await postAuth<null>("/api/auth/logout", logoutRequest, "로그아웃");
}
