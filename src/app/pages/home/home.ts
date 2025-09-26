import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit {
  products: any[] = [];
  page = 0;
  size = 8;
  totalPages = 0;
  pages: number[] = [];

  categoryId?: number;
  searchKeyword?: string;

  constructor(private http: HttpClient, private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.categoryId = params['category'];
      this.searchKeyword = params['search'];

      this.page = 0; // reset khi filter mới

      if (this.searchKeyword) {
        this.loadSearchProducts(this.searchKeyword, this.page);
      } else if (this.categoryId) {
        this.loadProductsByCategory(this.categoryId, this.page);
      } else {
        this.loadProducts(this.page);
      }
    });
  }

  loadSearchProducts(keyword: string, page: number) {
    this.http.get<any>(`http://localhost:8080/products/search?keyword=${keyword}`).subscribe({
      next: res => {
        this.products = res.result || [];
        this.totalPages = 1; // search hiện tại chưa phân trang
        this.page = 0;
        this.pages = [0];
      },
      error: err => console.error(err)
    });
  }

  loadProducts(page: number) {
    this.http.get<any>(`http://localhost:8080/products?page=${page}&size=${this.size}`).subscribe({
      next: res => {
        this.products = res.result.content || [];
        this.totalPages = res.result.totalPages;
        this.page = res.result.number;
        this.pages = Array.from({ length: this.totalPages }, (_, i) => i);
      },
      error: err => console.error(err)
    });
  }

  loadProductsByCategory(categoryId: number, page: number) {
    this.http.get<any>(`http://localhost:8080/products/category/${categoryId}?page=${page}&size=${this.size}`).subscribe({
      next: res => {
        this.products = res.result.content || [];
        this.totalPages = res.result.totalPages;
        this.page = res.result.number;
        this.pages = Array.from({ length: this.totalPages }, (_, i) => i);
      },
      error: err => console.error(err)
    });
  }

  goToPage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      if (this.searchKeyword) {
        this.loadSearchProducts(this.searchKeyword, page);
      } else if (this.categoryId) {
        this.loadProductsByCategory(this.categoryId, page);
      } else {
        this.loadProducts(page);
      }
    }
  }
}
