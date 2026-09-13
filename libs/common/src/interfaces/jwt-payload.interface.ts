export interface JwtPayload {
  sub: string;
  email: string;
  role: 'USER' | 'ADMIN';
  jti?: string;
  iat?: number;
  exp?: number;
}

export interface UserContext {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
}
