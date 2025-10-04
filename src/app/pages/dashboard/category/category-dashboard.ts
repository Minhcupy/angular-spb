import {Component, OnInit} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {CommonModule} from '@angular/common';
import {FormsModule, NgForm} from '@angular/forms';
import {ToastService} from '../../../service/toast.service';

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

  // trạng thái confirm delete
  confirmDeleteId: number | null = null;

  // ✅ Phân trang
  page = 0;
  size = 5;
  totalPages = 0;
  totalElements = 0;   // tổng số category
  pages: number[] = [];
  startPage = 0;
  endPage = 0;

  constructor(private http: HttpClient, private toast: ToastService) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  // Lấy danh sách category
  loadCategories() {
    this.http.get<any>(`http://localhost:8080/categories/paging?page=${this.page}&size=${this.size}`)
      .subscribe(res => {
        this.categories = res.result.content;
        this.totalPages = res.result.totalPages;
        this.totalElements = res.result.totalElements;

        const maxPagesToShow = 3;
        this.startPage = Math.max(1, this.page - 1);
        this.endPage = Math.min(this.totalPages - 2, this.page + 1);

        if (this.page === 0) {
          this.endPage = Math.min(maxPagesToShow, this.totalPages - 2);
        }
        if (this.page === this.totalPages - 1) {
          this.startPage = Math.max(this.totalPages - maxPagesToShow - 1, 1);
        }

        this.pages = [];
        for (let i = this.startPage; i <= this.endPage; i++) {
          this.pages.push(i);
        }
      });
  }
  goToPage(p: number) {
    if (p >= 0 && p < this.totalPages) {
      this.page = p;
      this.loadCategories();
    }
  }

  addCategory(form: NgForm) {
    if (form.invalid) {
      form.form.markAllAsTouched();
      this.toast.show('⚠️ Vui lòng nhập đúng thông tin trước khi thêm', 'error');
      return;
    }

    this.http.post<any>('http://localhost:8080/categories', this.newCategory).subscribe({
      next: () => {
        this.newCategory = {};
        form.resetForm();
        this.loadCategories();
        this.toast.show('✅ Thêm category thành công', 'success');
      },
      error: () => this.toast.show('❌ Không thể thêm category', 'error')
    });
  }

  // Bắt đầu sửa
  startEdit(c: any) {
    this.editId = c.id;
    this.backupCategory = {...c};
  }

  // Hủy sửa
  cancelEdit() {
    const index = this.categories.findIndex(cat => cat.id === this.editId);
    if (index !== -1) {
      this.categories[index] = {...this.backupCategory};
    }
    this.editId = null;
    this.toast.show('ℹ️ Đã hủy chỉnh sửa', 'info');
  }

  // Lưu sửa
  saveCategory(c: any) {
    this.http.put<any>(`http://localhost:8080/categories/${c.id}`, c).subscribe({
      next: () => {
        this.editId = null;
        this.loadCategories();
        this.toast.show('✅ Cập nhật category thành công', 'success');
      },
      error: () => this.toast.show('❌ Cập nhật thất bại', 'error')
    });
  }

  // Hiện confirm
  showConfirmDelete(id: number) {
    this.confirmDeleteId = id;
  }

  // Hủy confirm
  cancelConfirmDelete() {
    this.confirmDeleteId = null;
  }

  // Xác nhận xóa
  confirmDelete() {
    if (this.confirmDeleteId == null) return;

    this.http.delete<any>(`http://localhost:8080/categories/${this.confirmDeleteId}`).subscribe({
      next: () => {
        this.loadCategories();
        this.toast.show('🗑️ Xóa category thành công', 'success');
        this.confirmDeleteId = null;
      },
      error: (err) => {
        if (err.status === 409) {
          this.toast.show('❌ Không thể xóa: Category đang có Product liên quan', 'error');
        } else {
          this.toast.show('❌ Xóa thất bại', 'error');
        }
        this.confirmDeleteId = null;
      }
    });
  }

  protected readonly Math = Math;
}
