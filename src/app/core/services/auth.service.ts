import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiResponse, AuthResponse, LoginRequest, RegisterRequest } from '../models/interfaces';
import { environment } from 'src/environments/environment';


@Injectable({ providedIn: 'root' })
export class AuthService {
    private apiUrl = environment.apiUrl;
    private _user = signal<{ fullName: string; email: string; role: string } | null>(null);
    user = this._user.asReadonly();
    isAuthenticated = computed(() => !!this._user());

    constructor(private http: HttpClient, private router: Router) {
        this.loadFromStorage();
    }

    private loadFromStorage(): void {
        const token = localStorage.getItem('accessToken');
        const userData = localStorage.getItem('user');
        if (token && userData) {
            this._user.set(JSON.parse(userData));
        }
    }

    login(credentials: LoginRequest): Observable<ApiResponse<AuthResponse>> {
        return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/login`, credentials).pipe(
            tap(res => {
                if (res.success) {
                    localStorage.setItem('accessToken', res.data.accessToken);
                    localStorage.setItem('refreshToken', res.data.refreshToken);
                    const user = { fullName: res.data.fullName, email: res.data.email, role: res.data.role };
                    localStorage.setItem('user', JSON.stringify(user));
                    this._user.set(user);
                }
            })
        );
    }

    register(data: RegisterRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/auth/register`, data);
    }

    logout(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        this._user.set(null);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('accessToken');
    }
}
