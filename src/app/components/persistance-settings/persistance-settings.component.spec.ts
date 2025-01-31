import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersistanceSettingsComponent } from './persistance-settings.component';

describe('PersistanceSettingsComponent', () => {
  let component: PersistanceSettingsComponent;
  let fixture: ComponentFixture<PersistanceSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PersistanceSettingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PersistanceSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
