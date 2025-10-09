import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {
  username = '';
  password = '';
  dob = '';
  error = '';
  success = '';

  constructor(private auth: AuthService, private router: Router) {}

  /** ✅ Validate dữ liệu trước khi gửi */
  validateForm(): string | null {
    if (!this.username.trim()) return 'Tên đăng nhập không được để trống';
    if (!this.password.trim()) return 'Mật khẩu không được để trống';
    if (this.password.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự';
    if (!this.dob) return 'Vui lòng chọn ngày sinh';

    const dobDate = new Date(this.dob);
    const today = new Date();

    if (dobDate > today) return 'Ngày sinh không hợp lệ';

    const age = today.getFullYear() - dobDate.getFullYear();
    if (age < 10) return 'Bạn phải đủ 10 tuổi trở lên';

    return null; // hợp lệ
  }

  onRegister() {
    this.error = '';
    this.success = '';

    const validateMsg = this.validateForm();
    if (validateMsg) {
      this.error = validateMsg;
      return;
    }

    this.auth.register(this.username, this.password, this.dob).subscribe({
      next: () => {
        this.success = 'Đăng ký thành công! Chuyển hướng đến trang đăng nhập...';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: () => this.error = 'Đăng ký thất bại, vui lòng thử lại'
    });
  }
}
