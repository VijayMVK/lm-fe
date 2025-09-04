import { MatDialog } from '@angular/material/dialog';
import { CitiesDataService } from './cities-data.service';
import { of } from 'rxjs';

describe('CitiesDataService', () => {
    let service: CitiesDataService;
    let mockDialog: any;

    beforeEach(() => {
        mockDialog = {
            open: jest.fn().mockReturnValue({
                afterClosed: jest.fn()
            })
        };
        service = new CitiesDataService(mockDialog as MatDialog);
    });

    it('should emit and retrieve currentSearch', done => {
        const searchValue = 'Test City';
        service.getCurrentSearch().subscribe(value => {
            expect(value).toBe(searchValue);
            done();
        });
        service.setCurrentSearch(searchValue);
    });

    it('should emit and retrieve tableData', done => {
        const tableData = { exportParams: { sort: 'asc' } };
        service.getTableData().subscribe(value => {
            expect(value).toEqual(tableData);
            done();
        });
        service.setTableData(tableData);
    });

    it('should emit and retrieve gridRefresh', done => {
        const refresh = true;
        service.getGridRefresh().subscribe(value => {
            expect(value).toBe(refresh);
            done();
        });
        service.setGridRefresh(refresh);
    });

    it('should open dialog and setGridRefresh when dialog is closed with response', () => {
        const afterClosedSub = of(true);
        const openSpy = jest.spyOn(mockDialog, 'open').mockReturnValue({
            afterClosed: () => afterClosedSub
        });
        const refreshSpy = jest.spyOn(service as any, 'setGridRefresh');
        service.openAddEditDialog();
        expect(openSpy).toHaveBeenCalled();
        expect(refreshSpy).toHaveBeenCalledWith(true);
    });

    it('should open dialog but not call setGridRefresh if response is falsy', () => {
        const afterClosedSub = of(null);
        jest.spyOn(mockDialog, 'open').mockReturnValue({
            afterClosed: () => afterClosedSub
        });
        const refreshSpy = jest.spyOn(service as any, 'setGridRefresh');
        service.openAddEditDialog();
        expect(refreshSpy).not.toHaveBeenCalled();
    });
});
