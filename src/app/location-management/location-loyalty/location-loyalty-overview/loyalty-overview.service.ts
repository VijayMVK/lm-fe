import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IBrands, ILoyaltyGridRequestParams, ILoyaltyGridResponse } from '../../models/loyalty-grid-response.model';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { createRequestOption } from '../../utils/request-util';

@Injectable({
  providedIn: 'root'
})
export class LoyaltyOverviewService {
  private readonly resourceUrl = environment.serverApiUrl + 'api/sm/loyalty';

  constructor(
    private readonly http: HttpClient
  ) { }

  getLoyalties(requestParams: ILoyaltyGridRequestParams): Observable<ILoyaltyGridResponse> {
    const options = createRequestOption(requestParams);
    return this.http.get<ILoyaltyGridResponse>(`${this.resourceUrl}/filtered`, {params: options});
  }

  getBrands(id: number): Observable<IBrands[]> {
    const resourceUrl = environment.serverApiUrl + `api/locations/${id}/brands`;
    return this.http.get<IBrands[]>(resourceUrl);
  }
}
