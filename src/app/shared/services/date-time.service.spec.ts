import { TestBed } from '@angular/core/testing';
import { DateTimeService } from './date-time.service';
import dayjs from 'dayjs';
import { DAYJS_DATE_FORMATS } from '../enums/common.enums';

jest.mock('dayjs');

describe('DateTimeService', () => {
  let service: DateTimeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DateTimeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  describe('toShortMonthYearFormat', () => {
    it('should return short month year format for a valid date', () => {
      const mockDate = '2023-12-11';
      const expectedFormat = 'Dec 2023';

      (dayjs as unknown as jest.Mock).mockReturnValue({
        isValid: () => true,
        format: () => expectedFormat,
      });

      const result = service.toShortMonthYearFormat(mockDate);
      expect(result).toBe(expectedFormat);
    });

    it('should return null for an invalid date', () => {
      (dayjs as unknown as jest.Mock).mockReturnValue({
        isValid: () => false,
      });

      const result = service.toShortMonthYearFormat('invalid-date');
      expect(result).toBeNull();
    });

    it('should return null for null or undefined input', () => {
      const result = service.toShortMonthYearFormat(null as any);
      expect(result).toBeNull();
    });
  });

  describe('toNSDateFormat', () => {
    it('should return the formatted date for a valid date input', () => {
      const mockDate = '2023-12-11';
      const expectedFormat = '11/12/2023';

      (dayjs as unknown as jest.Mock).mockReturnValue({
        isValid: () => true,
        format: () => expectedFormat,
      });

      const result = service.toNSDateFormat(mockDate);
      expect(result).toBe(expectedFormat);
    });

    it('should return null for an invalid date input', () => {
      (dayjs as unknown as jest.Mock).mockReturnValue({
        isValid: () => false,
      });

      const result = service.toNSDateFormat('invalid-date');
      expect(result).toBeNull();
    });

    it('should return null for null or undefined input', () => {
      const result = service.toNSDateFormat(undefined as any);
      expect(result).toBeNull();
    });
  });

  describe('toJsDate', () => {
    it('should return a valid JS Date object for a valid date string', () => {
      const mockDateString = '11/12/2023';
      const expectedDate = new Date('2023-12-11T00:00:00');

      (dayjs as unknown as jest.Mock).mockReturnValue({
        toDate: () => expectedDate,
        isValid: () => true,
      });

      const result = service.toJsDate(mockDateString);
      expect(result).toEqual(expectedDate);
    });

    it('should return "Invalid Date" for an invalid date string', () => {
      (dayjs as unknown as jest.Mock).mockReturnValue({
        toDate: () => new Date('Invalid Date'),
        isValid: () => false,
      });

      const result = service.toJsDate('invalid-date');
      expect(result.toString()).toBe('Invalid Date');
    });

    it('should return "Invalid Date" for null or undefined input', () => {
      const result = service.toJsDate(undefined as any);
      expect(result.toString()).toBe('Invalid Date');
    });
  });
  
});
