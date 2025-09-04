import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { Observable } from 'rxjs';
import { createRequestOption } from '../../../utils/request-util';

@Injectable({
    providedIn: 'root'
})
export class LocationSizeOverviewMassUpdateDialogService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    constructor(protected http: HttpClient) {}

    getSubregions(): Observable<HttpResponse<IRegion[]>> {
        return this.http.get<IRegion[]>(`${this.resourceUrl}/location-size/subregions`, { observe: 'response' });
    }

    getCompanies(req?: any): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/location-size/companies-bySubregion`, {
            params: options,
            observe: 'response'
        });
    }

    downloadTemplate(params: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/location-size/templates`, options, {
            observe: 'response',
            responseType: 'blob'
        });
    }

    uploadTemplate(params: any, body: any): Observable<HttpResponse<number>> {
        const options = createRequestOption(params);
        return this.http.post<number>(`${this.resourceUrl}/location-size/uploads`, body, { params: options, observe: 'response' });
    }

    processUploadedFile(fileId: number) {
        return this.http.post(`${this.resourceUrl}/location-size/uploads/${fileId}`, { observe: 'response' });
    }

    getFileStatus(fileId: number) {
        return this.http.post(`${this.resourceUrl}/location-size/uploads/${fileId}/status`, { observe: 'response' });
    }

    downloadErrosFile(fileId: number) {
        return this.http.get(`${this.resourceUrl}/location-size/uploads/${fileId}/errors`, {
            observe: 'response',
            responseType: 'blob'
        });
    }
}
