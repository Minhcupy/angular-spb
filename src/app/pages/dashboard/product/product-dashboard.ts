import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../service/toast.service';

@Component({
  selector: 'app-product-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-dashboard.html',
  styleUrls: ['../dashboard.css', './product-dashboard.css']
})
export class ProductDashboard implements OnInit {
  categories: any[] = [];
  products: any[] = [];
  newProduct: any = {
    categoryId: ''
  };
  selectedFile: File | null = null;
  editingProduct: any = null;
  page = 0;
  size = 8;
  totalPages = 0;
  totalElements = 0;
  pages: number[] = [];

  startPage = 0;
  endPage = 0;

  // confirm delete state
  confirmDeleteId: number | null = null;

  constructor(private http: HttpClient, private toast: ToastService) { }


  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  showConfirmDelete(id: number) {
    this.confirmDeleteId = id;
  }

  cancelConfirmDelete() {
    this.confirmDeleteId = null;
  }
  confirmDelete() {
    if (this.confirmDeleteId == null) return;

    this.http.delete<any>(`http://localhost:8080/products/${this.confirmDeleteId}`).subscribe({
      next: () => {
        this.loadProducts();
        this.toast.show('🗑️ Xóa sản phẩm thành công', 'success');
        this.confirmDeleteId = null;
      },
      error: (err) => {
        if (err.status === 409) {
          this.toast.show('❌ Không thể xóa: Sản phẩm đang được sử dụng', 'error');
        } else {
          this.toast.show('❌ Xóa sản phẩm thất bại', 'error');
        }
        this.confirmDeleteId = null;
      }
    });
  }


  loadCategories() {
    this.http.get<any>('http://localhost:8080/categories').subscribe(res => {
      this.categories = res.result;
    });
  }

  loadProducts() {
    this.http.get<any>(`http://localhost:8080/products?page=${this.page}&size=${this.size}`)
      .subscribe(res => {
        this.products = res.result.content;
        this.totalPages = res.result.totalPages;
        this.totalElements = res.result.totalElements;

        // ✅ Cửa sổ trang động (hiện tối đa 3 số)
        const maxPagesToShow = 3;
        let start = Math.max(1, this.page - 1);
        let end = Math.min(this.totalPages - 2, this.page + 1);

        if (this.page === 0) {
          end = Math.min(maxPagesToShow, this.totalPages - 2);
        }
        if (this.page === this.totalPages - 1) {
          start = Math.max(this.totalPages - maxPagesToShow - 1, 1);
        }

        this.pages = [];
        for (let i = start; i <= end; i++) {
          this.pages.push(i);
        }
      });
  }

  private handleError(err: any, fallbackMsg: string) {
    if (err.error?.result) {
      // ⚡ Có map lỗi trả từ backend
      Object.values(err.error.result).forEach((msg) => {
        this.toast.show(`❌ ${msg}`, 'error');
      });
    } else if (err.error?.message) {
      // ⚡ Có message trực tiếp
      this.toast.show(`❌ ${err.error.message}`, 'error');
    } else {
      // ⚡ Không có gì
      this.toast.show(`❌ ${fallbackMsg}`, 'error');
    }
  }


  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  addProduct(form: any) {
    if (form.invalid) {
      form.form.markAllAsTouched();
      this.toast.show('⚠️ Vui lòng nhập đúng thông tin trước khi thêm', 'error');
      return;
    }

    // ✅ Check trùng tên trong cùng danh mục
    const isDuplicate = this.products.some(
      p =>
        p.name.trim().toLowerCase() === this.newProduct.name.trim().toLowerCase() &&
        p.categoryId === +this.newProduct.categoryId
    );

    if (isDuplicate) {
      this.toast.show('⚠️ Tên sản phẩm đã tồn tại trong cùng danh mục', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.newProduct.name);
    formData.append('categoryId', this.newProduct.categoryId);
    formData.append('quantity', this.newProduct.quantity);
    formData.append('price', this.newProduct.price);
    formData.append('description', this.newProduct.description || '');
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.http.post<any>('http://localhost:8080/products', formData).subscribe({
      next: () => {
        this.newProduct = { categoryId: '' };
        this.selectedFile = null;
        form.resetForm({ categoryId: '' });
        this.loadProducts();
        this.toast.show('✅ Thêm sản phẩm thành công', 'success');
      },
      error: (err) => this.handleError(err, 'Không thêm được sản phẩm')
    });
  }



  startEditProduct(p: any) {
    this.editingProduct = { ...p };
    this.selectedFile = null;

    // 🔑 Map từ categoryName sang categoryId
    const matchedCategory = this.categories.find(
      (c) => c.name.trim().toLowerCase() === p.categoryName.trim().toLowerCase()
    );
    if (matchedCategory) {
      this.editingProduct.categoryId = matchedCategory.id;
    }
  }


  saveEditProduct() {
    if (!this.editingProduct) return;

    // ✅ Check trùng tên & cùng danh mục
    const isDuplicate = this.products.some(
      p =>
        p.id !== this.editingProduct.id &&
        p.name.trim().toLowerCase() === this.editingProduct.name.trim().toLowerCase() &&
        p.categoryId === +this.editingProduct.categoryId
    );

    if (isDuplicate) {
      this.toast.show('⚠️ Tên sản phẩm đã tồn tại trong cùng danh mục', 'error');
      return;
    }

    // ⚠️ Validate chung
    if (!this.editingProduct.name || this.editingProduct.name.length < 2 ||
      !this.editingProduct.categoryId ||
      !this.editingProduct.quantity || this.editingProduct.quantity < 1 ||
      !this.editingProduct.price || this.editingProduct.price < 1000) {
      this.toast.show('⚠️ Vui lòng nhập đúng thông tin trước khi lưu', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.editingProduct.name);
    formData.append('categoryId', this.editingProduct.categoryId);
    formData.append('quantity', this.editingProduct.quantity);
    formData.append('price', this.editingProduct.price);
    formData.append('description', this.editingProduct.description || '');
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.http.put<any>(`http://localhost:8080/products/${this.editingProduct.id}`, formData).subscribe({
      next: () => {
        this.editingProduct = null;
        this.selectedFile = null;
        this.loadProducts();
        this.toast.show('✅ Cập nhật thành công', 'success');
      },
      error: (err) => this.handleError(err, '❌ Cập nhật thất bại')
    });
  }


  cancelEdit() {
    this.editingProduct = null;
    this.selectedFile = null;
  }

  deleteProduct(id: number) {
    if (!confirm('Bạn có chắc muốn xóa?')) return;
    this.http.delete<any>(`http://localhost:8080/products/${id}`).subscribe({
      next: () => {
        this.loadProducts();
        this.toast.show('🗑️ Xóa sản phẩm thành công', 'success'); // ✅ thêm toast
      },
      error: () => this.toast.show('❌ Xóa sản phẩm thất bại', 'error')
    });
  }

  exportReport(format: 'pdf' | 'html') {
    this.http.get(`http://localhost:8080/reports/${format}`, {
      responseType: 'blob'
    }).subscribe({
      next: (blob) => {
        const fileName = format === 'pdf' ? 'products.pdf' : 'products.html';
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toast.show(`📄 Xuất báo cáo ${format.toUpperCase()} thành công`, 'success');
      },
      error: () => this.toast.show('❌ Xuất báo cáo thất bại', 'error')
    });
  }

  goToPage(p: number) {
    if (p >= 0 && p < this.totalPages) {
      this.page = p;
      this.loadProducts();
    }
  }

  protected readonly Math = Math;
}
