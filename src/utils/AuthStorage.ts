// Authentication Storage — localStorage with getToken() helper
class AuthStorage {
  private static TOKEN_KEY = 'hrms_token';
  private static USER_KEY  = 'hrms_user';

  static set(token: string, user: any): void {
    try {
      localStorage.setItem(this.TOKEN_KEY, token);
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('AuthStorage.set failed:', e);
    }
  }

  static get(): { token: string; user: any } | null {
    try {
      const token   = localStorage.getItem(this.TOKEN_KEY);
      const userStr = localStorage.getItem(this.USER_KEY);
      if (!token || !userStr) return null;
      return { token, user: JSON.parse(userStr) };
    } catch (e) {
      console.error('AuthStorage.get failed:', e);
      this.clear();
      return null;
    }
  }

  /** Cheap token-only read used by AuthContext lazy init */
  static getToken(): string | null {
    try { return localStorage.getItem(this.TOKEN_KEY); } catch { return null; }
  }

  static clear(): void {
    try {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
      // Remove legacy keys written by older versions
      ['token','user','authData','auth','hrms_auth'].forEach(k =>
        localStorage.removeItem(k)
      );
    } catch (e) {
      console.error('AuthStorage.clear failed:', e);
    }
  }

  static isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export default AuthStorage;