import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormControlTypeEnum } from '../../shared/components/ns-form-control/form-control-type.enum';
import { CommonUtilitiesService } from '../../shared/services/common-utilities.service';
import { ManagerService } from '../../services/manager.service';
import { ACTIONS, DATE_FORMATS, DAYJS_DATE_FORMATS, General } from '../../shared/enums/common.enums';
import { ButtonStyleEnum } from '../../shared/components/ns-button/ns-button.interface';
import { ToasterService } from '../../shared/services/toaster.service';
import { SweetAlertService } from '../../shared/services/sweet-alert.service';
import { ColumnDef } from '../../shared/models/FECommon.interface';
import moment from 'moment';
import { ORcategorySet } from '../../shared/models/orCategory.interface';
import { Equipment } from '../../shared/models/equipment.interface';
import { forkJoin } from 'rxjs';
import { OrSubCategorySet } from '../../shared/models/orSubCategory.interface';
import { NotifItem, PayLoadCreateCraneOverride } from '../../shared/models/craneoverride.interface';
import { format, subWeeks } from 'date-fns';

@Component({
  selector: 'app-create-crane-override',
  templateUrl: './create-crane-override.component.html',
  styleUrls: ['./create-crane-override.component.scss'],
})
export class CreateCraneOverrideComponent implements OnInit, OnDestroy {
  viewPortHeight = General.defaultGridHeight;
  gridData: any = [];
  columnDefs!: any;
  craneoverrideForm!: FormGroup;
  type = General.Create;
  CONTROL_TYPE = FormControlTypeEnum;
  buttonStyle = ButtonStyleEnum;
  plantInfo: any;
  orCategoryList!: ORcategorySet[];
  equipmentList!: Equipment[];
  subCategoryList!: OrSubCategorySet[];
  currentDate!: Date;

  // UI control flags
  showCreateNewOverride = false;
  showSubmitCancel = false;
  isFormEditable = false;
 
  minDateTime = subWeeks(new Date(), 1).toISOString();
  maxDateTime = format(new Date(), DAYJS_DATE_FORMATS.DATE_ISO_TIME_FORMATE).toString();
  
  constructor(private fb: FormBuilder,
    public readonly managerService: ManagerService,
    public readonly utils: CommonUtilitiesService,
    public readonly cdr: ChangeDetectorRef,
    public toasterService: ToasterService,
    public sweetAlertService: SweetAlertService) { 
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setColumnDefs();
    this.getEquiORcategoryData();
    this.setupFormValidation();
  }

  setColumnDefs() {
    this.columnDefs = [
      {
        headerName: 'Crane Override Number',
        field: 'NotifNo',
        minWidth: 200,
        valueGetter: (params: any) => {
          return params.data.NotifNo ? params.data.NotifNo.replace(/^0+/, '') : '';
        }
      },
      {
        headerName: 'Category',
        field: 'CatText',
        minWidth: 200,
      },
      {
        headerName: 'Sub Category',
        field: 'SCatText',
        minWidth: 200,
      },
      {
        headerName: 'Date/Time',
        field: 'NotifDateTime',
        minWidth: 150,
        valueGetter: (params: any) => {
          return params.data?.NotifDateTime
            ? moment(params.data.NotifDateTime).format(
              DATE_FORMATS.MOMENT_DATE_HOUR_MIN_MIL
            )
            : params.data?.NotifDateTime;
        },
        comparator: CommonUtilitiesService.dateTimeComparator,
      },
      {
        headerName: 'Box Number',
        field: 'BadBox',
        minWidth: 300,
      },
      {
        headerName: 'Reason for Override',
        field: 'Reason',
        minWidth: 300,
      },
    ]
  }

  getEquiORcategoryData() {
    this.utils.plantSubject$.subscribe((result) => {
      if (result && result.plantInfo) {
        this.plantInfo = result.plantInfo;
      }
    });
    forkJoin([
      this.managerService.getEquipment(this.plantInfo?.Plant1),
      this.managerService.getORcategoryList(),

    ]).subscribe(
      ([
        equipmentRes,
        orCategoriesRes,
      ]) => {
        this.equipmentList = equipmentRes;
        this.orCategoryList = orCategoriesRes?.results || [];
      }
    );
    this.currentDate = new Date();
    this.craneoverrideForm.get('craneORDateCreation')?.setValue(this.currentDate);

  }

  initializeForm(): void {
    this.craneoverrideForm = this.fb.group({
      equipment: ['', Validators.required],
      category: [{ value: '', disabled: true }, Validators.required],
      subCategory: [{ value: '', disabled: true }],
      subCategoryReason: [{ value: '', disabled: true }],
      boxNum: [{ value: '', disabled: true }, Validators.required],
      shortDescription: [{ value: '', disabled: true }, [Validators.required, Validators.maxLength(256)]],
      craneORDateCreation: [{ value: new Date(), disabled: true }, Validators.required] // Set current date directly
    });
  }

  setupFormValidation(): void {
    // Watch equipment changes
    this.craneoverrideForm.get('equipment')?.valueChanges.subscribe(value => {
      if (value) {
        this.showCreateNewOverride = true;
      } else {
        this.showCreateNewOverride = false;
        this.showSubmitCancel = false;
        this.resetFormState();
      }
      this.cdr.detectChanges();
    });

    // Watch category changes
    this.craneoverrideForm.get('category')?.valueChanges.subscribe(value => {
      const categoryControl = this.craneoverrideForm.get('category');
      const boxNumControl = this.craneoverrideForm.get('boxNum');
      const subCategoryControl = this.craneoverrideForm.get('subCategory');

      // Enable sub category when category is selected
      if (value) {
        subCategoryControl?.enable(); // Enable subCategory directly

        // Show/hide box number based on category value
        if (categoryControl?.value?.Kurztext?.toLowerCase() === 'bad box') {
          boxNumControl?.enable();
        } else {
          boxNumControl?.disable();
          boxNumControl?.setValue('');
        }
      } else {
        subCategoryControl?.disable(); // Disable subCategory if category is empty
      }
      this.cdr.detectChanges();
    });

    // Watch sub category changes
    this.craneoverrideForm.get('subCategory')?.valueChanges.subscribe(value => {
      const subCategoryReasonControl = this.craneoverrideForm.get('subCategoryReason');

      if (value && Array.isArray(value)) {
        const hasOther = value.some(item =>
          item.Kurztext?.toLowerCase() === 'other'
        );

        if (hasOther) {
          subCategoryReasonControl?.enable();
          subCategoryReasonControl?.setValidators([Validators.required, Validators.maxLength(10)]);
        } else {
          subCategoryReasonControl?.disable();
          subCategoryReasonControl?.clearValidators();
          subCategoryReasonControl?.setValue('');
        }
        subCategoryReasonControl?.updateValueAndValidity();
      }
      this.cdr.detectChanges();
    });
  }

  resetFormState(): void {
    this.isFormEditable = false;
    const controls = [
      'category',
      'subCategory',
      'subCategoryReason',
      'boxNum',
      'shortDescription',
      'craneORDateCreation'
    ];

    controls.forEach(controlName => {
      const control = this.craneoverrideForm.get(controlName);
      if (control) {
        control.disable();
        control.reset();
      }
    });
    this.craneoverrideForm.markAsPristine();
    this.craneoverrideForm.markAsUntouched();
    this.craneoverrideForm.updateValueAndValidity();
  }

  createNewOR(): void {
    this.showCreateNewOverride = false;
    this.showSubmitCancel = true;

    // Enable only the necessary fields
    const controls = [
      'category',
      'shortDescription',
      'craneORDateCreation'
    ];

    controls.forEach(controlName => {
      const control = this.craneoverrideForm.get(controlName);
      if (control) {
        control.enable();
      }
    });
  }

  onEquipmentChange(equipment: any): void {
      this.resetFormState();
      this.showCreateNewOverride = true;
      this.showSubmitCancel = false;
      this.getlastThreeOverrides(equipment?.SWERK, equipment?.EQUNR);
  }

  getlastThreeOverrides(SWERK: string, EQUNR: string) {
    this.managerService
      .getlastThreeOverrides(SWERK, EQUNR)
      .subscribe((response: any) => {
        if (response?.d) {
          this.gridData = response.d.results; // Assign response data to gridData
          this.cdr.detectChanges(); // Trigger change detection to update the UI
        }
      });
  }

  onCategoryChange(selectedCategory: ORcategorySet): void {
    if (selectedCategory?.Code) {
      this.managerService.getORSubcategoryList(selectedCategory.Code).subscribe({
        next: (response: any) => {
          this.subCategoryList = response.results || [];
          this.cdr.detectChanges();
        },
      });
    }
  }

  craneoverrideCancel(): void {
    const message = `The changes will be reset once navigated, Continue?`;
    this.sweetAlertService.openConfirmationDialog('Warning', message)
      .subscribe((result) => {
        if (result === ACTIONS.OK) {
          this.resetFormState();
          this.showCreateNewOverride = true;
          this.showSubmitCancel = false;
        }
      });
  }

  submitCreatedNewOR() {
    const message = 'Create New Crane Override?';
    const confirmDialog = this.sweetAlertService.openConfirmationDialog(
      'Confirmation',
      message
    );
    confirmDialog.subscribe((result) => {
      if (result === ACTIONS.OK) {
        this.submit();
      }
    });
  }

  submit() {
    const formData = this.craneoverrideForm.value;
    const subReason = formData.subCategoryReason;
    const dlCodegrp = formData.category?.Codegruppe;

    // Create an instance of the payload class
    const payload = new PayLoadCreateCraneOverride();

    // Set the main payload properties
    payload.NotifType = 'N3';
    payload.BadBoxNo = formData.boxNum || '';
    payload.Equipment = formData.equipment.EQUNR;
    payload.Maintplant = formData.equipment.SWERK;
    payload.NoLongText = formData.shortDescription;
    payload.NotifDateTime = this.utils.convertDate(formData.craneORDateCreation)!;
    payload.Maintactytype = '029';
    payload.NotifNo = '';

    // Create NotifItems array based on subCategories
    payload.NotifHeader_to_NotifItem = formData.subCategory?.map((subCategory: any, index: number) => {
      const notifItem = new NotifItem();

      // Set all required properties for each NotifItem
      notifItem.NotifNo = '';
      notifItem.Objkey = '';
      notifItem.TextLine = '';
      notifItem.ActKey = '0001';
      notifItem.ActSortNo = '0001';
      notifItem.ActCodegrp = '';
      notifItem.ActCode = '';
      notifItem.ItemSortNo = '0001';
      notifItem.CauseKey = '';
      notifItem.CauseSortNo = `000${index + 1}`; // Incrementing CauseSortNo
      notifItem.ItemKey = '0001';
      notifItem.CauseCodegrp = subCategory.Codegruppe;
      notifItem.CauseCode = subCategory.Code;
      notifItem.DlCodegrp = dlCodegrp;
      notifItem.Dlcode = subCategory.Codegruppe;
      notifItem.CauseText = subReason;

      return notifItem;
    });

    if (this.craneoverrideForm.valid) {
      this.managerService.createCraneOverride(payload).subscribe({
        next: (response) => {
          // After successful creation, fetch the last three overrides
          this.getlastThreeOverrides(
            formData.equipment.SWERK,
            formData.equipment.EQUNR
          );
          this.toasterService.showSuccess('Successfully Created');
          this.resetFormState();
          this.showCreateNewOverride = true;
          this.showSubmitCancel = false;
        },
        error: (error) => {
          this.toasterService.showError('Failed to create crane override');
        }
      });
    } else {
      this.craneoverrideForm.markAllAsTouched();
    }
  }

  dateValidation(craneDateCreation: string){
    const statusForm = this.craneoverrideForm.controls;
    this.maxDateTime = craneDateCreation;
    statusForm['craneORDateCreation'].setValue(craneDateCreation); 
  }

  ngOnDestroy(): void { }

}


