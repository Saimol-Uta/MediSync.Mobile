import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (!auth.isAuthenticated()) {
        router.navigate(['/login']);
        return false;
    }

    const allowedRoles: string[] = (route.data?.['roles'] || []).map((r: string) => auth.normalizeRole(r));
    const userRole = auth.getRole();

    if (allowedRoles.length === 0 || allowedRoles.includes(userRole)) {
        return true;
    }

    // Redirige a su home o a /login si no coincide
    const homeRoute = auth.getHomeRouteForCurrentUser();
    router.navigate([homeRoute]);
    return false;
};
