import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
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
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/home']);
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 0) {
            this.errorMessage = 'Backend is not reachable. Please start login-backend.';
            this.clearForm();
            alert(this.errorMessage);
            return;
          }
          const apiError = error.error as ApiErrorResponse;
          this.errorMessage = apiError?.error ?? 'Invalid username or password';
          this.clearForm();
          if (error.status === 401) {
            alert('Incorrect username or password');
          } else {
            alert(this.errorMessage);
          }
        },
      });
  }

  private clearForm(): void {
    this.loginForm.setValue({ username: '', password: '' });
    this.loginForm.markAsPristine();
    this.loginForm.markAsUntouched();
  }
}
