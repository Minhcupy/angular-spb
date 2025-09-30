import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../service/auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

export const TokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  // Bỏ qua /auth/refresh để tránh loop
  if (req.url.includes('/auth/refresh')) {
    return next(req);
  }

  const token = auth.getToken();
  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && token) {
        return auth.refreshToken().pipe(
          switchMap((res: any) => {
            const newToken = res?.result?.token;
            if (newToken) {
              localStorage.setItem('token', newToken);
              const newReq = req.clone({
                setHeaders: { Authorization: `Bearer ${newToken}` }
              });
              return next(newReq);
            }
            auth.logout();
            return throwError(() => error);
          }),
          catchError(err => {
            auth.logout();
            return throwError(() => err);
          })
        );
      }
      return throwError(() => error);
    })
  );
};
