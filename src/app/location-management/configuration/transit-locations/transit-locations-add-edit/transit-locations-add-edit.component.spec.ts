import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TransitLocationsAddEditComponent } from './transit-locations-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormControl, UntypedFormGroup, FormControl, UntypedFormBuilder, UntypedFormArray } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { TransitLocationsService } from '../transit-locations.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HasCellErrorPipe } from 'app/location-management/utils/has-cell-error.pipe';
import { IsFieldDisabledTransit } from 'app/location-management/utils/field-disabled-transit.pipe';
import { GetFieldErrorPipe } from 'app/location-management/utils/get-field-error.pipe';
import { TRANSIT_LOCATIONS_FORM_FIELDS } from './transit-locations-form-field.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { TransitLocationFormField } from 'app/location-management/utils/models/form-field.model';
import { ConfigurationFormService } from '../../configuration-form.service';
import { TransitLocationsFormService } from '../transit-locations-form.service';

describe('TransitLocationsAddEditComponent', () => {
    let component: TransitLocationsAddEditComponent;
    let fixture: ComponentFixture<TransitLocationsAddEditComponent>;
    let helperService: HelperService;

    const mockDialog = {
        open: jest.fn(),
    };

    const mockRouter = {
        navigate: jest.fn(),
    };

    const mockTransitLocationsService = {
        saveExistingTransitLocation: jest.fn(),
        saveNewTransitLocation: jest.fn(),
        createNewTerminal: jest.fn(),
        updateExistingTerminal: jest.fn(),
        getNextTerminalCode: jest.fn()
    };

    const mockAlertService = {
        success: jest.fn(),
        error: jest.fn(),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [TransitLocationsAddEditComponent, HasCellErrorPipe, IsFieldDisabledTransit, GetFieldErrorPipe],
            imports: [ReactiveFormsModule, FormsModule, HttpClientTestingModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: Router, useValue: mockRouter },
                { provide: ActivatedRoute, useValue: { params: of({ id: '123' }) } },
                { provide: TransitLocationsService, useValue: mockTransitLocationsService },
                { provide: AlertService, useValue: mockAlertService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(TransitLocationsAddEditComponent);
        component = fixture.componentInstance;
        component.requestData = { type: { name: '' } };
        helperService = TestBed.inject(HelperService);
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('updateDescription', () => {
        it('should not update description if type name is missing', () => {
            component.requestData = { type: null };
            component.updateDescription();
            expect(component.addEditForm.controls['description']).toBeUndefined();
        });

        it('should update description based on type and cities', () => {
            component.requestData = {
                type: { name: 'multi-select' },
                cities: [{ label: 'City A' }],
                name: 'Test Name',
                country: { name: 'Test Country' },
            };
            component.addEditForm.addControl('description', new UntypedFormControl());
            component.updateDescription();
            expect(component.addEditForm.controls['description'].value).toEqual('Test Name (Test Country)');
        });
    });

    describe('clearDescription', () => {
        it('should reset the description field', () => {
            component.addEditForm.addControl('description', new UntypedFormControl('Test'));
            component.clearDescription();
            expect(component.addEditForm.controls['description'].value).toBeNull();
        });
    });

    describe('updateExistingTransitLocation', () => {
        it('should call saveExistingTransitLocation with correct data', () => {
            const mockRequestData = { type: { name: 'Test' } };
            component.transitLocationId = 1;
            jest.spyOn(mockTransitLocationsService, 'saveExistingTransitLocation').mockReturnValue(of({}));
            component.requestData = mockRequestData;
            component.updateExistingTransitLocation();
            expect(mockTransitLocationsService.saveExistingTransitLocation).toHaveBeenCalledWith(
                1,
                expect.anything()
            );
        });

        it('should handle error response', () => {
            jest.spyOn(mockTransitLocationsService, 'saveExistingTransitLocation').mockReturnValue(
                throwError(() => ({ status: 400, error: { errors: { name: 'Error' } } }))
            );
            component.updateExistingTransitLocation();
            expect(mockAlertService.error).toHaveBeenCalled();
        });

        it('should handle error response and trigger message', () => {
            jest.spyOn(mockTransitLocationsService, 'saveExistingTransitLocation').mockReturnValue(
                throwError(() => ({ status: 500, error: { errors: { name: 'Error' } } }))
            );
            const onErrorSpy = jest.spyOn(component, 'onError').mockImplementation();
            component.updateExistingTransitLocation();
            expect(onErrorSpy).toHaveBeenCalled();
        });
    });

    describe('new transit location', () => {
        beforeEach(() => {
            component.activatedRoute.params = of({});
        });
        it('should set description on new transit location', () => {
            component.ngOnInit();

            expect(component.transitLocationDescription).toBe('New Transit Location');
        });
    });

    describe('saveNewTransitLocation', () => {
        it('should call saveNewTransitLocation with correct data', () => {
            jest.spyOn(mockTransitLocationsService, 'saveNewTransitLocation').mockReturnValue(of({ body: { id: 1 } }));
            component.saveNewTransitLocation();
            expect(mockTransitLocationsService.saveNewTransitLocation).toHaveBeenCalled();
        });

        it('should handle error response', () => {
            jest.spyOn(mockTransitLocationsService, 'saveNewTransitLocation').mockReturnValue(
                throwError(() => ({ status: 400 }))
            );
            component.saveNewTransitLocation();
            expect(mockAlertService.error).toHaveBeenCalled();
        });
    });

    describe('onFieldBlur', () => {
        it('should trim text input values', () => {
            const field = { inputType: 'text', formControlName: 'testField' };
            component.addEditForm.addControl('testField', new UntypedFormControl('  test  '));
            component.onFieldBlur(field, {});
            expect(component.addEditForm.controls['testField'].value).toBe('test');
        });

        it('should handle all onFieldBlur scenarios correctly', () => {
            const field = {
                inputType: 'text',
                formControlName: 'sampleField',
                onBlur: 'customOnBlurMethod',
                formControl: new UntypedFormControl('   initial value   '),
            };
            const col = { field: 'colField', inputType: 'number' };
            const event = { target: { value: '   new value   ' }, relatedTarget: null };
            const fieldValue = 'testFieldValue';
            const index = 0;

            // Mock methods
            jest.spyOn(component, 'shouldReturnOnBlur').mockReturnValue(false);
            jest.spyOn(component, 'handleTextInputBlur').mockImplementation();
            jest.spyOn(component, 'invokeCustomOnBlur').mockImplementation();
            jest.spyOn(component, 'getControl').mockReturnValue(new UntypedFormControl(''));
            jest.spyOn(component, 'handleInputValue').mockImplementation();
            component['customOnBlurMethod'] = jest.fn();
            component.addEditForm.addControl('sampleField', new UntypedFormControl('   sample value   '));
            component.onFieldBlur(field, event, fieldValue, index, col);
            expect(component.shouldReturnOnBlur).toHaveBeenCalledWith(event);
            expect(component.handleTextInputBlur).toHaveBeenCalled();
            expect(component.invokeCustomOnBlur).toHaveBeenCalledWith(field, event, fieldValue, index);
            expect(component.getControl).toHaveBeenCalledWith(field, index, col);
            expect(component.handleInputValue).toHaveBeenCalled();
        });

        it('should handle number input values correctly', () => {
            const control = new UntypedFormControl();
            const event = { target: { value: '-42' } };
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(null);
            control.setValue(5);
            event.target.value = '';
            component.handleNumberInputValue(control, event);
            expect(control.value).toEqual(5);
            control.setValue(10);
            event.target.value = '10';
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(10);
            event.target.value = 'invalid';
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(10);
        });

        it('should trim text input and update the form control value', () => {
            const field = { formControlName: 'exampleField', inputType: 'text' };
            component.addEditForm = new UntypedFormGroup({
                exampleField: new UntypedFormControl('  trimmed value  '),
            });
            const event = { relatedTarget: null, target: { value: '  trimmed value  ' } };
            component.onFieldBlur(field, event);
            expect(component.addEditForm.controls['exampleField'].value).toBe('trimmed value');
        });

        it('should not process blur if event target is a MAT-OPTION', () => {
            const event = { relatedTarget: { nodeName: 'MAT-OPTION' } };
            const field = {};
            jest.spyOn(component, 'handleTextInputBlur');
            component.onFieldBlur(field, event);
            expect(component.handleTextInputBlur).not.toHaveBeenCalled();
        });

        it('should handle number input if input is empty', () => {
            const field = { formControl: new UntypedFormControl(123), inputType: 'number' };
            const event = { target: { value: '' } };
            component.onFieldBlur(field, event);
            expect(field.formControl.value).toEqual(123);
        });
    });

    describe('createNewTerminal', () => {
        it('should call createNewTerminal with the correct data', () => {
            const mockTerminal = { name: 'Terminal A' };
            jest.spyOn(mockTransitLocationsService, 'createNewTerminal').mockReturnValue(of({}));
            component.createNewTerminal(mockTerminal);
            expect(mockTransitLocationsService.createNewTerminal).toHaveBeenCalledWith(mockTerminal);
        });

        it('should handle validation error response', () => {
            const mockError = {
                status: 400,
                error: { errors: { name: 'Terminal name is required' } },
            };
            jest.spyOn(mockTransitLocationsService, 'createNewTerminal').mockReturnValue(throwError(() => (mockError)));
            const terminal = { name: '' };
            component.createNewTerminal(terminal);
            expect(mockAlertService.error).toHaveBeenCalled();
        });

        it('should handle general error response', () => {
            jest.spyOn(mockTransitLocationsService, 'createNewTerminal').mockReturnValue(throwError(() => ({ status: 500 })));
            component.createNewTerminal({ name: 'Terminal B' });
            expect(mockAlertService.error).toHaveBeenCalled();
        });

        it('should push to form array when adding an input', () => {
            const pushToFormArraySpy: jest.SpyInstance = jest.spyOn(component, 'pushToFormArray');
            const terminalsField: TransitLocationFormField = TRANSIT_LOCATIONS_FORM_FIELDS.find(f => f.field === 'terminals');
            jest.spyOn(mockTransitLocationsService, 'getNextTerminalCode').mockReturnValue(of(null));

            component.addInput(terminalsField);

            expect(pushToFormArraySpy).toHaveBeenCalled();
        });
    });

    describe('updateExistingTerminal', () => {
        let mockControl: UntypedFormControl;

        beforeEach(() => {
            mockControl = new UntypedFormControl({
                id: 1,
                name: 'Old Terminal',
            });
        });

        it('should call updateExistingTerminal with the updated terminal data', () => {
            const newName = 'Updated Terminal';
            jest.spyOn(mockTransitLocationsService, 'updateExistingTerminal').mockReturnValue(of({}));
            component.updateExistingTerminal(newName, mockControl);
            const expectedTerminal = {
                id: 1,
                name: 'Updated Terminal',
                airport: { ...component.requestData },
                description: newName,
            };
            expect(mockTransitLocationsService.updateExistingTerminal).toHaveBeenCalledWith(1, expectedTerminal);
        });

        it('should include IATA code in description for certain types', () => {
            component.requestData.type = { name: 'airport' };
            component.requestData.iata = 'XYZ';
            const newName = 'Updated Terminal';
            jest.spyOn(mockTransitLocationsService, 'updateExistingTerminal').mockReturnValue(of({}));
            component.updateExistingTerminal(newName, mockControl);
            expect(mockTransitLocationsService.updateExistingTerminal).toHaveBeenCalled();
        });

        it('should handle validation error response', () => {
            const mockError = {
                status: 400,
                error: { errors: { name: 'Terminal name is required' } },
            };
            jest.spyOn(mockTransitLocationsService, 'updateExistingTerminal').mockReturnValue(throwError(() => (mockError)));
            component.updateExistingTerminal('Invalid Name', mockControl);
            expect(mockAlertService.error).toHaveBeenCalled();
        });

        it('should handle general error response', () => {
            jest.spyOn(mockTransitLocationsService, 'updateExistingTerminal').mockReturnValue(throwError(() => ({ status: 500 })));
            component.updateExistingTerminal('Terminal Error', mockControl);
            expect(mockAlertService.error).toHaveBeenCalled();
        });
    });

    describe('Edge Cases', () => {
        it('should handle null or undefined terminal data in createNewTerminal', () => {
            jest.spyOn(mockTransitLocationsService, 'createNewTerminal').mockReturnValue(of({}));
            component.createNewTerminal(null);
            expect(mockTransitLocationsService.createNewTerminal).toHaveBeenCalled();
        });

        it('should handle null or undefined terminal data in updateExistingTerminal', () => {
            const control = new UntypedFormControl(null);
            component.updateExistingTerminal('Test', control);
            expect(mockTransitLocationsService.updateExistingTerminal).toHaveBeenCalled();
        });

        it('should handle missing description in updateExistingTerminal', () => {
            component.requestData.type.name = null;
            const control = new UntypedFormControl({ id: 1, name: 'Terminal Test' });
            component.updateExistingTerminal('Test Terminal', control);
            expect(mockTransitLocationsService.updateExistingTerminal).toHaveBeenCalledWith(
                1,
                expect.objectContaining({
                    description: 'Test Terminal',
                })
            );
        });

        it('should handle undefined requestData in updateDescription', () => {
            component.requestData = undefined;
            component.updateDescription();
            expect(component.addEditForm.controls['description']).toBeUndefined();
        });

        it('should handle null type in updateDescription', () => {
            component.requestData = { type: null };
            component.updateDescription();
            expect(component.addEditForm.controls['description']).toBeUndefined();
        });

        it('should handle missing form control in clearDescription', () => {
            component.addEditForm = new UntypedFormGroup({});
            expect(() => component.clearDescription()).toThrow();
        });

        it('should handle MAT-OPTION related target in shouldReturnOnBlur', () => {
            const event = { relatedTarget: { nodeName: 'MAT-OPTION' } };
            const result = component.shouldReturnOnBlur(event);
            expect(result).toBe(true);
        });

        it('should handle null relatedTarget in shouldReturnOnBlur', () => {
            const event = { relatedTarget: null };
            const result = component.shouldReturnOnBlur(event);
            expect(result).toBe(null);
        });

        it('should handle negative numbers in handleNumberInputValue', () => {
            const control = new UntypedFormControl(-5);
            const event = { target: { value: '-5' } };
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(5);
        });

        it('should handle empty string in handleNumberInputValue', () => {
            const control = new UntypedFormControl(10);
            const event = { target: { value: '' } };
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(10);
        });

        it('should handle invalid number in handleNumberInputValue', () => {
            const control = new UntypedFormControl(10);
            const event = { target: { value: 'abc' } };
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(10);
        });

        it('should handle onAutocompleteBlur with string value', () => {
            const field = { field: 'test' };
            component.addEditForm.addControl('test', new UntypedFormControl('string value'));
            const clearFieldSpy = jest.spyOn(component, 'clearField').mockImplementation();
            component['onAutocompleteBlur'](field, {}, 'string value');
            expect(clearFieldSpy).toHaveBeenCalledWith(field);
        });

        it('should handle onAutocompleteBlur with non-string value', () => {
            const field = { field: 'test' };
            const clearFieldSpy = jest.spyOn(component, 'clearField').mockImplementation();
            component['onAutocompleteBlur'](field, {}, { id: 1, name: 'test' });
            expect(clearFieldSpy).not.toHaveBeenCalled();
        });

        it('should handle onNameBlur', () => {
            const field = { field: 'name' };
            const updateDescriptionSpy = jest.spyOn(component, 'updateDescription').mockImplementation();
            component.onNameBlur(field, {}, 'test name');
            expect(updateDescriptionSpy).toHaveBeenCalled();
        });

        it('should handle isTransitLocationExistent when transitLocationId is undefined', () => {
            component.transitLocationId = undefined;
            const result = component.isTransitLocationExistent();
            expect(result).toBe(false);
        });

        it('should handle isTransitLocationExistent when transitLocationId is defined', () => {
            component.transitLocationId = 123;
            const result = component.isTransitLocationExistent();
            expect(result).toBe(true);
        });

        it('should handle getControl with valid index', () => {
            const field = { formControl: new UntypedFormArray([new UntypedFormControl('test')]) };
            const result = component.getControl(field, 0);
            expect(result.value).toBe('test');
        });

        it('should handle getControl with table and col', () => {
            const control = new UntypedFormControl({ test: 'value' });
            control['controls'] = { testField: new UntypedFormControl('table value') };
            const field = { 
                formControl: new UntypedFormArray([control]),
                table: true 
            };
            const col = { field: 'testField' };
            const result = component.getControl(field, 0, col);
            expect(result.value).toBe('table value');
        });

        it('should handle invokeCustomOnBlur', () => {
            const field = { onBlur: 'onNameBlur' };
            const spy = jest.spyOn(component, 'onNameBlur').mockImplementation();
            component.invokeCustomOnBlur(field, {}, 'test', 0);
            expect(spy).toHaveBeenCalledWith(field, {}, 'test', 0);
        });

        it('should handle handleInputValue with text input and empty value', () => {
            const control = new UntypedFormControl('test');
            const event = { target: { value: '' } };
            component.handleInputValue(control, 'text', event);
            expect(control.value).toBe(null);
        });

        it('should handle handleInputValue with non-text input', () => {
            const control = new UntypedFormControl('test');
            const event = { target: { value: 'new value' } };
            component.handleInputValue(control, 'email', event);
            expect(control.value).toBe('test');
        });

        it('should handle handleTextInputBlur with non-text input', () => {
            const field = { inputType: 'number', formControlName: 'test' };
            component.addEditForm.addControl('test', new UntypedFormControl('123'));
            component.handleTextInputBlur(field);
            expect(component.addEditForm.controls['test'].value).toBe('123');
        });

        it('should handle onNewTerminalSuccess', () => {
            const terminal = { id: 1, name: 'Test Terminal' };
            component.onNewTerminalSuccess(terminal);
            expect(mockAlertService.success).toHaveBeenCalledWith('Terminal Test Terminal was successfully added!', null, null);
        });

        it('should handle onExistingTerminalSuccess', () => {
            const terminal = { id: 1, name: 'Updated Terminal' };
            component.onExistingTerminalSuccess(terminal);
            expect(mockAlertService.success).toHaveBeenCalledWith('Terminal Updated Terminal was successfully updated!', null, null);
        });

        it('should handle onTerminalError with specific message', () => {
            component.onTerminalError('Custom error message');
            expect(mockAlertService.error).toHaveBeenCalledWith('Custom error message', null, null);
        });

        it('should handle onTerminalError with default message', () => {
            component.onTerminalError();
            expect(mockAlertService.error).toHaveBeenCalledWith('Terminal was not added!', null, null);
        });

        it('should handle addInput', () => {
            const field = { onPushToFormArray: 'onTerminalNamePushToFormArray' };
            const pushSpy = jest.spyOn(component, 'pushToFormArray').mockImplementation();
            component.addInput(field);
            expect(pushSpy).toHaveBeenCalledWith(field);
        });

        it('should handle pushToFormArray with onPushToFormArray', () => {
            const field = { onPushToFormArray: 'onTerminalNamePushToFormArray' };
            const spy = jest.spyOn(component, 'onTerminalNamePushToFormArray' as any).mockImplementation();
            component.pushToFormArray(field);
            expect(spy).toHaveBeenCalled();
        });

        it('should handle onTerminalNamePushToFormArray', () => {
            component.transitLocationId = 1;
            component.terminalNameMultipleInput = 'Test Terminal';
            component.requestData = { type: { name: 'airport' }, iata: 'ABC' };
            component.addEditForm = new UntypedFormGroup({
                terminals: new UntypedFormArray([])
            });
            jest.spyOn(mockTransitLocationsService, 'getNextTerminalCode').mockReturnValue(of('T001'));
            jest.spyOn(mockTransitLocationsService, 'createNewTerminal').mockReturnValue(of({ body: { id: 1, name: 'Test Terminal', code: 'T001' } }));
            component['onTerminalNamePushToFormArray']();
            expect(mockTransitLocationsService.getNextTerminalCode).toHaveBeenCalledWith(1);
        });
    });

    describe('General Tests', () => {
        it('should navigate back', () => {
            const navigateSpy: jest.SpyInstance = jest.spyOn(mockRouter, 'navigate');

            component.navigateBack();

            expect(navigateSpy).toHaveBeenCalledWith(['/configuration/transit-locations']);
        });

        it('fieldHasValue if the field contains a value', () => {
            const nameField = TRANSIT_LOCATIONS_FORM_FIELDS.find(f => f.field === 'name');
            nameField.formControl = new FormControl('abc');

            const hasValue = component.fieldHasValue(nameField);

            expect(hasValue).toBe('abc');
        });

        describe('clearField', () => {
            it('clearField should reset field', () => {
                const resetField: jest.SpyInstance = jest.spyOn(helperService, 'resetField');
                const nameField = TRANSIT_LOCATIONS_FORM_FIELDS.find(f => f.field === 'name');
                const event = { target: { value: 'abc' } };
                component.fields = TRANSIT_LOCATIONS_FORM_FIELDS;
                component.addEditForm.addControl('name', new FormControl());

                component.clearField(nameField, event);

                expect(resetField).toHaveBeenCalled();
            });

            it('clearField for country should clear the description', () => {
                const clearDescriptionSpy: jest.SpyInstance = jest.spyOn(component, 'clearDescription');
                const field = TRANSIT_LOCATIONS_FORM_FIELDS.find(f => f.field === 'country');
                const event = { target: { value: 'abc' } };
                component.fields = TRANSIT_LOCATIONS_FORM_FIELDS;
                component.addEditForm.addControl('description', new FormControl());
                component.addEditForm.addControl('country', new FormControl());
                component.addEditForm.addControl('cities', new FormControl());

                component.clearField(field, event);

                expect(clearDescriptionSpy).toHaveBeenCalled();
            });

            it('clearField for type should clear the description', () => {
                const clearDescriptionSpy: jest.SpyInstance = jest.spyOn(component, 'clearDescription');
                const field = TRANSIT_LOCATIONS_FORM_FIELDS.find(f => f.field === 'type');
                const event = { target: { value: 'abc' } };
                component.fields = TRANSIT_LOCATIONS_FORM_FIELDS;
                component.addEditForm.addControl('description', new FormControl());
                component.addEditForm.addControl('type', new FormControl());
                component.addEditForm.addControl('cities', new FormControl());

                component.clearField(field, event);

                expect(clearDescriptionSpy).toHaveBeenCalled();
            });

            it('should perform early return if no value', () => {
                const clearDescriptionSpy: jest.SpyInstance = jest.spyOn(component, 'clearDescription');
                const field = TRANSIT_LOCATIONS_FORM_FIELDS.find(f => f.field === 'type');
                const event = { target: {value: ''} };
                component.fields = TRANSIT_LOCATIONS_FORM_FIELDS;

                component.clearField(field, event);


                expect(clearDescriptionSpy).not.toHaveBeenCalled();
            });
        });
    });
});

describe('On Search', () => {
    let component: TransitLocationsAddEditComponent;
    let fixture: ComponentFixture<TransitLocationsAddEditComponent>;
    let formBuilder: UntypedFormBuilder;
    let helperService: any;
    let transitLocationsService: any;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [TransitLocationsAddEditComponent],
            providers: [
                UntypedFormBuilder,
                { provide: HelperService, useValue: { addLabelAndSortByCode: jest.fn(() => []), addLabelToElements: jest.fn(() => []), sortByLabel: jest.fn(() => []), resetField: jest.fn() } },
                { provide: TransitLocationsService, useValue: { getCountries: jest.fn(() => of({ body: { content: [] } })), getCities: jest.fn(() => of({ body: { content: [] } })), getNextTerminalCode: jest.fn(() => of('CODE')), getAllCitiesByCountry: jest.fn(() => of({ body: [{ id: 1 }] })), createNewTerminal: jest.fn(() => of({ body: { id: 1 } })) } },
                { provide: Router, useValue: { navigate: jest.fn() } },
                { provide: ActivatedRoute, useValue: { params: of({}) } },
                { provide: MatDialog, useValue: {} },
                { provide: ConfigurationFormService, useValue: { mapErrorMessages: jest.fn(() => []) } },
                { provide: AlertService, useValue: { success: jest.fn(), error: jest.fn() } },
                { provide: TransitLocationsFormService, useValue: { mapTransitLocationToForm: jest.fn(() => ({})), updateName: jest.fn() } }
            ]
        }).compileComponents();
        fixture = TestBed.createComponent(TransitLocationsAddEditComponent);
        component = fixture.componentInstance;
        formBuilder = TestBed.inject(UntypedFormBuilder);
        helperService = TestBed.inject(HelperService);
        transitLocationsService = TestBed.inject(TransitLocationsService);
        component.addEditForm = formBuilder.group({ description: formBuilder.control(''), cities: formBuilder.control([]) });
        component.fields = [{ field: 'cities', inputType: 'autocomplete', formControl: formBuilder.control([]) }, { field: 'type', inputType: 'text', formControl: formBuilder.control('') }];
        component.requestData = { type: { name: 'airport' }, cities: [], country: { id: 1 }, name: 'Test', description: 'desc' };
    });

    it('should call onAutocompleteSearch and early return', () => {
        const field = {};
        expect(() => component.onAutocompleteSearch(field, {})).not.toThrow();
    });
    it('should call onAutocompleteSearch and call search', () => {
        const field = { onSearch: 'onCountrySearch' };
        const spy = jest.spyOn(component, 'onCountrySearch').mockImplementation();
        component.onAutocompleteSearch(field, {});
        expect(spy).toHaveBeenCalled();
    });
    it('should call onCountrySearch and update countries', () => {
        helperService.addLabelAndSortByCode.mockReturnValue([{ id: 1 }]);
        transitLocationsService.getCountries.mockReturnValue(of({ body: { content: [{ id: 1 }] } }));
        component.onCountrySearch({ target: { value: 'test' } });
        expect(component.countries).toBeDefined();
    });
    it('should call onCitySearch and update cities', () => {
        helperService.addLabelToElements.mockReturnValue([{ id: 1 }]);
        helperService.sortByLabel.mockReturnValue([{ id: 1 }]);
        transitLocationsService.getCities.mockReturnValue(of({ body: { content: [{ id: 1 }] } }));
        component.onCitySearch('test');
        expect(component.cities).toBeDefined();
    });
    it('should call getEventByFieldType for all branches', () => {
        component.fields = [{ field: 'cities', inputType: 'multiselect' }];
        expect(component.getEventByFieldType({ term: 'abc' } as any)).toBe('abc');
        component.fields = [{ field: 'cities', inputType: 'autocomplete' }];
        expect(component.getEventByFieldType({ target: { value: 'def' } } as any)).toBe('def');
        component.fields = [{ field: 'cities', inputType: 'other' }];
        expect(component.getEventByFieldType(<any>{})).toBe('');
    });
    it('should call onFieldChange and early return', () => {
        const field = {};
        expect(() => component.onFieldChange(field, {})).not.toThrow();
    });
    it('should call onFieldChange and call method', () => {
        const field = { onChange: 'onCountryChange' };
        const spy = jest.spyOn(component, 'onCountryChange').mockImplementation();
        component.onFieldChange(field, {});
        expect(spy).toHaveBeenCalled();
    });
    it('should call onTransitLocationTypeChange for all branches', () => {
        component.fields = [{ field: 'cities', inputType: 'multiselect', formControl: formBuilder.control([]) }];
        component.requestData.type = { name: 'airport' };
        component.requestData.cities = [{ label: 'City' }];
        component.onTransitLocationTypeChange();
        component.fields = [{ field: 'cities', inputType: 'autocomplete', formControl: formBuilder.control([]) }];
        component.requestData.type = { name: 'other' };
        component.onTransitLocationTypeChange();
        component.fields = [{ field: 'cities', inputType: 'autocomplete', formControl: formBuilder.control([]) }];
        component.requestData.type = { name: 'notOther' };
        component.onTransitLocationTypeChange();
    });
    it('should call changeFieldType', () => {
        component.fields = [{ field: 'foo', inputType: 'text' }];
        component.changeFieldType('foo', 'number');
        expect(component.fields[0].inputType).toBe('number');
    });
    it('should call onCountryChange and enable/disable fields', () => {
        component.addEditForm.addControl('cities', formBuilder.control([]));
        component.onCountryChange();
        expect(component.addEditForm.controls['cities'].enabled).toBe(true);
    });
    it('should call enableOrDisableField', () => {
        component.addEditForm.addControl('foo', formBuilder.control([]));
        (component as any).enableOrDisableField('foo', 'enable');
        expect(component.addEditForm.controls['foo'].enabled).toBe(true);
    });
    it('should call onCityChange and updateDescription', () => {
        const spy = jest.spyOn(component, 'updateDescription').mockImplementation();
        component.onCityChange({});
        expect(spy).toHaveBeenCalled();
    });
    it('should call mapFormToTransitLocation', () => {
        component.requestData = { type: { name: 'airport' }, cities: [], country: { id: 1 } };
        const result = component.mapFormToTransitLocation(component.requestData);
        expect(result).toBeDefined();
    });
    it('should call onFieldSelectAll and early return', () => {
        const field = { field: 'cities' };
        component.addEditForm.addControl('cities', formBuilder.control([]));
        expect(() => component.onFieldSelectAll(field, {} as any)).not.toThrow();
    });
    it('should call onFieldSelectAll and call method', () => {
        const field = { field: 'cities', onSelectAll: 'selectAllCities' };
        component.addEditForm.addControl('cities', formBuilder.control([]));
        const spy = jest.spyOn(component, 'selectAllCities').mockImplementation();
        component.onFieldSelectAll(field, { checked: true } as any);
        expect(spy).toHaveBeenCalled();
    });
    it('should call selectAllCities checked', () => {
        const field = { field: 'cities', formControl: formBuilder.control([]) };
        component.fields = [field];
        transitLocationsService.getAllCitiesByCountry.mockReturnValue(of({ body: [{ id: 1 }] }));
        component.requestData.country = { id: 1 };
        component.selectAllCities({ checked: true } as any);
        expect(component.numberOfTotalCities).toBeDefined();
    });
    it('should call selectAllCities unchecked', () => {
        const field = { field: 'cities', formControl: formBuilder.control([]) };
        component.fields = [field];
        component.addEditForm.addControl('cities', formBuilder.control([]));
        component.helperService.resetField = jest.fn();
        component.selectAllCities({ checked: false } as any);
        expect(component.terminalNameMultipleInput).toBeUndefined();
    });
    it('should call allOptionsSelected and call method', () => {
        const field = { allOptionsSelected: 'allCitiesAreSelected' };
        const spy = jest.spyOn(component, 'allCitiesAreSelected').mockReturnValue(true);
        expect(component.allOptionsSelected(field)).toBe(true);
        spy.mockRestore();
    });
    it('should call allCitiesAreSelected', () => {
        component.addEditForm.controls['cities'].setValue([{ id: 1 }, { id: 2 }]);
        component.numberOfTotalCities = 2;
        expect(component.allCitiesAreSelected()).toBe(true);
    });
    it('should call isOptionSelected and call method', () => {
        const field = { isOptionSelected: 'isCitySelected' };
        const spy = jest.spyOn(component, 'isCitySelected').mockReturnValue(true);
        expect(component.isOptionSelected(field, {})).toBe(true);
        spy.mockRestore();
    });
    it('should call isCitySelected', () => {
        component.requestData.cities = [{ id: 1 }];
        expect(component.isCitySelected({ id: 1 })).toBe(true);
    });
    it('should call fieldHasValue', () => {
        const field = { formControl: formBuilder.control('abc') };
        expect(component.fieldHasValue(field)).toBe('abc');
    });
});

describe('Form Validations', () => {
    let component: TransitLocationsAddEditComponent;
    let fixture: ComponentFixture<TransitLocationsAddEditComponent>;
    let formBuilder: UntypedFormBuilder;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [TransitLocationsAddEditComponent],
            providers: [
                UntypedFormBuilder,
                { provide: TransitLocationsService, useValue: { getTransitLocationDetails: jest.fn(() => of({ type: { name: 'airport' }, description: 'desc', cities: [], country: { id: 1 } })), getAllCitiesByCountry: jest.fn(() => of({ body: [{ id: 1 }] })) } },
                { provide: HelperService, useValue: { setLabelOnEntity: jest.fn(() => 'label'), addLabelAndSortByCode: jest.fn(() => []), addLabelToElements: jest.fn(() => []), sortByLabel: jest.fn(() => []), resetField: jest.fn() } },
                { provide: Router, useValue: { navigate: jest.fn() } },
                { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
                { provide: MatDialog, useValue: {} },
                { provide: ConfigurationFormService, useValue: { initFormControls: jest.fn(() => new UntypedFormGroup({})), mapErrorMessages: jest.fn(() => []) } },
                { provide: AlertService, useValue: { success: jest.fn(), error: jest.fn() } },
                { provide: TransitLocationsFormService, useValue: { mapTransitLocationToForm: jest.fn(() => ({})), updateName: jest.fn() } }
            ]
        }).compileComponents();
        fixture = TestBed.createComponent(TransitLocationsAddEditComponent);
        component = fixture.componentInstance;
        formBuilder = TestBed.inject(UntypedFormBuilder);
        component.addEditForm = formBuilder.group({ cities: formBuilder.control([]) });
        component.fields = [{ field: 'cities', inputType: 'text', formControl: formBuilder.control([]) }];
        component.requestData = { cities: [], country: { id: 1 }, type: { name: 'airport' } };
    });

    it('should update requestData on listenToFormChanges', () => {
        component.addEditForm = formBuilder.group({ foo: formBuilder.control('bar') });
        component.requestData = { foo: 'baz' } as any;
        component.listenToFormChanges();
        component.addEditForm.controls['foo'].setValue('new');
        expect(component.requestData['foo']).toBe('new');
    });
    it('should test save for existent and new', () => {
        const updateSpy = jest.spyOn(component, 'updateExistingTransitLocation').mockImplementation();
        const saveSpy = jest.spyOn(component, 'saveNewTransitLocation').mockImplementation();
        component.transitLocationId = 1;
        component.save();
        expect(updateSpy).toHaveBeenCalled();
        component.transitLocationId = undefined;
        component.save();
        expect(saveSpy).toHaveBeenCalled();
    });
    it('should call onSuccess and onError', () => {
        component.requestData = { description: 'Test' };
        component.transitLocationId = 1;
        (component as any).alertService = { success: jest.fn(), error: jest.fn() };
        component.onSuccess();
        expect(component.alertService.success).toHaveBeenCalled();
        component.onError();
        expect(component.alertService.error).toHaveBeenCalled();
    });
    it('should call getTransitLocationDetails and set up form', () => {
        jest.spyOn(component.transitLocationsFormService, 'mapTransitLocationToForm').mockImplementation(() => ({}));
        component.configurationFormService = { initFormControls: jest.fn(() => new UntypedFormGroup({})), mapErrorMessages: jest.fn(() => []) } as any;
        component.listenToFormChanges = jest.fn();
        component.disableEntityExistentFields = jest.fn();
        component.transitLocationId = 1;
        component.transitLocationsService = { getTransitLocationDetails: jest.fn(() => of({ type: { name: 'airport' }, description: 'desc', cities: [], country: { id: 1 } })) } as any;
        component.getTransitLocationDetails();
        expect(component.disableEntityExistentFields).toHaveBeenCalled();
    });
    it('should call disableEntityExistentFields', () => {
        component.fields = [{ field: 'foo', disabledIfEntityExistent: true }];
        component.addEditForm.addControl('foo', formBuilder.control('bar'));
        component.disableEntityExistentFields();
        expect(component.addEditForm.controls['foo'].disabled).toBe(true);
    });
    it('should call allOptionsSelected with no method', () => {
        expect(component.allOptionsSelected({})).toBeUndefined();
    });
    it('should call isOptionSelected with no method', () => {
        expect(component.isOptionSelected({}, {})).toBeUndefined();
    });
    it('should call fieldHasValue falsy', () => {
        const field = { formControl: formBuilder.control('') };
        expect(component.fieldHasValue(field)).toBe('');
    });
});

describe('Map Form To TransitLocation', () => {
    let component: TransitLocationsAddEditComponent;
    let formBuilder: UntypedFormBuilder;

    beforeEach(() => {
        formBuilder = new UntypedFormBuilder();
        TestBed.runInInjectionContext(() => {
            component = new TransitLocationsAddEditComponent(
                {} as any,
                {} as any,
                { getTransitLocationDetails: jest.fn(() => of({ type: { name: 'airport' }, description: 'desc', cities: [], country: { id: 1 } })), saveExistingTransitLocation: jest.fn(), saveNewTransitLocation: jest.fn() } as any,
                { initFormControls: jest.fn(() => new UntypedFormGroup({})), mapErrorMessages: jest.fn(() => []) } as any,
                { success: jest.fn(), error: jest.fn() } as any,
                { params: of({ id: 1 }) } as any,
                { setLabelOnEntity: jest.fn(() => 'label'), addLabelAndSortByCode: jest.fn(() => []), addLabelToElements: jest.fn(() => []), sortByLabel: jest.fn(() => []), resetField: jest.fn() } as any,
                formBuilder,
                {} as any,
                { navigate: jest.fn() } as any
            );
        });

        component.addEditForm = formBuilder.group({ iata: formBuilder.control('iata') });
        component.fields = [{ field: 'terminals', label: 'Terminal', multipleInputName: 'terminalNameMultipleInput' }];
        component.requestData = { type: { name: 'airport' }, cities: [], country: { id: 1 }, iata: 'iata' };
    });

    it('should return correct tooltip if not existent', () => {
        component.transitLocationId = undefined;
        const tooltip = component.getAddButtonTooltip({ label: 'Terminal', multipleInputName: 'terminalNameMultipleInput' });
        expect(tooltip).toContain('save the transit location first');
    });
    it('should return correct tooltip if field is empty', () => {
        component.transitLocationId = 1;
        component['terminalNameMultipleInput'] = undefined;
        const tooltip = component.getAddButtonTooltip({ label: 'Terminal', multipleInputName: 'terminalNameMultipleInput' });
        expect(tooltip).toContain('cannot be empty');
    });
    it('should mapFormToTransitLocation with single select', () => {
        component.requestData = { type: { name: 'SINGLE' }, cities: 'city', country: { id: 1 } } as any;
        const spy = jest.spyOn(Array.prototype, 'push');
        const result = component.mapFormToTransitLocation(component.requestData);
        expect(result).toBeDefined();
        spy.mockRestore();
    });
    it('should mapFormToTransitLocation without single select', () => {
        component.requestData = { type: { name: 'airport' }, cities: [], country: { id: 1 } } as any;
        const result = component.mapFormToTransitLocation(component.requestData);
        expect(result).toBeDefined();
    });
    it('should call onError with specific message', () => {
        component.transitLocationId = 1;
        const alertService = { error: jest.fn() };
        (component as any).alertService = alertService;
        component.requestData = { description: 'desc' } as any;
        component.onError('Specific error');
        expect(alertService.error).toHaveBeenCalledWith('Specific error', null, null);
    });
    it('should call onError with default message', () => {
        component.transitLocationId = undefined;
        const alertService = { error: jest.fn() };
        (component as any).alertService = alertService;
        component.requestData = { description: 'desc' } as any;
        component.onError();
        expect(alertService.error).toHaveBeenCalledWith('Transit location was not created!', null, null);
    });
});
