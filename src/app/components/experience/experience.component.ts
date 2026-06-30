import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './experience.component.html',
  styleUrls: ['./experience.component.css']
})
export class ExperienceComponent {
  jobs = [
    {
      role: 'Senior Software Engineer',
      company: 'Nuage Biztech',
      period: 'Sep 2025 – Present',
      points: [
        'Developing enterprise applications using Angular and modern frontend architecture.',
        'Implemented accessibility improvements using semantic HTML and ARIA tags.',
        'Built reusable Angular and PrimeNG components, reducing duplicate code and improving maintainability across modules.',
        'Mentored junior developers and contributed to feature planning and team delivery.'
      ],
      tags: ['Angular v19', 'PrimeNG', 'TypeScript', 'WCAG/ARIA', 'Leadership']
    },
    {
      role: 'Custom Software Engineering Senior Analyst',
      company: 'Accenture',
      period: 'Dec 2024 – Jul 2025',
      points: [
        'Built enterprise modules using Angular standalone architecture.',
        'Implemented NgRx state management and RxJS reactive patterns for predictable data flow.',
        'Integrated APIs with error handling, caching, and robust retry mechanisms.',
        'Collaborated closely in Agile delivery cycles.'
      ],
      tags: ['Angular Standalone', 'NgRx', 'RxJS', 'REST APIs', 'Agile']
    },
    {
      role: 'Software Engineer',
      company: 'Triazine Software',
      period: 'Dec 2023 – Nov 2024',
      points: [
        'Developed Angular applications and optimized performance.',
        'Improved page performance by approximately 20% using lazy loading, OnPush detection, and bundle optimization techniques.',
        'Built dynamic forms and highly reusable common components.'
      ],
      tags: ['Angular', 'Dynamic Forms', 'Performance Tuning', 'CSS Grid']
    },
    {
      role: 'Software Engineer',
      company: 'KMG',
      period: 'Jul 2021 – Dec 2023',
      points: [
        'Built and maintained several responsive Angular applications.',
        'Resolved critical production issues, improving overall system stability.',
        'Worked with third-party APIs and built responsive UI layouts.'
      ],
      tags: ['Angular CLI', 'Responsive Design', 'API Integration', 'Bootstrap']
    }
  ];
}
