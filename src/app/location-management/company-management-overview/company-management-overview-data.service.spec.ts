import { CompanyManagementOverviewDataService } from './company-management-overview-data.service';

describe('CompanyManagementOverviewDataService', () => {
    let service: CompanyManagementOverviewDataService;

    beforeEach(() => {
        service = new CompanyManagementOverviewDataService();
    });

    it('should emit currentSearch value when setCurrentSearch is called', done => {
        const testSearch = 'test search';

        service.getCurrentSearch().subscribe(value => {
            expect(value).toBe(testSearch);
            done();
        });

        service.setCurrentSearch(testSearch);
    });

    it('should emit currentKpiStatusList value when setCurrentKpiStatusList is called', done => {
        const testKpiList = ['kpi1', 'kpi2'];

        service.getCurrentKpiStatusList().subscribe(value => {
            expect(value).toEqual(testKpiList);
            done();
        });

        service.setCurrentKpiStatusList(testKpiList);
    });

    it('should emit tableData value when setTableData is called', done => {
        const testTableData = { exportParams: { format: 'pdf' }, gridHasRows: true };

        service.getTableData().subscribe(value => {
            expect(value).toEqual(testTableData);
            done();
        });

        service.setTableData(testTableData);
    });
});