import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.css']
})
export class HeroComponent implements OnInit, OnDestroy {
  titles = [
    'Senior Software Engineer',
    'Angular Developer (v12 - v21)',
    'Frontend Specialist',
    'RxJS & Signals Expert'
  ];
  
  currentTitle = '';
  private titleIndex = 0;
  private charIndex = 0;
  private isDeleting = false;
  private timer: any;

  ngOnInit() {
    this.tick();
  }

  ngOnDestroy() {
    if (this.timer) {
      clearTimeout(this.timer);
    }
  }

  tick() {
    const fullTitle = this.titles[this.titleIndex];
    
    if (this.isDeleting) {
      this.currentTitle = fullTitle.substring(0, this.charIndex - 1);
      this.charIndex--;
    } else {
      this.currentTitle = fullTitle.substring(0, this.charIndex + 1);
      this.charIndex++;
    }

    let typeSpeed = 100;
    
    if (this.isDeleting) {
      typeSpeed /= 2; // Delete twice as fast
    }

    if (!this.isDeleting && this.charIndex === fullTitle.length) {
      typeSpeed = 1500; // Pause at full title
      this.isDeleting = true;
    } else if (this.isDeleting && this.charIndex === 0) {
      this.isDeleting = false;
      this.titleIndex = (this.titleIndex + 1) % this.titles.length;
      typeSpeed = 500; // Pause before typing next word
    }

    this.timer = setTimeout(() => this.tick(), typeSpeed);
  }
}
