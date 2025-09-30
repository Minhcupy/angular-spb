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

  constructor(private auth: AuthService, private router: Router) {}

 onRegister() {
  this.auth.register(this.username, this.password, this.dob).subscribe({
    next: () => this.router.navigate(['/login']),
    error: () => this.error = 'Đăng ký thất bại'
  });
}


}
