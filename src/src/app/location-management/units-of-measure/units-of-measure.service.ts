import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { createRequestOption } from '../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class UnitsOfMeasureService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/uom';

    constructor(private http: HttpClient) {}

    getUnitOfMeasure(): Observable<HttpResponse<string>> {
        return this.http.get(this.resourceUrl, { observe: 'response', responseType: 'text' });
    }

    saveUnitOfMeasure(params?: any) {
        const options = createRequestOption(params);
        return this.http.post(this.resourceUrl, {}, { params: options, responseType: 'text' });
    }
}
