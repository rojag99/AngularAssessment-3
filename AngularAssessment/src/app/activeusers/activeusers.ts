import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { Activeusersservice, User } from '../services/activeusersservice';
@Component({
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgbModalModule],
  selector: 'app-activeusers',
  templateUrl: './activeusers.html',
})
export class Activeusers implements OnInit {
  constructor(
    private service: Activeusersservice,
    private modalService: NgbModal,
    private formBuilder: FormBuilder,
    private router: Router,
    private changeDetector: ChangeDetectorRef
  ) {
    this.userForm = this.formBuilder.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      role: ['', Validators.required],
      roleId: [''],
      department: ['', Validators.required],
      jobTitle: [''],
      avatar: [''],
      status: ['Active', Validators.required]
    });
  }

  users: User[] = [];
  filteredUsers: User[] = [];
  searchTerm = '';
  loading = false;
  message = '';
  errorMessage = '';
  editingUser: User | null = null;
  activeTab = 'active';
  roles: any[] = [];
  departments: any[] = [];
  designations: any[] = [];
  statuses: any[] = [];
  optionsLoaded = false;
  userForm: FormGroup;

  ngOnInit(): void {
    this.activeTab = this.router.url.includes('inactiveusers') ? 'inactive' : 'active';
    this.loadUsers();
  }

  loadOptions(): void {
    if (this.optionsLoaded) {
      return;
    }

    this.service.getOptions('roles').subscribe((data) => this.roles = data);
    this.service.getOptions('departments').subscribe((data) => this.departments = data);
    this.service.getOptions('designations').subscribe((data) => this.designations = data);
    this.service.getOptions('userStatuses').subscribe((data) => {
      this.statuses = data;
      this.optionsLoaded = true;
    });
  }

  getOptionName(option: any): string {
    return option.name || option.role || option.title || option.status || option.value;
  }

  getRoleId(roleName: string): string {
    const role = this.roles.find((item) => this.getOptionName(item) === roleName);
    return role ? role.id : '';
  }

  loadUsers(): void {
    this.loading = true;
    this.service.getUsers().subscribe({
      next: (users) => {
        this.users = Array.isArray(users) ? users : [];
        this.loading = false;
        this.filterUsers();
        this.changeDetector.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.showError('Unable to load users. Check that the API is running.');
        this.changeDetector.detectChanges();
      }
    });
  }

  filterUsers(): void {
    const text = this.searchTerm.toLowerCase().trim();
    this.filteredUsers = this.users.filter((user) => {
      const status = String(user.status || '').trim().toLowerCase();
      const firstName = String(user.firstName || '');
      const lastName = String(user.lastName || '');
      const username = String(user.username || '');
      const email = String(user.email || '');
      let correctStatus = status === 'active';
      if (this.activeTab === 'inactive') {
        correctStatus = status === 'inactive';
      }
      return correctStatus && `${firstName} ${lastName} ${username} ${email}`.toLowerCase().includes(text);
    });
  }

  openAddModal(template: TemplateRef<any>): void {
    this.editingUser = null;
    this.userForm.reset({ status: 'Active' });
    this.loadOptions();
    this.modalService.open(template);
  }

  openEditModal(template: TemplateRef<any>, user: User): void {
    this.editingUser = user;
    this.userForm.patchValue(user);
    this.loadOptions();
    this.modalService.open(template);
  }

  selectAvatar(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.userForm.patchValue({ avatar: reader.result as string });
    };
    reader.readAsDataURL(file);
  }

  saveUser(modal: NgbActiveModal): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const value = this.userForm.getRawValue();
    const usernameExists = this.users.some((user) => {
      return user.id !== this.editingUser?.id && user.username.toLowerCase() === value.username!.toLowerCase();
    });
    if (usernameExists) {
      this.showError('Username already exists.');
      return;
    }

    const emailExists = this.users.some((user) => {
      return user.id !== this.editingUser?.id && user.email.toLowerCase() === value.email!.toLowerCase();
    });
    if (emailExists) {
      this.showError('Email already exists.');
      return;
    }

    const user: User = {
      firstName: value.firstName!,
      lastName: value.lastName!,
      username: value.username!,
      email: value.email!,
      phone: value.phone || '',
      role: value.role!,
      roleId: value.roleId || this.getRoleId(value.role!),
      department: value.department!,
      jobTitle: value.jobTitle || '',
      avatar: value.avatar || '',
      status: value.status!,
      updatedAt: new Date().toISOString()
    };

    let request;
    if (this.editingUser) {
      request = this.service.updateUser({ ...this.editingUser, ...user, id: this.editingUser.id });
    } else {
      request = this.service.addUser({ ...user, createdAt: new Date().toISOString() });
    }

    request.subscribe({
      next: () => {
        modal.close();
        if (this.editingUser) {
          this.showMessage('User updated successfully.');
        } else {
          this.showMessage('User added successfully.');
        }
        this.loadUsers();
      },
      error: () => {
        this.showError('Unable to save user.');
      }
    });
  }

  confirmDelete(template: TemplateRef<any>, user: User): void {
    this.editingUser = user;
    this.modalService.open(template);
  }

  deleteUser(modal: NgbActiveModal): void {
    if (!this.editingUser?.id) {
      return;
    }

    this.service.deleteUser(this.editingUser.id).subscribe({
      next: () => {
        modal.close();
        this.showMessage('User deleted successfully.');
        this.loadUsers();
      },
      error: () => {
        modal.close();
        this.showError('Unable to delete user.');
      }
    });
  }

  showMessage(message: string): void {
    this.message = message;
    this.errorMessage = '';
  }

  showError(message: string): void {
    this.errorMessage = message;
    this.message = '';
  }

}
