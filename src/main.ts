import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';
import { LicenseManager } from '@ag-grid-enterprise/core';

LicenseManager.setLicenseKey('Using_this_{AG_Grid}_Enterprise_key_{AG-059101}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Norfolk_Southern_Railway_Company}_is_granted_a_{Multiple_Applications}_Developer_License_for_{55}_Front-End_JavaScript_developers___All_Front-End_JavaScript_developers_need_to_be_licensed_in_addition_to_the_ones_working_with_{AG_Grid}_Enterprise___This_key_has_not_been_granted_a_Deployment_License_Add-on___This_key_works_with_{AG_Grid}_Enterprise_versions_released_before_{10_May_2025}____[v3]_[01]_MTc0NjgzMTYwMDAwMA==0d40eed3bda3c111545dd06da4a9abc6');

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
