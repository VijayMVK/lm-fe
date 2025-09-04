import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createRequestOption } from '../utils/request-util';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class SelfServiceReportingService {
    public resourceUrl = environment.serverApiUrl + 'api';
    public isNotification = false;

    constructor(private http: HttpClient) {}

    getNotification(param?: any): Observable<HttpResponse<boolean>> {
        const options = createRequestOption(param);
        return this.http.get<boolean>(`${this.resourceUrl}/sm/ssr/report-notification`, { params: options, observe: 'response' });
    }
}
