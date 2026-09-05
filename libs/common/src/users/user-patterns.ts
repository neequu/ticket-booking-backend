export const USER_PATTERNS = {
  CREATE: { cmd: 'create_user' },
  UPDATE: { cmd: 'update_user' },
  DELETE: { cmd: 'delete_user' },
  GET: { cmd: 'get_users' },
  GET_BY_ID: { cmd: 'get_user_by_id' },
  VALIDATE_CREDENTIALS: { cmd: 'validate_credentials' },
} as const;
