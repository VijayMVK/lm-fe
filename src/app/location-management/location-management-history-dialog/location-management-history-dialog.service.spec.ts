import { LocationManagementHistoryDialogService } from './location-management-history-dialog.service';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { LocationManagementHistoryDialogComponent } from './location-management-history-dialog.component';

describe('LocationManagementHistoryDialogService', () => {
    let service: LocationManagementHistoryDialogService;
    const formServiceMock = { hasHistory: jest.fn() };
    const permServiceMock = { mostPermissiveRoleIs: jest.fn() };
    const mockDialog = { open: jest.fn() };

    beforeEach(() => {
        service = new LocationManagementHistoryDialogService(
            formServiceMock as any,
            permServiceMock as any
        );
    });

    describe('fieldSupportsHistory', () => {
        it('returns true when hasHistory and no subFields', () => {
            const field = { subFields: null } as LocationAddEditFormField;
            formServiceMock.hasHistory.mockReturnValue(true);
            expect(service.fieldSupportsHistory(field)).toBe(true);
        });
        it('returns false if hasHistory false or subFields exist', () => {
            formServiceMock.hasHistory.mockReturnValue(false);
            expect(service.fieldSupportsHistory({ subFields: null } as any)).toBe(false);

            formServiceMock.hasHistory.mockReturnValue(true);
            expect(service.fieldSupportsHistory({ subFields: ['x'] } as any)).toBe(false);
        });
    });

    describe('hasHistoryAuthority', () => {
        it('returns false when user is CONTRIBUTOR or GUEST', () => {
            permServiceMock.mostPermissiveRoleIs.mockReturnValue(true);
            expect(service.hasHistoryAuthority()).toBe(false);
        });
        it('returns true otherwise', () => {
            permServiceMock.mostPermissiveRoleIs.mockReturnValue(false);
            // Called twice in logic: CONTRIBUTOR & GUEST
            expect(service.hasHistoryAuthority()).toBe(true);
        });
    });

    describe('mapHistoryField', () => {
        it('maps keys correctly', () => {
            expect(service.mapHistoryField({ field: 'contactNumber' } as any).field).toBe('contactPhoneNumber');
            expect(service.mapHistoryField({ field: 'globalCode' } as any).field).toBe('globalShopCode');
            expect(service.mapHistoryField({ field: 'isWarehouseForDamagedGoods' } as any).field).toBe('warehouseForDamagedGoods');
        });
        it('returns same object for unknown field', () => {
            const obj = { field: 'somethingElse' } as any;
            expect(service.mapHistoryField(obj)).toBe(obj);
        });
    });

    it('openHistoryPopUp calls dialog.open with mapped data', () => {
        const inputField = { field: 'contactNumber' } as any;
        service.openHistoryPopUp(inputField, mockDialog as any, 11, '400px', 'sqm');
        expect(mockDialog.open).toHaveBeenCalledWith(LocationManagementHistoryDialogComponent, {
            data: {
                selectedField: expect.objectContaining({ field: 'contactPhoneNumber' }),
                locationId: 11,
                unitOfMeasure: 'sqm'
            },
            width: '400px',
            autoFocus: false,
            restoreFocus: false
        });
    });

    it('historyClass returns proper CSS', () => {
        formServiceMock.hasHistory.mockReturnValue(true);
        expect(service.historyClass({ subFields: null, field: 'a' } as any)).toBe('history-tooltip');
        formServiceMock.hasHistory.mockReturnValue(false);
        expect(service.historyClass({ subFields: null } as any)).toBe('invisible');
    });
});