import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { AuthService } from './service/auth.service';
import {ToastComponent} from './layout/toast/toast';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header, ToastComponent],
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
