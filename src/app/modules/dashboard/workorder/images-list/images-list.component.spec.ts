import { TestBed } from '@angular/core/testing';
import { ImagesListComponent } from './images-list.component';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { fakeAsync, tick } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ImagesListComponent', () => {
  let component: ImagesListComponent;
  let dialogCloseSpy: jest.SpyInstance;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ImagesListComponent],
      providers: [
        { provide: MatDialogRef, useValue: { close: jest.fn() } },
        { provide: MAT_DIALOG_DATA, useValue: {} },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    });

    component = TestBed.createComponent(ImagesListComponent).componentInstance;
    dialogCloseSpy = jest.spyOn(TestBed.inject(MatDialogRef), 'close');
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should close the dialog after 8 seconds', fakeAsync(() => {
      component.ngOnInit();
      tick(8000); // Simulate 8 seconds
      expect(dialogCloseSpy).toHaveBeenCalled();
    }));
  });

  describe('createImageUrl', () => {
    it('should return the correct image URL', () => {
      const docKey = '12345';
      const fileName = 'example.jpg';
      const result = component.createImageUrl(docKey, fileName);
      expect(result).toBe(
        `/sap/opu/odata/sap/ZMPM_EFE_WORKORDER_SRV/FileMobSet(DocKey='12345',FileName='example.jpg')/$value`
      );
    });
  });

  describe('createFileName', () => {
    it('should return the file name without prefixes (I_ or M_)', () => {
      const result = component.createFileName('I_fileName.txt');
      expect(result).toBe('fileName.txt');
    });

    it('should remove the last 14 numeric characters before the file extension', () => {
      const result = component.createFileName('fileName12345678901234.txt');
      expect(result).toBe('fileName.txt');
    });

    it('should handle empty or undefined input gracefully', () => {
      const result = component.createFileName('');
      expect(result).toBe('');

      const undefinedResult = component.createFileName(undefined as any);
      expect(undefinedResult).toBe('');
    });

    it('should return the original file name if no special handling is needed', () => {
      const result = component.createFileName('fileName.txt');
      expect(result).toBe('fileName.txt');
    });
  });
});