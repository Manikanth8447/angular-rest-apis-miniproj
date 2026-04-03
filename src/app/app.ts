import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { User } from './models/user';
import { UserService } from './services/user-service';
import { isActive } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // userService = inject(UserService);
  // users = toSignal<User[]>(this.userService.getUsers());

  // users: User[] = [];

  users = signal<User[]>([]);
  name = signal(<string>'');
  email = signal(<string>'');

  editingUpdateID = signal<number | null>(null);

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
    });
  }

  // Click Edit button
  editUser(user: User) {
    this.editingUpdateID.set(user.id!);
    this.name.set(user.name);
    this.email.set(user.email);
  }

  // Add and Update user
  submitForm() {
    const payload: User = {
      name: this.name(),
      email: this.email(),
      isActive: true,
    };
    // Update existing user
    if (this.editingUpdateID() !== null) {
      this.userService.updateUser(this.editingUpdateID()!, payload).subscribe(() => {
        alert('User updated successfully!');
        this.afterSave();
      });
    } else {
      // Add new user
      this.userService.addUser(payload)
      .subscribe(() => {
        alert('User added successfully!');
        this.afterSave();
      });
    }
  }
  
  toggleStatus(user: User) {
    this.userService.updateUserStatus(user.id!, !user.isActive)
    .subscribe(() => {
      this.users.update(list  => 
        list.map( u => 
        u.id === user.id ? {...u, isActive: !u.isActive}: u
        )
      )
    });
  }

  deleteUser(user : User) {
    const confirmDelete = confirm(`Are you sure you want to delete user - "${user.name}"?`);
    if (!confirmDelete) return;
    this.userService.deleteUser(user.id!)
    .subscribe(() => {
      this.users.update(list => list.filter(u => u.id !== user.id));
    });
  }

  afterSave() {
    this.loadUsers();
    this.name.set('');
    this.email.set('');
    this.editingUpdateID.set(null);
  }
}
