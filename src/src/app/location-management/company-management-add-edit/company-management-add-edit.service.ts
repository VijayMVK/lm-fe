import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ICurrency } from 'app/location-management/utils/models/currency.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { IDivision } from '../utils/models/division.model';
import { Observable } from 'rxjs';
import { ICluster } from '../models/cluster.model';
import { ICompanyDetails } from '../models/company-details.model';
import { ICompanyRegionResponseType, ICompanySubregionResponseType } from '../models/response-types.model';
import { ICompanyRequestParameter } from '../models/company-general-info.model';
import { createRequestOption } from '../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class CompanyManagementAddEditService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    constructor(private http: HttpClient) {}

    getCompanyDetails(id: number): Observable<ICompanyDetails> {
        return this.http.get<ICompanyDetails>(`${this.resourceUrl}/companies/${id}/details`);
    }

    saveCompanyAsDraft(company: ICompanyDetails, req: ICompanyRequestParameter, id?: number) {
        const options = createRequestOption(req);
        return id ? this.http.put(`${this.resourceUrl}/companies/${id}/draft`, { ...company }, { params: options, observe: 'response' })
            : this.http.post(`${this.resourceUrl}/companies`, { ...company }, { params: options, observe: 'response' });
    }

    saveCompanyAsApprove(company: ICompanyDetails, req: ICompanyRequestParameter, id?: number) {
        const options = createRequestOption(req);
        return id ? this.http.put(`${this.resourceUrl}/companies/${id}/approve`, { ...company }, { params: options, observe: 'response' })
            : this.http.post(`${this.resourceUrl}/companies/submitted`, { ...company }, { params: options, observe: 'response' });
    }

    saveCompanyAsSubmit(company: ICompanyDetails, req: ICompanyRequestParameter, id?: number) {
        const options = createRequestOption(req);
        return id ? this.http.put(`${this.resourceUrl}/companies/${id}/submit`, { ...company }, { params: options, observe: 'response' })
            : this.http.post(`${this.resourceUrl}/companies/pending`, { ...company }, { params: options, observe: 'response' });
    }

    getCountries(): Observable<ICountry[]> {
        return this.http.get<ICountry[]>(`${this.resourceUrl}/location-countries`);
    }

    getRegions(countryId: number): Observable<HttpResponse<ICompanyRegionResponseType>> {
        return this.http.get<{ countryId: number; regions: IRegion[] }>(`${this.resourceUrl}/regions/countries/${countryId}`, {
            observe: 'response'
        });
    }

    getSubregions(countryId: number, regionId: number): Observable<HttpResponse<ICompanySubregionResponseType>> {
        const options = createRequestOption({ regionId });
        return this.http.get<{ countryId: number; subregions: IRegion[] }>(`${this.resourceUrl}/subregions/countries/${countryId}`, {
            params: options,
            observe: 'response'
        });
    }

    getDivisions(): Observable<IDivision[]> {
        return this.http.get<IDivision[]>(`${this.resourceUrl}/company/divisions`);
    }

    getClusters(): Observable<ICluster[]> {
        return this.http.get<ICluster[]>(`${this.resourceUrl}/company/clusters`);
    }

    getCurrencies(): Observable<ICurrency[]> {
        return this.http.get<ICurrency[]>(`${this.resourceUrl}/location-currencies`);
    }

    checkDuplicateFieldAsync(req?: any) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/companies/duplicates`, { params: options, observe: 'response' });
    }

    getHistory(req?: any) {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/company-history`, { params: options, observe: 'response' });
    }

    getGroups(): Observable<HttpResponse<string[]>> {
        return this.http.get<string[]>(`${this.resourceUrl}/enums/groups`, { observe: 'response' });
    }
}
