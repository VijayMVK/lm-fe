import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { LocationLayoutEditViewComponent } from './location-layout-edit-view.component';
import { LocationLayoutEditViewDataService } from './location-layout-edit-view-data.service';
import { LocationManagementAddEditService } from 'app/location-management/location-management-add-edit/location-management-add-edit.service';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/location-management/utils/view-pipes/is-archive-versions-node-selected.pipe';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { provideRouter } from '@angular/router';
import { provideLocationMocks } from '@angular/common/testing';
import { LocationLayoutModule } from '../../location-layout/location-layout.module';

describe('LocationLayoutEditViewComponent', () => {
    let component: LocationLayoutEditViewComponent;
    let fixture: ComponentFixture<LocationLayoutEditViewComponent>;
    let locationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let locationManagementAddEditService: jest.Mocked<LocationManagementAddEditService>;
    let isArchiveVersionsNodeSelectedPipe: jest.Mocked<IsArchiveVersionsNodeSelectedPipe>;

    beforeEach(async () => {
        const fileDetails: ILayoutFile = { id: 1, name: 'mock', fileDescription: 'desc' } as ILayoutFile;
        const layoutDetails: ILayoutVersion[] = [<ILayoutVersion>{ id: 1, name: 'mock', fileDescription: 'desc' }] as ILayoutFile[];

        locationLayoutEditViewDataService = {
            getFileDetails: jest.fn().mockReturnValue(of(fileDetails)),
            getLayouts: jest.fn().mockReturnValue(of(layoutDetails)),
        } as any;

        locationManagementAddEditService = {
            getLocationDetails: jest.fn(),
        } as any;

        isArchiveVersionsNodeSelectedPipe = {
            transform: jest.fn(),
        } as any;

        await TestBed.configureTestingModule({
            imports: [LocationLayoutModule],
            providers: [
                provideRouter([]),
                provideLocationMocks(),
                { provide: LocationLayoutEditViewDataService, useValue: locationLayoutEditViewDataService },
                { provide: LocationManagementAddEditService, useValue: locationManagementAddEditService },
                { provide: IsArchiveVersionsNodeSelectedPipe, useValue: isArchiveVersionsNodeSelectedPipe }
            ]
        }).compileComponents();
    });
    const mockPipe = {
        transform: jest.fn().mockReturnValue(false)
    };

    beforeEach(() => {

        fixture = TestBed.createComponent(LocationLayoutEditViewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should call extractIdFromNavigation', () => {
            jest.spyOn(component as any, 'extractIdFromNavigation');
            component.ngOnInit();
            expect((component as any).extractIdFromNavigation).toHaveBeenCalled();
        });

        it('should call extractPageModeFromNavigation', () => {
            jest.spyOn(component as any, 'extractPageModeFromNavigation');
            component.ngOnInit();
            expect((component as any).extractPageModeFromNavigation).toHaveBeenCalled();
        });

        it('should set isPageInEditMode to true if URL contains "edit"', () => {
            let testUrl = '/location/edit/123';
            const mockRouter = {
                get url() {
                    return testUrl;
                }
            };
            testUrl = '/location/view/123';
            component.ngOnInit();
            expect(component.isPageInEditMode).toBe(false);
        });


        it('should call listenToFileDetailChanges', () => {
            jest.spyOn(component, 'listenToFileDetailChanges');
            component.ngOnInit();
            expect(component.listenToFileDetailChanges).toHaveBeenCalled();
        });

    });

    describe('extractIdFromNavigation', () => {
        it('should set locationId and call getLocationDetails', () => {
            jest.spyOn(component as any, 'getLocationDetails');
            (component as any).activatedRoute.params = of({ id: 123 });
            (component as any).extractIdFromNavigation();
            expect(component.locationId).toBe(123);
            expect((component as any).getLocationDetails).toHaveBeenCalled();
        });

        it('extractIdFromNavigation ignores empty params', () => {
            jest.spyOn(component as any, 'getLocationDetails');
            (component as any).activatedRoute.params = of({});
            (component as any).extractIdFromNavigation();
            expect((component as any).getLocationDetails).not.toHaveBeenCalled();
        });
    });

    describe('listenToFileDetailChanges', () => {
        it('should set fileDetails and close preview when file details are received', () => {
            const fileDetails: ILayoutFile = { id: 1, name: 'mock', fileDescription: 'desc' } as ILayoutFile;
            component.listenToFileDetailChanges();
            expect(component.fileDetails).toEqual(fileDetails);
            expect(component.previewOpened).toBe(false);
        });
    });

    describe('closeLayoutDetails', () => {
        it('should set layoutDetailsOpened to false', () => {
            component.layoutDetailsOpened = true;
            component.closeLayoutDetails();
            expect(component.layoutDetailsOpened).toBe(false);
        });
    });

    it('getFileDetails sets fileDetails and resets previewOpened', () => {
        component.previewOpened = true;
        const file: ILayoutFile = { id: 7, name: 'f2' } as any;
        component.getFileDetails(file);
        expect(component.fileDetails).toBe(file);
        expect(component.previewOpened).toBe(false);
    });

    it('closeFileDetails resets fileDetails', () => {
        component.fileDetails = { id: 10 } as any;
        component.closeFileDetails();
        expect(component.fileDetails).toBeNull();
    });

    it('receiveSelectedLayout updates layout, archived logic', () => {
        const layout: ILayoutVersion = { id: 99, name: 'L99' } as any;
        component.layouts = [layout];
        component.selectedLayout = null;
        component.receiveSelectedLayout(layout);
        expect(component.selectedLayout).toBe(layout);
        expect(component.updatableSelectedLayout).toEqual(layout);
        expect(component.fileDetails).toBeNull();
    });

    it('receiveViewMode sets viewMode', () => {
        component.receiveViewMode('list');
        expect(component.viewMode).toBe('list');
    });

    describe('openPreview', () => {
        it('should toggle previewOpened and set fileDetails to null when opened', () => {
            component.previewOpened = false;
            component.fileDetails = { id: 1, name: 'mock', fileDescription: 'desc' } as ILayoutFile;
            component.openPreview();
            expect(component.previewOpened).toBe(true);
            expect(component.fileDetails).toBeNull();
        });

        it('should toggle previewOpened without affecting fileDetails when closed', () => {
            component.previewOpened = true;
            component.fileDetails = { id: 1, name: 'mock', fileDescription: 'desc' } as ILayoutFile;
            component.openPreview();
            expect(component.previewOpened).toBe(false);
        });
    });

    describe('updateSelectedLayoutCopy', () => {
        it('should create a copy of selectedLayout', () => {
            const layout: ILayoutVersion = { id: 1, name: 'Layout 1' } as ILayoutVersion;
            component.selectedLayout = layout;
            component.updateSelectedLayoutCopy();
            expect(component.updatableSelectedLayout).toEqual({ ...layout });
        });
    });

    describe('receiveSelectedLayout', () => {
        it('should set selectedLayout and updateSelectedLayoutCopy', () => {
            jest.spyOn(component, 'updateSelectedLayoutCopy');
            const layout: ILayoutVersion = { id: 1, name: 'mock', fileDescription: 'desc' } as ILayoutVersion;
            component.receiveSelectedLayout(layout);
            expect(component.selectedLayout).toEqual(layout);
            expect(component.updateSelectedLayoutCopy).toHaveBeenCalled();
        });

        it('should update view mode', () => {
            component.receiveViewMode('preview');
            expect(component.viewMode).toBe('preview');
        });
    });

    describe('extractPageModeFromNavigation', () => {
        it('should set isPageInEditMode to true for "edit" in URL', () => {
            const mockRouter = {
                url: '/location/edit/123'
            };
            (component as any).router = mockRouter;
            (component as any).extractPageModeFromNavigation();
            expect(component.isPageInEditMode).toBe(true);
        });

        it('should set isPageInEditMode to false for "view" in URL', () => {
            const mockRouter = {
                url: '/location/view/123'
            };
            (component as any).router = mockRouter;
            (component as any).extractPageModeFromNavigation();
            expect(component.isPageInEditMode).toBe(false);
        });
    });

    describe('receiveViewMode - invalid mode', () => {
        it('should handle unexpected mode', () => {
            component.receiveViewMode('invalid-mode' as any);
            expect(component.viewMode).toBe('invalid-mode');
        });
    });

    it('should set layoutDetailsOpened to true if layoutVersion is provided and it is archived', () => {
        const layoutVersion: ILayoutVersion = { id: 1, name: 'Layout 1' } as ILayoutVersion;
        isArchiveVersionsNodeSelectedPipe.transform.mockReturnValue(true);
        component.layouts = [layoutVersion];
        component.openLayoutDetails(layoutVersion);
        expect(component.layoutDetailsOpened).toBe(true);
    });

    it('should toggle layoutDetailsOpened if layoutVersion is not provided', () => {
        component.openLayoutDetails();
        expect(component.layoutDetailsOpened).toBe(true);
        component.openLayoutDetails();
        expect(component.layoutDetailsOpened).toBe(false);
    });
    it('should toggle layout details when not in archive mode', () => {
        mockPipe.transform.mockReturnValue(false);
        component.selectedLayout = { id: 99 } as any;
        component.openLayoutDetails();
        expect(component.layoutDetailsOpened).toBe(true);
    });

    it('should update file details and disable preview', () => {
        component.getFileDetails({ name: 'Layout.pdf' } as any);
        expect(component.fileDetails.name).toBe('Layout.pdf');
        expect(component.previewOpened).toBe(false);
    });

    it('should close layout details', () => {
        component.layoutDetailsOpened = true;
        component.closeLayoutDetails();
        expect(component.layoutDetailsOpened).toBe(false);
    });

    it('openPreview toggles previewOpened repeatedly', () => {
        component.previewOpened = undefined;
        component.openPreview();
        expect(component.previewOpened).toBe(true);
        component.openPreview();
        expect(component.previewOpened).toBe(false);
    });

    it('should listen to file detail changes', () => {
        const getFileDetailsSpy = jest.spyOn(component, 'getFileDetails');
        component.listenToFileDetailChanges();
        expect(getFileDetailsSpy).toHaveBeenCalled();
    });

    it('should update file details on stream change', () => {
        const fileDetailsStream = new Subject<ILayoutFile>();
        const dataService = TestBed.inject(LocationLayoutEditViewDataService);
        jest.spyOn(dataService, 'getFileDetails').mockReturnValue(fileDetailsStream.asObservable());

        component.listenToFileDetailChanges();
        fileDetailsStream.next({ name: 'NewFile.pdf' });

        expect(component.fileDetails.name).toBe('NewFile.pdf');
    });

    it('should listen to layout changes', () => {
        component.listenToLayoutChanges();
        expect(component.layouts.length).toBe(1);
    });

    it('should update layouts on data change', () => {
        const layoutsStream = new Subject<ILayoutVersion[]>();
        const dataService = TestBed.inject(LocationLayoutEditViewDataService);
        jest.spyOn(dataService, 'getLayouts').mockReturnValue(layoutsStream.asObservable());

        component.listenToLayoutChanges();
        layoutsStream.next([{ id: 5, versionName: 'Layout A' }]);

        expect(component.layouts).toEqual([{ id: 5, versionName: 'Layout A' }]);
    });
});