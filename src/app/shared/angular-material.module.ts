import { NgModule } from "@angular/core";
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MAT_DIALOG_SCROLL_STRATEGY } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatListModule } from '@angular/material/list';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { ScrollStrategyOptions } from "@angular/cdk/overlay";

@NgModule({
    imports: [
        MatTooltipModule,
        MatDividerModule,
        MatButtonModule,
        MatDialogModule,
        MatExpansionModule,
        MatFormFieldModule,
        MatInputModule,
        MatRadioModule,
        MatIconModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatCheckboxModule,
        MatListModule,
        MatSlideToggleModule,
        MatProgressSpinnerModule,
        MatSidenavModule,
        MatStepperModule,
        MatCardModule,
        MatProgressBarModule,
        MatTableModule,
        MatPaginatorModule,
        MatAutocompleteModule,
        MatMenuModule,
        MatSelectModule,
        MatTabsModule,
        MatChipsModule
    ],
    exports: [
        MatTooltipModule,
        MatDividerModule,
        MatButtonModule,
        MatDialogModule,
        MatExpansionModule,
        MatFormFieldModule,
        MatInputModule,
        MatRadioModule,
        MatIconModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatCheckboxModule,
        MatListModule,
        MatSlideToggleModule,
        MatProgressSpinnerModule,
        MatSidenavModule,
        MatStepperModule,
        MatCardModule,
        MatProgressBarModule,
        MatTableModule,
        MatPaginatorModule,
        MatAutocompleteModule,
        MatMenuModule,
        MatSelectModule,
        MatTabsModule,
        MatChipsModule
    ],
    providers: [
        {
            provide: MAT_DIALOG_SCROLL_STRATEGY,
            useFactory: (scrollStrategyOptions: ScrollStrategyOptions) => scrollStrategyOptions.block,
            deps: [ScrollStrategyOptions],
        },
    ]
})

export class AngularMaterialModule { }