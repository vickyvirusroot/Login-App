import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiErrorResponse } from '../models/auth.models';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);

  errorMessage = '';
  isSubmitting = false;

  readonly loginForm = this.formBuilder.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  onSubmit(): void {
    this.errorMessage = '';
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.authService
      .login(this.loginForm.getRawValue())
      .subscribe({
        next: () => {
          this.isSubmitting = false;
          this.router.navigate(['/home']);
        },
        error: (error: HttpErrorResponse) => {
          this.isSubmitting = false;
          if (error.status === 0) {
            this.errorMessage = 'Backend is not reachable. Please start login-backend.';
            this.loginForm.reset({ username: '', password: '' });
            alert(this.errorMessage);
            return;
          }
          const apiError = error.error as ApiErrorResponse;
          this.errorMessage = apiError?.error ?? 'Invalid username or password';
          if (error.status === 401) {
            this.loginForm.reset({ username: '', password: '' });
            alert('Incorrect username or password');
          } else {
            alert(this.errorMessage);
          }
        },
      });
  }
}
