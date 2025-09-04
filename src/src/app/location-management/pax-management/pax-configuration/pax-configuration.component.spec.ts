import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxConfigurationComponent } from './pax-configuration.component';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { PaxConfigurationVersionsOverviewComponent } from './pax-configuration-versions-overview/pax-configuration-versions-overview.component';
import { IPaxConfigurationSelection } from 'app/location-management/utils/pax-configuration-selection.model';
import { IVersion } from 'app/location-management/utils/version.model';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('PaxConfigurationComponent', () => {
    let component: PaxConfigurationComponent;
    let fixture: ComponentFixture<PaxConfigurationComponent>;
    let alertService: AlertService;

    beforeEach(() => {
        const alertServiceMock = {
            success: jest.fn()
        };

        TestBed.configureTestingModule({
            declarations: [PaxConfigurationComponent, PaxConfigurationVersionsOverviewComponent],
            providers: [{ provide: AlertService, useValue: alertServiceMock }],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(PaxConfigurationComponent);
        component = fixture.componentInstance;
        alertService = TestBed.inject(AlertService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should initialize correctly', () => {
        expect(component.successMessage).toBe('Configuration version has been successfully saved!');
        expect(component.paxConfiguration).toBeUndefined();
        expect(component.version).toBeUndefined();
        expect(component.previousVersion).toBeUndefined();
    });

    it('should update configuration and set paxConfiguration', () => {
        const mockConfiguration: IPaxConfigurationSelection = { subregion: {}, company: {}, country: {}, operation: {} };
        component.updateConfiguration(mockConfiguration);
        expect(component.paxConfiguration).toEqual(mockConfiguration);
    });

    it('should call closeEditor if updateConfiguration receives null', () => {
        component.versionsOverview = {} as any;
        const spy = jest.spyOn(component, 'closeEditor');
        component.updateConfiguration(null);
        expect(spy).toHaveBeenCalled();
    });

    it('should update version', () => {
        const version: IVersion = { id: 1, name: 'V1' };
        component.updateVersion(version);
        expect(component.version).toEqual(version);
    });

    it('should update previous version', () => {
        const version: IVersion = { id: 2, name: 'Previous' };
        component.updatePreviousVersion(version);
        expect(component.previousVersion).toEqual(version);
    });

    it('should close editor without refreshing versions', () => {
        component.updateVersion({ id: 1, name: 'V1' });

        const mockOverview: any = {
            selectedVersion: { id: 1 },
            isEditorOpen: true,
            versionsTable: { reset: jest.fn() }
        };
        component.versionsOverview = mockOverview;

        component.closeEditor();

        expect(component.version).toBeNull();
        expect(mockOverview.selectedVersion).toBeUndefined();
        expect(mockOverview.isEditorOpen).toBe(false);
        expect(mockOverview.versionsTable.reset).not.toHaveBeenCalled();
    });

    it('should close editor and refresh versions and show success message', () => {
        const mockReset = jest.fn();
        const mockOverview: any = {
            selectedVersion: {},
            isEditorOpen: true,
            hasVersions: true,
            versionsTable: { reset: mockReset }
        };
        component.versionsOverview = mockOverview;
        component.updateVersion({ id: 1, name: 'V1' });

        component.closeEditor(true);

        expect(component.version).toBeNull();
        expect(mockOverview.selectedVersion).toBeUndefined();
        expect(mockOverview.isEditorOpen).toBe(false);
        expect(mockReset).toHaveBeenCalled();
        expect(alertService.success).toHaveBeenCalledWith(component.successMessage, null, null);
    });

    it('should refreshVersions and set hasVersions to true if none exist', () => {
        const mockOverview: any = {
            hasVersions: false,
            versionsTable: { reset: jest.fn() }
        };
        component.versionsOverview = mockOverview;

        component.refreshVersions();

        expect(mockOverview.hasVersions).toBe(true);
        expect(mockOverview.versionsTable.reset).not.toHaveBeenCalled();
    });

    it('should trigger success alert in onSuccess', () => {
        component.onSuccess();
        expect(alertService.success).toHaveBeenCalledWith(component.successMessage, null, null);
    });
});
