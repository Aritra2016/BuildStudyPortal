import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { McqPracticeComponent } from './mcq-practice.component';

describe('McqPracticeComponent', () => {
  let component: McqPracticeComponent;
  let fixture: ComponentFixture<McqPracticeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [McqPracticeComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(McqPracticeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
