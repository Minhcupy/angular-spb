import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  username = '';
  password = '';
  error = '';
  success = '';

  constructor(private auth: AuthService, private router: Router) {}

  /** ✅ Validate dữ liệu trước khi gửi */
  validateForm(): string | null {
    if (!this.username.trim()) return 'Tên đăng nhập không được để trống';
    if (!this.password.trim()) return 'Mật khẩu không được để trống';
    return null;
  }

  onLogin() {
    this.error = '';
    this.success = '';

    const msg = this.validateForm();
    if (msg) {
      this.error = msg;
      return;
    }

    this.auth.login(this.username, this.password).subscribe({
      next: () => {
        this.success = 'Đăng nhập thành công! Đang chuyển hướng...';
        setTimeout(() => this.router.navigate(['/home']), 1200);
      },
      error: () => {
        this.error = 'Sai tài khoản hoặc mật khẩu';
      }
    });
  }
}
