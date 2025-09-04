import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BackOfficeConfigurationComponent } from './back-office-configuration.component';

describe('BackOfficeConfigurationComponent', () => {
  let component: BackOfficeConfigurationComponent;
  let fixture: ComponentFixture<BackOfficeConfigurationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({}).compileComponents();
    fixture = TestBed.createComponent(BackOfficeConfigurationComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});