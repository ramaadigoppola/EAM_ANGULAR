import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateDialyInspectionOrderComponent } from './create-dialy-inspection-order.component';
import { Router } from '@angular/router';
import { FormBuilder, FormControl } from '@angular/forms';
import { ManagerService } from '../../../../services/manager.service';
import { CommonUtilitiesService } from '../../../../shared/services/common-utilities.service';
import { ToasterService } from '../../../../shared/services/toaster.service';
import { SweetAlertService } from '../../../../shared/services/sweet-alert.service';
import { of } from 'rxjs';
import { SAPResponse } from '../../../../shared/models/types';
import { WorkOrder } from '../../../../shared/models/workorder.interface';
import { Maintactytype, OrderNotifyCode } from '../../../../shared/enums/common.enums';

describe('CreateDialyInspectionOrderComponent', () => {
  let component: CreateDialyInspectionOrderComponent;
  let fixture: ComponentFixture<CreateDialyInspectionOrderComponent>;
  let managerService: jest.Mocked<ManagerService>;
  let utils: jest.Mocked<CommonUtilitiesService>;
  let toasterService: jest.Mocked<ToasterService>;
  let sweetAlertService: jest.Mocked<SweetAlertService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {

    const mockWorkOrderResponse: SAPResponse<WorkOrder> = {
      d: {
        OrderId: '12345',
        OrderType: 'NM02',
        ActivityType: '030',
        Equipment: 'EQUIP123',
        subEquipment: '',
        Maintplant: 'Plant1',
        LocWkCtr: 'MECHANIC',
        Priority: '3',
        ShortText: 'Daily Inspection 01-02-2025',
        LongText: '',
        StartDate: '2025-02-01',
        FinishDate: '2025-02-01',
        StrmlfnDateTime: '/Date(1706764800000)/',
        EndmlfnDateTime: '/Date(1706764800000)/',
        CodeGroup: 'PM-NOT',
        Coding: '',
        WOStatus: 'OPEN',
        NotifDateTime: '/Date(1706764800000)/',
        Reportedby: 'User',
        RndOfInsp: '',
        WOHeadertoWOOperation: [],
        NewLongText: '',
        RemStatus: '',
      },
    };


    // Mock dependencies
    managerService = {
      getEquipment: jest.fn().mockReturnValue(of([])),
      createWorkOrder: jest.fn().mockReturnValue(of(mockWorkOrderResponse))
    } as unknown as jest.Mocked<ManagerService>;

    utils = {
      plantSubject$: of({ plantInfo: { Plant1: 'TestPlant' } }),
      convertDate: jest.fn()
    } as unknown as jest.Mocked<CommonUtilitiesService>;

    toasterService = {
      showSuccess: jest.fn()
    } as unknown as jest.Mocked<ToasterService>;

    sweetAlertService = {
      openConfirmationDialog: jest.fn().mockReturnValue(of('OK'))
    } as unknown as jest.Mocked<SweetAlertService>;

    router = {
      navigate: jest.fn(),
      getCurrentNavigation: jest.fn().mockReturnValue({ extras: { state: { type: 'Create' } } })
    } as unknown as jest.Mocked<Router>;

    await TestBed.configureTestingModule({
      declarations: [CreateDialyInspectionOrderComponent],
      providers: [
        FormBuilder,
        { provide: ManagerService, useValue: managerService },
        { provide: CommonUtilitiesService, useValue: utils },
        { provide: ToasterService, useValue: toasterService },
        { provide: SweetAlertService, useValue: sweetAlertService },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateDialyInspectionOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form on component init', () => {
    jest.spyOn(component, 'initializeForm');
    component.ngOnInit();
    expect(component.initializeForm).toHaveBeenCalled();
  });

  it('should update plantInfo on subscription', () => {
    expect(component.plantInfo).toEqual({ Plant1: 'TestPlant' });
  });

  it('should call getEquipment with correct plant ID', () => {
    expect(managerService.getEquipment).toHaveBeenCalledWith('TestPlant');
  });


  it('should initialize work order correctly', () => {
    component.plantInfo = { Plant1: 'TestPlant' };
    component.selectedItems = [{ Item: 'TestItem' }];
    component.initializeWO();

    expect(component.workOrder.Maintplant).toBe('TestPlant');
    expect(component.workOrder.WOHeadertoWOOperation.length).toBe(1);
    expect(component.workOrder.WOHeadertoWOOperation[0].Description).toBe('TestItem');
  });

  xit('should create work order and show success message', () => {
    component.plantInfo = { Plant1: 'Plant1' }; 
    component.workOrderForm.setValue({
      workOrderType: 'Dialy Inspection',
      equipment: 'EQUIP1',
      selectedItems:[]
    });
  
    jest.spyOn(managerService, 'createWorkOrder'); 
    jest.spyOn(toasterService, 'showSuccess'); 
    component.createNewWO();
    expect(toasterService.showSuccess).toHaveBeenCalledWith('Create Work Order?');

  });

  it('should handle createNewWO confirmation', () => {
    jest.spyOn(component, 'submit');
    component.createNewWO();
    expect(sweetAlertService.openConfirmationDialog).toHaveBeenCalledWith('Confirmation', 'Create Work Order?');
    expect(component.submit).toHaveBeenCalled();
  });

  it('should handle cancelWO confirmation', () => {
    component.workorderSummaryData = { Notif_Number: '5678' };
    component.cancelWO();
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
  });


  it('should update selectedItems on selection change', () => {
    const mockEvent = {
      source: {
        selectedOptions: {
          selected: [{ value: 'Item1' }, { value: 'Item2' }],
        },
      },
    };
    component.onSelectionChange(mockEvent);
    expect(component.selectedItems).toEqual(['Item1', 'Item2']);
  });

  it('should return true when all items are selected', () => {
    component.dataSource.data = [
      {
        Item: ' Check for leaks and loose connections',
        Plants: 'I*',
        seqno: 1,
      },
    ]; 
    component.selection.clear();
    component.selection.select(component.dataSource.data[0]);
    expect(component.isAllSelected()).toBe(true);
  });

  it('should return "select all" when not all items are selected', () => {
    jest.spyOn(component, 'isAllSelected').mockReturnValue(false);
    const label = component.checkboxLabel();
    expect(label).toBe('select all');
  });
  
  it('should return "deselect all" when all items are selected', () => {
    jest.spyOn(component, 'isAllSelected').mockReturnValue(true);
    const label = component.checkboxLabel();
    expect(label).toBe('deselect all');
  });
  
  it('should return "select row X" when a specific row is not selected', () => {
    const mockRow = { Item: 'Test', Plants: 'I*', seqno: 1 };
    jest.spyOn(component.selection, 'isSelected').mockReturnValue(false);
    const label = component.checkboxLabel(mockRow);
    expect(label).toBe('select row 2'); 
  });
  
  it('should return "deselect row X" when a specific row is selected', () => {
    const mockRow = { Item: 'Test', Plants: 'I*', seqno: 1 };
    jest.spyOn(component.selection, 'isSelected').mockReturnValue(true);
    const label = component.checkboxLabel(mockRow);
    expect(label).toBe('deselect row 2'); 
  });

});
