import { Component, signal, computed, effect, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { map, filter, debounceTime } from 'rxjs/operators';

interface StreamItem {
  id: number;
  value: string | number;
  type: 'raw' | 'mapped' | 'filtered';
  color: string;
}

@Component({
  selector: 'app-showcase',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './showcase.component.html',
  styleUrls: ['./showcase.component.css']
})
export class ShowcaseComponent implements OnInit, OnDestroy {
  activeTab = signal<'signals' | 'rxjs' | 'forms'>('signals');

  // --- 1. SIGNALS SHOWCASE STATE ---
  items = signal([
    { id: 1, name: 'Optimize Bundle Size', done: true },
    { id: 2, name: 'Implement WCAG Accessibility', done: false },
    { id: 3, name: 'Setup NgRx State', done: false },
    { id: 4, name: 'Upgrade to Angular v19', done: true }
  ]);

  newItemName = signal('');

  // Computed signals
  totalCount = computed(() => this.items().length);
  doneCount = computed(() => this.items().filter(i => i.done).length);
  pendingCount = computed(() => this.totalCount() - this.doneCount());
  completionRate = computed(() => {
    if (this.totalCount() === 0) return 0;
    return Math.round((this.doneCount() / this.totalCount()) * 100);
  });

  addItem() {
    const name = this.newItemName().trim();
    if (!name) return;
    
    this.items.update(prev => [
      ...prev,
      { id: Date.now(), name, done: false }
    ]);
    this.newItemName.set('');
  }

  toggleItem(id: number) {
    this.items.update(prev => 
      prev.map(i => i.id === id ? { ...i, done: !i.done } : i)
    );
  }

  deleteItem(id: number) {
    this.items.update(prev => prev.filter(i => i.id !== id));
  }


  // --- 2. RXJS SHOWCASE STATE ---
  private rawStream$ = new Subject<number>();
  private subscriptions: Subscription[] = [];
  
  rawValues = signal<StreamItem[]>([]);
  mappedValues = signal<StreamItem[]>([]);
  filteredValues = signal<StreamItem[]>([]);
  
  private valueCounter = 0;

  ngOnInit() {
    // 1. Raw Stream Subscriber
    this.subscriptions.push(
      this.rawStream$.subscribe(val => {
        this.addStreamItem(this.rawValues, val, 'raw', '#8b5cf6');
      })
    );

    // 2. Map Stream: multiply by 10
    this.subscriptions.push(
      this.rawStream$.pipe(
        map(val => val * 10)
      ).subscribe(val => {
        this.addStreamItem(this.mappedValues, val, 'mapped', '#ec4899');
      })
    );

    // 3. Filter Stream: odd values only
    this.subscriptions.push(
      this.rawStream$.pipe(
        filter(val => val % 2 !== 0)
      ).subscribe(val => {
        this.addStreamItem(this.filteredValues, val, 'filtered', '#10b981');
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  emitRxValue() {
    this.valueCounter++;
    this.rawStream$.next(this.valueCounter);
  }

  resetRxStream() {
    this.valueCounter = 0;
    this.rawValues.set([]);
    this.mappedValues.set([]);
    this.filteredValues.set([]);
  }

  private addStreamItem(signalRef: any, val: number, type: any, color: string) {
    signalRef.update((prev: any) => [
      { id: Date.now(), value: val, type, color },
      ...prev.slice(0, 7) // Limit visual history to 8 items
    ]);
  }


  // --- 3. DYNAMIC FORM BUILDER STATE ---
  // JSON form schema configuration
  formSchemaJson = signal<string>(JSON.stringify([
    {
      name: 'fullName',
      label: 'Full Name',
      type: 'text',
      required: true,
      placeholder: 'Enter your name'
    },
    {
      name: 'interest',
      label: 'Area of Interest',
      type: 'select',
      options: ['Angular App Development', 'Performance Auditing', 'WCAG Audit', 'Consultancy'],
      required: true
    },
    {
      name: 'subscribe',
      label: 'Receive Tech Updates',
      type: 'checkbox',
      required: false
    }
  ], null, 2));

  dynamicForm: FormGroup = new FormGroup({});
  dynamicFields: any[] = [];
  formBuildError = signal<string | null>(null);
  formSubmitValue = signal<any>(null);

  constructor(private fb: FormBuilder) {
    // Re-build form when schema changes
    effect(() => {
      this.rebuildDynamicForm();
    });
  }

  rebuildDynamicForm() {
    try {
      const fields = JSON.parse(this.formSchemaJson());
      if (!Array.isArray(fields)) {
        throw new Error('Schema must be a JSON array of fields.');
      }
      
      const group: { [key: string]: FormControl } = {};
      fields.forEach(field => {
        const validators = [];
        if (field.required) {
          validators.push(Validators.required);
        }
        group[field.name] = new FormControl(
          field.type === 'checkbox' ? false : '',
          validators
        );
      });

      this.dynamicForm = new FormGroup(group);
      this.dynamicFields = fields;
      this.formBuildError.set(null);
    } catch (err: any) {
      this.formBuildError.set(err.message || 'Invalid JSON format.');
    }
  }

  submitDynamicForm() {
    if (this.dynamicForm.valid) {
      this.formSubmitValue.set(this.dynamicForm.value);
    } else {
      this.dynamicForm.markAllAsTouched();
    }
  }

  resetDynamicForm() {
    this.dynamicForm.reset();
    this.formSubmitValue.set(null);
  }
}
