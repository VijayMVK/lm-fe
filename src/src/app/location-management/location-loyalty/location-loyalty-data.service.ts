import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { ILoyaltyRightPanelSelection } from '../models/loyalty-right-panel-selection.model';
import { FormGroup } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class LocationLoyaltyDataService {
  private readonly rightPanelSelection: Subject<ILoyaltyRightPanelSelection> = new Subject();
  private readonly currentSearch: Subject<string> = new Subject();
  private readonly loyaltyForm: Subject<FormGroup> = new Subject();
  private readonly tableRowsRefresh: Subject<string> = new Subject();

  constructor() { }

  getRightPanelSelection(): Observable<ILoyaltyRightPanelSelection> {
    return this.rightPanelSelection.asObservable();
  }

  setRightPanelSelection(value: ILoyaltyRightPanelSelection): void {
    return this.rightPanelSelection.next(value);
  }

  getCurrentSearch(): Observable<string> {
    return this.currentSearch.asObservable();
  }

  setCurrentSearch(currentSearch: string): void {
    this.currentSearch.next(currentSearch);
  }

  getLoyaltyForm(): Observable<FormGroup> {
    return this.loyaltyForm.asObservable();
  }

  setLoyaltyForm(formGroup: FormGroup): void {
    this.loyaltyForm.next(formGroup);
  }

  getTableRowsRefresh(): Observable<string> {
    return this.tableRowsRefresh.asObservable();
  }

  setTableRowsRefresh(successMessage?: string): void {
    this.tableRowsRefresh.next(successMessage);
  }
}
