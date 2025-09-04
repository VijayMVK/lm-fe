import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { Observable } from 'rxjs';
import { createRequestOption } from '../../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class CountriesService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/configuration';

    constructor(private readonly http: HttpClient) {}

    getCountries(params: any): Observable<HttpResponse<IManagementCountry[]>> {
        const options = createRequestOption(params);
        return this.http.get<IManagementCountry[]>(`${this.resourceUrl}/countries`, { params: options, observe: 'response' });
    }

    getCountryDetails(id: number): Observable<HttpResponse<IManagementCountry>> {
        return this.http.get<IManagementCountry>(`${this.resourceUrl}/countries/${id}`, { observe: 'response' });
    }

    saveNewCountry(country: IManagementCountry): Observable<IManagementCountry> {
        return this.http.post(`${this.resourceUrl}/countries`, { ...country });
    }

    saveExistingCountry(id: number, country: IManagementCountry): Observable<HttpResponse<IManagementCountry>> {
        return this.http.put(`${this.resourceUrl}/countries/${id}`, { ...country }, { observe: 'response' });
    }

    exportExcel(params: any, ids: any) {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/countries/export`, ids, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }
}
