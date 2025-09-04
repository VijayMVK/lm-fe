import { LocationManagementReasonsDialogComponent } from './location-management-reasons-dialog.component';

describe('LocationManagementReasonsDialogComponent', () => {
    let component: LocationManagementReasonsDialogComponent;
    const mockReasonList = ['One', 'Two'];
    const mockDialogRef = { close: jest.fn() };
    const mockData = { reasonsList: mockReasonList };

    beforeEach(() => {
        component = new LocationManagementReasonsDialogComponent(
            mockDialogRef as any,
            mockData as any
        );
    });

    it('should initialize reasonsList on ngOnInit', () => {
        component.ngOnInit();
        expect(component.reasonsList).toEqual(mockReasonList);
    });

    it('should close the dialog when close() is called', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });
});