import { Injectable } from '@angular/core';
import { MAT_NATIVE_DATE_FORMATS, MatDateFormats, NativeDateAdapter } from '@angular/material/core';

export const FORMATOS_FECHA_ES: MatDateFormats = {
  ...MAT_NATIVE_DATE_FORMATS,
  display: {
    ...MAT_NATIVE_DATE_FORMATS.display,
    dateInput: { day: '2-digit', month: '2-digit', year: 'numeric' },
  },
};

// El NativeDateAdapter interpreta lo escrito como mes/día/año, aunque el calendario muestre día/mes/año.
// Este adaptador lee día/mes/año para que lo escrito coincida con lo mostrado.
@Injectable()
export class AdaptadorFechaEs extends NativeDateAdapter {
  override parse(value: unknown): Date | null {
    if (typeof value === 'string') {
      const partes = /^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$/.exec(value);

      if (partes) {
        const [dia, mes, anio] = [Number(partes[1]), Number(partes[2]), Number(partes[3])];
        const fecha = new Date(anio, mes - 1, dia);
        // new Date corrige fechas imposibles (31/02 pasa a marzo); se detecta para marcarlas como inválidas
        const valida = fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
        return valida ? fecha : this.invalid();
      }
    }

    return super.parse(value);
  }
}
