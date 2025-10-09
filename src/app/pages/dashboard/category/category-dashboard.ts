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

  selectedCategory: any = null;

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
      error: (err) => {
        // Ưu tiên lấy message từ backend
        if (err.error?.message) {
          this.toast.show(`❌ ${err.error.message}`, 'error');
        } else if (err.error?.result) {
          // (phòng khi backend sau này trả về map lỗi)
          const errors = err.error.result;
          Object.values(errors).forEach(msg => {
            this.toast.show(`❌ ${msg}`, 'error');
          });
        } else {
          this.toast.show('❌ Lỗi không xác định khi thêm category', 'error');
        }
      }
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
    // ⚡ Kiểm tra trùng tên với các category khác (trừ chính nó)
    const isDuplicate = this.categories.some(
      cat => cat.id !== c.id && cat.name.trim().toLowerCase() === c.name.trim().toLowerCase()
    );

    if (isDuplicate) {
      this.toast.show('⚠️ Tên Category đã tồn tại', 'error');
      return; // dừng không gửi request
    }

    this.http.put<any>(`http://localhost:8080/categories/${c.id}`, c).subscribe({
      next: () => {
        this.editId = null;
        this.loadCategories();
        this.toast.show('✅ Cập nhật category thành công', 'success');
      },
      error: (err) => {
        // Ưu tiên lấy message từ backend
        if (err.error?.message) {
          this.toast.show(`❌ ${err.error.message}`, 'error');
        } else if (err.error?.result) {
          // (phòng khi backend sau này trả về map lỗi)
          const errors = err.error.result;
          Object.values(errors).forEach(msg => {
            this.toast.show(`❌ ${msg}`, 'error');
          });
        } else {
          this.toast.show('❌ Lỗi không xác định khi thêm category', 'error');
        }
      }
    });
  }


  // Hiện confirm
  showConfirmDelete(id: number) {
    this.confirmDeleteId = id;
    this.selectedCategory = this.categories.find(c => c.id === id);
  }

  // Hủy confirm
  cancelConfirmDelete() {
    this.confirmDeleteId = null;
    this.selectedCategory = null;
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
        if (err.error?.message?.includes('Category này đang chứa sản phẩm')) {
          this.toast.show('⚠️ Không thể xóa: Category đang có sản phẩm liên quan', 'error');
        } else {
          this.toast.show('❌ Xóa category thất bại', 'error');
        }
        this.confirmDeleteId = null;
      }
    });
  }



  protected readonly Math = Math;
}
