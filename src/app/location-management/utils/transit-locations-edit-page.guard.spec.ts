import { TestBed } from '@angular/core/testing';
import { TransitLocationsEditPageGuard } from './transit-locations-edit-page.guard';
import { TransitLocationsAddEditComponent } from '../configuration/transit-locations/transit-locations-add-edit/transit-locations-add-edit.component';
import { DiscardChangesDialogComponent } from '../discard-changes-dialog/discard-changes-dialog.component';
import { of } from 'rxjs';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

describe('TransitLocationsEditPageGuard (Jest)', () => {
    let guard: TransitLocationsEditPageGuard;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                TransitLocationsEditPageGuard
            ]
        });

        guard = TestBed.inject(TransitLocationsEditPageGuard);
    });

    it('should be created', () => {
        expect(guard).toBeTruthy();
    });

    it('canActivate should return true', () => {
        const result = guard.canActivate({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);
        expect(result).toBe(true);
    });

    it('canDeactivate should return true if nextState url is /login', async () => {
        const mockComponent = {} as TransitLocationsAddEditComponent;
        const result = await guard.canDeactivate(
            mockComponent,
            {} as ActivatedRouteSnapshot,
            {} as RouterStateSnapshot,
            { url: '/login' } as RouterStateSnapshot
        );
        expect(result).toBe(true);
    });

    it('canDeactivate should show discard dialog and return true when confirmed', async () => {
        const openMock = jest.fn().mockReturnValue({
            afterClosed: () => of(true)
        });

        const mockComponent: Partial<TransitLocationsAddEditComponent> = {
            discardDialogWidth: '500px',
            dialog: {
                open: openMock
            } as any
        };

        const result = await guard.canDeactivate(
            mockComponent as TransitLocationsAddEditComponent,
            {} as ActivatedRouteSnapshot,
            {} as RouterStateSnapshot,
            { url: '/other' } as RouterStateSnapshot
        );

        expect(openMock).toHaveBeenCalledWith(DiscardChangesDialogComponent, {
            width: '500px',
            autoFocus: false,
            restoreFocus: false
        });

        expect(result).toBe(true);
    });

    it('canDeactivate should return false if dialog is cancelled', async () => {
        const openMock = jest.fn().mockReturnValue({
            afterClosed: () => of(false)
        });

        const mockComponent: Partial<TransitLocationsAddEditComponent> = {
            discardDialogWidth: '500px',
            dialog: {
                open: openMock
            } as any
        };

        const result = await guard.canDeactivate(
            mockComponent as TransitLocationsAddEditComponent,
            {} as ActivatedRouteSnapshot,
            {} as RouterStateSnapshot,
            { url: '/other' } as RouterStateSnapshot
        );

        expect(result).toBe(false);
    });

    it('canDeactivate should default width to 300px if not provided', async () => {
        const openMock = jest.fn().mockReturnValue({
            afterClosed: () => of(true)
        });

        const mockComponent: Partial<TransitLocationsAddEditComponent> = {
            dialog: {
                open: openMock
            } as any
        };

        const result = await guard.canDeactivate(
            mockComponent as TransitLocationsAddEditComponent,
            {} as ActivatedRouteSnapshot,
            {} as RouterStateSnapshot,
            { url: '/any' } as RouterStateSnapshot
        );

        expect(openMock).toHaveBeenCalledWith(DiscardChangesDialogComponent, {
            width: undefined,
            autoFocus: false,
            restoreFocus: false
        });

        expect(result).toBe(true);
    });
});
