import { Injectable } from '@angular/core';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning'; // 👉 thêm warning
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  toasts: Toast[] = [];

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') {
    const toast: Toast = { message, type };
    this.toasts.push(toast);

    // Auto remove sau 3 giây
    setTimeout(() => this.removeToast(toast), 3000);
  }

  removeToast(toast: Toast) {
    this.toasts = this.toasts.filter(t => t !== toast);
  }
}
