import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NotesLibraryComponent } from './notes-library.component';

describe('NotesLibraryComponent', () => {
  let component: NotesLibraryComponent;
  let fixture: ComponentFixture<NotesLibraryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotesLibraryComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(NotesLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
