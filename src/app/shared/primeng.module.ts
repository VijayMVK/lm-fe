import { NgModule } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CalendarModule } from 'primeng/calendar';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { PaginatorModule } from 'primeng/paginator';
import { SelectButtonModule } from 'primeng/selectbutton';
import { SliderModule } from 'primeng/slider';
import { TreeTableModule } from 'primeng/treetable';
import { MenuModule } from 'primeng/menu';
import { TreeModule } from 'primeng/tree';
import { DialogModule } from 'primeng/dialog';
import { CarouselModule } from 'primeng/carousel';
import { ToastModule } from 'primeng/toast';
import {AccordionModule} from 'primeng/accordion';


@NgModule({
  imports: [
    TableModule,
    CalendarModule,
    ScrollPanelModule,
    OverlayPanelModule,
    MultiSelectModule,
    CheckboxModule,
    PaginatorModule,
    SelectButtonModule,
    SliderModule,
    TreeTableModule,
    MenuModule,
    TreeModule,
    DialogModule,
    CarouselModule,
    ToastModule,
    AccordionModule
  ],
  exports: [
    TableModule,
    CalendarModule,
    ScrollPanelModule,
    OverlayPanelModule,
    MultiSelectModule,
    CheckboxModule,
    PaginatorModule,
    SelectButtonModule,
    SliderModule,
    TreeTableModule,
    MenuModule,
    TreeModule,
    DialogModule,
    CarouselModule,
    ToastModule,
    AccordionModule]
})
export class PrimengModule { }
