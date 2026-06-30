import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css']
})
export class AboutComponent {
  personalInfo = [
    { label: 'Role', value: 'Senior Software Engineer' },
    { label: 'Experience', value: '4.8+ Years' },
    { label: 'Location', value: 'Noida, India (Open to Remote)' },
    { label: 'Education', value: 'B.Tech in Computer Science' }
  ];

  highlights = [
    {
      title: 'Component Architect',
      description: 'Expertise in building component-driven standalone architectures with reusable, highly maintained UI designs.',
      icon: 'architecture'
    },
    {
      title: 'State & Performance',
      description: 'Skilled in optimizing page performance by 20%+, leveraging OnPush change detection, Signals, and NgRx/RxJS patterns.',
      icon: 'performance'
    },
    {
      title: 'Inclusive & Accessible',
      description: 'Strong focus on accessibility (WCAG/ARIA) and semantic HTML, ensuring web experiences are inclusive for all users.',
      icon: 'accessibility'
    },
    {
      title: 'Agile & Collaborative',
      description: 'Proven track record of mentoring junior developers, leading feature implementation, and driving Agile delivery sprints.',
      icon: 'collaboration'
    }
  ];
}
