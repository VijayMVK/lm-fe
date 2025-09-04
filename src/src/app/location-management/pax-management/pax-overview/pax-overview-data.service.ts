import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class PaxOverviewDataService {
    private readonly currentSearch: Subject<string> = new Subject();

    constructor() {}

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }
}
