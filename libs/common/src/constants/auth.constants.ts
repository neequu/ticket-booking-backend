export const AUTH_KEYS = {
  REFRESH_TOKEN: (userId: string, sessionId: string) => `refresh_token:${userId}:${sessionId}`,

  BLOCKLIST_TOKEN: (jti: string) => `blocklist:${jti}`,
};

export const TOKEN_EXPIRATION = {
  ACCESS_TOKEN_SEC: 15 * 60,
  REFRESH_TOKEN_SEC: 7 * 24 * 60 * 60,
};
