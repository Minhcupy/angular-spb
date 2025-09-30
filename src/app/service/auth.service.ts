// src/app/auth/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/auth';
  currentUser: any = null;

  constructor(private http: HttpClient, private router: Router) {}

  // ✅ Đăng nhập
  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/token`, { username, password })
      .pipe(
        tap((res: any) => {
          const token = res.result?.token;
          const refreshToken = res.result?.refreshToken;

          if (token) localStorage.setItem('token', token);
          if (refreshToken) localStorage.setItem('refreshToken', refreshToken);

          this.setUserFromToken(token);

          // Điều hướng theo role
          if (this.currentUser?.roles?.includes('ROLE_ADMIN')) {
            this.router.navigate(['/dashboard']);
          } else {
            this.router.navigate(['/home']);
          }
        })
      );
  }

  // ✅ Giải mã JWT để lấy user
  private decodeToken(token: string): any {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
      return null;
    }
  }

  private setUserFromToken(token: string | null) {
    if (!token) return;
    const payload = this.decodeToken(token);
    const scopes: string = payload?.scope || '';
    const roles: string[] = scopes.split(' ');

    this.currentUser = {
      username: payload?.sub,
      roles
    };
    localStorage.setItem('user', JSON.stringify(this.currentUser));
  }

  // ✅ Lấy token / refreshToken
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  // ✅ Refresh token
  refreshToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    return this.http.post(`${this.apiUrl}/refresh`, { token: refreshToken })
      .pipe(
        tap((res: any) => {
          const newToken = res.result?.token;
          if (newToken) {
            localStorage.setItem('token', newToken);
            this.setUserFromToken(newToken);
          }
        })
      );
  }

  // ✅ Đăng ký
  register(username: string, password: string, dob: string) {
    return this.http.post('http://localhost:8080/users', {
      username,
      password,
      firstName: '',
      lastName: '',
      dob
    });
  }

  // ✅ Logout
  logout() {
    const token = this.getToken();
    if (token) {
      this.http.post(`${this.apiUrl}/logout`, { token }).subscribe({
        next: () => this.clearSession(),
        error: () => this.clearSession()
      });
    } else {
      this.clearSession();
    }
  }

  private clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.currentUser = null;
    this.router.navigate(['/login']);
  }

  // ✅ Kiểm tra login
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // ✅ Load lại user từ localStorage khi reload trang
  loadUserFromStorage() {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      this.currentUser = JSON.parse(userJson);
    }
  }

  // ✅ Init: Gọi khi app khởi động
  initAuth() {
    const token = this.getToken();
    const refreshToken = this.getRefreshToken();

    if (!token && refreshToken) {
      // Nếu token mất mà còn refreshToken thì xin token mới
      this.refreshToken().subscribe({
        error: () => this.clearSession()
      });
    } else {
      // Nếu có token thì load user lại
      this.loadUserFromStorage();
    }
  }
}
