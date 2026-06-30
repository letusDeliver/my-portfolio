import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Skill {
  name: string;
  category: 'frontend' | 'library' | 'concept' | 'tool' | 'testing';
  level: 'Expert' | 'Advanced' | 'Intermediate';
}

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './skills.component.html',
  styleUrls: ['./skills.component.css']
})
export class SkillsComponent {
  // Let's use modern Angular Signals for reactive state!
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('all');

  categories = [
    { id: 'all', label: 'All Skills' },
    { id: 'frontend', label: 'Frontend' },
    { id: 'library', label: 'UI Libraries' },
    { id: 'concept', label: 'Architecture & Concepts' },
    { id: 'tool', label: 'Tools & Collaboration' },
    { id: 'testing', label: 'Testing' }
  ];

  skillsList: Skill[] = [
    // Frontend
    { name: 'Angular (v12 - v21)', category: 'frontend', level: 'Expert' },
    { name: 'TypeScript', category: 'frontend', level: 'Expert' },
    { name: 'JavaScript (ES6+)', category: 'frontend', level: 'Expert' },
    { name: 'HTML5', category: 'frontend', level: 'Expert' },
    { name: 'CSS3', category: 'frontend', level: 'Expert' },
    { name: 'Bootstrap', category: 'frontend', level: 'Expert' },
    
    // UI Libraries
    { name: 'PrimeNG', category: 'library', level: 'Expert' },
    { name: 'Angular Material', category: 'library', level: 'Expert' },
    
    // Architecture & Concepts
    { name: 'Signals (Reactive State)', category: 'concept', level: 'Expert' },
    { name: 'RxJS (Observables)', category: 'concept', level: 'Expert' },
    { name: 'Standalone APIs', category: 'concept', level: 'Expert' },
    { name: 'Reactive & Template Forms', category: 'concept', level: 'Expert' },
    { name: 'Lazy Loading & Routing', category: 'concept', level: 'Expert' },
    { name: 'Change Detection (OnPush)', category: 'concept', level: 'Expert' },
    { name: 'State Management (NgRx)', category: 'concept', level: 'Advanced' },
    { name: 'Accessibility (WCAG/ARIA)', category: 'concept', level: 'Advanced' },
    { name: 'Dependency Injection (DI)', category: 'concept', level: 'Expert' },
    { name: 'Dynamic Forms', category: 'concept', level: 'Expert' },
    { name: 'HTTP Interceptors & Guards', category: 'concept', level: 'Expert' },
    { name: 'Performance Optimization', category: 'concept', level: 'Advanced' },
    
    // Tools
    { name: 'Angular CLI', category: 'tool', level: 'Expert' },
    { name: 'Git & GitHub', category: 'tool', level: 'Expert' },
    { name: 'PostgreSQL', category: 'tool', level: 'Intermediate' },
    { name: 'Agile & Scrum', category: 'tool', level: 'Advanced' },
    { name: 'AI-assisted Development', category: 'tool', level: 'Advanced' },
    { name: 'Team Mentoring', category: 'tool', level: 'Advanced' },
    
    // Testing
    { name: 'Jasmine', category: 'testing', level: 'Advanced' },
    { name: 'Karma', category: 'testing', level: 'Advanced' },
    { name: 'Unit Testing', category: 'testing', level: 'Advanced' }
  ];

  // Computed signal for filtered skills based on category & search query
  filteredSkills = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCategory();

    return this.skillsList.filter(skill => {
      const matchesCategory = cat === 'all' || skill.category === cat;
      const matchesSearch = skill.name.toLowerCase().includes(query) ||
                            skill.level.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  });

  setCategory(categoryId: string) {
    this.selectedCategory.set(categoryId);
  }

  updateSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }
}
