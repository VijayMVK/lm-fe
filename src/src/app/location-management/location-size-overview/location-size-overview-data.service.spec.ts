import { TestBed } from '@angular/core/testing';
import { LocationSizeOverviewDataService } from './location-size-overview-data.service';
import { take } from 'rxjs/operators';

describe('LocationSizeOverviewDataService', () => {
    let service: LocationSizeOverviewDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(LocationSizeOverviewDataService);
    });

    it('should set and get tableParamsSubject', (done) => {
        const mockTableParams = { sort: 'asc', filter: 'test' };

        service.getTableParamsSubject().pipe(take(1)).subscribe((tableParams) => {
            expect(tableParams).toEqual(mockTableParams);
            done();
        });

        service.setTableParamsSubject(mockTableParams);
    });

    it('should set and get exportDataSubject', (done) => {
        const mockExportData = { exportParams: { page: 1 }, gridHasRows: true };

        service.getExportDataSubject().pipe(take(1)).subscribe((exportData) => {
            expect(exportData).toEqual(mockExportData);
            done();
        });

        service.setExportDataSubject(mockExportData);
    });

    it('should set and get currentSearch', (done) => {
        const searchQuery = 'test query';

        service.getCurrentSearch().pipe(take(1)).subscribe((search) => {
            expect(search).toBe(searchQuery);
            done();
        });

        service.setCurrentSearch(searchQuery);
    });

    it('should set and get selectedPeriod', (done) => {
        const mockDate = new Date();

        service.getSelectedPeriod().pipe(take(1)).subscribe((date) => {
            expect(date).toEqual(mockDate);
            done();
        });

        service.setSelectedPeriod(mockDate);
    });

    it('should set and get tableRowsRefresh with success message', (done) => {
        const successMessage = 'Table refreshed successfully';

        service.getTableRowsRefresh().pipe(take(1)).subscribe((message) => {
            expect(message).toBe(successMessage);
            done();
        });

        service.setTableRowsRefresh(successMessage);
    });

    it('should refresh KPIs', (done) => {
        service.getKpisRefresh().pipe(take(1)).subscribe(() => {
            done();
        });

        service.setKpisRefresh();
    });

    it('should close right panel', (done) => {
        service.getCloseRightPanel().pipe(take(1)).subscribe(() => {
            done();
        });

        service.setCloseRightPanel();
    });
});
