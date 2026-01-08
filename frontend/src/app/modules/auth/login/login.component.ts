import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  errorMsg: string = '';
  loading: boolean = false;
  returnUrl: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      usuario: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/empleados/menu';
    
    if (this.authService.estaAutenticado()) {
      this.router.navigate([this.returnUrl]);
    }
    
    if (this.route.snapshot.queryParams['sessionExpired']) {
      this.errorMsg = 'Su sesión ha expirado. Por favor, inicie sesión nuevamente.';
    }
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.marcarControlesComoSucios();
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    const { usuario, password } = this.loginForm.value;

    this.authService.login(usuario, password).subscribe({
      next: (response) => {
        this.loading = false;
        
        if (response.success) {
          this.router.navigate([this.returnUrl]);
        } else {
          this.errorMsg = response.error || 'Error en el login';
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMsg = error || 'Error de conexión con el servidor';
      }
    });
  }

  private marcarControlesComoSucios(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      if (control?.invalid) {
        control.markAsTouched();
      }
    });
  }
}