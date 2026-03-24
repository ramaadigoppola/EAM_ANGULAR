import { TestBed } from '@angular/core/testing';
import { CustomDateAdapter } from './custom-date-adapter.component';  // Adjust path if needed
import { DateTimeService } from '../../services/date-time.service';  // Adjust path if needed

describe('CustomDateAdapter', () => {
  let customDateAdapter: CustomDateAdapter;
  let dateTimeServiceMock: any;

  beforeEach(() => {
    // Create a mock instance of DateTimeService
    dateTimeServiceMock = {
      toShortMonthYearFormat: jest.fn(),
      toNSDateFormat: jest.fn(),
      toJsDate: jest.fn(),
      toFormat: jest.fn(),
    };

    // Configure the testing module
    TestBed.configureTestingModule({
      providers: [
        CustomDateAdapter,
        { provide: DateTimeService, useValue: dateTimeServiceMock },
      ],
    });

    // Instantiate the CustomDateAdapter
    customDateAdapter = TestBed.inject(CustomDateAdapter);
  });

  describe('format', () => {
    it('should call toShortMonthYearFormat if month is "short"', () => {
      const date = new Date();
      const displayFormat = { month: 'short' };
      dateTimeServiceMock.toShortMonthYearFormat.mockReturnValue('Jan 2024');

      const result = customDateAdapter.format(date, displayFormat);

      expect(dateTimeServiceMock.toShortMonthYearFormat).toHaveBeenCalledWith(date);
      expect(result).toBe('Jan 2024');
    });

    it('should call toNSDateFormat for other formats', () => {
      const date = new Date();
      const displayFormat = { month: 'long' };
      dateTimeServiceMock.toNSDateFormat.mockReturnValue('2024-01-01');

      const result = customDateAdapter.format(date, displayFormat);

      expect(dateTimeServiceMock.toNSDateFormat).toHaveBeenCalledWith(date);
      expect(result).toBe('2024-01-01');
    });
  });

  describe('parse', () => {
    it('should return a Date object from string value', () => {
      const dateString = '2024-01-01';
      const expectedDate = new Date('2024-01-01');
      dateTimeServiceMock.toJsDate.mockReturnValue(expectedDate);

      const result = customDateAdapter.parse(dateString);

      expect(dateTimeServiceMock.toJsDate).toHaveBeenCalledWith(dateString);
      expect(result).toEqual(expectedDate);
    });

    it('should return null if value is falsy', () => {
      const result = customDateAdapter.parse(null);

      expect(result).toBeNull();
    });
  });

  describe('deserialize', () => {
    it('should parse string value using parse method', () => {
      const dateString = '2024-01-01';
      const expectedDate = new Date('2024-01-01');
      dateTimeServiceMock.toJsDate.mockReturnValue(expectedDate);

      const result = customDateAdapter.deserialize(dateString);

      expect(dateTimeServiceMock.toJsDate).toHaveBeenCalledWith(dateString);
      expect(result).toEqual(expectedDate);
    });

    it('should delegate to the parent deserialize method for non-string values', () => {
      const date = new Date();
      const result = customDateAdapter.deserialize(date);

      // Check that the parent method is called when value is not a string
      expect(result).toEqual(date);  // This assumes the parent method simply returns the date
    });
  });
});