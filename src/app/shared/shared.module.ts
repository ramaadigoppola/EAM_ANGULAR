import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
  NgModule,
} from '@angular/core';
import { AgGridAngular, AgGridModule } from '@ag-grid-community/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonDataGridComponent } from './components/common-data-grid/common-data-grid.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { AngularSplitModule } from 'angular-split';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { HeaderComponent } from './components/header/header.component';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { UserComponent } from './components/user/user.component';
import { MatMenuModule } from '@angular/material/menu';
import { MatListModule } from '@angular/material/list';
import { MatDialogModule } from '@angular/material/dialog';
import { NameToInitialsPipe } from './components/pipes/name-to-initials.pipe';
import { MatDividerModule } from '@angular/material/divider';
import { FilterSectionComponent } from './components/filter-section/filter-section.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DateAdapter, MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { MatRippleModule } from '@angular/material/core';
import { RadioCellRendererComponent } from './components/row-group/radio-cell-renderer.component';
import { MatSidenavModule } from '@angular/material/sidenav';
import { PlantLocationsComponent } from './components/plant-locations/plant-locations.component';
import { FooterComponent } from './components/footer/footer.component';
import { HomeComponent } from './components/home/home.component';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatSelectModule } from '@angular/material/select';
import { MultiselectdropdownComponent } from './components/multi-select-dropdown/multi-select-dropdown.component';
import { NsFormControlComponent } from './components/ns-form-control/ns-form-control.component';
import { NsButtonComponent } from './components/ns-button/ns-button.component';
import { NsAutoCompleteDropdownComponent } from './components/ns-auto-complete-dropdown/ns-auto-complete-dropdown.component';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { CustomDateAdapter } from './components/date-adapter/custom-date-adapter.component';
import { UploadAttachmentComponent } from './components/upload-attachment/upload-attachment.component';
import { LongTextToggleComponent } from './components/row-group/long-text-toggle.component';
import { DateTimeAdapter, OWL_DATE_TIME_FORMATS, OWL_DATE_TIME_LOCALE, OwlDateTimeModule, OwlNativeDateTimeModule } from '@danielmoncada/angular-datetime-picker';
import { MomentDateTimeAdapter, OWL_MOMENT_DATE_TIME_ADAPTER_OPTIONS } from '@danielmoncada/angular-datetime-picker-moment-adapter';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuRendererComponent } from './utils/MatMenuRendererComponent';
import { CalendarModule, DateAdapter as CalendarDateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';

export const MY_MOMENT_FORMATS = {
  parseInput: 'MM/DD/YYYY | HH:mm',
  fullPickerInput: 'MM/DD/YYYY | HH:mm',
  datePickerInput: 'MM/DD/YYYY',
  timePickerInput: 'HH:mm',
  monthYearLabel: 'MMM YYYY',
  dateA11yLabel: 'MM/DD/YYYY',
  monthYearA11yLabel: 'MMMM YYYY',
};

const materialModules = [
  FontAwesomeModule,
  AngularSplitModule,
  MatCardModule,
  MatToolbarModule,
  MatIconModule,
  MatButtonModule,
  MatFormFieldModule,
  MatChipsModule,
  MatMenuModule,
  MatListModule,
  MatDialogModule,
  MatDividerModule,
  MatDatepickerModule,
  MatNativeDateModule,
  MatInputModule,
  MatRadioModule,
  MatTabsModule,
  MatRippleModule,
  MatSidenavModule,
  MatGridListModule,
  MatSelectModule,
  MatAutocompleteModule,
  MatCheckboxModule,
];

const commonComponents: any = [
  CommonDataGridComponent,
  HeaderComponent,
  UserComponent,
  FilterSectionComponent,
  RadioCellRendererComponent,
  LongTextToggleComponent,
  HomeComponent,
  PlantLocationsComponent,
  FooterComponent,
  MultiselectdropdownComponent,
  NsFormControlComponent,
  NsButtonComponent,
  NsAutoCompleteDropdownComponent,
  UploadAttachmentComponent,
  MatMenuRendererComponent
];

@NgModule({
  declarations: [...commonComponents, NameToInitialsPipe],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AgGridModule,
    OwlDateTimeModule,
    OwlNativeDateTimeModule,
    CalendarModule.forRoot({ provide: CalendarDateAdapter, useFactory: adapterFactory }),
    ...materialModules,
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AgGridModule,
    AgGridAngular,
    OwlDateTimeModule,
    OwlNativeDateTimeModule,
    CalendarModule,
    ...commonComponents,
    ...materialModules,
  ],
  providers: [
    { provide: DateAdapter, useClass: CustomDateAdapter },
    { provide: DateTimeAdapter, useClass: MomentDateTimeAdapter },
    { provide: OWL_DATE_TIME_FORMATS, useValue: MY_MOMENT_FORMATS }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class SharedModule { }
