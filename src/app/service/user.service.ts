// src/app/services/user.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost:8080/users';

  constructor(private http: HttpClient) {}

  /** Đăng ký user mới */
  register(user: any): Observable<any> {
    return this.http.post(this.apiUrl, user);
  }

  /** Lấy danh sách tất cả user */
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  /** Lấy chi tiết 1 user */
  getUserById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /** Cập nhật thông tin user (username, email, password, …) */
  updateUser(id: string, user: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, user);
  }

  /** Xóa user */
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /** Cập nhật role cho user */
  updateUserRoles(id: string, roles: string[]): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/roles`, { roles });
  }

  /** Cập nhật permission cho user (nếu BE hỗ trợ trực tiếp) */
  updateUserPermissions(id: string, permissions: string[]): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/permissions`, { permissions });
  }
}
