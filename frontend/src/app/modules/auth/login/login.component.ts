import { Component, OnInit, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  loading = false;
  errorMsg = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private ngZone: NgZone
  ) {
    this.loginForm = this.fb.group({
      nombre: ['', Validators.required],
      documento: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.loading = true;
    this.errorMsg = '';

    const { nombre, documento } = this.loginForm.value;

    this.authService.login(nombre, documento).subscribe({
      next: (res) => {
        this.ngZone.run(() => {
          this.router.navigate(['/empleados']);
        });
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = 'Credenciales inválidas o error de servidor';
        console.error(err);
      }
    });
  }
}