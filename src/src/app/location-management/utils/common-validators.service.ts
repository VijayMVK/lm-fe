import { Injectable } from '@angular/core';
import { LocationManagementFormDataService } from '../location-management-add-edit/location-management-form-data.service';
import { AbstractControl } from '@angular/forms';
import parsePhoneNumberFromString from 'libphonenumber-js';
import { CompanyManagementEditabilityService } from '../company-management-add-edit/company-management-editability.service';

@Injectable({
  providedIn: 'root'
})
export class CommonValidatorsService {

  constructor() { }

  phoneNumberValidator(service: LocationManagementFormDataService | CompanyManagementEditabilityService) {
    return (control: AbstractControl) => {
      if (!control.value) {
        return null;
      }
      const requestData = service.getRequestData();
      let phoneNumber = control.value.number ?? control.value;
      const countryCode = control.value.countryCode ?? requestData?.country?.code;
      phoneNumber = phoneNumber.startsWith(requestData?.contactNumberPrefix) ? phoneNumber.replace(requestData?.contactNumberPrefix, '') : phoneNumber;
      const parsedNumber = parsePhoneNumberFromString(phoneNumber, countryCode);
      const phoneNumberRegex: RegExp = /^\+?\d+$/;
      if (!phoneNumber || !phoneNumberRegex.test(phoneNumber) || !parsedNumber?.isValid()) {
        return { invalidPhone: true };
      }
      return null;
    };
  }
}
