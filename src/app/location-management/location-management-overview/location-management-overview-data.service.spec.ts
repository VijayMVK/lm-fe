import { LocationManagementOverviewDataService } from './location-management-overview-data.service';
import { take } from 'rxjs/operators';

describe('LocationManagementOverviewDataService (no TestBed)', () => {
    let svc: LocationManagementOverviewDataService;

    beforeEach(() => {
        svc = new LocationManagementOverviewDataService();
    });

    it('should notify currentSearch subscribers when setCurrentSearch is called', done => {
        const testVal = 'search-text';
        svc.getCurrentSearch().pipe(take(1)).subscribe(val => {
            expect(val).toBe(testVal);
            done();
        });
        svc.setCurrentSearch(testVal);
    });

    it('should broadcast tableParams to subscribers', done => {
        const testParams = { status: 'draft' };
        svc.getTableParamsSubject().pipe(take(1)).subscribe(val => {
            expect(val).toBe(testParams);
            done();
        });
        svc.setTableParamsSubject(testParams);
    });

    it('should broadcast tableData correctly', done => {
        const testData = { exportParams: { a: 1 }, gridHasRows: true };
        svc.getTableData().pipe(take(1)).subscribe(val => {
            expect(val).toBe(testData);
            done();
        });
        svc.setTableData(testData);
    });
});