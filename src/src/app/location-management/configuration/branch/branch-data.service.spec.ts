import { TestBed } from "@angular/core/testing";
import { BranchDataService } from "./branch-data.service";

describe('BranchDataService', () => {
    let service: BranchDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(BranchDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should emit and receive values for currentSearch', (done) => {
        const searchValue = 'test search';

        service.getCurrentSearch().subscribe((value) => {
            expect(value).toBe(searchValue);
            done();
        });

        service.setCurrentSearch(searchValue);
    });

    it('should emit and receive values for tableData', (done) => {
        const tableDataValue = { exportParams: { key: 'value' } };

        service.getTableData().subscribe((value) => {
            expect(value).toEqual(tableDataValue);
            done();
        });

        service.setTableData(tableDataValue);
    });

    it('should emit and receive values for tableRowsRefresh', (done) => {
        service.getTableRowsRefresh().subscribe((value) => {
            expect(value).toBeUndefined();
            done();
        });

        service.setTableRowsRefresh();
    });
});