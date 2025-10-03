// src/app/service/role.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private apiUrl = 'http://localhost:8080/roles'; // trỏ tới RoleController backend

  constructor(private http: HttpClient) {}

  /** Lấy tất cả role */
  getAll(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  /** Tạo role mới */
  create(role: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, role);
  }

  /** Xóa role */
  delete(roleName: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${roleName}`);
  }
}
