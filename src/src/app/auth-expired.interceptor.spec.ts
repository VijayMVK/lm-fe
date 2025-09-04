import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { AuthExpiredInterceptor } from './auth-expired.interceptor';


describe('Auth Expired Interceptor', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthExpiredInterceptor,
          multi: true,
        },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should handle error', () => {
    const testUrl = '/error';

    httpClient.get(testUrl).subscribe({
        next: () => fail('should have failed with 500 error'),
        error: error => expect(error.status).toEqual(500)
    }
    );

    const httpRequest = httpMock.expectOne(testUrl);
    httpRequest.flush('error', { status: 500, statusText: 'Internal Server Error' });
  });
});