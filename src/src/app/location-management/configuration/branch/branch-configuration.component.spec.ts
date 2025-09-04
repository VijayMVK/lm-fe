import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BranchConfigurationComponent } from './branch-configuration.component';

describe('BranchConfigurationComponent', () => {
  let component: BranchConfigurationComponent;
  let fixture: ComponentFixture<BranchConfigurationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({}).compileComponents();
    fixture = TestBed.createComponent(BranchConfigurationComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});