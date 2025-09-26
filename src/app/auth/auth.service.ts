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
  currentUser: any = null;   // ✅ thêm thuộc tính user hiện tại

  constructor(private http: HttpClient, private router: Router) { }

  // Đăng nhập
  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/token`, { username, password })
      .pipe(
        tap((res: any) => {
          const token = res.result.token;
          const refreshToken = res.result.refreshToken;

          // Lưu token vào localStorage
          localStorage.setItem('token', token);
          if (refreshToken) {
            localStorage.setItem('refreshToken', refreshToken);
          }

          // Giải mã token để lấy payload
          const payload = this.decodeToken(token);
          const scopes: string = payload?.scope || '';
          const roles: string[] = scopes.split(' ');   // 👈 chuyển thành mảng

          // ✅ Lưu thông tin user
          this.currentUser = {
            username: payload?.sub,
            roles
          };
          localStorage.setItem('user', JSON.stringify(this.currentUser));

          // Điều hướng theo role
          if (roles.includes('ROLE_ADMIN')) {
            this.router.navigate(['/dashboard']);
          } else {
            this.router.navigate(['/home']);
          }
        })
      );
  }

  // Giải mã token (JWT base64)
  private decodeToken(token: string): any {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
      return null;
    }
  }

  // Lấy token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Lấy refresh token
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }


  refreshToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    return this.http.post(`${this.apiUrl}/refresh`, { token: refreshToken })
      .pipe(
        tap((res: any) => {
          localStorage.setItem('token', res.result.token);
        })
      );
  }


  // Đăng ký
  register(username: string, password: string, dob: string) {
    return this.http.post('http://localhost:8080/users', {
      username,
      password,
      firstName: '',
      lastName: '',
      dob
    });
  }

  // Logout
  logout() {
    const token = this.getToken();
    this.http.post(`${this.apiUrl}/logout`, { token }).subscribe({
      next: () => this.clearSession(),
      error: () => this.clearSession()
    });
  }

  private clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.currentUser = null;
    this.router.navigate(['/login']);
  }

  // Kiểm tra đã login chưa
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // ✅ Lấy lại user từ localStorage (dùng cho header)
  loadUserFromStorage() {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      this.currentUser = JSON.parse(userJson);
    }
  }
}
