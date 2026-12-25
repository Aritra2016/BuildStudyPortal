import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';
import { ClassLevel } from '../../../core/models/portal.models';

@Component({
  selector: 'app-classes-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './classes-catalog.component.html',
  styleUrl: './classes-catalog.component.css'
})
export class ClassesCatalogComponent implements OnInit {
  readonly classes = signal<ClassLevel[]>([]);
  readonly loading = signal(true);

  constructor(private readonly catalog: CatalogService) {}

  ngOnInit(): void {
    this.catalog.getClasses().subscribe({
      next: list => {
        this.classes.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
