import { TestBed } from '@angular/core/testing';
import { CountriesEditPageGuard } from './countries-edit-page.guard';
import { CountriesAddEditComponent } from '../configuration/countries/countries-add-edit/countries-add-edit.component';
import { DiscardChangesDialogComponent } from '../discard-changes-dialog/discard-changes-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';

describe('CountriesEditPageGuard', () => {
    let guard: CountriesEditPageGuard;
    let mockDialog: any;

    beforeEach(() => {
        mockDialog = {
            open: jest.fn().mockReturnValue({
                afterClosed: () => of(true)
            })
        };

        TestBed.configureTestingModule({
            providers: [
                CountriesEditPageGuard,
                { provide: MatDialog, useValue: mockDialog }
            ]
        });

        guard = TestBed.inject(CountriesEditPageGuard);
    });

    it('should be created', () => {
        expect(guard).toBeTruthy();
    });

    it('should allow activation always', () => {
        const result = guard.canActivate({} as any, {} as any);
        expect(result).toBe(true);
    });

    it('should allow deactivation if navigating to login', () => {
        const component = {} as CountriesAddEditComponent;
        const currentRoute = {} as any;
        const currentState = {} as any;
        const nextState = { url: '/login' } as any;

        const result = guard.canDeactivate(component, currentRoute, currentState, nextState);
        expect(result).toBe(true);
    });

    it('should call dialog and resolve true when user confirms discard', async () => {
        const component = {
            dialog: mockDialog,
            discardDialogWidth: '400px'
        } as unknown as CountriesAddEditComponent;

        const nextState = { url: '/other' } as any;

        const result = await guard.canDeactivate(component, {} as any, {} as any, nextState);
        expect(mockDialog.open).toHaveBeenCalledWith(DiscardChangesDialogComponent, expect.any(Object));
        expect(result).toBe(true);
    });

    it('should call dialog and resolve false when user cancels discard', async () => {
        mockDialog.open.mockReturnValueOnce({
            afterClosed: () => of(false)
        });

        const component = {
            dialog: mockDialog,
            discardDialogWidth: '400px'
        } as unknown as CountriesAddEditComponent;

        const nextState = { url: '/other' } as any;

        const result = await guard.canDeactivate(component, {} as any, {} as any, nextState);
        expect(result).toBe(false);
    });
});
