import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { HomeService } from '../services/home.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  message = '';
  errorMessage = '';

  constructor(
    private readonly homeService: HomeService,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.homeService.getHomeMessage().subscribe({
      next: (response) => {
        this.message = response.message;
      },
      error: () => {
        this.errorMessage = 'Unable to load home message.';
      },
    });
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        this.authService.clearLoggedInUser();
        this.router.navigate(['/login']);
      },
    });
  }
}
