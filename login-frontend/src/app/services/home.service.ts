import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiMessageResponse } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class HomeService {
  private readonly apiUrl = '/api';

  constructor(private readonly http: HttpClient) {}

  getHomeMessage(): Observable<ApiMessageResponse> {
    return this.http.get<ApiMessageResponse>(`${this.apiUrl}/home`);
  }
}
