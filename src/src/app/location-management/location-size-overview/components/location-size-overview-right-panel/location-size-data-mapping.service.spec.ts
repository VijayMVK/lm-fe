import { TestBed } from '@angular/core/testing';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LocationSizeDataMappingService } from './location-size-data-mapping.service';
import { ILocationSqmCategory } from 'app/location-management/utils/location-sqm-category.model';
import { IOtherFohSqm } from 'app/location-management/utils/other-foh-sqm.model';
import { IBohSqm } from 'app/location-management/utils/boh-sqm.model';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { ILocationSqmInfo } from 'app/location-management/utils/location-sqm-info.model';

describe('LocationSizeDataMappingService', () => {
  let service: LocationSizeDataMappingService;
  let unitConversionPipe: jest.Mocked<UnitConversionPipe>;
  let helperService: jest.Mocked<HelperService>;

  beforeEach(() => {
    unitConversionPipe = {
      transform: jest.fn()
    } as unknown as jest.Mocked<UnitConversionPipe>;

    helperService = {
      setLabelOnEntity: jest.fn()
    } as unknown as jest.Mocked<HelperService>;

    TestBed.configureTestingModule({
      providers: [
        LocationSizeDataMappingService,
        { provide: UnitConversionPipe, useValue: unitConversionPipe },
        { provide: HelperService, useValue: helperService }
      ]
    });

    service = TestBed.inject(LocationSizeDataMappingService);
  });

  it('should return sorted and labeled categories from mapLocationCategoriesOnReceive', () => {
    const categories: ILocationSqmCategory[] = [
      { area: 100, category: { code: '2', description: 'A' } },
      { area: 200, category: { code: '1', description: 'B' } }
    ];

    unitConversionPipe.transform.mockImplementation((value: number) => value);
    helperService.setLabelOnEntity.mockImplementation(category => category);

    const result = service.mapLocationCategoriesOnReceive(categories, 'unit');
    expect(result).toEqual([
      { area: 200, displayedArea: 200, category: { code: '1', description: 'B', label: { code: '1', description: 'B' } } },
      { area: 100, displayedArea: 100, category: { code: '2', description: 'A', label: { code: '2', description: 'A' } } }
    ]);
  });

  it('should return empty from mapLocationCategoriesOnReceive, if not valid', () => {
    const result = service.mapLocationCategoriesOnReceive(<any>null, '');
    expect(result).toEqual([]);
  });

  it('should get total unmapped space', () => {
    const locationSqmData: ILocationSqmInfo = {
      unmappedSpace: 20
    };
    const result = service.getTotalUnmappedSpace(locationSqmData);
    expect(result).toBe(20);
  });

  it('should map and transform other FOH sqm data from mapOtherFohSqmOnReceive', () => {
    const otherFohSqm: IOtherFohSqm = {
      marketingPromotions: 100,
      cashPos: 200,
      walkway: 300
    };

    unitConversionPipe.transform.mockImplementation(value => value);

    const result = service.mapOtherFohSqmOnReceive(otherFohSqm, 'unit');
    expect(result).toEqual({
      marketingPromotions: 100,
      marketingPromotionsDisplayed: 100,
      cashPos: 200,
      cashPosDisplayed: 200,
      walkway: 300,
      walkwayDisplayed: 300
    });
  });

  it('should map and transform BOH sqm data from mapBohSqmOnReceive', () => {
    const bohSqm: IBohSqm = { storage: 500 };

    unitConversionPipe.transform.mockImplementation(value => value);

    const result = service.mapBohSqmOnReceive(bohSqm, 'unit');
    expect(result).toEqual({
      storage: 500,
      storageDisplayed: 500
    });
  });

  it('should calculate total sqm from getTotalSqm', () => {
    const locationSqmData: ILocationSqmInfo = {
      locationSqmCategories: [{ area: 100 }, { area: 200 }],
      otherFohSqm: { cashPos: 50, marketingPromotions: 50, walkway: 50 },
      bohSqm: { storage: 100 },
      unmappedSpace: 20
    };

    service.getTotalCategories = jest.fn().mockReturnValue(300);
    service.getOtherFoh = jest.fn().mockReturnValue(150);
    service.getTotalBoh = jest.fn().mockReturnValue(100);
    service.getTotalUnmappedSpace = jest.fn().mockReturnValue(20);

    const result = service.getTotalSqm(locationSqmData);
    expect(result).toBe(570);
  });

  it('should calculate total categories area from getTotalCategories', () => {
    const locationSqmData: ILocationSqmInfo = {
      locationSqmCategories: [{ area: 100 }, { area: 200 }]
    };

    const result = service.getTotalCategories(locationSqmData);
    expect(result).toBe(300);
  });

  it('should calculate total other FOH sqm from getOtherFoh', () => {
    const locationSqmData: ILocationSqmInfo = {
      otherFohSqm: { cashPos: 50, marketingPromotions: 50, walkway: 50 }
    };

    const result = service.getOtherFoh(locationSqmData);
    expect(result).toBe(150);
  });

  it('should get total BOH sqm storage from getTotalBoh', () => {
    const locationSqmData: ILocationSqmInfo = {
      bohSqm: { storage: 100 }
    };

    const result = service.getTotalBoh(locationSqmData);
    expect(result).toBe(100);
  });

  it('should transform unmapped space from mapUnmappedSpaceOnReceive', () => {
    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapUnmappedSpaceOnReceive(500, 'm2');
    expect(result).toBe(500);
  });

  it('should transform location sqm categories to save from mapLocationSqmCategoriesOnSave', () => {
    const categories: ILocationSqmCategory[] = [
      { category: { code: '1', description: 'Description 1' }, area: 100 }
    ];

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapLocationSqmCategoriesOnSave(categories, 'm2');
    expect(result).toEqual([
      {
        category: { code: '1', description: 'Description 1' },
        area: 100
      }
    ]);
  });

  it('should transform other FOH SQM fields to save from mapOtherFohSqmOnSave', () => {
    const otherFoh: IOtherFohSqm = {
      marketingPromotions: 100,
      cashPos: 50,
      walkway: 25
    };

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapOtherFohSqmOnSave(otherFoh, 'm2');
    expect(result).toEqual({
      marketingPromotions: 100,
      cashPos: 50,
      walkway: 25
    });
  });

  it('should transform BOH SQM fields to save from mapBohSqmOnSave', () => {
    const bohSqm: IBohSqm = { storage: 300 };

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapBohSqmOnSave(bohSqm, 'm2');
    expect(result).toEqual({
      storage: 300
    });
  });

  it('should transform unmapped space to save from mapUnmappedSpaceOnSave', () => {
    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapUnmappedSpaceOnSave(500, 'm2');
    expect(result).toBe(500);
  });

  it('should map location details with transformed shop size from mapLocationDetailsOnReceive', () => {
    const locationDetails: ILocationDetails = {
      shopSize: {
        totalCommercialSpace: 1000,
        totalContractualSpace: 500
      },
      locationOperationalSize: {
        totalOperationalSpace: 1000
      }
    };

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapLocationDetailsOnReceive(locationDetails, 'm2');
    expect(result).toEqual({
      shopSize: {
        totalCommercialSpace: 1000,
        totalContractualSpace: 500
      },
      locationOperationalSize: {
        totalOperationalSpace: 1000
      }
    });
  });

  it('should map location details for saving with transformed shop size from mapLocationDetailsOnSave', () => {
    const locationDetails: ILocationDetails = {
      shopSize: {
        totalCommercialSpace: 1000,
        totalContractualSpace: 500
      },
      locationOperationalSize: {
        totalOperationalSpace: 1000
      }
    };

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapLocationDetailsOnSave(locationDetails, 'm2');
    expect(result).toEqual({
      shopSize: {
        totalCommercialSpace: 1000,
        totalContractualSpace: 500
      },
      locationOperationalSize: {
        totalOperationalSpace: 1000
      }
    });
  });
});
