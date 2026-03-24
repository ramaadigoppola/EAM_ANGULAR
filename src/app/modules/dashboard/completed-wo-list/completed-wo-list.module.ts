import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CompletedWoListRoutingModule } from './completed-wo-list-routing.module';
import { CompletedWoListComponent } from './completed-wo-list.component';
import { SharedModule } from '../../../shared/shared.module';


@NgModule({
  declarations: [
    CompletedWoListComponent
  ],
  imports: [
    CommonModule,
    CompletedWoListRoutingModule,
    SharedModule,
    ]
})
export class CompletedWoListModule { }
