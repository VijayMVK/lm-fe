import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ICity } from 'app/location-management/models/city.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { Observable } from 'rxjs';
import { createRequestOption } from '../../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class CitiesService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/configuration';

    constructor(private readonly http: HttpClient) {}

    getCities(params: any): Observable<HttpResponse<ICity[]>> {
        const options = createRequestOption(params);
        return this.http.get<ICity[]>(`${this.resourceUrl}/cities`, { params: options, observe: 'response' });
    }

    saveNewCity(city: ICity): Observable<HttpResponse<ICity>> {
        return this.http.post(`${this.resourceUrl}/cities/new`, { ...city }, { observe: 'response' });
    }

    updateExistingCity(city: ICity): Observable<HttpResponse<ICity>> {
        return this.http.put(`${this.resourceUrl}/cities/update/${city.id}`, { ...city }, { observe: 'response' });
    }

    getCountries(params: any): Observable<HttpResponse<IManagementCountry[]>> {
        const options = createRequestOption(params);
        return this.http.get<IManagementCountry[]>(`${this.resourceUrl}/countries`, { params: options, observe: 'response' });
    }

    exportExcel(params: any, locationIds: any): Observable<HttpResponse<Blob>> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/cities/export`, locationIds, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }
}
