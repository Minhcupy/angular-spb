import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class Header implements OnInit {
  categories: any[] = [];
  searchKeyword: string = '';
  mobileMenuOpen = false;

  constructor(
    public auth: AuthService,
    private router: Router,
    private http: HttpClient
  ) { }

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.http.get<any>('http://localhost:8080/categories').subscribe({
      next: res => {
        this.categories = res.result || res || [];
      },
      error: err => console.error(err)
    });
  }

  logout() {
    this.auth.logout();
  }

  goToCategory(catId: number) {
    this.router.navigate(['/home'], { queryParams: { category: catId } });
    this.mobileMenuOpen = false;
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  searchProduct() {
    if (!this.searchKeyword.trim()) return;
    this.router.navigate(['/home'], { queryParams: { search: this.searchKeyword } });
    this.searchKeyword = '';
  }
}
