import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { createRequestOption } from '../../utils/request-util';
import { IPaxQuarterIndicator, IPaxUploadIndicatorParameter } from 'app/location-management/utils/pax-configuration-selection.model';
@Injectable({
    providedIn: 'root'
})
export class PaxOverviewService {
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/pax';

    constructor(protected http: HttpClient) { }

    getRule(req?: any) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/rule-aggregations/summarize`, { params: options, observe: 'response' });
    }

    exportExcel(req?: any): Observable<any> {
        const options = createRequestOption(req);
        return this.http.post(
            `${this.resourceUrl}/exports`,
            {},
            {
                params: options,
                observe: 'response',
                responseType: 'blob'
            }
        );
    }

    downloadTemplate(params: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/templates`, options, {
            observe: 'response',
            responseType: 'blob'
        });
    }

    uploadTemplate(params: any, body: any): Observable<HttpResponse<number>> {
        const options = createRequestOption(params);
        return this.http.post<number>(`${this.resourceUrl}/upload`, body, { params: options, observe: 'response' });
    }

    processUploadedFile(fileId: number) {
        return this.http.post(`${this.resourceUrl}/process/${fileId}`, { observe: 'response' });
    }

    getFileStatus(fileId: number) {
        return this.http.post(`${this.resourceUrl}/status/${fileId}`, { observe: 'response' });
    }

    downloadErrorsFile(fileId: number) {
        return this.http.get(`${this.resourceUrl}/download-error-file/${fileId}`, {
            observe: 'response',
            responseType: 'blob'
        });
    }

    getTableCountries(req?: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/data/countries`, { params: options, observe: 'response' });
    }

    getTableCompanies(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/companies`, { params: options, observe: 'response' });
    }

    getOperations(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/operations`, { params: options, observe: 'response' });
    }

    getTerminals(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/terminals`, { params: options, observe: 'response' });
    }

    getStores(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/locations`, { params: options, observe: 'response' });
    }

    getPaxByDestination(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/by-destination`, { params: options, observe: 'response' });
    }

    getPaxUploadIndicators(req: IPaxUploadIndicatorParameter): Observable<IPaxQuarterIndicator[]> {
        const options = createRequestOption(req);
        return this.http.get<IPaxQuarterIndicator[]>(`${this.resourceUrl}/upload-indicators`, { params: options });
    }

    savePaxUploadIndicators(payload: IPaxQuarterIndicator[]): Observable<IPaxQuarterIndicator[]> {
        return this.http.put<IPaxQuarterIndicator[]>(`${this.resourceUrl}/upload-indicators`, payload);
    }
}
