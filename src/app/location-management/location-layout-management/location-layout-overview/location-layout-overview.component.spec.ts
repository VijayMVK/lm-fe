import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { LocationLayoutOverviewComponent } from './location-layout-overview.component';
import { UnitsOfMeasureBroadcastService } from 'app/location-management/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/location-management/units-of-measure/units-of-measure.service';
import { LocationLayoutModule } from '../../location-layout/location-layout.module';
import { RouterTestingModule } from '@angular/router/testing';

describe('LocationLayoutOverviewComponent', () => {
  let component: LocationLayoutOverviewComponent;
  let fixture: ComponentFixture<LocationLayoutOverviewComponent>;
  let broadcastMock: { onUnitOfMeasureChanged: jest.Mock };
  let serviceMock: { getUnitOfMeasure: jest.Mock };
  let change$;

  beforeEach(async () => {
    broadcastMock = {
      onUnitOfMeasureChanged: jest.fn(),
    };

    serviceMock = {
      getUnitOfMeasure: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        LocationLayoutModule,
        RouterTestingModule
      ],
      providers: [
        {
          provide: UnitsOfMeasureBroadcastService,
          useValue: broadcastMock,
        },
        {
          provide: UnitsOfMeasureService,
          useValue: serviceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationLayoutOverviewComponent);
    component = fixture.componentInstance;
    change$ = new Subject<void>();

  });

  it('should create the component', () => {
    expect(component).toBeDefined();
  });

  it('should fetch unit of measure on init and on broadcast', () => {
    const change$ = new Subject<void>();
    broadcastMock.onUnitOfMeasureChanged.mockReturnValue(change$.asObservable());
    serviceMock.getUnitOfMeasure.mockReturnValue(of({ body: 'sqm' } as any));

    fixture.detectChanges();
    expect(serviceMock.getUnitOfMeasure).toHaveBeenCalledTimes(1);
    expect(component.unitOfMeasure).toBe('sqm');

    change$.next();
    expect(serviceMock.getUnitOfMeasure).toHaveBeenCalledTimes(2);
  });

  it('should call getUnitOfMeasure and listenToUnitOfMeasureChanges in ngOnInit just once', () => {
    const getSpy = jest.spyOn(component, 'getUnitOfMeasure');
    const listenSpy = jest.spyOn(component, 'listenToUnitOfMeasureChanges');
    broadcastMock.onUnitOfMeasureChanged.mockReturnValue(new Subject());
    serviceMock.getUnitOfMeasure.mockReturnValue(of({ body: 'sqft' }));

    component.ngOnInit();

    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(listenSpy).toHaveBeenCalledTimes(1);
  });

  it('should handle error from getUnitOfMeasure', () => {
    serviceMock.getUnitOfMeasure.mockReturnValue(throwError(() => new Error('Failed')));
    broadcastMock.onUnitOfMeasureChanged.mockReturnValue(new Subject<void>().asObservable());

    fixture.detectChanges();

    expect(component.unitOfMeasure).toBeUndefined();
  });

  it('should update unitOfMeasure on subsequent broadcasts', () => {
    const change$ = new Subject<void>();
    broadcastMock.onUnitOfMeasureChanged.mockReturnValue(change$.asObservable());
    serviceMock.getUnitOfMeasure
      .mockReturnValueOnce(of({ body: 'sqm' } as any))
      .mockReturnValueOnce(of({ body: 'sqft' } as any));

    fixture.detectChanges();
    expect(component.unitOfMeasure).toBe('sqm');

    change$.next();
    expect(component.unitOfMeasure).toBe('sqft');
    expect(serviceMock.getUnitOfMeasure).toHaveBeenCalledTimes(2);
  });

  it('should set unitOfMeasure to expected string', () => {
    serviceMock.getUnitOfMeasure.mockReturnValue(of({ body: 'sqm' }));
    component.getUnitOfMeasure();
    expect(component.unitOfMeasure).toBe('sqm');
  });
});