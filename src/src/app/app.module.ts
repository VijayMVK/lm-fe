import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AuthExpiredInterceptor } from './auth-expired.interceptor';
import { LocationManagementModule } from './location-management/location-management.module';
import { ApplicationInsightsService } from './location-management/utils/services/application-insights.service';
import { DatePipe } from '@angular/common';
import { NgxWebstorageModule } from 'ngx-webstorage';
import { GeneralFontAwesomeModule } from './general-font-awesome.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { TokenInterceptor } from './token.interceptor';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from './location-management/utils/dayjs-date-adapter/dayjs-date-adapter';
import { MATERIAL_DATE_FORMATS } from './location-management/utils/constants/input.constants';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    GeneralFontAwesomeModule,
    BrowserAnimationsModule,
    LocationManagementModule,
    MatNativeDateModule,
    NgxWebstorageModule.forRoot(),
  ],
  providers: [
    {
      provide: MAT_DATE_LOCALE,
      useValue: 'en-GB'
    },
    {
      provide: DateAdapter,
      useClass: DayjsDateAdapter,
    },
    { provide: MAT_DATE_FORMATS, useValue: MATERIAL_DATE_FORMATS },
    { provide: MAT_DAYJS_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true }},
    ApplicationInsightsService,
    DatePipe,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthExpiredInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TokenInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
