import {HttpClient, HttpResponse} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {IBranch} from 'app/location-management/models/branch.model';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';

import { IManagementBackOffice } from '../../models/back-office.model';
import { createRequestOption } from '../../utils/request-util';
import {Observable} from 'rxjs';
import {environment} from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class BackOfficeService {
    backOffice: IManagementBackOffice;
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/configuration';

    constructor(private readonly http: HttpClient) {}

    getBackOffice(params: any) {
        const options = createRequestOption(params);
        return this.http.get(`${this.resourceUrl}/back-offices`, { params: options, observe: 'response' });
    }

    getCountries(params: any): Observable<HttpResponse<IManagementCountry[]>> {
        const options = createRequestOption(params);
        return this.http.get<IManagementCountry[]>(`${this.resourceUrl}/countries`, { params: options, observe: 'response' });
    }

    getCompaniesByCountry(req?: any): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/companies`, {
            params: options,
            observe: 'response'
        });
    }

    getBranchesCompany(req: any) {
        const options = createRequestOption(req);
        return this.http.get<IBranch[]>(`${this.resourceUrl}/branch-location`, { params: options });
    }

    getBackOfficeCode(req: any) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/back-offices/code`, { params: options, observe: 'response', responseType: 'text' });
    }

    getBackOfficeDetails(id: number): Observable<HttpResponse<IManagementBackOffice>> {
        return this.http.get<IManagementBackOffice>(`${this.resourceUrl}/back-offices/${id}`, { observe: 'response' });
    }

    saveNewBackOffice(backOffice: IManagementBackOffice): Observable<IManagementBackOffice> {
        return this.http.post(`${this.resourceUrl}/back-offices`, { ...backOffice });
    }

    saveExistingBackOffice(id: number, backOffice: IManagementBackOffice): Observable<HttpResponse<IManagementBackOffice>> {
        return this.http.put(`${this.resourceUrl}/back-offices/${id}`, { ...backOffice }, { observe: 'response' });
    }

    exportExcel(params: any, ids: any) {
        return this.http.get(`${this.resourceUrl}/back-offices/exports`, {
            observe: 'response',
            responseType: 'blob'
        });
    }
}
