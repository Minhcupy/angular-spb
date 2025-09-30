import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-category-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './category-dashboard.html',
  styleUrls: ['../dashboard.css', './category-dashboard.css']
})
export class CategoryDashboard implements OnInit {
  categories: any[] = [];
  newCategory: any = {};

  // trạng thái edit
  editId: number | null = null;
  backupCategory: any = {};

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  // Lấy danh sách category
  loadCategories() {
    this.http.get<any>('http://localhost:8080/categories').subscribe(res => {
      this.categories = res.result;
    });
  }

  // Thêm category
  addCategory() {
    this.http.post<any>('http://localhost:8080/categories', this.newCategory).subscribe(() => {
      this.newCategory = {};
      this.loadCategories();
    });
  }

  // Bắt đầu sửa (bật input trong bảng)
  startEdit(c: any) {
    this.editId = c.id;
    this.backupCategory = { ...c }; // lưu dữ liệu cũ để hủy
  }

  // Hủy sửa
  cancelEdit() {
    const index = this.categories.findIndex(cat => cat.id === this.editId);
    if (index !== -1) {
      this.categories[index] = { ...this.backupCategory };
    }
    this.editId = null;
  }

  // Lưu sửa
  saveCategory(c: any) {
    this.http.put<any>(`http://localhost:8080/categories/${c.id}`, c)
      .subscribe(() => {
        this.editId = null;
        this.loadCategories();
      });
  }

  // Xóa category
  deleteCategory(id: number) {
    this.http.delete<any>(`http://localhost:8080/categories/${id}`).subscribe(() => {
      this.loadCategories();
    });
  }
}
