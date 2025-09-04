import {HttpClient, HttpResponse} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {IBranch} from 'app/location-management/models/branch.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { createRequestOption } from '../../utils/request-util';
import {Observable} from 'rxjs';
import {environment} from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class BranchService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/configuration';

    constructor(private readonly http: HttpClient) {}

    getBranch(params: any) {
        const options = createRequestOption(params);
        return this.http.get(`${this.resourceUrl}/branches`, { params: options, observe: 'response' });
    }

    getBranchCode(req: any) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/new-branch-code`, { params: options, observe: 'response', responseType: 'text' });
    }

    saveNewBranch(branch: IBranch): Observable<HttpResponse<IBranch>> {
        return this.http.post(`${this.resourceUrl}/branch/save`, { ...branch }, { observe: 'response' });
    }

    updateExistingBranch(branch: IBranch): Observable<HttpResponse<IBranch>> {
        return this.http.put(`${this.resourceUrl}/branch/update/${branch.id}`, { ...branch }, { observe: 'response' });
    }

    getCountries(params: any): Observable<HttpResponse<IManagementCountry[]>> {
        const options = createRequestOption(params);
        return this.http.get<IManagementCountry[]>(`${this.resourceUrl}/countries`, { params: options, observe: 'response' });
    }

    exportExcel(params: any, locationIds: any): Observable<HttpResponse<Blob>> {
        return this.http.get(`${this.resourceUrl}/branches/export`, {
            observe: 'response',
            responseType: 'blob'
        });
    }
}
