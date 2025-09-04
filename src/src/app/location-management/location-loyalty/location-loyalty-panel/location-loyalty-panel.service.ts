import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ILoyalty, ILoyaltyRightPanelResponse } from '../../models/loyalty-right-panel-response.model';
import { ILookup } from '../../utils/models/lookup.model';

@Injectable({
  providedIn: 'root'
})
export class LocationLoyaltyPanelService {
  private readonly resourceUrl = environment.serverApiUrl + 'api/sm/loyalty';

  constructor(
    private readonly http: HttpClient
  ) { }

  getRightPanelInfo(locationId: number): Observable<ILoyaltyRightPanelResponse> {
    return this.http.get<ILoyaltyRightPanelResponse>(`${this.resourceUrl}/${locationId}`);
  }

  getDietaryTypes(): Observable<ILookup[]> {
    const resourceUrl = environment.serverApiUrl + 'api/sm/enums/dietary-types';
    return this.http.get<ILookup[]>(`${resourceUrl}`);
  }

  saveLoyalty(loyalty: ILoyalty): Observable<ILoyalty> {
    return this.http.put<ILoyalty>(`${this.resourceUrl}`, loyalty);
  }
}
