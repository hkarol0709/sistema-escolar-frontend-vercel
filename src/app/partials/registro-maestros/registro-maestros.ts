import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { DateAdapter, MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MaestrosService, AREAS_INVESTIGACION, MATERIAS } from '../../services/maestros-service';
import { AuthService } from '../../services/auth-service';
import { NotificationService } from '../../services/tools/notification-service';
import { mensajeError } from '../../shared/mensaje-error';
import { AdaptadorFechaEs, FORMATOS_FECHA_ES } from '../../shared/adaptador-fecha-es';
import { formatearFecha, soloLetras } from '../../shared/utils-formulario';
import { DatosEnvioMaestro, DatosMaestro, ErroresFormulario, RegistroMaestro } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-registro-maestros',
  imports: [
    ...SHARED_IMPORTS,
    MatDatepickerModule
  ],
  providers: [
    provideNativeDateAdapter(FORMATOS_FECHA_ES),
    { provide: DateAdapter, useClass: AdaptadorFechaEs },
    { provide: MAT_DATE_LOCALE, useValue: 'es-MX' },
  ],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss',
})
export class RegistroMaestros implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: DatosMaestro = {} as DatosMaestro;
  // Modo edición: el formulario se llena con los datos del maestro con id "idUser"
  @Input() editar: boolean = false;
  @Input() idUser: number = 0;

  private location = inject(Location);
  private maestrosService = inject(MaestrosService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  public maestro: RegistroMaestro = this.maestrosService.esquemaMaestro();
  public errors: ErroresFormulario = {};
  // Evita envíos duplicados y deshabilita el formulario mientras se cargan los datos
  public enviando: boolean = false;
  public cargando: boolean = false;

  public areas = AREAS_INVESTIGACION;
  public materias = MATERIAS;

  public fechaMax: Date = new Date(new Date().getFullYear() - 18, 12, 0);
  public fechaMin: Date = new Date(1950, 0, 1);

  // Variables para el campo de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  ngOnInit(): void {
    this.maestro.rol = this.rol || 'maestro';

    if (this.editar) {
      this.cargarMaestro();
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    this.inputType_1 = this.hide_1 ? 'password' : 'text';
    this.hide_1 = !this.hide_1;
  }

  public showPwdConfirmar(): void {
    this.inputType_2 = this.hide_2 ? 'password' : 'text';
    this.hide_2 = !this.hide_2;
  }

  public registrar(): void {
    this.errors = this.maestrosService.validarMaestro(this.maestro, false);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    this.enviando = true;
    this.maestrosService.registrarMaestro(this.datosEnvio()).subscribe({
      next: () => {
        this.enviando = false;
        this.notificationService.success('Maestro registrado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al registrar el maestro'));
      }
    });
  }

  public actualizar(): void {
    this.errors = this.maestrosService.validarMaestro(this.maestro, true);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    this.enviando = true;
    this.maestrosService.actualizarMaestro(this.datosEnvio()).subscribe({
      next: () => {
        this.enviando = false;
        // Si el maestro editó su propio perfil, se refresca el nombre mostrado en la sesión
        if (this.maestro.email === this.authService.getUserEmail()) {
          this.authService.actualizarNombreSesion(this.maestro.first_name, this.maestro.last_name);
        }
        this.notificationService.success('Maestro actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al actualizar el maestro'));
      }
    });
  }

  public onFechaChange(fecha: Date | null): void {
    if (fecha) {
      this.maestro.fecha_nacimiento = fecha;
    }
  }

  public revisarSeleccion(materia: string): boolean {
    return this.maestro.materias_array?.includes(materia) ?? false;
  }

  public checkboxChange(event: Event, materia: string): void {
    if (!this.maestro.materias_array) {
      this.maestro.materias_array = [];
    }
    const input = event.target as HTMLInputElement;
    if (input.checked) {
      if (!this.maestro.materias_array.includes(materia)) {
        this.maestro.materias_array.push(materia);
      }
    } else {
      const index = this.maestro.materias_array.indexOf(materia);
      if (index > -1) {
        this.maestro.materias_array.splice(index, 1);
      }
    }
  }

  public soloLetras = soloLetras;

  // Obtiene los datos del maestro por su id y los muestra en el formulario
  private cargarMaestro(): void {
    this.cargando = true;
    this.maestrosService.obtenerMaestroPorID(this.idUser).subscribe({
      next: (response) => {
        this.cargando = false;

        // Un maestro solo puede editar su propio registro; el backend debe validarlo también
        if (this.authService.isTeacher() && response.user.id !== Number(this.authService.getUserId())) {
          this.notificationService.error('No tienes permisos para editar este maestro');
          this.regresar();
          return;
        }

        this.maestro = this.maestrosService.maestroAFormulario(response);
      },
      error: (error) => {
        this.cargando = false;
        this.notificationService.error(mensajeError(error, 'No se pudieron obtener los datos del maestro'));
        this.regresar();
      }
    });
  }

  // El backend espera la fecha como YYYY-MM-DD; la validación garantiza que no es nula
  private datosEnvio(): DatosEnvioMaestro {
    return {
      ...this.maestro,
      rol: this.rol || 'maestro',
      fecha_nacimiento: formatearFecha(this.maestro.fecha_nacimiento as Date),
    };
  }
}
