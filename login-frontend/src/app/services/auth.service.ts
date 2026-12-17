import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap, timeout } from 'rxjs';
import { ApiMessageResponse, LoginRequest } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = '/api';
  private readonly storageKey = 'loggedInUser';

  constructor(private readonly http: HttpClient) {}

  login(payload: LoginRequest): Observable<ApiMessageResponse> {
    return this.http
      .post<ApiMessageResponse>(`${this.apiUrl}/auth/login`, payload)
      .pipe(
        timeout(15000),
        tap(() => localStorage.setItem(this.storageKey, payload.username))
      );
  }

  logout(): Observable<ApiMessageResponse> {
    return this.http
      .post<ApiMessageResponse>(`${this.apiUrl}/auth/logout`, {})
      .pipe(tap(() => this.clearLoggedInUser()));
  }

  isLoggedIn(): boolean {
    return localStorage.getItem(this.storageKey) !== null;
  }

  clearLoggedInUser(): void {
    localStorage.removeItem(this.storageKey);
  }
}
