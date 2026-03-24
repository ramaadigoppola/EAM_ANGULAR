import { CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationCreateComponent } from './notification-create/notification-create.component';
import { NotificationRoutingModule } from './notification-routing.module';
import { NotificationSummaryComponent } from './notification-summary/notification-summary.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NotificationListComponent } from './notification-list/notification-list.component';

@NgModule({
  declarations: [
    NotificationCreateComponent,
    NotificationSummaryComponent,
    NotificationListComponent
  ],
  imports: [
    ReactiveFormsModule,
    CommonModule,
    NotificationRoutingModule,
    SharedModule,
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA,
    NO_ERRORS_SCHEMA
  ]
})
export class NotificationModule { }
