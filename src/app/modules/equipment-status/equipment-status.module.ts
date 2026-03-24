import { CUSTOM_ELEMENTS_SCHEMA, NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EquipmentStatusRoutingModule } from './equipment-status-routing.module';
import { EquipmentStatusComponent } from './equipment-status.component';
import { SharedModule } from '../../shared/shared.module';
import { EquipmentStatusUpdateComponent } from './equipment-status-update/equipment-status-update.component';
import { MessageDialogComponent } from './message-dialog/message-dialog.component';

@NgModule({
  declarations: [
    EquipmentStatusComponent,
    EquipmentStatusUpdateComponent,
    MessageDialogComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    EquipmentStatusRoutingModule
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA,
    NO_ERRORS_SCHEMA
  ]
})
export class EquipmentStatusModule { }
