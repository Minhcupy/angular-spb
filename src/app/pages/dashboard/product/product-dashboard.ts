import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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
  newProduct: any = {};
  selectedFile: File | null = null;
  editingProduct: any = null;
  page = 0;
  size = 8;   // ✅ mỗi trang 8 sản phẩm
  totalPages = 0;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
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
      });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  addProduct() {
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
        this.newProduct = {};
        this.selectedFile = null;
        this.loadProducts();
        alert('✅ Thêm sản phẩm thành công');
      },
      error: () => alert('❌ Không thêm được sản phẩm')
    });
  }

  startEditProduct(p: any) {
    this.editingProduct = { ...p };
    this.selectedFile = null;
  }

  saveEditProduct() {
    if (!this.editingProduct) return;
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
        alert('✅ Cập nhật thành công');
      },
      error: () => alert('❌ Cập nhật thất bại')
    });
  }

  cancelEdit() {
    this.editingProduct = null;
    this.selectedFile = null;
  }

  deleteProduct(id: number) {
    if (!confirm('Bạn có chắc muốn xóa?')) return;
    this.http.delete<any>(`http://localhost:8080/products/${id}`).subscribe(() => {
      this.loadProducts();
    });
  }

  exportReport(format: 'pdf' | 'html') {
    this.http.get(`http://localhost:8080/reports/${format}`, {
      responseType: 'blob' // nhận file blob
    }).subscribe({
      next: (blob) => {
        const fileName = format === 'pdf' ? 'products.pdf' : 'products.html';
        const url = window.URL.createObjectURL(blob);

        // Tạo link ẩn để tải file
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();

        // Dọn dẹp
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error(err);
        alert('❌ Xuất báo cáo thất bại');
      }
    });
  }
  goToPage(p: number) {
    if (p >= 0 && p < this.totalPages) {
      this.page = p;
      this.loadProducts();
    }
  }
}
