import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { REPORT_CONFIGURATION_FORM_SECTIONS } from '../../utils/self-service-reports/report-configuration-form-fields.constants';
import { ICountryParameter, IReportConfiguration } from 'app/location-management/utils/report-configuration.model';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { ReportFormSection } from '../../utils/models/form-section.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { ICountry } from 'app/location-management/utils/models/country.model';
import { createRequestOption } from '../../utils/request-util';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { _isEqual } from 'app/lodash-utils/utils';

@Injectable({
    providedIn: 'root'
})
export class ReportingService {
    public resourceUrl = environment.serverApiUrl + 'api';

    constructor(private http: HttpClient) {}

    getFormSection(reportName: string): ReportFormSection {
        return REPORT_CONFIGURATION_FORM_SECTIONS.find(x => _isEqual(x.name, reportName));
    }

    getReporting(params: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(params);
        return this.http.get<any>(`${this.resourceUrl}/sm/ssr/reports/report-types`, { params: options, observe: 'response' });
    }

    getSubRegions(): Observable<HttpResponse<IRegion[]>> {
        return this.http.get<IRegion[]>(`${this.resourceUrl}/sm/subregions`, { observe: 'response' });
    }

    getCountriesBySubRegion(req?: any): Observable<HttpResponse<ICountry[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICountry[]>(`${this.resourceUrl}/sm/ssr/countries`, { params: options, observe: 'response' });
    }

    getCompanies(req: ICountryParameter): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/sm/ssr/companies`, { params: options, observe: 'response' });
    }

    reportingPreview(params: any) {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/sm/ssr/templates`, params, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    reportingConfiguration(requestParams: IReportConfiguration, reportType: string) {
        return this.http.post(`${this.resourceUrl}/sm/ssr/reports?reportType=${reportType}`, requestParams, {
            observe: 'response',
            responseType: 'blob'
        });
    }
}
