import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MenuComponent } from './menu.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ApplicationInsightsService } from 'app/location-management/utils/services/application-insights.service';
import { MatMenuModule } from '@angular/material/menu';
import { provideRouter, RouterModule } from '@angular/router';

describe('MenuComponent', () => {
  let component: MenuComponent;
  let fixture: ComponentFixture<MenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MenuComponent],
      providers: [ApplicationInsightsService, provideRouter([])],
      imports: [HttpClientTestingModule, MatMenuModule, RouterModule]
    })
      .compileComponents();

    fixture = TestBed.createComponent(MenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open email for company module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'company-management';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('Company Management');
  });

  it('should open email for location module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'location-management';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('Location Management');
  });

  it('should open email for loyalty module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'location-loyalty-overview';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('Location Loyalty');
  });

  it('should open email for size module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'location-size-overview';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('Location Size');
  });

  it('should open email for pax module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'pax-overview';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('PAX Management');
  });

  it('should open email for configuration module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'configuration';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('Configuration');
  });

  it('should open email for self-service-reporting module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'self-service-reporting';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('Self Service Reporting');
  });

  it('should open email for layout module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'location-layout';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('Location Layout');
  });

  it('should open email for organic growth module', () => {
    const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
    component.currentMenuItem = 'organic-growth';

    component.openMail();

    expect(setSubjectSpy).toHaveBeenCalledWith('Organic Growth');
  });
});
