export type User = { id: number; name: string; email: string };

export type LoginRequest = { email: string; password: string };

export type ChangePasswordRequest = { currentPassword: string; newPassword: string };

/** Response of POST /login. */
export type Session = { token: string; user: User };
