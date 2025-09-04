import {HttpClient, HttpResponse} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {environment} from 'src/environments/environment';
import {Observable} from 'rxjs';
import {ICompanyGeneralInfo} from '../models/company-general-info.model';
import {ICompanyKPI} from '../models/company-kpi.model';
import {ILocationGeneralInfo} from '../models/location-general-info.model';
import {createRequestOption} from '../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementOverviewService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    constructor(protected http: HttpClient) {}

    filterCompanies(req?: any): Observable<HttpResponse<ICompanyGeneralInfo[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompanyGeneralInfo[]>(`${this.resourceUrl}/companies/filtered`, {
            params: options,
            observe: 'response'
        });
    }

    getKpiInfo(): Observable<HttpResponse<ICompanyKPI>> {
        return this.http.get<ICompanyKPI>(`${this.resourceUrl}/companies/aggregations`, { observe: 'response' });
    }

    exportStandardView(req?: any): Observable<any> {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/companies/exports/standard`, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    exportDetailedView(req?: any): Observable<any> {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/companies/exports/detailed`, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    getAllCompanyIds(req?: any): Observable<HttpResponse<number[]>> {
        const options = createRequestOption(req);
        return this.http.get<number[]>(`${this.resourceUrl}/companies/ids`, { params: options, observe: 'response' });
    }

    getLocationsByCompanyAndStatus(req?: any): Observable<HttpResponse<ILocationGeneralInfo[]>> {
        const options = createRequestOption(req);
        return this.http.get<ILocationGeneralInfo[]>(`${this.resourceUrl}/locationsByCompanyAndStatus`, {
            params: options,
            observe: 'response'
        });
    }
}
