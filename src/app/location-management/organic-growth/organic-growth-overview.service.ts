import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IOrganicGrowthHistory, IOrganicGrowthPeriod, IOrganicGrowthSalesVariation, IOrganicGrowthStatusParameter } from 'app/location-management/models/organic-growth.model';
import { createRequestOption } from '../utils/request-util';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IOrganicGrowthFilterType } from '../utils/organic-growth-filter-type.model';
import { IRequestParameter, IPopulationType, IOrganicGrowthGeneralInfo, IReason, IRequestID, IRequestOrganicGrowth, ILocationIdParam, IPeriodIdParam } from '../models/organic-growth-general-info.model';
import { IOrganicGrowthHistoryParameter } from '../models/organic-growth.model';

@Injectable({
    providedIn: 'root'
})
export class OrganicGrowthOverviewService {
    public resourceUrl = environment.serverApiUrl + 'api/sm/og';

    constructor(protected http: HttpClient) { }

    getPeriods(): Observable<IOrganicGrowthPeriod[]> {
        return this.http.get<IOrganicGrowthPeriod[]>(`${this.resourceUrl}/months/all`);
    }

    updateStatus(param: IOrganicGrowthStatusParameter, ids?: number[]): Observable<IOrganicGrowthPeriod> {
        const options = createRequestOption(param);
        return this.http.patch<IOrganicGrowthPeriod>(`${this.resourceUrl}/data`, ids, {
            params: options
        });
    }

    getFilterTypes(): Observable<HttpResponse<IOrganicGrowthFilterType[]>> {
        return this.http.get<IOrganicGrowthFilterType[]>(`${this.resourceUrl}/location-filters`, { observe: 'response' });
    }

    filterOrganicGrowths(req?: IRequestParameter): Observable<IPopulationType> {
        const options = createRequestOption(req);
        return this.http.get<IPopulationType>(`${this.resourceUrl}/data`, {
            params: options
        });
    }

    getSalesVariationDetails(id: number): Observable<IOrganicGrowthSalesVariation> {
        return this.http.get<IOrganicGrowthSalesVariation>(`${this.resourceUrl}/${id}/sales/discrepancies`);
    }

    getOrganicGrowthById(req: IRequestID): Observable<IOrganicGrowthGeneralInfo> {
        const options = createRequestOption(req);
        return this.http.get<IOrganicGrowthGeneralInfo>(`${this.resourceUrl}`, {
            params: options
        });
    }

    getReasons(): Observable<IReason[]> {
        return this.http.get<IReason[]>(`${this.resourceUrl}/reasons`);
    }

    saveOrganicGrowth(body: IRequestOrganicGrowth): Observable<IRequestOrganicGrowth> {
        return this.http.put<IRequestOrganicGrowth>(`${this.resourceUrl}`, body);
    }

    exportExcel(params: IRequestParameter, ids?: number[]) {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/exports`, ids, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    getOrganicGrowthIdByLocation(params: ILocationIdParam): Observable<number> {
        const options = createRequestOption(params);
        return this.http.get<number>(`${this.resourceUrl}/data/locations`, { params: options });
    }

    getWarnings(params: IPeriodIdParam, ids?: number[]): Observable<HttpResponse<string>> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/data/warnings`, ids, {params: options, observe: 'response', responseType: 'text'});
    }

    getStatusForEntries(params: IPeriodIdParam): Observable<HttpResponse<string>> {
        const options = createRequestOption(params);
        return this.http.get(`${this.resourceUrl}/data/statuses`, {params: options, observe: 'response', responseType: 'text'});
    }

    getHistory(req: IOrganicGrowthHistoryParameter): Observable<IOrganicGrowthHistory[]> {
        const options = createRequestOption(req);
        return this.http.get<IOrganicGrowthHistory[]>(`${this.resourceUrl}/history`, { params: options });
    }
}
