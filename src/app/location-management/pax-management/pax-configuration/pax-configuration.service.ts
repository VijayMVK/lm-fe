import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ILocationGeneralInfo } from 'app/location-management/models/location-general-info.model';
import { IOperation } from 'app/location-management/utils/operation.model';
import { IVersion } from 'app/location-management/utils/version.model';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { Observable } from 'rxjs';
import { createRequestOption } from '../../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class PaxConfigurationService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/pax';

    constructor(protected http: HttpClient) {}

    getSubregions(): Observable<HttpResponse<IRegion[]>> {
        return this.http.get<IRegion[]>(`${this.resourceUrl}/subregions`, { observe: 'response' });
    }

    getCountriesBySubregion(req?: any): Observable<HttpResponse<ICountry[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICountry[]>(`${this.resourceUrl}/countries`, { params: options, observe: 'response' });
    }

    getCompaniesByCountry(req?: any): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/companies`, { params: options, observe: 'response' });
    }

    getOperationsByCompany(req?: any): Observable<HttpResponse<IOperation[]>> {
        const options = createRequestOption(req);
        return this.http.get<IOperation[]>(`${this.resourceUrl}/operations`, { params: options, observe: 'response' });
    }

    getOperationsByCountry(req?: any): Observable<HttpResponse<IOperation[]>> {
        const options = createRequestOption(req);
        return this.http.get<IOperation[]>(`${this.resourceUrl}/country-operations`, { params: options, observe: 'response' });
    }

    checkForVersions(req?: any): Observable<boolean> {
        const options = createRequestOption(req);
        return this.http.get<boolean>(`${this.resourceUrl}/any-rule-versions`, { params: options });
    }

    getVersions(req?: any): Observable<HttpResponse<IVersion[]>> {
        const options = createRequestOption(req);
        return this.http.get<IVersion[]>(`${this.resourceUrl}/rule-versions`, { params: options, observe: 'response' });
    }

    getRuleAggregations(req: any, versionId: number) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/rule-aggregations/${versionId}`, {
            params: options,
            observe: 'response'
        });
    }

    getNewRuleAggregations(req: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/rule-aggregations/new`, {
            params: options,
            observe: 'response'
        });
    }

    getStores(req?: any): Observable<HttpResponse<ILocationGeneralInfo[]>> {
        const options = createRequestOption(req);
        return this.http.get<ILocationGeneralInfo[]>(`${this.resourceUrl}/locationsSelection`, { params: options, observe: 'response' });
    }

    saveVersion(paxRule?: any) {
        return this.http.post(`${this.resourceUrl}/rule/save`, paxRule, { observe: 'response' });
    }
}
