import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TransitionWarningDialogComponent } from './transition-warning-dialog.component';
import { MatDialogRef } from '@angular/material/dialog';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('TransitionWarningDialogComponent (Jest)', () => {
  let component: TransitionWarningDialogComponent;
  let fixture: ComponentFixture<TransitionWarningDialogComponent>;
  let mockDialogRef: { close: jest.Mock };

  beforeEach(async () => {
    mockDialogRef = { close: jest.fn() };

    await TestBed.configureTestingModule({
      declarations: [TransitionWarningDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TransitionWarningDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should close the dialog', () => {
    component.closeDialog();
    expect(mockDialogRef.close).toHaveBeenCalled();
  });
});
