import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

// Roles que pueden editar a cada tipo de usuario.
// Un maestro solo puede editar a otros maestros; que sea su propio registro se valida al cargar los datos.
const ROLES_EDITORES: Record<string, string[]> = {
  administrador: ['administrador'],
  maestro: ['administrador', 'maestro'],
  alumno: ['administrador', 'alumno'],
};

// Protege la ruta registro-usuarios/:rol/:id: el rol debe ser válido, el id numérico
// y el usuario con sesión debe tener permiso para editar ese tipo de usuario.
export const editarUsuarioGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const rol = route.paramMap.get('rol') ?? '';
  const id = Number(route.paramMap.get('id'));
  const permitidos = ROLES_EDITORES[rol];

  if (!permitidos || !Number.isInteger(id) || id <= 0) {
    return router.createUrlTree(['/home']);
  }

  return permitidos.includes(authService.getUserRole())
    ? true
    : router.createUrlTree(['/home']);
};
