import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadAttachmentComponent } from './upload-attachment.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SweetAlertService } from '../../services/sweet-alert.service';
import { of } from 'rxjs';
import { CommonUtilitiesService } from '../../services/common-utilities.service';
import { ACTIONS } from '../../enums/common.enums';

describe('UploadAttachmentComponent', () => {
  let component: UploadAttachmentComponent;
  let fixture: ComponentFixture<UploadAttachmentComponent>;
  let mockSweetAlertService: any;
  let commonUtilitiesService: any;

  beforeEach(async () => {

    mockSweetAlertService = {
      openConfirmationDialog: jest.fn(),
    };

    commonUtilitiesService = {
      filesSubject: { next: jest.fn() },
    } as any;

    await TestBed.configureTestingModule({
      declarations: [UploadAttachmentComponent],
      providers: [
        { provide: SweetAlertService, useValue: mockSweetAlertService },
        { provide: CommonUtilitiesService, useValue: commonUtilitiesService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UploadAttachmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('prepareFilesList', () => {
    it('should add valid files to the list', () => {
      const mockEvent = {
        files: {
          length: 1,
          item: jest.fn().mockReturnValue({ name: 'file.jpg' }),
        },
      };
      component.prepareFilesList(mockEvent);
      expect(component.files.length).toBe(1);
      expect(component.files[0].name).toBe('file.jpg');
      expect(component.validationMessage).toBe('');
    });

    it('should show a validation message for unsupported file types', () => {
      const mockEvent = {
        files: {
          length: 1,
          item: jest.fn().mockReturnValue({ name: 'file.txt' }),
        },
      };
      component.prepareFilesList(mockEvent);
      expect(component.files.length).toBe(0);
      expect(component.validationMessage).toBe('txt is not supported.');
    });
  });

  describe('onUploadFiles', () => {
    it('should emit uploadFiles if there are no duplicates', () => {
      component.files = [{ name: 'file1.txt' }, { name: 'file2.txt' }];
      jest.spyOn(component.uploadFiles, 'emit');
      component.onUploadFiles();
      expect(component.uploadFiles.emit).toHaveBeenCalled();
      expect(commonUtilitiesService.filesSubject.next).toHaveBeenCalledWith(component.files);
    });
  
    it('should prompt confirmation dialog when duplicates are found', () => {
      component.files = [{ name: 'file1.txt' }, { name: 'file1.txt' }, { name: 'file2.txt' }];
      mockSweetAlertService.openConfirmationDialog.mockReturnValue(of(ACTIONS.OK));
      component.onUploadFiles();
      expect(mockSweetAlertService.openConfirmationDialog).toHaveBeenCalledWith(
        'Confirmation',
        'File(s) name already exists. Do you want to replace the existing file(s)?'
      );
    });
  
    it('should remove duplicate files if user confirms overwrite', () => {
      component.files = [{ name: 'file1.txt' }, { name: 'file1.txt' }, { name: 'file2.txt' }];
      mockSweetAlertService.openConfirmationDialog.mockReturnValue(of(ACTIONS.OK));
      component.onUploadFiles();
      expect(component.files).toEqual([{ name: 'file1.txt' }, { name: 'file2.txt' }]);
      expect(commonUtilitiesService.filesSubject.next).toHaveBeenCalledWith(component.files);
    });
  
    it('should remove duplicate files if user cancels', () => {
      component.files = [{ name: 'file1.txt' }, { name: 'file1.txt' }, { name: 'file2.txt' }];
      mockSweetAlertService.openConfirmationDialog.mockReturnValue(of(ACTIONS.CANCEL));
      component.onUploadFiles();
      expect(component.files).toEqual([{ name: 'file1.txt' }, { name: 'file2.txt' }]);
      expect(commonUtilitiesService.filesSubject.next).toHaveBeenCalledWith(component.files);
    });
  });

  describe('deleteFile', () => {
    it('should delete the specified file and emit the updated files', () => {
      component.files = [{ name: 'file1.jpg' }, { name: 'file2.jpg' }];
      const deleteFilesSpy = jest.spyOn(component.deleteFiles, 'emit');

      component.deleteFile(0);
      expect(component.files.length).toBe(1);
      expect(component.files[0].name).toBe('file2.jpg');
      expect(deleteFilesSpy).toHaveBeenCalledWith([{ name: 'file2.jpg' }]);
    });
  });

  describe('drag-and-drop events', () => {
    it('should call prepareFilesList on drop event', () => {
      const mockEvent = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
        dataTransfer: {
          files: { length: 1, item: jest.fn().mockReturnValue({ name: 'file.jpg' }) },
        },
      };

      const prepareFilesListSpy = jest.spyOn(component, 'prepareFilesList');

      component.onDrop(mockEvent);
      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(prepareFilesListSpy).toHaveBeenCalledWith(mockEvent.dataTransfer);
    });
  });


  it('should call onDragOver when dragover event is triggered', () => {
    const event = new Event('dragover');
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(component, 'onDragOver');

    component.onDragOver(event);

    expect(component.onDragOver).toHaveBeenCalledWith(event);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should call onDragEnter when dragenter event is triggered', () => {
    const event = new Event('dragenter');
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(component, 'onDragEnter');

    component.onDragEnter(event);

    expect(component.onDragEnter).toHaveBeenCalledWith(event);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should call onDragEnd when dragend event is triggered', () => {
    const event = new Event('dragend');
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(component, 'onDragEnd');

    component.onDragEnd(event);

    expect(component.onDragEnd).toHaveBeenCalledWith(event);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should call onDragLeave when dragleave event is triggered', () => {
    const event = new Event('dragleave');
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(component, 'onDragLeave');

    component.onDragLeave(event);

    expect(component.onDragLeave).toHaveBeenCalledWith(event);
    expect(event.preventDefault).toHaveBeenCalled();
  });

});
