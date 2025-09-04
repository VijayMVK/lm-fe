import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AccountService } from './location-management/utils/services/account.service';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {

  constructor(private readonly accountService: AccountService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const authenticatedRequest = request.url.includes('user-details-token') ? request: request.clone({
      headers: request.headers.set('Authorization', `Bearer ${this.accountService.getToken()}`)
    });

    return next.handle(authenticatedRequest);
  }
}
