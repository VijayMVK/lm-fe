import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LayoutEditViewPageGuard } from './layout-edit-view-page.guard';
import { LocationManagementAddEditService } from '../location-management-add-edit/location-management-add-edit.service';
import { HelperService } from './services/helper.service';
import { REQUEST_STATUS } from './location-management-general.constants';

describe('LayoutEditViewPageGuard', () => {
    let guard: LayoutEditViewPageGuard;
    let mockLocationManagementAddEditService: Partial<LocationManagementAddEditService>;
    let mockHelperService: Partial<HelperService>;
    let mockActivatedRouteSnapshot: ActivatedRouteSnapshot;

    beforeEach(() => {
        mockLocationManagementAddEditService = {
            getLocationDetails: jest.fn()
        };

        mockHelperService = {
            triggerSnackBar: jest.fn()
        };

        mockActivatedRouteSnapshot = {
            params: { id: 123 }
        } as unknown as ActivatedRouteSnapshot;

        TestBed.configureTestingModule({
            providers: [
                LayoutEditViewPageGuard,
                { provide: LocationManagementAddEditService, useValue: mockLocationManagementAddEditService },
                { provide: HelperService, useValue: mockHelperService }
            ]
        });

        guard = TestBed.inject(LayoutEditViewPageGuard);
    });

    describe('canActivate', () => {
        it('should return true when location request status is SUBMITTED', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.SUBMITTED
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(true);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).not.toHaveBeenCalled();
                done();
            });
        });

        it('should return false and show snackbar when location request status is not SUBMITTED', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.DRAFT
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should return false and show snackbar when location request status is NEW', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.NEW
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should return false and show snackbar when location request status is REJECTED', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.REJECTED
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should return false and show snackbar when location request status is RETURNED', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.RETURNED
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should return false and show snackbar when location request status is NEW_PENDING_APPROVAL', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.NEW_PENDING_APPROVAL
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should return false and show snackbar when location request status is CHANGE_PENDING_APPROVAL', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.CHANGE_PENDING_APPROVAL
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should return false and show snackbar when location request status is undefined', (done) => {
            const mockLocationDetails = {
                requestStatus: undefined
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should return false and show snackbar when location request status is null', (done) => {
            const mockLocationDetails = {
                requestStatus: null
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should return false and show snackbar when location request status is empty string', (done) => {
            const mockLocationDetails = {
                requestStatus: ''
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'This location is not available for layout actions.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should handle error and return false with error snackbar when service throws error', (done) => {
            const mockError = new Error('Network error');

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                throwError(() => mockError)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'Location does not exist.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should handle error and return false with error snackbar when service returns null', (done) => {
            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                throwError(() => null)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
                    'Location does not exist.',
                    5,
                    'dismissable'
                );
                done();
            });
        });

        it('should extract id from route params correctly', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.SUBMITTED
            };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(true);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(123);
                done();
            });
        });

        it('should handle different id values from route params', (done) => {
            const mockLocationDetails = {
                requestStatus: REQUEST_STATUS.SUBMITTED
            };

            mockActivatedRouteSnapshot.params = { id: 456 };

            (mockLocationManagementAddEditService.getLocationDetails as jest.Mock).mockReturnValue(
                of(mockLocationDetails)
            );

            const result = guard.canActivate(mockActivatedRouteSnapshot);

            expect(result).toBeInstanceOf(Promise);
            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(true);
                expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith(456);
                done();
            });
        });
    });
}); 