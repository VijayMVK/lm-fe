import { LocationManagementHistoryDialogComponent } from './location-management-history-dialog.component';
import { ILocationHistoryDialogData } from '../models/location-management-history-dialog-data.model';
import { of } from 'rxjs';
import { WORKING_DAYS_DEFAULT_VALUES } from '../utils/location-management-form-sections/location-management-form-fields.constants';
import { TreeNode } from 'primeng/api';
import { TestBed } from '@angular/core/testing';

describe('LocationManagementHistoryDialogComponent', () => {
    let component: LocationManagementHistoryDialogComponent;
    const mockAddEditService = { getHistory: jest.fn() };
    const mockHelper = { treeTableHasVerticalScrollbar: jest.fn().mockReturnValue('has-scroll') };
    const mockTrack = {};
    const mockDialogRef = { close: jest.fn() };
    const mockData: ILocationHistoryDialogData = {
        selectedField: { field: 'workingDays' } as any,
        locationId: 5,
        unitOfMeasure: 'sqm'
    };
    let helperService: any;

    beforeEach(() => {
        mockAddEditService.getHistory.mockReturnValue(of([{ historyField: { history: WORKING_DAYS_DEFAULT_VALUES } }]));
        TestBed.runInInjectionContext(() => {
            component = new LocationManagementHistoryDialogComponent(
                mockAddEditService as any,
                mockHelper as any,
                mockDialogRef as any,
                mockTrack as any,
                mockData as any
            );
        });

        helperService = {
            addLabelAndSortByCode: jest.fn(arr => arr.map(x => ({ ...x, label: x.code + '-' + x.description })))
        };

        component.helperService = helperService as any;
        component.ngOnInit();
    });

    it('should initialize selectedField, locationId, unitOfMeasure', () => {
        expect(component.selectedField).toEqual(mockData.selectedField);
        expect(component.locationId).toBe(5);
        expect(component.unitOfMeasure).toBe('sqm');
    });

    it('mapTableColumnsByField sets correct mappingMethod for "workingDays"', () => {
        expect(component.mappingMethod).toBe('mapDataToWorkingDays');
    });

    it('getHistoryData populates rows correctly via mapping', () => {
        expect(component.rows.length).toBeGreaterThan(0);
        expect(component.rows[0].children?.length).toBe(WORKING_DAYS_DEFAULT_VALUES.length);
    });

    it('mapDataToLocalShopPosIds transforms correctly', () => {
        const history = [
            { key: 'X', historyField: { history: [101, 102] }, meta: 5 }
        ];
        const result: TreeNode[] = component.mapDataToLocalShopPosIds(history);

        expect(result.length).toBe(1);
        expect(result[0].data).toMatchObject({ key: 'X', meta: 5 });
        expect(result[0].children).toHaveLength(1);
        expect((result[0].children as any)[0].data.localShopPosIds).toEqual([101, 102]);
    });

    it('mapDataToMultiBrand handles presence and absence', () => {
        const historyWith = [
            { m: 'x', historyField: { history: [{ code: 'B', description: 'Beta' }] } }
        ];
        const withRes = component.mapDataToMultiBrand(historyWith);

        expect(helperService.addLabelAndSortByCode).toHaveBeenCalled();
        expect(withRes[0].children[0].data.multiBrand).toEqual(
            helperService.addLabelAndSortByCode(historyWith[0].historyField.history, ['code', 'description'])
        );

        const historyWithout = [
            { m: 'y', historyField: { history: null } }
        ];
        const withoutRes = component.mapDataToMultiBrand(historyWithout);

        expect(withoutRes[0].children[0].data.multiBrand).toEqual([]);
    });

    it('close() closes the dialog', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });
});