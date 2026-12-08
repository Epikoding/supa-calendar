// src/lib/config.ts
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'Calendar'
export const PRIMARY_COLOR = process.env.NEXT_PUBLIC_PRIMARY_COLOR || '#09338F'
export const BRAND_LABEL = process.env.NEXT_PUBLIC_BRAND_LABEL || 'Brand'
export const GUEST_EMAIL = 'guest@gmail.com'
// README 에 공개된 데모 비밀번호. /api/keepalive 가 이 계정으로 로그인해 본다.
export const GUEST_PASSWORD = 'guest1234'
