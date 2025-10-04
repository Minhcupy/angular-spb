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
  getUsers(): Observable<any> {
    // BE trả { code, result } => nên để Observable<any>
    return this.http.get<any>(this.apiUrl);
  }

  /** Lấy chi tiết 1 user */
  getUserById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /** Cập nhật thông tin user (username, email, password, …) */
  updateUser(id: string, user: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, user);
  }
// ✅ Lấy user có phân trang
  getUsersPaging(page: number, size: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/paging?page=${page}&size=${size}`);
  }

  /** Xóa user */
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /** Gán role cho user */
  updateUserRole(userId: string, roleName: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${userId}/roles`, { name: roleName });
  }
}
