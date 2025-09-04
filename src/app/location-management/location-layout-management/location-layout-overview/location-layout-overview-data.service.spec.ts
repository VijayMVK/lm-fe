import { TestBed } from '@angular/core/testing';
import { LocationLayoutOverviewDataService } from './location-layout-overview-data.service';

describe('LocationLayoutOverviewDataService', () => {
    let service: LocationLayoutOverviewDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(LocationLayoutOverviewDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should emit and get currentSearch', (done) => {
        const searchValue = 'test search';
        service.getCurrentSearch().subscribe(value => {
            expect(value).toBe(searchValue);
            done();
        });
        service.setCurrentSearch(searchValue);
    });

    it('should emit and get tableParams', (done) => {
        const params = { page: 1, size: 10 };
        service.getTableParamsSubject().subscribe(value => {
            expect(value).toEqual(params);
            done();
        });
        service.setTableParamsSubject(params);
    });

    it('should emit and get tableData', (done) => {
        const data = { exportParams: { type: 'csv' }, gridHasRows: true };
        service.getTableData().subscribe(value => {
            expect(value).toEqual(data);
            done();
        });
        service.setTableData(data);
    });

    it('should emit and get tableRowsRefresh with message', (done) => {
        const message = 'Refresh successful';
        service.getTableRowsRefresh().subscribe(value => {
            expect(value).toBe(message);
            done();
        });
        service.setTableRowsRefresh(message);
    });

    it('should emit undefined when tableRowsRefresh is called without a message', (done) => {
        service.getTableRowsRefresh().subscribe(value => {
            expect(value).toBeUndefined();
            done();
        });
        service.setTableRowsRefresh();
    });
});