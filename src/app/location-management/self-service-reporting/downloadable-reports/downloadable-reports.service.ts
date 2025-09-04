import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IOperation } from 'app/location-management/utils/operation.model';
import { createRequestOption } from '../../utils/request-util';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class DownloadableReportsService {
    public resourceUrl = environment.serverApiUrl + 'api';

    constructor(private http: HttpClient) {}

    getDownloadableReports(params: any): Observable<HttpResponse<IOperation[]>> {
        const options = createRequestOption(params);
        return this.http.get<IOperation[]>(`${this.resourceUrl}/sm/ssr/reports`, { params: options, observe: 'response' });
    }

    downloadableReportsPreview(id: string, params: any) {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/sm/ssr/reports/${id}`, params, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }
}
