import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { AdministradorApi, DatosAdministrador, ErroresFormulario } from '../interfaces/usuarios.interfaces';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AdministradoresService {
  //Inyectar los servicios para validaciones y errores
  private http = inject(HttpClient);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  //Método para definir el esquema de validación para los datos del administrador
  public esquemaAdmin(): DatosAdministrador {
    return {
      rol: '',
      clave_admin: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      telefono: '',
      rfc: '',
      edad: 0,
      ocupacion: ''
    };
  }

  public validarAdmin(data: DatosAdministrador, editar: boolean): ErroresFormulario {

    // Lógica de validación para los datos del administrador
    const error: ErroresFormulario = {};

    //Validaciones
    if(!this.validatorService.required(data["clave_admin"])){
      error["clave_admin"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["first_name"])){
      error["first_name"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["last_name"])){
      error["last_name"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["email"])){
      error["email"] = this.errorService.required;
    }else if(!this.validatorService.max(data["email"], 40)){
      error["email"] = this.errorService.max(40);
    }else if (!this.validatorService.email(data['email'])) {
      error['email'] = this.errorService.email;
    }

    if(!editar){
      if(!this.validatorService.required(data["password"])){
        error["password"] = this.errorService.required;
      }

      if(!this.validatorService.required(data["confirmar_password"])){
        error["confirmar_password"] = this.errorService.required;
      }else if(data["password"] !== data["confirmar_password"]){
        error["confirmar_password"] = "Las contraseñas no coinciden";
      }
    }

    if(!this.validatorService.required(data["rfc"])){
      error["rfc"] = this.errorService.required;
    }else if(!this.validatorService.min(data["rfc"], 12)){
      error["rfc"] = this.errorService.min(12);
    }else if(!this.validatorService.max(data["rfc"], 13)){
      error["rfc"] = this.errorService.max(13);
    }

    if(!this.validatorService.required(data["edad"])){
      error["edad"] = this.errorService.required;
    }else if(!this.validatorService.numeric(data["edad"])){
      error["edad"] = "El formato es solo números";
    }else if(data["edad"]<18){
      error["edad"] = "La edad debe ser mayor o igual a 18";
    }

    if(!this.validatorService.required(data["telefono"])){
      error["telefono"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["ocupacion"])){
      error["ocupacion"] = this.errorService.required;
    }

    //Return JSON con los errores encontrados, si no hay errores el JSON estará vacío
    return error;
  }

  // Método para registrar un nuevo administrador en la base de datos
  // Creamos la función con la endpint de la API y el método POST para enviar los datos del administrador al backend
  public registrarAdmin(data: DatosAdministrador): Observable<unknown> {
    // Llamada al endpoint de la API directamente en el return para registrar un nuevo administrador
    return this.http.post<unknown>(`${environment.url_api}/admin/`, data);
  }

  // Método para obtener la lista de administradores desde la base de datos
  public obtenerListaAdmins(): Observable<AdministradorApi[]> {
    // Llamada al endpoint de la API directamente en el return para obtener la lista de administradores
    return this.http.get<AdministradorApi[]>(`${environment.url_api}/lista-admins/`);
  }

  // Obtiene un administrador por el id de su registro (GET /admin/?id=)
  public obtenerAdminPorID(id: number): Observable<AdministradorApi> {
    return this.http.get<AdministradorApi>(`${environment.url_api}/admin/`, { params: { id } });
  }

  // Convierte la respuesta del backend (datos del usuario anidados en "user") al modelo del formulario
  public adminAFormulario(admin: AdministradorApi): DatosAdministrador {
    return {
      id: admin.id,
      rol: 'administrador',
      clave_admin: admin.clave_admin,
      first_name: admin.user.first_name,
      last_name: admin.user.last_name,
      email: admin.user.email,
      password: '',
      confirmar_password: '',
      telefono: admin.telefono,
      rfc: admin.rfc,
      edad: admin.edad,
      ocupacion: admin.ocupacion
    };
  }

  // Actualiza un administrador (PUT /admin/); el id del registro viaja en el cuerpo y la contraseña no se modifica
  public actualizarAdmin(data: DatosAdministrador): Observable<unknown> {
    const { password, confirmar_password, ...datos } = data;
    return this.http.put<unknown>(`${environment.url_api}/admin/`, datos);
  }

  // El administrador no se borra: PATCH /admin/ marca su cuenta como inactiva (is_active = false)
  // para que deje de aparecer en la lista y no pueda iniciar sesión, pero se conserve en la base de datos
  public desactivarAdmin(id: number): Observable<unknown> {
    return this.http.patch<unknown>(`${environment.url_api}/admin/`, { id, is_active: false });
  }

}
