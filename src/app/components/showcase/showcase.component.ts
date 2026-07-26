import { Component, signal, computed, effect, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { map, filter } from 'rxjs/operators';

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
  private readonly tabOrder: Array<'signals' | 'rxjs' | 'forms'> = ['signals', 'rxjs', 'forms'];

  onTabKeydown(event: KeyboardEvent) {
    const currentIndex = this.tabOrder.indexOf(this.activeTab());
    let nextIndex: number;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % this.tabOrder.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + this.tabOrder.length) % this.tabOrder.length;
    } else {
      return;
    }
    event.preventDefault();
    const nextTab = this.tabOrder[nextIndex];
    this.activeTab.set(nextTab);
    if (typeof document !== 'undefined') {
      document.getElementById(`tab-${nextTab}`)?.focus();
    }
  }

  // --- 1. SIGNALS SHOWCASE STATE ---
  items = signal([
    { id: 1, name: 'Optimize Bundle Size', done: true },
    { id: 2, name: 'Implement WCAG Accessibility', done: false },
    { id: 3, name: 'Setup NgRx State', done: false },
    { id: 4, name: 'Upgrade to Angular v19', done: true }
  ]);

  newItemName = signal('');
  composing = false;
  private nextItemId = 100;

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
      { id: this.nextItemId++, name, done: false }
    ]);
    this.newItemName.set('');
  }

  onTaskInputKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !this.composing) {
      this.addItem();
    }
  }

  toggleItem(id: number) {
    this.items.update(prev =>
      prev.map(i => i.id === id ? { ...i, done: !i.done } : i)
    );
  }

  onItemCheckboxKeydown(event: KeyboardEvent, id: number) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleItem(id);
    }
  }

  deleteItem(id: number) {
    this.items.update(prev => prev.filter(i => i.id !== id));
  }

  trackById(index: number, item: { id: number }) {
    return item.id;
  }


  // --- 2. RXJS SHOWCASE STATE ---
  private rawStream$ = new Subject<number>();
  private subscriptions: Subscription[] = [];
  
  rawValues = signal<StreamItem[]>([]);
  mappedValues = signal<StreamItem[]>([]);
  filteredValues = signal<StreamItem[]>([]);

  totalEmitted = signal(0);
  totalFilteredEmitted = signal(0);
  lastEmitAnnouncement = signal('');

  private valueCounter = 0;
  private nextNodeId = 1;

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
        this.totalFilteredEmitted.update(v => v + 1);
        this.addStreamItem(this.filteredValues, val, 'filtered', '#10b981');
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.rebuildTimer) {
      clearTimeout(this.rebuildTimer);
    }
  }

  emitRxValue() {
    this.valueCounter++;
    this.totalEmitted.update(v => v + 1);
    this.lastEmitAnnouncement.set(`Emitted value ${this.valueCounter}`);
    this.rawStream$.next(this.valueCounter);
  }

  resetRxStream() {
    this.valueCounter = 0;
    this.totalEmitted.set(0);
    this.totalFilteredEmitted.set(0);
    this.lastEmitAnnouncement.set('');
    this.rawValues.set([]);
    this.mappedValues.set([]);
    this.filteredValues.set([]);
  }

  private addStreamItem(signalRef: any, val: number, type: any, color: string) {
    signalRef.update((prev: any) => [
      { id: this.nextNodeId++, value: val, type, color },
      ...prev.slice(0, 7) // Limit visual history to 8 items
    ]);
  }


  // --- 3. DYNAMIC FORM BUILDER STATE ---
  // Default JSON form schema configuration (also used to restore on Reset)
  private readonly defaultSchema = JSON.stringify([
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
  ], null, 2);

  formSchemaJson = signal<string>(this.defaultSchema);

  dynamicForm: FormGroup = new FormGroup({});
  dynamicFields: any[] = [];
  formBuildError = signal<string | null>(null);
  formSubmitValue = signal<any>(null);

  private rebuildTimer: ReturnType<typeof setTimeout> | undefined;
  private firstSchemaRun = true;

  constructor(private fb: FormBuilder) {
    // Build the initial form synchronously so it's visible on first render.
    this.rebuildDynamicForm(this.formSchemaJson(), { preserveValues: false });

    // Re-build (debounced) whenever the schema text changes.
    effect(() => {
      const schema = this.formSchemaJson();
      if (this.firstSchemaRun) {
        this.firstSchemaRun = false;
        return;
      }
      this.scheduleRebuild(schema);
    });
  }

  /** Prefix used for dynamic field DOM ids so arbitrary schema field names can never collide with other ids on the page. */
  dynFieldId(name: string): string {
    return `dyn-${name}`;
  }

  trackByFieldName(index: number, field: any) {
    return field.name;
  }

  private scheduleRebuild(schema: string) {
    if (this.rebuildTimer) {
      clearTimeout(this.rebuildTimer);
    }
    this.rebuildTimer = setTimeout(() => {
      this.rebuildDynamicForm(schema, { preserveValues: true });
    }, 400);
  }

  private parseAndValidateSchema(schemaJson: string): { fields: any[] } | { error: string } {
    const trimmed = schemaJson.trim();
    if (!trimmed) {
      return { error: 'Schema cannot be empty.' };
    }

    let fields: any;
    try {
      fields = JSON.parse(trimmed);
    } catch {
      return { error: 'Invalid JSON — check for missing commas or brackets.' };
    }

    if (!Array.isArray(fields)) {
      return { error: 'Schema must be a JSON array of fields.' };
    }

    const seenNames = new Set<string>();
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      const label = `Field #${i + 1}`;
      if (!field || typeof field.name !== 'string' || !field.name.trim()) {
        return { error: `${label} is missing a 'name' property.` };
      }
      if (!['text', 'select', 'checkbox'].includes(field.type)) {
        return { error: `${label} ('${field.name}') has an unsupported type '${field.type}'.` };
      }
      if (field.type === 'select' && (!Array.isArray(field.options) || field.options.length === 0)) {
        return { error: `${label} ('${field.name}') is a select field but has no options.` };
      }
      if (seenNames.has(field.name)) {
        return { error: `Duplicate field name '${field.name}' — names must be unique.` };
      }
      seenNames.add(field.name);
    }

    return { fields };
  }

  private buildValidators(field: any) {
    if (!field.required) return [];
    return field.type === 'checkbox' ? [Validators.requiredTrue] : [Validators.required];
  }

  private rebuildDynamicForm(schemaJson: string, options: { preserveValues: boolean }) {
    const result = this.parseAndValidateSchema(schemaJson);
    if ('error' in result) {
      this.formBuildError.set(result.error);
      return;
    }

    const { fields } = result;
    const nextGroup: { [key: string]: FormControl } = {};

    fields.forEach(field => {
      const validators = this.buildValidators(field);

      if (options.preserveValues) {
        const existingField = this.dynamicFields.find(f => f.name === field.name && f.type === field.type);
        const existingControl = existingField ? (this.dynamicForm.get(field.name) as FormControl | null) : null;
        if (existingControl) {
          existingControl.setValidators(validators);
          existingControl.updateValueAndValidity();
          nextGroup[field.name] = existingControl;
          return;
        }
      }

      nextGroup[field.name] = new FormControl(
        field.type === 'checkbox' ? false : '',
        validators
      );
    });

    this.dynamicForm = new FormGroup(nextGroup);
    this.dynamicFields = fields;
    this.formBuildError.set(null);
    this.formSubmitValue.set(null); // schema changed — any previously submitted preview is now stale
  }

  submitDynamicForm() {
    if (this.dynamicForm.valid) {
      this.formSubmitValue.set(this.dynamicForm.value);
    } else {
      this.dynamicForm.markAllAsTouched();
      this.focusFirstInvalidField();
    }
  }

  private focusFirstInvalidField() {
    if (typeof document === 'undefined') return;
    const firstInvalid = this.dynamicFields.find(f => this.dynamicForm.get(f.name)?.invalid);
    if (firstInvalid) {
      document.getElementById(this.dynFieldId(firstInvalid.name))?.focus();
    }
  }

  resetDynamicForm() {
    if (this.rebuildTimer) {
      clearTimeout(this.rebuildTimer);
    }
    this.formSchemaJson.set(this.defaultSchema);
    this.rebuildDynamicForm(this.defaultSchema, { preserveValues: false });
  }
}
