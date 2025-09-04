import { TestBed } from '@angular/core/testing';
import { LocationLayoutModule } from './location-layout.module';
import { RouterTestingModule } from '@angular/router/testing';

describe('LocationLayoutModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LocationLayoutModule,
        RouterTestingModule
      ]
    }).compileComponents();
  });

  it('should create the module', () => {
    expect(LocationLayoutModule).toBeDefined();
  });

  it('should be able to configure testing module', () => {
    expect(TestBed).toBeDefined();
  });
});
