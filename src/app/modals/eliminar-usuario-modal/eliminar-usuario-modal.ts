import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Observable, throwError } from 'rxjs';
import { AdministradoresService } from '../../services/administradores-service';
import { MaestrosService } from '../../services/maestros-service';
import { AlumnosService } from '../../services/alumnos-service';
import { mensajeError } from '../../shared/mensaje-error';

// Datos que recibe el modal desde la pantalla que lo abre
export interface DatosModalEliminar {
  id: number;
  rol: 'administrador' | 'maestro' | 'alumno';
  nombre: string;
}

// Textos que cambian según el tipo de usuario: el administrador solo se desactiva y el maestro se borra
const TEXTOS = {
  administrador: {
    titulo: 'Eliminar administrador',
    detalle: 'Su cuenta quedará inactiva: dejará de aparecer en la lista y no podrá iniciar sesión.',
    permanente: false,
  },
  maestro: {
    titulo: 'Eliminar maestro',
    detalle: 'Se borrará por completo de la base de datos. Esta acción no se puede deshacer.',
    permanente: true,
  },
  alumno: {
    titulo: 'Eliminar alumno',
    detalle: 'Se borrará por completo de la base de datos. Esta acción no se puede deshacer.',
    permanente: true,
  },
};

// Ventana de confirmación que también ejecuta la eliminación.
// Se cierra con true cuando el usuario se eliminó y con false cuando se cancela.
@Component({
  selector: 'app-eliminar-usuario-modal',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './eliminar-usuario-modal.html',
  styleUrl: './eliminar-usuario-modal.scss',
})
export class EliminarUsuarioModal {
  public data = inject<DatosModalEliminar>(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<EliminarUsuarioModal, boolean>);
  private administradoresService = inject(AdministradoresService);
  private maestrosService = inject(MaestrosService);
  private alumnosService = inject(AlumnosService);

  public textos = TEXTOS[this.data.rol];
  public eliminando: boolean = false;
  public error: string = '';

  public cerrar(): void {
    // Mientras se procesa la petición no se puede cerrar para no perder el resultado
    if (!this.eliminando) {
      this.dialogRef.close(false);
    }
  }

  public eliminar(): void {
    if (this.eliminando) {
      return;
    }

    this.eliminando = true;
    this.error = '';

    this.ejecutarEliminacion().subscribe({
      next: () => this.dialogRef.close(true),
      error: (error) => {
        // El modal se mantiene abierto para poder reintentar
        this.eliminando = false;
        this.error = mensajeError(error, `No se pudo eliminar al ${this.data.rol}`);
      }
    });
  }

  private ejecutarEliminacion(): Observable<unknown> {
    switch (this.data.rol) {
      case 'administrador':
        // PATCH: cambia la cuenta a inactiva
        return this.administradoresService.desactivarAdmin(this.data.id);
      case 'maestro':
        // DELETE: borra el registro
        return this.maestrosService.eliminarMaestro(this.data.id);
      case 'alumno':
        // DELETE: borra el registro
        return this.alumnosService.eliminarAlumno(this.data.id);
      default:
        return throwError(() => new Error('Eliminación no disponible para este tipo de usuario'));
    }
  }
}
