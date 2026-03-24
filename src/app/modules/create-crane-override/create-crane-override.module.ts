import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CreateCraneOverrideRoutingModule } from './create-crane-override-routing.module';
import { CreateCraneOverrideComponent } from './create-crane-override.component';
import { SharedModule } from '../../shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    CreateCraneOverrideComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CreateCraneOverrideRoutingModule,
    SharedModule
  ]
})
export class CreateCraneOverrideModule { }
