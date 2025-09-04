import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { LocationSizeOverviewService } from './location-size-overview.service';
import { environment } from 'src/environments/environment';
import {
  IDataAccuracyParam,
  IDataAccuracyResponse,
  ILocationSqmInfo,
} from '../utils/location-sqm-info.model';

describe('LocationSizeOverviewService', () => {
  let service: LocationSizeOverviewService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LocationSizeOverviewService],
    });
    service = TestBed.inject(LocationSizeOverviewService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Verify that no unmatched requests are pending
  });

  it('should call filterLocations and return the filtered locations', () => {
    const mockResponse = { data: 'test' };
    const reqData = { specificFilters: { filter: 'test' } };

    service.filterLocations(reqData).subscribe((response) => {
      expect(response.body).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/location-size/filtered`,
    );
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('should call exportExcel and return the exported blob', () => {
    const mockBlob = new Blob(['excel content'], {
      type: 'application/vnd.ms-excel',
    });
    const params = { specificFilters: { filter: 'test' } };

    service.exportExcel(params).subscribe((response) => {
      expect(response.body).toEqual(mockBlob);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/location-size/exports`,
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.responseType).toBe('blob');
    req.flush(mockBlob);
  });

  it('should call getLocationSize and return location size info', () => {
    const mockLocationSqm: ILocationSqmInfo = { totalSqm: 100 };
    const location_id = 1;

    service.getLocationSize(location_id).subscribe((response) => {
      expect(response.body).toEqual(mockLocationSqm);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/location-size/${location_id}`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockLocationSqm);
  });

  it('should call saveLocationSize and save location size data', () => {
    const locationSqmData: ILocationSqmInfo = { totalSqm: 100 };

    service.saveLocationSize(locationSqmData, { skipReasonCheck: false }).subscribe((response) => {
      expect(response.body).toEqual(locationSqmData);
    });

    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/location-size?skipReasonCheck=false`);
    expect(req.request.method).toBe('PUT');
    req.flush(locationSqmData);
  });

  it('should call activateLock and return lock activation result', () => {
    const mockResponse = 'Lock Activated';
    const params = { location_id: 1 };

    service.activateLock(params).subscribe((response) => {
      expect(response.body).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/location-size/location-sqm-info/lock?location_id=1`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should call deactivateLock and deactivate the lock', () => {
    const mockResponse = { status: 'success' };
    const params = { location_id: 1 };

    service.deactivateLock(params).subscribe((response) => {
      expect(response.body).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/location-size/location-sqm-info/lock?location_id=1`,
    );
    expect(req.request.method).toBe('DELETE');
    req.flush(mockResponse);
  });

  it('should call getUnmappedSpaceReasons and return space reasons', () => {
    const mockReasons = ['Reason1', 'Reason2'];
    const params = { filter: 'test' };

    service.getUnmappedSpaceReasons(params).subscribe((response) => {
      expect(response.body).toEqual(mockReasons);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/enums/unmapped-space-reasons?filter=test`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockReasons);
  });

  it('should call getChangeReasons and return change reasons', () => {
    const mockReasons = ['Reason1', 'Reason2'];
    const params = { filter: 'test' };
    service.getChangeReasons(params).subscribe((response) => {
      expect(response.body).toEqual(mockReasons);
    });
    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/enums/change-in-size-reasons?filter=test`);
    expect(req.request.method).toBe('GET');
    req.flush(mockReasons);
  });

  it('should call getDataAccuracyStatus and return space reasons', () => {
    const mockDataAccuracyStatus: IDataAccuracyResponse = { dataAccuracyStatus: 'Unverified' };
    const params: IDataAccuracyParam = { totalLocationSize: 12, totalOperationalSpace: 22, unmappedSpace: 11, unmappedSpaceReason: 'TOS' };
    service.getDataAccuracyStatus(params).subscribe((response) => {
      expect(response).toEqual(mockDataAccuracyStatus);
    });
    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/locations/data-accuracy-status?totalLocationSize=12&totalOperationalSpace=22&unmappedSpace=11&unmappedSpaceReason=TOS`);
    expect(req.request.method).toBe('GET');
    req.flush(mockDataAccuracyStatus);
  });
});
