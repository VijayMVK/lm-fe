import { TestBed } from '@angular/core/testing';
import { PaxOverviewDataService } from './pax-overview-data.service';
import { take } from 'rxjs/operators';
describe('PaxOverviewDataService', () => {
    let service: PaxOverviewDataService;
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [PaxOverviewDataService]
        });
        
        service = TestBed.inject(PaxOverviewDataService);
    });
    it('should be created', () => {
        expect(service).toBeTruthy();
    });
    it('should allow subscription to getCurrentSearch', (done) => {
        service.getCurrentSearch().pipe(take(1)).subscribe(value => {
            expect(value).toBe('test search');
            done();
        });
        service.setCurrentSearch('test search');
    });
    it('should update currentSearch when setCurrentSearch is called', (done) => {
        let latestValue: string;
        service.getCurrentSearch().subscribe(value => latestValue = value);
        service.setCurrentSearch('search one');
        expect(latestValue).toBe('search one');
        service.setCurrentSearch('search two');
        expect(latestValue).toBe('search two');
        
        done();
    });
});
