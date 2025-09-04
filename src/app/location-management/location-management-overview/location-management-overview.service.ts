import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { ILocationGeneralInfo } from '../models/location-general-info.model';
import { ILocationKPI } from '../models/location-kpi.model';
import { createRequestOption } from '../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementOverviewService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    constructor(protected http: HttpClient) {}

    filterLocations(req?: any): Observable<HttpResponse<ILocationGeneralInfo[]>> {
        const options = createRequestOption(req);
        return this.http.get<ILocationGeneralInfo[]>(`${this.resourceUrl}/locations/filtered`, { params: options, observe: 'response' });
    }

    getKpiInfo(): Observable<HttpResponse<ILocationKPI>> {
        return this.http.get<ILocationKPI>(`${this.resourceUrl}/locationsAggregations`, { observe: 'response' });
    }

    exportStandardView(params?: any, locationIds?: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/locations/export-standard`, locationIds, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    exportDetailedView(params?: any, locationIds?: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/locations/export-detailed`, locationIds, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }
}
