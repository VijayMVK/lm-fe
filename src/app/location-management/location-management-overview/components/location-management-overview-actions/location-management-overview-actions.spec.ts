import { TestBed } from '@angular/core/testing';
import { LocationManagementOverviewActionsComponent } from './location-management-overview-actions.component';
import { of } from 'rxjs';

const dataServiceMock = {
    getTableData: jest.fn().mockReturnValue(of({ exportParams: { locIds: [1, 2] }, gridHasRows: true }))
};
const overviewServiceMock = {
    exportStandardView: jest.fn().mockReturnValue(of({ body: new Blob(['data']), headers: new Map([['filename', 'a.xlsx']]) })),
    exportDetailedView: jest.fn().mockReturnValue(of({ body: new Blob(['data']), headers: new Map([['filename', 'b.xlsx']]) }))
};
const permissionsServiceMock = {
    mostPermissiveRoleIs: jest.fn(),
    isHavingCompanies: jest.fn()
};
const parsingServiceMock = {
    openParsingInProgressDialog: jest.fn()
};


describe('LocationManagementOverviewActionsComponent', () => {
    let comp: LocationManagementOverviewActionsComponent;

    beforeEach(() => {
        TestBed.runInInjectionContext(() => {
            comp = new LocationManagementOverviewActionsComponent(
                overviewServiceMock as any,
                dataServiceMock as any,
                permissionsServiceMock as any,
                parsingServiceMock as any
            );

        });
    });

    it('should reflect guest/non-guest correctly', () => {
        permissionsServiceMock.mostPermissiveRoleIs.mockReturnValue(true);
        comp.ngOnInit();
        expect(comp.isGuest).toBe(true);

        permissionsServiceMock.mostPermissiveRoleIs.mockReturnValue(false);
        comp.ngOnInit();
        expect(comp.isGuest).toBe(false);
    });

    it('should subscribe to tableData and update state', done => {
        comp.ngOnInit();
        // subscription runs immediately since getTableData returns `of(...)`
        expect(comp.exportParams).toEqual({ locIds: [1, 2] });
        expect(comp.gridHasRows).toBe(true);
        done();
    });

    it('should open parsing dialog on exportExcel', () => {
        const fakeDialogRef = { close: jest.fn() };
        parsingServiceMock.openParsingInProgressDialog.mockReturnValue(fakeDialogRef);

        comp.unitOfMeasure = 'm²';
        comp.exportParams = { locationIds: [42], foo: 'bar' };

        comp.exportExcel('exportStandardView' as any);

        expect(parsingServiceMock.openParsingInProgressDialog).toHaveBeenCalled();
        expect(overviewServiceMock.exportStandardView).toHaveBeenCalledWith(
            { foo: 'bar', uom: 'm²' },
            [42]
        );
    });

    it('newLocationTooltip explains when no companies', () => {
        permissionsServiceMock.isHavingCompanies.mockReturnValue(false);
        expect(comp.newLocationTooltip()).toBe('No companies assigned to your user');

        permissionsServiceMock.isHavingCompanies.mockReturnValue(true);
        expect(comp.newLocationTooltip()).toBe('New Location');
    });
});