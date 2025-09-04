import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ILocationLayoutGeneralInfo } from 'app/location-management/models/location-layout-general-info.model';
import { createRequestOption } from '../../utils/request-util';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class LocationLayoutOverviewService {
    public resourceUrl = environment.serverApiUrl + 'api';

    constructor(protected http: HttpClient) {}

    filterLocations(req?: any): Observable<HttpResponse<ILocationLayoutGeneralInfo[]>> {
        const specificFilters = req.specificFilters;
        delete req.specificFilters;
        const options = createRequestOption(req);
        return this.http.post<ILocationLayoutGeneralInfo[]>(`${this.resourceUrl}/sm/location-layout/filter`, specificFilters, {
            params: options,
            observe: 'response'
        });
    }

    export(params?: any): Observable<any> {
        const specificFilters = params.specificFilters;
        delete params.specificFilters;
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/sm/location-layout/export`, specificFilters, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    downloadPackage(params?: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(
            `${this.resourceUrl}/sm/location-layout/download-package`,
            {},
            {
                params: options,
                observe: 'response',
                responseType: 'blob'
            }
        );
    }

    exportDetailedView(params?: any, locationIds?: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/locations/export-detailed`, locationIds, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    shareLayouts(body?: any): Observable<HttpResponse<number[]>> {
        return this.http.post<number[]>(`${this.resourceUrl}/sm/location-layout/share`, body, {
            observe: 'response'
        });
    }

    updateStatus(req?: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(req);
        return this.http.get<any>(`${this.resourceUrl}/sm/location-layout/update-status`, { params: options, observe: 'response' });
    }
}
