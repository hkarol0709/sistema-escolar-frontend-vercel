// Utilidades compartidas por los formularios de registro y edición

// Permite solo letras (incluidas acentuadas y la ñ) y espacios al escribir
export function soloLetras(event: KeyboardEvent): void {
  if (!/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ ]$/.test(event.key)) {
    event.preventDefault();
  }
}

// El backend recibe las fechas como YYYY-MM-DD
export function formatearFecha(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// Convierte YYYY-MM-DD a Date en hora local; new Date('YYYY-MM-DD') usa UTC y puede mostrar el día anterior
export function parsearFecha(fecha: string | null | undefined): Date | null {
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(fecha ?? '');
  return partes ? new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3])) : null;
}
