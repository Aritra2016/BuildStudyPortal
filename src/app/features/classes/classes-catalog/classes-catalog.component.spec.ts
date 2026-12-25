import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ClassesCatalogComponent } from './classes-catalog.component';

describe('ClassesCatalogComponent', () => {
  let component: ClassesCatalogComponent;
  let fixture: ComponentFixture<ClassesCatalogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClassesCatalogComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ClassesCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
