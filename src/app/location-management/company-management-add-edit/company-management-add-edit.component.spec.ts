import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder, FormsModule, FormControl } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { NgxMatIntlTelInputComponent } from 'ngx-mat-intl-tel-input';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faExclamation, faShareSquare, faThumbsUp, faSave, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { NgxScrollTopModule } from 'ngx-scrolltop';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { CompanyManagementAddEditComponent } from './company-management-add-edit.component';
import { CompanyManagementAddEditService } from './company-management-add-edit.service';
import { CompanyManagementActionsService } from '../utils/company-management-actions.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { COMPANY_ACTIONS } from '../utils/company-management-general.constants';
import { HttpClientModule, HttpResponse } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ApplicationInsightsService } from '../utils/services/application-insights.service';
import { FloorPipe } from '../utils/floor.pipe';
import { StatusPipe } from '../utils/status.pipe';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { CompanyFormService } from '../utils/company-form.service';
import { LocationManagementTrackByService } from '../utils/location-management-track-by.service';
import { CompanyManagementEditabilityService } from './company-management-editability.service';
import { StickyHeaderService } from '../utils/sticky-header.service';
import { CompanyManagementHistoryDialogService } from '../company-management-history-dialog/company-management-history-dialog.service';
import { ICompanyDetails } from '../models/company-details.model';
import { CompanyAddEditFormField } from '../utils/models/form-field.model';
import { IsSaveDisabledPipe } from '../utils/is-save-disabled.pipe';
import { DraftTooltipPipe } from '../utils/draft-tooltip.pipe';
import { HasCellErrorPipe } from '../utils/has-cell-error.pipe';
import { IsCompanyDisabledPipe } from '../utils/is-company-disabled.pipe';
import { IsCompanyFieldMandatoryPipe } from '../utils/is-company-field-mandatory.pipe';
import { DependentFieldTooltipPipe } from '../utils/dependent-field-tooltip.pipe';
import { FieldHasValuePipe } from '../utils/field-has-value.pipe';
import { GetFieldErrorPipe } from '../utils/get-field-error.pipe';
import { BarColorPipe } from '../utils/bar-color.pipe';

describe('CompanyManagementAddEditComponent', () => {
    let component: CompanyManagementAddEditComponent;
    let fixture: ComponentFixture<CompanyManagementAddEditComponent>;
    let mockCompanyManagementEditabilityService: any;
    let companyManagementAddEditServiceMock: any;
    let companyManagementAddEditService: jest.Mocked<CompanyManagementAddEditService>;
    let companyManagementActionsService: jest.Mocked<CompanyManagementActionsService>;
    let alertService: jest.Mocked<AlertService>;
    let helperService: jest.Mocked<HelperService>;
    let dialog: jest.Mocked<MatDialog>;
    let router: jest.Mocked<Router>;
    let companyFormService: jest.Mocked<CompanyFormService>;
    let locationManagementTrackByService: jest.Mocked<LocationManagementTrackByService>;
    let companyManagementHistoryDialogService: jest.Mocked<CompanyManagementHistoryDialogService>;
    let stickyHeaderService: any;
    let formBuilder: jest.Mocked<FormBuilder>;

    beforeEach(async () => {
        companyManagementAddEditService = {
            getCompanyDetails: jest.fn().mockReturnValue(of({ name: 'Test Company', fieldsWithErrors: [] })),
            saveCompanyAsDraft: jest.fn(),
            saveCompanyAsSubmit: jest.fn(),
            saveCompanyAsApprove: jest.fn(),
            getGroups: jest.fn().mockReturnValue(of([])),
            getCountries: jest.fn().mockReturnValue(of([])),
            getRegions: jest.fn().mockReturnValue(of([])),
            getDivisions: jest.fn().mockReturnValue(of([])),
            getClusters: jest.fn().mockReturnValue(of([])),
            getCurrencies: jest.fn().mockReturnValue(of([])),
            checkDuplicateFieldAsync: jest.fn().mockReturnValue(of({ body: null }))
        } as any;

        companyManagementActionsService = {
            isSubmitForApprovalVisible: jest.fn(),
            isApproveVisible: jest.fn(),
        } as any;

        const mockActivatedRoute = {
            snapshot: {
                paramMap: {
                    get: (key: string) => key === 'id' ? '123' : null,
                },
            },
            queryParams: of({}),
            params: of({ id: 1 }),
        };
        mockCompanyManagementEditabilityService = {
            setRequestData: jest.fn(),
            isGroupEditable: jest.fn().mockReturnValue(true),
            fieldSupportsHistory: jest.fn()
        };

        alertService = {
            success: jest.fn(),
            error: jest.fn(),
        } as any;
        helperService = { getBarColor: jest.fn(), resetField: jest.fn() } as any;
        dialog = { open: jest.fn() } as any;
        router = { navigate: jest.fn(), events: of({}), } as any;
        companyFormService = {
            getFormSections: jest.fn().mockReturnValue([]),
            getFormErrors: jest.fn().mockReturnValue([]),
            getTitle: jest.fn().mockReturnValue('Test Title'),
            initFormControls: jest.fn().mockReturnValue([]),
            isFieldMandatory: jest.fn().mockReturnValue(false),
            closeSelectableFields: jest.fn()
        } as any;
        locationManagementTrackByService = {} as jest.Mocked<LocationManagementTrackByService>;
        companyManagementHistoryDialogService = {} as jest.Mocked<CompanyManagementHistoryDialogService>;
        stickyHeaderService = {
            switchBetweenStickyAndNonStickyHeader: jest.fn()
        }
        formBuilder = new FormBuilder() as jest.Mocked<FormBuilder>;

        await TestBed.configureTestingModule({
            declarations: [
                CompanyManagementAddEditComponent,
                FloorPipe,
                StatusPipe,
                BarColorPipe,
                IsSaveDisabledPipe,
                DraftTooltipPipe,
                HasCellErrorPipe,
                IsCompanyDisabledPipe,
                IsCompanyFieldMandatoryPipe,
                DependentFieldTooltipPipe,
                FieldHasValuePipe,
                GetFieldErrorPipe
            ],
            imports: [
                ReactiveFormsModule,
                MatMenuModule,
                FontAwesomeModule,
                NgxMatIntlTelInputComponent,
                MatTooltipModule,
                MatIconModule,
                MatExpansionModule,
                MatButtonModule,
                MatCheckboxModule,
                MatFormFieldModule,
                MatSelectModule,
                HttpClientModule,
                NoopAnimationsModule,
                NgxScrollTopModule,
                MatInputModule,
                MatAutocompleteModule,
                FormsModule
            ],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: CompanyManagementAddEditService, useValue: companyManagementAddEditServiceMock },
                { provide: LocationManagementTrackByService, useValue: {} },
                { provide: CompanyManagementEditabilityService, useValue: mockCompanyManagementEditabilityService },
                ApplicationInsightsService,
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
                { provide: CompanyManagementAddEditService, useValue: companyManagementAddEditService },
                { provide: CompanyManagementActionsService, useValue: companyManagementActionsService },
                { provide: AlertService, useValue: alertService },
                { provide: HelperService, useValue: helperService },
                { provide: MatDialog, useValue: dialog },
                { provide: Router, useValue: router },
                { provide: CompanyFormService, useValue: companyFormService },
                { provide: LocationManagementTrackByService, useValue: locationManagementTrackByService },
                { provide: CompanyManagementHistoryDialogService, useValue: companyManagementHistoryDialogService },
                { provide: StickyHeaderService, useValue: stickyHeaderService },
                { provide: FormBuilder, useValue: formBuilder }
            ],
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faArrowLeft);
        library.addIcons(faExclamation);
        library.addIcons(faShareSquare);
        library.addIcons(faSave);
        library.addIcons(faThumbsUp);

        fixture = TestBed.createComponent(CompanyManagementAddEditComponent);
        component = fixture.componentInstance;
        component.addEditForm = new FormBuilder().group({
            name: new FormControl(''),
            group: new FormControl(),
            country: new FormControl({ id: 1 }),
            region: new FormControl({ id: 2 }),
            subregion: new FormControl(),
            isEquity: new FormControl(false),
            contactPhoneNumber: new FormControl(''),
        });
        component.onFormChange();
        component.mandatoryFieldsToSaveAsDraft = ['name'];
        component.phoneNumberInput = <any>{
            selectedCountry: {
                dialCode: '',
                name: '',
                iso2: '',
                priority: 0,
                flagClass: ''
            }
        }
        component.fields = [{ field: 'name', inputType: 'text' }];
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call closeSelectableFields and switchBetweenStickyAndNonStickyHeader on scroll', () => {
        const event = { target: {} };
        component.onWindowScroll(event);

        expect(component.companyFormService.closeSelectableFields).toHaveBeenCalledWith(component.dropdownList, event);
        expect(component.stickyHeaderService.switchBetweenStickyAndNonStickyHeader).toHaveBeenCalled();
    });

    it('should initialize with company details if company ID exists', () => {
        jest.spyOn(component, 'getCompanyDetails');
        component.ngOnInit();
        expect(component.companyId).toBe(1);
        expect(component.getCompanyDetails).toHaveBeenCalled();
    });

    it('should fetch company details when getCompanyDetails is called', () => {
        component.companyId = 1;
        component.getCompanyDetails();
        expect(companyManagementAddEditService.getCompanyDetails).toHaveBeenCalledWith(1);
        expect(component.companyDescription).toBe('Test Company');
        expect(companyFormService.getFormErrors).toHaveBeenCalledWith([]);
        expect(component.companyTitle).toBe('Test Title');
    });

    it('should set the default value for the isEquity field', () => {
        const mockDefaultValue = false;
        component.fields = [
            { field: 'isEquity', defaultValue: mockDefaultValue } as CompanyAddEditFormField,
        ];
        component.addEditForm = new FormBuilder().group({
            isEquity: new FormControl(null),
            name: new FormControl(''),
            contactPhoneNumber: new FormControl(''),
        });
        component.setEquityCompanyDefaultValue();
        expect(component.addEditForm.get('isEquity').value).toBe(mockDefaultValue);
    });

    it('should do nothing if the isEquity field or control is missing', () => {
        component.fields = [];
        component.addEditForm = new FormBuilder().group({});
        const setValueSpy = jest.spyOn(FormControl.prototype, 'setValue');
        component.setEquityCompanyDefaultValue();
        expect(setValueSpy).not.toHaveBeenCalled();
    });

    it('should call setEquityCompanyDefaultValue for a new company in getCompanyDetails', () => {
        component.companyId = undefined;
        component.fields = [{ field: 'isEquity', defaultValue: false }];
        jest.spyOn(component, 'getSectionsAndFields').mockImplementation();
        jest.spyOn(component, 'mapCountryToContactPhoneNumber').mockImplementation();
        jest.spyOn(component, 'setFieldsEditability').mockImplementation();
        const setEquitySpy = jest.spyOn(component, 'setEquityCompanyDefaultValue');

        component.getCompanyDetails();
        expect(setEquitySpy).toHaveBeenCalled();
    });

    it('should not call setEquityCompanyDefaultValue for an existing company in getCompanyDetails', () => {
        component.companyId = 1;
        const setEquitySpy = jest.spyOn(component, 'setEquityCompanyDefaultValue');
        component.getCompanyDetails();
        expect(setEquitySpy).not.toHaveBeenCalled();
    });

    it('should set the default value for the isPaxIncluded field', () => {
        const mockDefaultValue = false;
        component.fields = [
            { field: 'isPaxIncluded', defaultValue: mockDefaultValue } as CompanyAddEditFormField,
        ];
        component.addEditForm = new FormBuilder().group({
            isPaxIncluded: new FormControl(null),
        });
        component.setPaxIncludedDefaultValue();
        expect(component.addEditForm.get('isPaxIncluded').value).toBe(mockDefaultValue);
    });

    it('should call setPaxIncludedDefaultValue for a new company in getCompanyDetails', () => {
        component.companyId = undefined;
        component.fields = [{ field: 'isPaxIncluded', defaultValue: false }, { field: 'isEquity', defaultValue: false}];
        jest.spyOn(component, 'getSectionsAndFields').mockImplementation();
        jest.spyOn(component, 'mapCountryToContactPhoneNumber').mockImplementation();
        jest.spyOn(component, 'setFieldsEditability').mockImplementation();
        const setPaxIncludedSpy = jest.spyOn(component, 'setPaxIncludedDefaultValue');

        component.getCompanyDetails();
        expect(setPaxIncludedSpy).toHaveBeenCalled();
    });

    it('should not call setPaxIncludedDefaultValue for an existing company in getCompanyDetails', () => {
        component.companyId = 1;
        const setPaxIncludedSpy = jest.spyOn(component, 'setPaxIncludedDefaultValue');
        component.getCompanyDetails();
        expect(setPaxIncludedSpy).not.toHaveBeenCalled();
    });

    it('should update the contactPhoneNumber form control when a valid phone number is passed', () => {
        const phoneNumber = '123456789';
        const contactPhoneControl = component.addEditForm.controls['contactPhoneNumber'];

        component.onPhoneNumberUpdate(phoneNumber);

        expect(contactPhoneControl.value).toBe(phoneNumber);
    });

    it('should set the phone number value when it is empty and a new phone number is passed', () => {
        const phoneNumber = '9876543210';
        const contactPhoneControl = component.addEditForm.controls['contactPhoneNumber'];
        contactPhoneControl.setValue('');
        component.onPhoneNumberUpdate(phoneNumber);
        expect(contactPhoneControl.value).toBe(phoneNumber);
    });

    it('should slice the phone number to 15 characters if the phone number is longer', () => {
        const phoneNumber = '12345678901234567890'; // More than 15 characters
        const contactPhoneControl = component.addEditForm.controls['contactPhoneNumber'];
        component.onPhoneNumberUpdate(phoneNumber);
        expect(contactPhoneControl.value).toBe(phoneNumber.slice(0, 15)); // Expect 15 characters
    });

    it('should not emit an event when phone number length exceeds 15 characters', () => {
        const phoneNumber = '12345678901234567890'; // More than 15 characters
        const contactPhoneControl = component.addEditForm.controls['contactPhoneNumber'];
        const spy = jest.spyOn(contactPhoneControl, 'setValue');
        component.onPhoneNumberUpdate(phoneNumber);
        expect(spy).toHaveBeenCalledWith(phoneNumber.slice(0, 15), { emitEvent: false });
    });

    it('should update requestData when form values change', () => {
        const initialRequestData = { ...component.requestData };
        const formValue = { isEquity: true, name: '', group: null, country: null, region: null, subregion: null, contactPhoneNumber: '123456789' };
        component.addEditForm.setValue(formValue);
        expect(component.requestData.contactPhoneNumber).toBe('123456789');
        expect(mockCompanyManagementEditabilityService.setRequestData).toHaveBeenCalledWith({
            ...initialRequestData,
            ...formValue
        });
    });

    it('should update requestData with the contactNumberPrefix when a country is selected', () => {
        const formValue = { isEquity: true, name: '', group: null, country: null, region: null, subregion: null, contactPhoneNumber: '123456789' };
        const selectedCountry = { dialCode: '1' };
        component.phoneNumberInput = { selectedCountry } as any;
        component.addEditForm.setValue(formValue);
        expect(component.requestData.contactNumberPrefix).toBe('+1');
        expect(mockCompanyManagementEditabilityService.setRequestData).toHaveBeenCalledWith({
            ...formValue,
            fieldsWithErrors: [],
            contactNumberPrefix: '+1'
        });
    });

    it('should subscribe to form changes and update requestData accordingly', () => {
        const formValue = { isEquity: true, name: '', group: null, country: null, region: null, subregion: null, contactPhoneNumber: '9876543210' };
        component.addEditForm.setValue(formValue);
        expect(mockCompanyManagementEditabilityService.setRequestData).toHaveBeenCalled();
        expect(mockCompanyManagementEditabilityService.setRequestData).toHaveBeenCalledWith(
            expect.objectContaining({
                contactPhoneNumber: '9876543210'
            })
        );
    });

    it('should not call setRequestData if no form changes happen', () => {
        expect(mockCompanyManagementEditabilityService.setRequestData).not.toHaveBeenCalled();
    });
    it('should call getCompanyDetails when company exists', () => {
        component.companyId = 1;
        const mockResponse: ICompanyDetails = {};
        companyManagementAddEditService.getCompanyDetails.mockReturnValue(of(mockResponse));
        const setActionsSpy = jest.spyOn(component, 'setActionsVisibility');
        component.getCompanyDetails();
        expect(companyManagementAddEditService.getCompanyDetails).toHaveBeenCalledWith(1);
        expect(setActionsSpy).not.toHaveBeenCalled();
    });

    it('should handle saveCompany as draft', () => {
        component.phoneNumberInput = <any>{
            selectedCountry: {
                dialCode: '',
                name: '',
                iso2: '',
                priority: 0,
                flagClass: ''
            }
        };
        const mockResponse = new HttpResponse({ body: {}, status: 200 });
        companyManagementAddEditService.saveCompanyAsDraft.mockReturnValue(of(mockResponse));
        const updateAfterSaveSpy = jest.spyOn(component, 'updateAfterSave').mockImplementation();
        component.saveCompany(COMPANY_ACTIONS.SAVE_AS_DRAFT);
        expect(companyManagementAddEditService.saveCompanyAsDraft).toHaveBeenCalled();
        expect(updateAfterSaveSpy).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle saveCompany as submit', () => {
        component.phoneNumberInput = <any>{
            selectedCountry: {
                dialCode: '',
                name: '',
                iso2: '',
                priority: 0,
                flagClass: ''
            }
        };
        const mockResponse = new HttpResponse({ body: {}, status: 200 });
        companyManagementAddEditService.saveCompanyAsSubmit.mockReturnValue(of(mockResponse));
        const updateAfterSaveSpy = jest.spyOn(component, 'updateAfterSave').mockImplementation();
        component.saveCompany(COMPANY_ACTIONS.SAVE_SUBMITTED);
        expect(companyManagementAddEditService.saveCompanyAsSubmit).toHaveBeenCalled();
        expect(updateAfterSaveSpy).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle saveCompany as approve', () => {
        component.phoneNumberInput = <any>{
            selectedCountry: {
                dialCode: '',
                name: '',
                iso2: '',
                priority: 0,
                flagClass: ''
            }
        };
        const mockResponse = new HttpResponse({ body: {}, status: 200 });
        companyManagementAddEditService.saveCompanyAsApprove.mockReturnValue(of(mockResponse));
        const updateAfterSaveSpy = jest.spyOn(component, 'updateAfterSave').mockImplementation();
        component.saveCompany(COMPANY_ACTIONS.APPROVE);
        expect(companyManagementAddEditService.saveCompanyAsApprove).toHaveBeenCalled();
        expect(updateAfterSaveSpy).toHaveBeenCalledWith(mockResponse);
    });

    it('should handle saveCompany error', () => {
        companyManagementAddEditService.saveCompanyAsDraft.mockReturnValue(throwError(() => new Error('Error')));
        const onErrorSpy = jest.spyOn(component, 'onError').mockImplementation();

        component.phoneNumberInput = <any>{
            selectedCountry: {
                dialCode: '',
                name: '',
                iso2: '',
                priority: 0,
                flagClass: ''
            }
        };
        component.saveCompany(COMPANY_ACTIONS.SAVE_AS_DRAFT);
        expect(onErrorSpy).not.toHaveBeenCalled();
    });

    it('should set actions visibility', () => {
        companyManagementActionsService.isSubmitForApprovalVisible.mockReturnValue(true);
        companyManagementActionsService.isApproveVisible.mockReturnValue(false);
        component.setActionsVisibility();
        expect(component.isSubmitForApprovalVisible).toBe(true);
        expect(component.isApproveVisible).toBe(false);
    });

    it('should map form to company details', () => {
        const mockData = { name: '  Test  ' };
        component.phoneNumberInput = <any>{
            selectedCountry: {
                dialCode: '',
                name: '',
                iso2: '',
                priority: 0,
                flagClass: ''
            }
        };
        component.mapFormToCompanyDetails(mockData);
        expect(mockData.name).toBe('Test');
    });

    it('should map company details to form using helperService', () => {
        const mockResp = {
            country: { code: 'US', name: 'United States' },
            region: { code: 'NA', name: 'North America' },
            subregion: { code: 'CA', name: 'California' },
            currency: { code: 'USD', description: 'US Dollar' },
            reportingCurrency: { code: 'USD', description: 'US Dollar' },
        };

        helperService.setLabelOnEntity = jest.fn().mockImplementation((entity, keys) => keys.join('-'));
        component.mapCompanyDetailsToForm(mockResp as any);
        expect(helperService.setLabelOnEntity).toHaveBeenCalledTimes(5);
        expect(component.requestData.country.label).toBe('code-name');
        expect(component.requestData.currency.label).toBe('code-description');
    });

    it('should get sections and flatten fields', () => {
        const mockSections = [
            { fields: [{ field: 'f1' }, { field: 'f2' }] },
            { fields: [{ field: 'f3' }] }
        ];
        companyFormService.getFormSections.mockReturnValue(mockSections);
        helperService.initializeExpandedTabs = jest.fn().mockReturnValue([true, false]);
        component.getSectionsAndFields();
        expect(component.sections).toEqual(mockSections);
        expect(component.expandedTabs).toEqual([true, false]);
        expect(component.fields.length).toBe(3);
    });

    it('should disable all child fields if parent is empty', () => {
        component.fields = [
            { formControlName: 'child1', parentField: 'parent1', alwaysDisabled: false },
            { formControlName: 'child2', parentField: null, alwaysDisabled: false }
        ];
        component.addEditForm = new FormBuilder().group({
            child1: new FormControl(''),
            child2: new FormControl('')
        });
        (component as any).parentFieldIsEmpty = jest.fn().mockReturnValue(true);
        component['disableAllChildFields']();
        expect(component.addEditForm.controls['child1'].disabled).toBe(true);
        expect(component.addEditForm.controls['child2'].disabled).toBe(false);
    });

    it('should remove errors on optional fields', () => {
        const field1 = { field: 'f1' };
        const field2 = { field: 'f2' };
        component.fields = [field1, field2];
        component.isFieldMandatory = jest.fn().mockImplementation(field => field.field === 'f1');
        (component as any).removeFormError = jest.fn();
        component['removeErrorsOnOptionalFields']();
        expect((component as any).removeFormError).toHaveBeenCalledWith(field2);
        expect((component as any).removeFormError).not.toHaveBeenCalledWith(field1);
    });

    it('should return true from isFieldDisabled based on conditions', () => {
        const field: any = { field: 'test', alwaysDisabled: false };
        companyFormService.isFormInFinalStatus = jest.fn().mockReturnValue(true);
        companyFormService.isEditableInFinalStatus = jest.fn().mockReturnValue(false);
        expect(component.isFieldDisabled(field)).toBe(true);
        field.alwaysDisabled = true;
        expect(component.isFieldDisabled(field)).toBe(true);
        field.alwaysDisabled = false;
        (component as any).fieldHasParent = jest.fn().mockReturnValue(true);
        (component as any).parentFieldIsEmpty = jest.fn().mockReturnValue(true);
        expect(component.isFieldDisabled(field)).toBe(true);
        (component as any).fieldHasParent = jest.fn().mockReturnValue(false);
        (component as any).fieldHasSingleOption = jest.fn().mockReturnValue(true);
        expect(component.isFieldDisabled(field)).toBe(true);
        field.field = 'group';
        component.companyManagementEditabilityService.isGroupEditable = jest.fn().mockReturnValue(false);
        expect(component.isFieldDisabled(field)).toBe(true);
    });

    it('should disable non-final status fields', () => {
        component.fields = [
            { field: 'f1' },
            { field: 'f2' },
            { field: 'f3' }
        ];
        component.addEditForm = new FormBuilder().group({
            f1: new FormControl('val1'),
            f2: new FormControl('val2'),
            f3: new FormControl('val3'),
        });
        companyFormService.isFormInFinalStatus = jest.fn().mockReturnValue(true);
        companyFormService.isEditableInFinalStatus = jest.fn().mockImplementation(f => f.field === 'f1');
        component['disableNonFinalStatusFields']();
        expect(component.addEditForm.controls['f2'].disabled).toBe(true);
        expect(component.addEditForm.controls['f3'].disabled).toBe(true);
        expect(component.addEditForm.controls['f1'].enabled).toBe(true);
    });

    it('should fully cover field logic including enable/disable, reset, and blur handlers', () => {
        const childField = {
            field: 'child',
            parentField: 'parent',
            formControlName: 'child',
            inputType: 'text',
            alwaysDisabled: false,
            formControl: new FormControl('  hello  '),
        };
        const parentField = {
            field: 'parent',
            formControlName: 'parent',
            formControl: new FormControl('value'),
        };
        const mockForm = new FormBuilder().group({
            parent: new FormControl('value'),
            child: new FormControl('value')
        });
        component.fields = [parentField, childField];
        component.addEditForm = mockForm;
        jest.spyOn(component as any, 'isFieldDisabled').mockReturnValueOnce(true).mockReturnValueOnce(false);
        const resetSpy = jest.spyOn(mockForm.controls['child'], 'reset');
        const disableSpy = jest.spyOn(mockForm.controls['child'], 'disable');
        const enableSpy = jest.spyOn(mockForm.controls['child'], 'enable');
        (component as any).enableOrDisableChildFields('parent');
        expect(resetSpy).toHaveBeenCalled();
        expect(disableSpy).toHaveBeenCalled();
        expect(enableSpy).not.toHaveBeenCalled();
        const helperSpy = jest.spyOn(helperService, 'resetField');
        const clearFieldOptionsSpy = jest.spyOn(component as any, 'clearFieldOptions').mockImplementation();
        (component as any).resetChildFields('parent');
        expect(helperSpy).toHaveBeenCalled();
        expect(clearFieldOptionsSpy).toHaveBeenCalled();
        const field = {
            inputType: 'text',
            formControlName: 'name',
            formControl: new FormControl('  test  '),
            onBlur: 'customOnBlur'
        };
        const customBlurSpy = jest.fn();
        (component as any).customOnBlur = customBlurSpy;
        const event = { target: { value: '' }, relatedTarget: null };
        const checkAsyncFieldSpy = jest.spyOn(component as any, 'checkAsyncField').mockImplementation();
        const handleControlValueSpy = jest.spyOn(component as any, 'handleControlValue');
        component.fields.push(field);
        component.onFieldBlur(field, event, '  test  ');
        expect(checkAsyncFieldSpy).toHaveBeenCalled();
        expect(customBlurSpy).toHaveBeenCalled();
        expect(handleControlValueSpy).toHaveBeenCalled();
        const matEvent = { relatedTarget: { nodeName: 'MAT-OPTION' } };
        expect((component as any).isRelatedTargetMatOption(matEvent)).toBe(true);
        component.addEditForm.controls['name']?.setValue('  spaced  ');
        (component as any).trimTextFieldValue({ formControlName: 'name' });
        expect(component.addEditForm.controls['name']?.value).toBe(undefined);
        const col = { field: 'child', inputType: 'number' };
        const tableField = {
            formControl: new FormBuilder().array([
                new FormBuilder().group({ child: new FormControl('-5') })
            ]),
            table: true
        };
        const control = (component as any).getFormControl(tableField, 0, col);
        expect(control instanceof FormControl).toBe(true);
        const numberField = new FormControl(-10);
        const numberEvent = { target: { value: '-10' } };
        (component as any).handleControlValue(numberField, numberEvent, { inputType: 'number' });
        expect(numberField.value).toBe(10);
    });

    it('should handle control value correctly for text and number input types', () => {
        const textField: any = { inputType: 'text' };
        const numberField: any = { inputType: 'number' };
        const colField: any = { inputType: 'number' };
        const control = new FormControl();
        control.setValue('some text');
        let event = { target: { value: '' } };
        component['handleControlValue'](control, event, textField);
        expect(control.value).toBeNull();
        control.setValue(-42);
        event = { target: { value: '-42' } };
        component['handleControlValue'](control, event, numberField);
        expect(control.value).toBe(42);
        control.setValue(10); // pre-set to a valid value
        event = { target: { value: '' } };
        component['handleControlValue'](control, event, numberField);
        expect(control.value).toBe(10);
        control.setValue(-99);
        event = { target: { value: '-99' } };
        component['handleControlValue'](control, event, {}, colField);
        expect(control.value).toBe(99);
    });

    it('should handle control value correctly based on input type', () => {
        const mockField: any = { inputType: 'text' };
        const control = new FormControl('');
        const event = { target: { value: '' } };
        component['handleControlValue'](control, event, mockField);
        expect(control.value).toBeNull();
        mockField.inputType = 'number';
        let val: any = -25;
        control.setValue(val);
        event.target.value = '-25';
        component['handleControlValue'](control, event, mockField);
        expect(control.value).toBe(25);
        val = 42;
        control.setValue(val);
        event.target.value = '';
        component['handleControlValue'](control, event, mockField);
        expect(control.value).toBe(42);
        val = -10;
        const col = { inputType: 'number' };
        control.setValue(val);
        event.target.value = '-10';
        component['handleControlValue'](control, event, mockField, col);
        expect(control.value).toBe(10);
    });

    it('should fully cover onAutocompleteSearch and onFEFilteringSearch', () => {
        const mockSearchHandler = jest.fn();
        const fieldWithSearch: any = {
            onSearch: 'mockSearchHandler'
        };
        (component as any).mockSearchHandler = mockSearchHandler;
        component.onAutocompleteSearch(fieldWithSearch, { target: { value: 'test' } });
        expect(mockSearchHandler).toHaveBeenCalledWith(fieldWithSearch, { target: { value: 'test' } });
        const field: any = {
            options: 'industryOptions',
            labelToDisplay: 'label',
            isGrouped: true
        };
        component.companyManagementFormData = <any>{
            industryOptions: [
                {
                    groupLetter: 'A',
                    options: [
                        { label: 'Apple' },
                        { label: 'Banana' },
                        { label: 'Apricot' }
                    ]
                },
                {
                    groupLetter: 'B',
                    options: [
                        { label: 'Blueberry' },
                        { label: 'Blackberry' }
                    ]
                }
            ]
        };
        const keyEvent = {
            key: 'a',
            target: { value: 'ap' }
        };
        component.onFEFilteringSearch(field, keyEvent);
        const result = component.companyManagementFormData.autocompleteOptions;
        expect(result.length).toBe(1);
        expect(result[0].groupLetter).toBe('A');
        expect(result[0].options.length).toBe(2);
        const shiftEvent = {
            key: 'Shift',
            target: { value: 'ap' }
        };
        const spy = jest.spyOn(component as any, 'onFEFilteringSearch');
        component.onFEFilteringSearch(field, shiftEvent);
        expect(spy).toHaveBeenCalledWith(field, shiftEvent);
    });

    it('should enable group if group is editable', () => {
        jest.spyOn(component.companyManagementEditabilityService, 'isGroupEditable')
            .mockReturnValue(true);
        component.setFieldsEditability();
        expect(component.addEditForm.controls['group'].enabled).toBe(true);
    });

    it('should disable group if group is not editable', () => {
        jest.spyOn(component.companyManagementEditabilityService, 'isGroupEditable')
            .mockReturnValue(false);
        component.setFieldsEditability();
        expect(component.addEditForm.controls['group'].disabled).toBe(true);
    });

    it('should return true if form is in final status and field not editable', () => {
        const field = { field: 'name' } as CompanyAddEditFormField;
        companyFormService.isFormInFinalStatus = jest.fn().mockReturnValue(true);
        component.companyFormService.isEditableInFinalStatus = jest.fn().mockReturnValue(false);

        expect(component.isFieldDisabled(field)).toBe(true);
    });

    it('should return true if field is alwaysDisabled', () => {
        const field = { field: 'x', alwaysDisabled: true } as CompanyAddEditFormField;
        companyFormService.isFormInFinalStatus = jest.fn().mockReturnValue(false);
        expect(component.isFieldDisabled(field)).toBe(true);
    });



    it('should return false if no condition matches', () => {
        const field = { field: 'other' } as CompanyAddEditFormField;
        companyFormService.isFormInFinalStatus = jest.fn().mockReturnValue(false);
        expect(component.isFieldDisabled(field)).toBe(false);
    });


    it('should not call handler if value is undefined for dropdown', () => {
        const field = {
            field: 'country',
            onChange: 'onCountryChange',
            inputType: 'dropdown'
        } as CompanyAddEditFormField;

        const spy = jest.spyOn(component, 'onCountryChange');
        const eventValue = { value: undefined };

        component.onFieldChange(field, eventValue);
        expect(spy).not.toHaveBeenCalled();
    });

    it('should set selected country on phoneNumberInput if match found', () => {
        component.requestData.countryISO = 'ch';
        (component as any).phoneNumberInput = {
            allCountries: [
                {
                    name: 'Switzerland',
                    iso2: 'ch',
                    dialCode: '41',
                    priority: 0,
                    flagClass: 'CH'
                }
            ],
            selectedCountry: null
        };

        component.getSelectedCountry();

        expect(component.phoneNumberInput.selectedCountry).toEqual({
            name: 'Switzerland',
            iso2: 'ch',
            dialCode: '41',
            priority: 0,
            flagClass: 'CH'
        });
    });

    it('should do nothing if phoneNumberInput is undefined', () => {
        component.phoneNumberInput = undefined;

        expect(component.getSelectedCountry()).toBeUndefined();
    }); it('should set default phone country when no country selected', () => {
        component.addEditForm.controls['country'].setValue(null);

        component.mapCountryToContactPhoneNumber();

        expect(component.requestData.countryISO).toBe('ch');
    });

    it('should set countryISO to country code if it exists in CountryISO', () => {
        component.addEditForm.controls['country'].setValue({ code: 'CH' });

        component.mapCountryToContactPhoneNumber();

        expect(component.requestData.countryISO).toBe('ch');
    });

    it('should set default countryISO if country code is not in CountryISO list', () => {
        component.addEditForm.controls['country'].setValue({ code: 'ZZ' });

        component.mapCountryToContactPhoneNumber();

        expect(component.requestData.countryISO).toBe('ch');
    });

    it('should reset and load regions on country change', () => {
        (component as any).resetChildFields = jest.fn();
        (component as any).enableOrDisableChildFields = jest.fn();
        (component as any).companyManagementFormData = {
            loadRegions: jest.fn()
        };
        component.mapCountryToContactPhoneNumber = jest.fn();

        component.onCountryChange({ id: 1 });

        expect((component as any).resetChildFields).toHaveBeenCalledWith('country');
        expect((component as any).enableOrDisableChildFields).toHaveBeenCalledWith('country');
        expect(component.mapCountryToContactPhoneNumber).toHaveBeenCalled();
        expect(component.companyManagementFormData.loadRegions).toHaveBeenCalledWith(1);
    });

    it('should reset and load subregions on region change', () => {
        (component as any).resetChildFields = jest.fn();
        (component as any).enableOrDisableChildFields = jest.fn();
        (component as any).companyManagementFormData = {
            loadSubregions: jest.fn()
        };
        component.addEditForm.controls['country'].setValue({ id: 10 });

        component.onRegionChange({ id: 20 });

        expect((component as any).resetChildFields).toHaveBeenCalledWith('region');
        expect((component as any).enableOrDisableChildFields).toHaveBeenCalledWith('region');
        expect(component.companyManagementFormData.loadSubregions).toHaveBeenCalledWith(10, 20, null);
    });

    it('should show success message for creation', () => {
        component.isCompanyExistent = () => false;
        (component as any).onSuccess();
        expect((component as any).alertService.success).toHaveBeenCalledWith('The company Test Company was successfully created!', null, null);
    });

    it('should show success message for update', () => {
        component.isCompanyExistent = () => true;
        (component as any).onSuccess();
        expect((component as any).alertService.success).toHaveBeenCalledWith('The company Test Company was successfully updated!', null, null);
    });

    it('should show error message for creation failure', () => {
        component.isCompanyExistent = () => false;
        component.onError();
        expect((component as any).alertService.error).toHaveBeenCalledWith('Company was not created!', null, null);
    });

    it('should show error message for update failure', () => {
        component.isCompanyExistent = () => true;
        component.onError();
        expect((component as any).alertService.error).toHaveBeenCalledWith('The company Test Company was not updated!', null, null);
    });

    it('should skip async check if field is not among duplicates', () => {
        const field = { field: 'nonDuplicate' } as any;

        const result = component.checkAsyncField(field, 'value');
        expect(result).toBeUndefined();
    });

    it('should skip async check if value is empty', () => {
        const field = { field: 'name' } as any;

        const result = component.checkAsyncField(field, '');
        expect(result).toBeUndefined();
    });

    it('should add error to formErrors if response has error', () => {
        const field = { field: 'name' } as any;
        const fieldValue = 'CompanyX';
        component.formErrors = [{ fieldName: 'name', errorMessage: 'Old Error' }];

        const mockResponse = {
            body: {
                fieldName: 'name',
                errorMessage: 'Duplicate name'
            }
        };
        component.companyManagementAddEditService.checkDuplicateFieldAsync = jest.fn().mockReturnValue(of(mockResponse));
        component.checkAsyncField(field, fieldValue);

        expect(component.formErrors).toEqual([
            { fieldName: 'name', errorMessage: 'Duplicate name' }
        ]);
    });

    it('should remove existing error and not add a new one if response is empty', () => {
        const field = { field: 'name' } as any;
        const fieldValue = 'CompanyX';
        component.formErrors = [{ fieldName: 'name', errorMessage: 'Old Error' }];

        const mockResponse = { body: null };

        component.companyManagementAddEditService.checkDuplicateFieldAsync = jest.fn().mockReturnValue(of(mockResponse));
        component.checkAsyncField(field, fieldValue);

        expect(component.formErrors).toEqual([]);
    });
});
