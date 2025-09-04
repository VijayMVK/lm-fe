import { BackOfficeEditPageGuard } from './back-office-edit-page.guard';
import { BackOfficeAddEditComponent } from '../configuration/back-office/back-office-add-edit/back-office-add-edit.component';
import { DiscardChangesDialogComponent } from '../discard-changes-dialog/discard-changes-dialog.component';
import { of } from 'rxjs';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

describe('BackOfficeEditPageGuard (Jest)', () => {
    let guard: BackOfficeEditPageGuard;
    let mockComponent: BackOfficeAddEditComponent;

    beforeEach(() => {
        guard = new BackOfficeEditPageGuard();

        mockComponent = {
            discardDialogWidth: '600px',
            dialog: {
                open: jest.fn().mockReturnValue({
                    afterClosed: jest.fn()
                })
            }
        } as unknown as BackOfficeAddEditComponent;
    });

    it('should allow canActivate', () => {
        const next = {} as ActivatedRouteSnapshot;
        const state = {} as RouterStateSnapshot;
        expect(guard.canActivate(next, state)).toBe(true);
    });

    it('should allow navigation when nextState is login', async () => {
        const currentRoute = {} as ActivatedRouteSnapshot;
        const currentState = {} as RouterStateSnapshot;
        const nextState = { url: '/login' } as RouterStateSnapshot;

        const result = await guard.canDeactivate(mockComponent, currentRoute, currentState, nextState);
        expect(result).toBe(true);
    });

    it('should open discard changes dialog and return true when confirmed', async () => {
        const currentRoute = {} as ActivatedRouteSnapshot;
        const currentState = {} as RouterStateSnapshot;
        const nextState = { url: '/some-other-route' } as RouterStateSnapshot;

        const afterClosedMock = jest.fn().mockReturnValue(of(true));
        const openMock = jest.fn().mockReturnValue({ afterClosed: afterClosedMock });
        mockComponent.dialog.open = openMock;

        const result = await guard.canDeactivate(mockComponent, currentRoute, currentState, nextState);
        expect(openMock).toHaveBeenCalledWith(DiscardChangesDialogComponent, {
            width: mockComponent.discardDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
        expect(result).toBe(true);
    });

    it('should open discard changes dialog and return false when not confirmed', async () => {
        const currentRoute = {} as ActivatedRouteSnapshot;
        const currentState = {} as RouterStateSnapshot;
        const nextState = { url: '/another-route' } as RouterStateSnapshot;

        const afterClosedMock = jest.fn().mockReturnValue(of(false));
        const openMock = jest.fn().mockReturnValue({ afterClosed: afterClosedMock });
        mockComponent.dialog.open = openMock;

        const result = await guard.canDeactivate(mockComponent, currentRoute, currentState, nextState);
        expect(result).toBe(false);
    });
});
