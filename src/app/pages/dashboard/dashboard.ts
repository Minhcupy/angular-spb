import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryDashboard } from './category/category-dashboard';
import { ProductDashboard } from './product/product-dashboard';
import {Account} from './account/account';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CategoryDashboard, ProductDashboard, Account],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard {
  activeTab: 'category' | 'product' | 'account' = 'category';
}
