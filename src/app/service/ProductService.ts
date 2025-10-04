import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  code: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  quantity: number;
}

export interface PagedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:8080/products';

  constructor(private http: HttpClient) {}

  getProducts(page: number, size: number): Observable<PagedResponse<Product>> {
    return this.http.get<PagedResponse<Product>>(
      `${this.apiUrl}?page=${page}&size=${size}`
    );
  }

  getProductsByCategory(categoryId: number, page: number, size: number): Observable<PagedResponse<Product>> {
    return this.http.get<PagedResponse<Product>>(
      `${this.apiUrl}/category/${categoryId}?page=${page}&size=${size}`
    );
  }

  searchProducts(keyword: string, page: number, size: number): Observable<PagedResponse<Product>> {
    return this.http.get<PagedResponse<Product>>(
      `${this.apiUrl}/search?keyword=${keyword}&page=${page}&size=${size}`
    );
  }
}

