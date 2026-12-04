import { Component, inject, OnInit } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import DatalabelsPlugin from 'chartjs-plugin-datalabels';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { GraficasService } from '../../services/graficas-service';
import { NotificationService } from '../../services/tools/notification-service';
import { DatoGrafica, EstadisticasApi } from '../../interfaces/usuarios.interfaces';

const COLORES = ['#F88406', '#FCFF44', '#82D3FB', '#FB82F5', '#2AD84A', '#E84150', '#7C4DFF', '#0092B8'];

@Component({
  selector: 'app-graficas-screen',
  imports: [...SHARED_IMPORTS, BaseChartDirective, PageHeader],
  templateUrl: './graficas-screen.html',
  styleUrl: './graficas-screen.scss',
})
export class GraficasScreen implements OnInit {
  private authService = inject(AuthService);
  private graficasService = inject(GraficasService);
  private notificationService = inject(NotificationService);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;
  public errorCarga: boolean = false;
  public hayDatos: boolean = false;

  // Los datalabels muestran el valor sobre cada barra o sector; los ceros se ocultan
  public plugins = [DatalabelsPlugin];

  // Pastel: usuarios registrados por rol
  public pieChartData: ChartData<'pie'> = { labels: [], datasets: [] };
  public pieChartOptions: ChartConfiguration<'pie'>['options'] = this.opcionesCircular<'pie'>();

  // Dona: maestros por área de investigación
  public doughnutChartData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = this.opcionesCircular<'doughnut'>();

  // Barras: materias más impartidas por los maestros
  public barChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  public barChartOptions: ChartConfiguration<'bar'>['options'] = this.opcionesEjes('Maestros');

  // Histograma: alumnos por rango de edad (barras pegadas porque son rangos continuos)
  public histogramaData: ChartData<'bar'> = { labels: [], datasets: [] };
  public histogramaOptions: ChartConfiguration<'bar'>['options'] = this.opcionesEjes('Alumnos');

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    this.obtenerEstadisticas();
  }

  public obtenerEstadisticas(): void {
    this.cargando = true;
    this.errorCarga = false;

    this.graficasService.obtenerEstadisticas().subscribe({
      next: (datos) => {
        this.cargarGraficas(datos);
        this.hayDatos = true;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.errorCarga = true;
        this.notificationService.error('No se pudieron obtener los datos de las gráficas');
      }
    });
  }

  public get sinUsuarios(): boolean {
    return this.sinValores(this.pieChartData.datasets[0]?.data);
  }

  public get sinAreas(): boolean {
    return this.sinValores(this.doughnutChartData.datasets[0]?.data);
  }

  public get sinMaterias(): boolean {
    return this.sinValores(this.barChartData.datasets[0]?.data);
  }

  public get sinEdades(): boolean {
    return this.sinValores(this.histogramaData.datasets[0]?.data);
  }

  // Se reemplaza el objeto completo para que Chart.js detecte el cambio y redibuje
  private cargarGraficas(datos: EstadisticasApi): void {
    const { administradores, maestros, alumnos } = datos.usuarios_por_rol;

    this.pieChartData = {
      labels: ['Administradores', 'Maestros', 'Alumnos'],
      datasets: [{
        data: [administradores, maestros, alumnos],
        label: 'Usuarios registrados',
        backgroundColor: ['#FCFF44', '#F1C8F2', '#31E731']
      }]
    };

    this.doughnutChartData = this.conjuntoColores<'doughnut'>(datos.maestros_por_area, 'Maestros');
    this.barChartData = this.conjuntoColores<'bar'>(datos.materias_mas_impartidas, 'Maestros que la imparten');

    this.histogramaData = {
      labels: datos.alumnos_por_edad.map(d => d.etiqueta),
      datasets: [{
        data: datos.alumnos_por_edad.map(d => d.total),
        label: 'Alumnos por rango de edad',
        backgroundColor: '#F88406',
        borderColor: '#B85F00',
        borderWidth: 1,
        barPercentage: 1,
        categoryPercentage: 1
      }]
    };
  }

  // Cada dato recibe un color distinto; si hay más datos que colores, la paleta se repite
  private conjuntoColores<T extends 'bar' | 'doughnut'>(datos: DatoGrafica[], label: string): ChartData<T> {
    return {
      labels: datos.map(d => d.etiqueta),
      datasets: [{
        data: datos.map(d => d.total),
        label,
        backgroundColor: datos.map((_, i) => COLORES[i % COLORES.length])
      }]
    } as unknown as ChartData<T>;
  }

  private sinValores(data: unknown[] | undefined): boolean {
    return !data || data.every(valor => !valor);
  }

  private opcionesEjes(titulo: string): ChartConfiguration<'bar'>['options'] {
    return {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: titulo } }
      },
      plugins: {
        legend: { display: false },
        datalabels: { anchor: 'end', align: 'end', display: (ctx) => Number(ctx.dataset.data[ctx.dataIndex]) > 0 }
      }
    };
  }

  private opcionesCircular<T extends 'pie' | 'doughnut'>(): ChartConfiguration<T>['options'] {
    return {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'bottom' },
        datalabels: { display: (ctx) => Number(ctx.dataset.data[ctx.dataIndex]) > 0 }
      }
    } as ChartConfiguration<T>['options'];
  }
}
