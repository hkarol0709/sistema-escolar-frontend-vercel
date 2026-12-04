import { provideHttpClient } from '@angular/common/http';
import { DateAdapter, MAT_DATE_FORMATS, MatDateFormats } from '@angular/material/core';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNgxMask } from 'ngx-mask';
import { RegistroAlumnos } from '../partials/registro-alumnos/registro-alumnos';
import { RegistroMaestros } from '../partials/registro-maestros/registro-maestros';
import { NotificationService } from '../services/tools/notification-service';
import { formatearFecha, parsearFecha } from './utils-formulario';

describe('Fecha de nacimiento en formularios', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RegistroAlumnos, RegistroMaestros],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideNgxMask(),
        { provide: NotificationService, useValue: {} },
      ],
    });
  });

  const componentes: Type<unknown>[] = [RegistroAlumnos, RegistroMaestros];

  for (const componente of componentes) {
    it(`conserva el día y usa dd/MM/aaaa en ${componente.name}`, () => {
      const fixture = TestBed.createComponent(componente);
      const adapter = fixture.debugElement.injector.get<DateAdapter<Date>>(DateAdapter);
      const formatos = fixture.debugElement.injector.get<MatDateFormats>(MAT_DATE_FORMATS);
      const fechaSeleccionada = adapter.createDate(1995, 9, 7);
      const fechaEscrita = adapter.parse('07/10/1995', formatos.parse.dateInput);
      const fechaEditada = parsearFecha('1995-10-07T00:00:00Z');

      expect(adapter.format(fechaSeleccionada, formatos.display.dateInput)).toBe('07/10/1995');
      expect(fechaEscrita).not.toBeNull();
      expect(formatearFecha(fechaEscrita!)).toBe('1995-10-07');
      expect(fechaEditada).not.toBeNull();
      expect(adapter.format(fechaEditada!, formatos.display.dateInput)).toBe('07/10/1995');
      expect(adapter.isValid(adapter.parse('31/02/1995', formatos.parse.dateInput)!)).toBeFalse();
    });
  }
});
