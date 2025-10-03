import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../service/user.service';
import { RoleService } from '../../../service/role.service';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-account',
  imports: [CommonModule, FormsModule],
  templateUrl: './account.html',
  styleUrls: ['./account.css']
})
export class Account implements OnInit {
  users: any[] = [];
  roles: any[] = [];

  constructor(private userService: UserService, private roleService: RoleService) {}

  ngOnInit() {
    this.loadUsers();
    this.loadRoles();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe((res: any) => {
      this.users = res.result; // nếu BE trả về {result: [...]}
      // hoặc this.users = res; // nếu BE trả thẳng mảng
    });
  }

  loadRoles(): void {
    this.roleService.getAll().subscribe((res: any) => {
      this.roles = res.result;
    });
  }


  updateRole(user: any) {
    this.userService.updateUserRoles(user.id, user.role).subscribe(() => {
      alert("Cập nhật role thành công");
    });
  }

  deleteUser(id: string) {
    this.userService.deleteUser(id).subscribe(() => {
      this.loadUsers();
    });
  }

  openCreateUser() {
    // mở modal thêm user
  }

  editUser(user: any) {
    // mở modal sửa user
  }
}
