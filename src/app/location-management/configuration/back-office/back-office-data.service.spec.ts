import { TestBed } from "@angular/core/testing";
import { BackOfficeDataService } from "./back-office-data.service";

describe('BackOfficeDataService', () => {
    let service: BackOfficeDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(BackOfficeDataService);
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
});