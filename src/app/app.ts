import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header';
import { AuthService } from './service/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  protected readonly title = signal('angular-spb');

  constructor(private auth: AuthService) {}

  ngOnInit() {
    // ✅ Khi app load, kiểm tra token/refreshToken
    this.auth.initAuth();
  }
}
