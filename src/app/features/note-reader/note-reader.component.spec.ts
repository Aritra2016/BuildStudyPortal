import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NoteReaderComponent } from './note-reader.component';

describe('NoteReaderComponent', () => {
  let component: NoteReaderComponent;
  let fixture: ComponentFixture<NoteReaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoteReaderComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(NoteReaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
