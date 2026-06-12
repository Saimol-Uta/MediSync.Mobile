import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse, RegisterRequest } from '../models/interfaces';
import { environment } from 'src/environments/environment';

type StoredUser = {
    idUsuario: number;
    fullName: string;
    email: string;
    role: string;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly apiUrl = environment.apiUrl;
    private readonly _user = signal<StoredUser | null>(null);
    user = this._user.asReadonly();
    isAuthenticated = computed(() => !!this.getToken() && !!this._user());

    constructor(private http: HttpClient, private router: Router) {
        this.loadFromStorage();
    }

    private loadFromStorage(): void {
        const token = this.getToken();
        const userData = localStorage.getItem('usuario') ?? localStorage.getItem('user');

        if (!token || !userData) {
            this._user.set(null);
            return;
        }

        try {
            const parsed = JSON.parse(userData) as Partial<StoredUser> & { nombres?: string; apellidos?: string };
            const role = this.normalizeRole(String(parsed.role ?? ''));
            if (role !== 'PACIENTE' && role !== 'MEDICO' && role !== 'ADMIN') {
                this.clearSession();
                return;
            }

            const user: StoredUser = {
                idUsuario: Number(parsed.idUsuario ?? 0),
                fullName: this.normalizeFullName(parsed),
                email: String(parsed.email ?? ''),
                role,
            };

            if (!user.idUsuario || !user.email) {
                this.clearSession();
                return;
            }

            this._user.set(user);
        } catch {
            this.clearSession();
        }
    }

    login(credentials: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/Auth/login`, credentials).pipe(
            tap(res => {
                const role = this.normalizeRole(res.rol);
                if (role !== 'PACIENTE' && role !== 'MEDICO' && role !== 'ADMIN') {
                    this.clearSession();
                    throw new Error('Esta aplicacion solo está disponible para usuarios autorizados.');
                }

                const user: StoredUser = {
                    idUsuario: res.idUsuario,
                    fullName: res.nombres,
                    email: credentials.correo,
                    role: role,
                };

                this.persistSession(res.token, user);
            })
        );
    }

    register(data: RegisterRequest): Observable<{ mensaje: string }> {
        return this.http.post<{ mensaje: string }>(`${this.apiUrl}/Auth/registro/paciente`, data);
    }

    logout(): void {
        this.clearSession();
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('accessToken') ?? localStorage.getItem('token');
    }

    getUserId(): number | null {
        return this._user()?.idUsuario ?? this.getStoredUser()?.idUsuario ?? null;
    }

    getRole(): string {
        return this.normalizeRole(this._user()?.role ?? this.getStoredUser()?.role ?? '');
    }

    getStoredUser(): StoredUser | null {
        const raw = localStorage.getItem('usuario') ?? localStorage.getItem('user');
        if (!raw) return null;

        try {
            const parsed = JSON.parse(raw) as Partial<StoredUser> & { nombres?: string; apellidos?: string };
            const idUsuario = Number(parsed.idUsuario ?? 0);
            if (!idUsuario) return null;

            return {
                idUsuario,
                fullName: this.normalizeFullName(parsed),
                email: String(parsed.email ?? ''),
                role: this.normalizeRole(String(parsed.role ?? '')),
            };
        } catch {
            return null;
        }
    }

    getStoredUserName(): string {
        return this._user()?.fullName ?? this.getStoredUser()?.fullName ?? 'Usuario';
    }

    getDisplayLabel(): string {
        const user = this._user() ?? this.getStoredUser();
        if (!user) return 'Usuario';

        const shortName = user.fullName.split(/\s+/).slice(0, 2).filter(Boolean).join(' ').trim();
        return shortName || 'Usuario';
    }

    getHomeRouteForCurrentUser(): string {
        const role = this.getRole();
        if (role === 'MEDICO') return '/doctor/agenda';
        if (role === 'ADMIN') return '/admin/dashboard';
        return '/tabs/home';
    }

    private persistSession(token: string, user: StoredUser): void {
        localStorage.setItem('accessToken', token);
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(user));
        localStorage.setItem('user', JSON.stringify(user));
        this._user.set(user);
    }

    private clearSession(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('usuario');
        localStorage.removeItem('user');
        this._user.set(null);
    }

    normalizeRole(role: string | null | undefined): string {
        if (!role) return '';
        const clean = role.trim().toUpperCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

        if (clean === 'MEDICO') return 'MEDICO';
        if (clean === 'ADMIN' || clean === 'ADMINISTRADOR') return 'ADMIN';
        if (clean === 'PACIENTE' || clean === 'PATIENT') return 'PACIENTE';

        return '';
    }

    private normalizeFullName(user: Partial<StoredUser> & { nombres?: string; apellidos?: string }): string {
        const fullName = String(user.fullName ?? '').trim();
        if (fullName) return fullName;

        const nombres = String(user.nombres ?? '').trim();
        const apellidos = String(user.apellidos ?? '').trim();
        return [nombres, apellidos].filter(Boolean).join(' ').trim();
    }
}
