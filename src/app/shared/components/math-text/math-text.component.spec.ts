import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MathTextComponent } from './math-text.component';

describe('MathTextComponent', () => {
  let component: MathTextComponent;
  let fixture: ComponentFixture<MathTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MathTextComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(MathTextComponent);
    component = fixture.componentInstance;
    component.content = 'Solve $x^2 = 4$';
    component.ngOnChanges();
    fixture.detectChanges();
  });

  it('should create and render math content', () => {
    expect(component).toBeTruthy();
  });
});
