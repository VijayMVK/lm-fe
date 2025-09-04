import { OperationsEditPageGuard } from './operations-edit-page.guard';
import { OperationsAddEditComponent } from '../configuration/operations/operations-add-edit/operations-add-edit.component';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { of } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { DiscardChangesDialogComponent } from '../discard-changes-dialog/discard-changes-dialog.component';

describe('OperationsEditPageGuard (Jest)', () => {
    let guard: OperationsEditPageGuard;
    let mockDialog: jest.Mocked<MatDialog>;
    let mockComponent: Partial<OperationsAddEditComponent>;
    let mockCurrentRoute: ActivatedRouteSnapshot;
    let mockCurrentState: RouterStateSnapshot;
    let mockNextState: RouterStateSnapshot;

    beforeEach(() => {
        mockDialog = {
            open: jest.fn()
        } as unknown as jest.Mocked<MatDialog>;

        mockComponent = {
            dialog: mockDialog,
            discardDialogWidth: '400px'
        };

        guard = new OperationsEditPageGuard();

        mockCurrentRoute = {} as ActivatedRouteSnapshot;
        mockCurrentState = {} as RouterStateSnapshot;
        mockNextState = { url: '/some-other-route' } as RouterStateSnapshot;
    });

    it('should allow activation', () => {
        expect(guard.canActivate(mockCurrentRoute, mockCurrentState)).toBe(true);
    });

    it('should allow deactivation if navigating to login', async () => {
        const result = await guard.canDeactivate(
            mockComponent as OperationsAddEditComponent,
            mockCurrentRoute,
            mockCurrentState,
            { url: '/login' } as RouterStateSnapshot
        );
        expect(result).toBe(true);
    });

    it('should open discard dialog and return user confirmation', async () => {
        const afterClosedSpy = of(true);
        mockDialog.open.mockReturnValue({
            afterClosed: () => afterClosedSpy
        } as any);

        const result = await guard.canDeactivate(
            mockComponent as OperationsAddEditComponent,
            mockCurrentRoute,
            mockCurrentState,
            mockNextState
        );

        expect(mockDialog.open).toHaveBeenCalledWith(DiscardChangesDialogComponent, {
            width: mockComponent.discardDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });

        expect(result).toBe(true);
    });

    it('should return false if user cancels discard dialog', async () => {
        const afterClosedSpy = of(false);
        mockDialog.open.mockReturnValue({
            afterClosed: () => afterClosedSpy
        } as any);

        const result = await guard.canDeactivate(
            mockComponent as OperationsAddEditComponent,
            mockCurrentRoute,
            mockCurrentState,
            mockNextState
        );

        expect(result).toBe(false);
    });
});
