import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { ILocationSizeKPI } from '../models/location-size-kpi.model';
import { IDataAccuracyParam, IDataAccuracyResponse, ILocationSqmInfo } from '../utils/location-sqm-info.model';
import { createRequestOption } from '../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class LocationSizeOverviewService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/location-size';
    public enumUrl = environment.serverApiUrl + 'api/sm/enums';

    constructor(protected http: HttpClient) {}

    filterLocations(req?: any): Observable<HttpResponse<any>> {
        const specificFilters = req.specificFilters;
        delete req.specificFilters;
        const options = createRequestOption(req);
        return this.http.post(`${this.resourceUrl}/filtered`, specificFilters, { params: options, observe: 'response' });
    }

    getKpiInfo(params: any): Observable<HttpResponse<ILocationSizeKPI>> {
        const options = createRequestOption(params);
        return this.http.get<ILocationSizeKPI>(`${this.resourceUrl}/aggregations`, {
            params: options,
            observe: 'response'
        });
    }

    exportExcel(params?: any): Observable<any> {
        const specificFilters = params.specificFilters;
        delete params.specificFilters;
        const options = createRequestOption(params);

        return this.http.post(`${this.resourceUrl}/exports`, specificFilters, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    getLocationSize(location_id: number, params?: any): Observable<HttpResponse<ILocationSqmInfo>> {
        const options = createRequestOption(params);
        return this.http.get<ILocationSqmInfo>(`${this.resourceUrl}/${location_id}`, {
            params: options,
            observe: 'response'
        });
    }

    saveLocationSize(locationSqmData: ILocationSqmInfo, params: any): Observable<HttpResponse<ILocationSqmInfo>> {
        const options = createRequestOption(params);
        return this.http.put<ILocationSqmInfo>(`${this.resourceUrl}`, locationSqmData, {params: options, observe: 'response' });
    }

    activateLock(params: any): Observable<HttpResponse<string>> {
        const options = createRequestOption(params);
        return this.http.get(`${this.resourceUrl}/location-sqm-info/lock`, {
            params: options,
            observe: 'response',
            responseType: 'text'
        });
    }

    deactivateLock(params: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.delete(`${this.resourceUrl}/location-sqm-info/lock`, { params: options, observe: 'response' });
    }

    getChangeReasons(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.enumUrl}/change-in-size-reasons`, { params: options, observe: 'response' });
    }

    getUnmappedSpaceReasons(params: any): Observable<HttpResponse<string[]>> {
        const options = createRequestOption(params);
        return this.http.get<string[]>(`${this.enumUrl}/unmapped-space-reasons`, { params: options, observe: 'response' });
    }

    getDataAccuracyStatus(params: IDataAccuracyParam): Observable<IDataAccuracyResponse> {
        const options = createRequestOption(params);
        return this.http.get<IDataAccuracyResponse>(`${environment.serverApiUrl}api/sm/locations/data-accuracy-status`, { params: options });
    }
}
