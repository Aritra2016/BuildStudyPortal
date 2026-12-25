import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { VideosLibraryComponent } from './videos-library.component';

describe('VideosLibraryComponent', () => {
  let component: VideosLibraryComponent;
  let fixture: ComponentFixture<VideosLibraryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideosLibraryComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(VideosLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
