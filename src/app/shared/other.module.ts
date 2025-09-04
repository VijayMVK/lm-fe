import { CommonModule, DecimalPipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';
import { ClipboardModule } from 'ngx-clipboard';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { NgxMatIntlTelInputComponent } from 'ngx-mat-intl-tel-input';
import { NgbAlertModule, NgbCarouselModule, NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { NgxScrollTopModule } from 'ngx-scrolltop';
import { UnitSymbolPipe } from 'app/location-management/utils/unit-symbol.pipe';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { StatusPipe } from 'app/location-management/utils/status.pipe';
import { JhiAlertComponent } from 'app/location-management/utils/services/alert/alert.component';
import { GridScrollbarDirective } from 'app/location-management/utils/grid-scrollbar.directive';
import { PreventUnwantedKeysDirective } from 'app/location-management/utils/directives/prevent-unwanted-keys.directive';
import { SnackbarMessagesComponent } from 'app/location-management/utils/services/snackbar/snackbar.component';
import { UserFiltersComponent } from 'app/location-management/location-size-overview/components/location-size-overview-table/user-filters/user-filters.component';


@NgModule({
  declarations: [
    UnitSymbolPipe,
    UnitConversionPipe,
    StatusPipe,
    GridScrollbarDirective,
    PreventUnwantedKeysDirective,
    SnackbarMessagesComponent,
    JhiAlertComponent,
    UserFiltersComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    NgSelectModule,
    YesNoPipe,
    ClipboardModule,
    NgxMatIntlTelInputComponent,
    DecimalPipe,
    MatCheckboxModule,
    MatDividerModule,
    MatButtonModule
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    NgSelectModule,
    YesNoPipe,
    ClipboardModule,
    NgxMatIntlTelInputComponent,
    NgxMaterialTimepickerModule,
    NgxScrollTopModule,
    NgxExtendedPdfViewerModule,
    NgbCarouselModule,
    NgbAlertModule,
    NgbPopoverModule,
    UnitSymbolPipe,
    UnitConversionPipe,
    StatusPipe,
    GridScrollbarDirective,
    JhiAlertComponent,
    UserFiltersComponent
  ],
  providers: [
    DecimalPipe,
    UnitSymbolPipe,
    UnitConversionPipe
  ]
})
export class OtherModule { }
