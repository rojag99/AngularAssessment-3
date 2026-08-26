import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from } from 'rxjs';

export interface User {
  id?: number | string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone?: string;
  roleId?: string;
  role: string;
  department: string;
  jobTitle?: string;
  status: string;
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
  lastLogin?: string;
  emailVerified?: boolean;
  twoFactorEnabled?: boolean;
  address?: string;
  gender?: string;
  bio?: string;
}

@Injectable({
  providedIn: 'root'
})
export class Activeusersservice {
  private apiUrl = 'http://localhost:3000/users';

  constructor(private http: HttpClient) {}

     getUsers(): Observable<User[]> {
      return from(fetch(this.apiUrl).then((response) => response.json() as Promise<User[]>));
  }

    getOptions(name: string): Observable<any[]> {
      return this.http.get<any[]>('http://localhost:3000/' + name);
    }

  addUser(user: User): Observable<User> {
    return this.http.post<User>(this.apiUrl, user);
  }

  updateUser(user: User): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${user.id}`, user);
  }

  deleteUser(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
