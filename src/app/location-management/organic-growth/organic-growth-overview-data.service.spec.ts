import { TestBed } from '@angular/core/testing';
import { OrganicGrowthOverviewDataService } from './organic-growth-overview-data.service';
import { IOrganicGrowthPeriod } from 'app/location-management/models/organic-growth.model';
import { IRequestParameter } from 'app/location-management/models/organic-growth-general-info.model';

describe('OrganicGrowthOverviewDataService', () => {
    let service: OrganicGrowthOverviewDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(OrganicGrowthOverviewDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should set and get currentSearch', (done) => {
        const searchValue = 'testSearch';
        service.getCurrentSearch().subscribe(value => {
            expect(value).toBe(searchValue);
            done();
        });
        service.setCurrentSearch(searchValue);
    });

    it('should set and get currentPeriod', (done) => {
        const period: IOrganicGrowthPeriod = { id: 123 } as IOrganicGrowthPeriod;
        service.getCurrentPeriod().subscribe(value => {
            expect(value).toEqual(period);
            done();
        });
        service.setCurrentPeriod(period);
    });

    it('should set and get refreshedPeriod', (done) => {
        const periodId = 456;
        service.getRefreshedPeriod().subscribe(value => {
            expect(value).toBe(periodId);
            done();
        });
        service.setRefreshedPeriod(periodId);
    });

    it('should set and get currentFilterType', (done) => {
        const filterType = 1;
        service.getCurrentFilterType().subscribe(value => {
            expect(value).toBe(filterType);
            done();
        });
        service.setCurrentFilterType(filterType);
    });

    it('should set and get tableData', (done) => {
        const tableData: IRequestParameter = { id: 'abc' } as unknown as IRequestParameter;
        service.getTableData().subscribe(value => {
            expect(value).toEqual(tableData);
            done();
        });
        service.setTableData(tableData);
    });

    it('should set and get tableRowsRefresh', (done) => {
        const msg = 'Refreshed!';
        service.getTableRowsRefresh().subscribe(value => {
            expect(value).toBe(msg);
            done();
        });
        service.setTableRowsRefresh(msg);
    });
});
