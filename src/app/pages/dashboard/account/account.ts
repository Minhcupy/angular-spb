import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../service/user.service';
import { RoleService } from '../../../service/role.service';
import { ToastService } from '../../../service/toast.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './account.html',
  styleUrls: ['../dashboard.css','./account.css']
})
export class Account implements OnInit {
  users: any[] = [];
  roles: any[] = [];

  constructor(
    private userService: UserService,
    private roleService: RoleService,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.loadUsers();
    this.loadRoles();
  }

  loadUsers() {
    this.userService.getUsers().subscribe(res => {
      this.users = res.result.map((u: any) => ({
        ...u,
        selectedRole: u.roles && u.roles.length > 0 ? u.roles[0].name : null
      }));
    });
  }


  loadRoles() {
    this.roleService.getRoles().subscribe(res => this.roles = res.result);
  }

  updateUserRole(user: any) {
    if (!user.selectedRole) {
      this.toast.show("⚠️ Vui lòng chọn role!", "warning");
      return;
    }

    this.userService.updateUserRole(user.id, user.selectedRole)
      .subscribe({
        next: () => this.toast.show("✅ Cập nhật role thành công!", "success"),
        error: (err) => this.toast.show("❌ Lỗi khi cập nhật role: " + err.message, "error")
      });
  }

  deleteUser(userId: string, username: string) {
    if (confirm(`⚠️ Bạn có chắc chắn muốn xóa tài khoản "${username}" không?`)) {
      this.userService.deleteUser(userId).subscribe({
        next: () => {
          this.toast.show("✅ Xóa tài khoản thành công!", "success");
          this.loadUsers();
        },
        error: (err) => this.toast.show("❌ Lỗi khi xóa tài khoản: " + err.message, "error")
      });
    }
  }
}
