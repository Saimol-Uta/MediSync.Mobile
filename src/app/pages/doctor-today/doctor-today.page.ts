import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, IonBadge, IonRefresher, IonRefresherContent, 
  IonButton, IonIcon, IonButtons, IonList, IonItem, IonLabel, 
  IonSpinner, IonDatetime, IonPopover, IonModal, IonInput, IonTextarea, 
  IonSelect, IonSelectOption, IonActionSheet, IonAlert 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  calendar, list, settings, ellipsisVertical, checkmarkDone, cash, close, 
  alertCircle, ban, eye, add, trash, timeOutline, personOutline, medicalOutline, documentText 
} from 'ionicons/icons';
import { 
  DoctorApiService, DoctorDailyAppointment, AttendAppointmentRequest, DoctorClinicalHistory 
} from '../../core/services/doctor-api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-doctor-today',
  standalone: true,
  imports: [
    CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonBadge, 
    IonRefresher, IonRefresherContent, IonButton, IonIcon, 
    IonButtons, IonList, IonItem, IonLabel, IonSpinner, IonDatetime, IonPopover, 
    IonModal, IonInput, IonTextarea, IonSelect, IonSelectOption, IonActionSheet, IonAlert
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Citas de Hoy</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="medisync-page">
      <ion-refresher slot="fixed" (ionRefresh)="refresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="medisync-shell medisync-stack">
        <!-- Encabezado con selector de fecha -->
        <section class="medisync-hero" style="padding-bottom: 1.5rem;">
          <div class="medisync-hero__header">
            <div>
              <p class="medisync-eyebrow">Citas Diarias</p>
              <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Gestión del Día</h1>
            </div>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.15); padding: 0.6rem 1rem; border-radius: 20px; border: 1px solid rgba(255,255,255,0.2);">
            <div id="day-picker-trigger" style="color: white; font-weight: 700; font-size: 0.95rem; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; width: 100%; justify-content: center;">
              <ion-icon name="calendar"></ion-icon>
              <span>{{ formatDisplayDate(selectedDate()) }}</span>
            </div>

            <ion-popover trigger="day-picker-trigger" triggerAction="click" dismissOnSelect="false">
              <ng-template>
                <ion-datetime presentation="date" [value]="selectedDate()" (ionChange)="onDateSelected($event)"></ion-datetime>
              </ng-template>
            </ion-popover>
          </div>
        </section>

        <!-- Lista de Citas del Día -->
        @if (loading()) {
          <div class="medisync-empty-state">
            <ion-spinner name="crescent" color="primary"></ion-spinner>
            <p>Cargando citas del día...</p>
          </div>
        } @else if (error()) {
          <div class="medisync-empty-state">
            <p style="color: var(--ion-color-danger);">{{ error() }}</p>
            <ion-button (click)="loadDailyAppointments()" class="medisync-action">Reintentar</ion-button>
          </div>
        } @else if (appointments().length === 0) {
          <div class="medisync-empty-state">
            <p>No hay citas programadas para esta fecha.</p>
          </div>
        } @else {
          <div class="medisync-list-stack" style="gap: 1rem;">
            @for (apt of appointments(); track apt.idCita) {
              <article class="medisync-list-item" style="padding: 1.2rem; background: white; border-radius: 24px; border: 1px solid var(--medisync-border); box-shadow: var(--medisync-shadow); position: relative;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; width: 100%;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 0.4rem; color: #0b1f3a; font-weight: 700; font-size: 0.95rem;">
                      <ion-icon name="time-outline" style="color: var(--ion-color-primary);"></ion-icon>
                      <span>{{ formatTime(apt.horaInicio) }} - {{ formatTime(apt.horaFin) }}</span>
                    </div>

                    <h3 style="margin: 0.5rem 0 0.2rem; font-size: 1.1rem; color: var(--medisync-text); font-weight: 700;">
                      {{ apt.nombres }} {{ apt.apellidos }}
                    </h3>
                    <p style="margin: 0; font-size: 0.85rem; color: var(--medisync-text-soft);">Cédula: {{ apt.cedula }}</p>

                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.6rem;">
                      <span style="font-size: 0.78rem; background: rgba(11,31,58,0.08); color: #0b1f3a; padding: 0.2rem 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.25rem;">
                        <ion-icon name="medical-outline"></ion-icon>
                        {{ apt.especialidad }}
                      </span>
                      <span style="font-size: 0.78rem; background: rgba(22,163,74,0.08); color: #16a34a; padding: 0.2rem 0.5rem; border-radius: 6px;">
                        {{ apt.tipoConsulta || 'Consulta General' }}
                      </span>
                    </div>
                  </div>

                  <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.6rem;">
                    <ion-badge [color]="getStatusColor(apt.estado)" style="text-transform: uppercase; font-size: 0.72rem; padding: 0.35rem 0.5rem; border-radius: 8px;">
                      {{ getStatusLabel(apt.estado) }}
                    </ion-badge>

                    <ion-button fill="clear" color="primary" (click)="openActions(apt)" style="--padding-start: 0.2rem; --padding-end: 0.2rem; margin: 0;">
                      <ion-icon name="ellipsis-vertical" slot="icon-only" style="font-size: 1.4rem;"></ion-icon>
                    </ion-button>
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </div>

      <!-- Action Sheet de Acciones -->
      <ion-action-sheet 
        [isOpen]="isActionSheetOpen()" 
        [buttons]="actionSheetButtons" 
        (didDismiss)="isActionSheetOpen.set(false)">
      </ion-action-sheet>

      <!-- Modal: Atender Cita (A3) -->
      <ion-modal [isOpen]="isAttendModalOpen()" (didDismiss)="closeAttendModal()">
        <ng-template>
          <ion-header>
            <ion-toolbar color="primary">
              <ion-title>Atender Paciente</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="closeAttendModal()">
                  <ion-icon name="close" slot="icon-only"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="ion-padding medisync-page">
            @if (selectedAppointment()) {
              <div class="medisync-stack" style="gap: 1.2rem;">
                <div style="background: rgba(11,31,58,0.05); padding: 1rem; border-radius: 18px; border: 1px solid rgba(11,31,58,0.08);">
                  <h3 style="margin: 0; color: #0b1f3a; font-weight: 700;">{{ selectedAppointment()?.nombres }} {{ selectedAppointment()?.apellidos }}</h3>
                  <p style="margin: 0.2rem 0 0; font-size: 0.85rem;">Especialidad: {{ selectedAppointment()?.especialidad }}</p>
                </div>

                <ion-list style="background: transparent;">
                  <ion-item style="--background: white; border-radius: 12px; margin-bottom: 0.8rem; border: 1px solid var(--medisync-border);">
                    <ion-select label="Tipo de Consulta" labelPlacement="stacked" [(ngModel)]="attendForm.tipoConsulta" placeholder="Seleccione una opción">
                      <ion-select-option value="Presencial">Presencial</ion-select-option>
                      <ion-select-option value="Teleconsulta">Teleconsulta</ion-select-option>
                      <ion-select-option value="Control">Control</ion-select-option>
                    </ion-select>
                  </ion-item>

                  <ion-item style="--background: white; border-radius: 12px; margin-bottom: 0.8rem; border: 1px solid var(--medisync-border);">
                    <ion-textarea label="Observaciones Médicas *" labelPlacement="stacked" [(ngModel)]="attendForm.observaciones" placeholder="Escriba los síntomas, examen físico y notas de la consulta..." rows="3"></ion-textarea>
                  </ion-item>
                </ion-list>

                <!-- Sección Antecedentes -->
                <div style="background: white; padding: 1.1rem; border-radius: 18px; border: 1px solid var(--medisync-border);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem;">
                    <h4 style="margin: 0; color: #0b1f3a; font-weight: 700; font-size: 1rem;">Antecedentes</h4>
                    <ion-button size="small" fill="outline" (click)="addAntecedentToForm()" style="margin: 0;">
                      <ion-icon name="add" slot="start"></ion-icon>
                      Agregar
                    </ion-button>
                  </div>

                  @if (attendForm.antecedentes.length === 0) {
                    <p style="margin: 0.5rem 0; font-size: 0.85rem; color: var(--medisync-text-soft); font-style: italic;">No se han agregado antecedentes.</p>
                  }

                  @for (ant of attendForm.antecedentes; track $index) {
                    <div style="display: flex; gap: 0.5rem; align-items: flex-end; margin-bottom: 0.6rem;">
                      <ion-item style="flex: 1; --background: rgba(241, 245, 249, 0.5); border-radius: 8px;">
                        <ion-input label="Tipo" labelPlacement="stacked" [(ngModel)]="ant.tipo" placeholder="Ej. Familiar"></ion-input>
                      </ion-item>
                      <ion-item style="flex: 2; --background: rgba(241, 245, 249, 0.5); border-radius: 8px;">
                        <ion-input label="Descripción" labelPlacement="stacked" [(ngModel)]="ant.descripcion" placeholder="Ej. Hipertensión paterna"></ion-input>
                      </ion-item>
                      <ion-button color="danger" fill="clear" (click)="removeAntecedentFromForm($index)" style="margin-bottom: 4px;">
                        <ion-icon name="trash" slot="icon-only"></ion-icon>
                      </ion-button>
                    </div>
                  }
                </div>

                <!-- Sección Diagnósticos y Medicación -->
                <div style="background: white; padding: 1.1rem; border-radius: 18px; border: 1px solid var(--medisync-border);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem;">
                    <h4 style="margin: 0; color: #0b1f3a; font-weight: 700; font-size: 1rem;">Diagnósticos y Receta *</h4>
                    <ion-button size="small" fill="outline" (click)="addDiagnosticToForm()" style="margin: 0;">
                      <ion-icon name="add" slot="start"></ion-icon>
                      Agregar Diagnóstico
                    </ion-button>
                  </div>

                  @if (attendForm.diagnosticos.length === 0) {
                    <p style="margin: 0.5rem 0; font-size: 0.85rem; color: var(--medisync-text-soft); font-style: italic; text-align: center;">Agregue al menos un diagnóstico para la consulta.</p>
                  }

                  @for (diag of attendForm.diagnosticos; track $index; let dIdx = $index) {
                    <div style="background: rgba(241, 245, 249, 0.6); padding: 0.8rem; border-radius: 14px; border: 1px solid rgba(148, 163, 184, 0.15); margin-bottom: 1rem; position: relative;">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
                        <span style="font-weight: 700; font-size: 0.85rem; color: #0b1f3a;">Diagnóstico #{{ dIdx + 1 }}</span>
                        <ion-button size="small" color="danger" fill="clear" (click)="removeDiagnosticFromForm(dIdx)" style="margin: 0;">
                          <ion-icon name="trash" slot="icon-only"></ion-icon>
                        </ion-button>
                      </div>

                      <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.6rem;">
                        <ion-item style="--background: white; border-radius: 8px;">
                          <ion-input label="Nombre del Diagnóstico *" labelPlacement="stacked" [(ngModel)]="diag.nombre" placeholder="Ej. Faringitis Aguda"></ion-input>
                        </ion-item>
                        <ion-item style="--background: white; border-radius: 8px;">
                          <ion-input label="Descripción/CIE-10" labelPlacement="stacked" [(ngModel)]="diag.descripcion" placeholder="Ej. Dolor de garganta e inflamación"></ion-input>
                        </ion-item>
                      </div>

                      <!-- Medicaciones para este diagnóstico -->
                      <div style="background: white; padding: 0.6rem; border-radius: 10px; border: 1px solid rgba(148,163,184,0.15);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
                          <span style="font-weight: 600; font-size: 0.8rem; color: var(--medisync-text-soft);">Medicamentos asociados</span>
                          <ion-button size="small" fill="clear" (click)="addMedicationToDiagnostic(dIdx)" style="margin: 0; font-size: 0.75rem;">
                            <ion-icon name="add" slot="start"></ion-icon>
                            Agregar Medicamento
                          </ion-button>
                        </div>

                        @if (diag.medicacion.length === 0) {
                          <p style="margin: 0.3rem 0; font-size: 0.78rem; color: var(--medisync-text-soft); font-style: italic;">No hay medicamentos recetados para este diagnóstico.</p>
                        }

                        @for (med of diag.medicacion; track $index; let mIdx = $index) {
                          <div style="display: flex; gap: 0.4rem; align-items: flex-end; margin-bottom: 0.4rem; padding-bottom: 0.4rem; border-bottom: 1px dashed rgba(0,0,0,0.06);">
                            <ion-item style="flex: 2; --background: rgba(241, 245, 249, 0.4); border-radius: 6px; font-size: 0.8rem;">
                              <ion-input label="Medicamento" labelPlacement="stacked" [(ngModel)]="med.medicamento" placeholder="Ej. Amoxicilina 500mg"></ion-input>
                            </ion-item>
                            <ion-item style="flex: 2; --background: rgba(241, 245, 249, 0.4); border-radius: 6px; font-size: 0.8rem;">
                              <ion-input label="Dosis/Posología" labelPlacement="stacked" [(ngModel)]="med.dosis" placeholder="Ej. 1 cada 8 horas por 7 días"></ion-input>
                            </ion-item>
                            <ion-button color="danger" fill="clear" size="small" (click)="removeMedicationFromDiagnostic(dIdx, mIdx)" style="margin-bottom: 2px;">
                              <ion-icon name="trash" slot="icon-only" style="font-size: 1rem;"></ion-icon>
                            </ion-button>
                          </div>
                        }
                      </div>
                    </div>
                  }
                </div>

                @if (submitError()) {
                  <p style="color: var(--ion-color-danger); font-size: 0.85rem; text-align: center; margin: 0;">{{ submitError() }}</p>
                }

                <ion-button expand="block" (click)="submitAttendance()" [disabled]="submitting()" class="medisync-action">
                  @if (submitting()) {
                    <ion-spinner name="crescent"></ion-spinner>
                  } @else {
                    Guardar Consulta y Receta
                  }
                </ion-button>
              </div>
            }
          </ion-content>
        </ng-template>
      </ion-modal>

      <!-- Modal: Historia Clínica del Paciente (A4) -->
      <ion-modal [isOpen]="isHistoryModalOpen()" (didDismiss)="closeHistoryModal()">
        <ng-template>
          <ion-header>
            <ion-toolbar color="primary">
              <ion-title>Historia Clínica</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="closeHistoryModal()">
                  <ion-icon name="close" slot="icon-only"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="medisync-page">
            @if (loadingHistory()) {
              <div class="medisync-empty-state">
                <ion-spinner name="crescent" color="primary"></ion-spinner>
                <p>Cargando historia clínica...</p>
              </div>
            } @else if (historyError()) {
              <div class="medisync-empty-state">
                <p style="color: var(--ion-color-danger);">{{ historyError() }}</p>
                <ion-button (click)="loadClinicalHistory(selectedAppointment()!.idPaciente)" class="medisync-action">Reintentar</ion-button>
              </div>
            } @else if (clinicalHistory()) {
              <div class="medisync-shell medisync-stack" style="padding: 1.2rem; gap: 1.2rem;">
                
                <!-- Encabezado de la Historia -->
                <div style="background: white; border-radius: 20px; padding: 1.1rem; border: 1px solid var(--medisync-border); box-shadow: var(--medisync-shadow);">
                  <div style="display: flex; align-items: center; gap: 0.8rem; margin-bottom: 0.6rem;">
                    <div style="background: rgba(11,31,58,0.08); width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #0b1f3a; font-weight: bold; font-size: 1.2rem;">
                      {{ clinicalHistory()!.header.nombres.charAt(0) }}
                    </div>
                    <div>
                      <h3 style="margin: 0; color: #0b1f3a; font-weight: 700; font-size: 1.1rem;">{{ clinicalHistory()!.header.nombres }} {{ clinicalHistory()!.header.apellidos }}</h3>
                      <p style="margin: 0; font-size: 0.8rem; color: var(--medisync-text-soft);">HC: {{ clinicalHistory()!.header.historiaClinica || 'N/A' }} · Cédula: {{ clinicalHistory()!.header.cedula }}</p>
                    </div>
                  </div>
                  
                  <div style="border-top: 1px solid rgba(0,0,0,0.06); padding-top: 0.6rem; margin-top: 0.6rem; display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.82rem;">
                    <div><strong>Nacimiento:</strong> {{ formatDate(clinicalHistory()!.datosPersonales.fechaNacimiento) }}</div>
                    <div><strong>Sexo:</strong> {{ clinicalHistory()!.datosPersonales.sexo }}</div>
                    <div><strong>Teléfono:</strong> {{ clinicalHistory()!.datosPersonales.telefono }}</div>
                    <div><strong>Email:</strong> {{ clinicalHistory()!.datosPersonales.email }}</div>
                  </div>
                </div>

                <!-- Diagnósticos Activos -->
                <div style="background: white; border-radius: 20px; padding: 1.1rem; border: 1px solid var(--medisync-border); box-shadow: var(--medisync-shadow);">
                  <h4 style="margin: 0 0 0.6rem; color: #0b1f3a; font-weight: 700; font-size: 1rem; border-bottom: 1.5px solid rgba(11,31,58,0.06); padding-bottom: 0.3rem;">Diagnósticos</h4>
                  @if (clinicalHistory()!.diagnosticos.length === 0) {
                    <p style="margin: 0; font-size: 0.85rem; color: var(--medisync-text-soft); font-style: italic;">Sin diagnósticos registrados.</p>
                  } @else {
                    <ion-list style="background: transparent; padding: 0;">
                      @for (diag of clinicalHistory()!.diagnosticos; track diag.codigo) {
                        <ion-item style="--background: transparent; --padding-start: 0; font-size: 0.85rem;" lines="none">
                          <ion-badge slot="start" [color]="diag.activo ? 'success' : 'medium'" style="font-size: 0.7rem;">{{ diag.codigo }}</ion-badge>
                          <ion-label style="margin: 0;">
                            <h2 style="font-size: 0.85rem; color: var(--medisync-text); font-weight: 600; margin: 0;">{{ diag.descripcion }}</h2>
                          </ion-label>
                        </ion-item>
                      }
                    </ion-list>
                  }
                </div>

                <!-- Antecedentes -->
                <div style="background: white; border-radius: 20px; padding: 1.1rem; border: 1px solid var(--medisync-border); box-shadow: var(--medisync-shadow);">
                  <h4 style="margin: 0 0 0.6rem; color: #0b1f3a; font-weight: 700; font-size: 1rem; border-bottom: 1.5px solid rgba(11,31,58,0.06); padding-bottom: 0.3rem;">Antecedentes</h4>
                  @if (clinicalHistory()!.antecedentes.length === 0) {
                    <p style="margin: 0; font-size: 0.85rem; color: var(--medisync-text-soft); font-style: italic;">Sin antecedentes registrados.</p>
                  } @else {
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                      @for (ant of clinicalHistory()!.antecedentes; track $index) {
                        <div style="font-size: 0.85rem; padding: 0.4rem 0.6rem; background: rgba(241,245,249,0.5); border-radius: 8px;">
                          <strong style="color: #0b1f3a; text-transform: capitalize;">{{ ant.tipo }}:</strong> {{ ant.detalle }}
                        </div>
                      }
                    </div>
                  }
                </div>

                <!-- Medicación Recetada -->
                <div style="background: white; border-radius: 20px; padding: 1.1rem; border: 1px solid var(--medisync-border); box-shadow: var(--medisync-shadow);">
                  <h4 style="margin: 0 0 0.6rem; color: #0b1f3a; font-weight: 700; font-size: 1rem; border-bottom: 1.5px solid rgba(11,31,58,0.06); padding-bottom: 0.3rem;">Medicación Recetada</h4>
                  @if (clinicalHistory()!.medicacion.length === 0) {
                    <p style="margin: 0; font-size: 0.85rem; color: var(--medisync-text-soft); font-style: italic;">Sin medicaciones prescritas.</p>
                  } @else {
                    <div style="display: flex; flex-direction: column; gap: 0.6rem;">
                      @for (med of clinicalHistory()!.medicacion; track med.id) {
                        <div style="font-size: 0.85rem; border-left: 3px solid var(--ion-color-secondary); padding-left: 0.5rem;">
                          <strong style="color: var(--medisync-text);">{{ med.nombre }}</strong>
                          <p style="margin: 0.1rem 0 0; font-size: 0.8rem; color: var(--medisync-text-soft);">Posología: {{ med.posologia }}</p>
                          <small style="color: var(--medisync-text-soft); font-size: 0.72rem;">Fecha: {{ formatDate(med.fechaMandada) }}</small>
                        </div>
                      }
                    </div>
                  }
                </div>

                <!-- Historial de Turnos -->
                <div style="background: white; border-radius: 20px; padding: 1.1rem; border: 1px solid var(--medisync-border); box-shadow: var(--medisync-shadow);">
                  <h4 style="margin: 0 0 0.6rem; color: #0b1f3a; font-weight: 700; font-size: 1rem; border-bottom: 1.5px solid rgba(11,31,58,0.06); padding-bottom: 0.3rem;">Citas Anteriores</h4>
                  @if (clinicalHistory()!.turnos.length === 0) {
                    <p style="margin: 0; font-size: 0.85rem; color: var(--medisync-text-soft); font-style: italic;">Sin turnos previos en el sistema.</p>
                  } @else {
                    <div style="display: flex; flex-direction: column; gap: 0.8rem;">
                      @for (t of clinicalHistory()!.turnos; track t.id) {
                        <div style="font-size: 0.82rem; border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: 0.5rem;">
                          <div style="display: flex; justify-content: space-between; margin-bottom: 0.2rem;">
                            <strong>{{ formatDate(t.fecha) }} · {{ formatTime(t.hora) }}</strong>
                            <ion-badge [color]="getStatusColor(t.estado)" style="font-size: 0.68rem; text-transform: uppercase;">{{ getStatusLabel(t.estado) }}</ion-badge>
                          </div>
                          <p style="margin: 0; color: var(--medisync-text);">Dr. {{ t.doctor }} ({{ t.especialidad }})</p>
                          <small style="color: var(--medisync-text-soft);">Consulta: {{ t.tipoConsulta }}</small>
                          @if (t.observacionTitulo) {
                            <p style="margin: 0.2rem 0 0; color: var(--medisync-text-soft); font-style: italic;">
                              <strong>{{ t.observacionTitulo }}:</strong> {{ t.observacionDetalle }}
                            </p>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>

              </div>
            }
          </ion-content>
        </ng-template>
      </ion-modal>

      <!-- Alert para Confirmar Reagendación -->
      <ion-alert
        [isOpen]="isRescheduleAlertOpen()"
        header="Reagendar Cita"
        subHeader="Seleccione nueva fecha y hora"
        [inputs]="rescheduleAlertInputs"
        [buttons]="rescheduleAlertButtons"
        (didDismiss)="onRescheduleAlertDismiss($event)">
      </ion-alert>

      <!-- Alert para General Confirms (e.g. Pago, Cancelar, Bloquear, etc.) -->
      <ion-alert
        [isOpen]="isConfirmAlertOpen()"
        [header]="confirmAlertHeader()"
        [message]="confirmAlertMessage()"
        [buttons]="confirmAlertButtons"
        (didDismiss)="isConfirmAlertOpen.set(false)">
      </ion-alert>
    </ion-content>
  `,
})
export class DoctorTodayPage implements OnInit {
  selectedDate = signal<string>('');
  appointments = signal<DoctorDailyAppointment[]>([]);
  loading = signal(false);
  error = signal('');

  // Acciones en Cita
  selectedAppointment = signal<DoctorDailyAppointment | null>(null);
  isActionSheetOpen = signal(false);
  actionSheetButtons: any[] = [];

  // Modal Atender
  isAttendModalOpen = signal(false);
  submitting = signal(false);
  submitError = signal('');
  attendForm = {
    tipoConsulta: 'Presencial',
    observaciones: '',
    antecedentes: [] as { tipo: string; descripcion: string }[],
    diagnosticos: [] as {
      nombre: string;
      descripcion: string;
      medicacion: { medicamento: string; dosis: string; fechaMandada?: string | null }[];
    }[]
  };

  // Modal Historia Clinica
  isHistoryModalOpen = signal(false);
  loadingHistory = signal(false);
  historyError = signal('');
  clinicalHistory = signal<DoctorClinicalHistory | null>(null);

  // Alertas
  isRescheduleAlertOpen = signal(false);
  rescheduleAlertInputs = [
    {
      name: 'fecha',
      type: 'date' as const,
      placeholder: 'Fecha',
      value: new Date().toISOString().slice(0, 10)
    },
    {
      name: 'hora',
      type: 'time' as const,
      placeholder: 'Hora',
      value: '09:00'
    }
  ];
  rescheduleAlertButtons = [
    { text: 'Cancelar', role: 'cancel' },
    { text: 'Reagendar', role: 'confirm' }
  ];

  isConfirmAlertOpen = signal(false);
  confirmAlertHeader = signal('');
  confirmAlertMessage = signal('');
  confirmAlertAction = '';
  confirmAlertButtons: any[] = [];

  constructor(
    private doctorApi: DoctorApiService,
    private auth: AuthService
  ) {
    addIcons({ 
      calendar, list, settings, ellipsisVertical, checkmarkDone, cash, close, 
      alertCircle, ban, eye, add, trash, timeOutline, personOutline, medicalOutline, documentText 
    });
  }

  ngOnInit(): void {
    this.selectedDate.set(new Date().toISOString().slice(0, 10));
    this.loadDailyAppointments();
  }

  loadDailyAppointments(): void {
    const idMedico = this.auth.getUserId();
    const date = this.selectedDate();
    if (!idMedico || !date) return;

    this.loading.set(true);
    this.error.set('');
    this.doctorApi.getDayAppointments(idMedico, date).subscribe({
      next: (data) => {
        this.appointments.set(data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al obtener citas del día.');
      }
    });
  }

  onDateSelected(event: any): void {
    const val = event.detail.value;
    if (val) {
      this.selectedDate.set(val.slice(0, 10));
      this.loadDailyAppointments();
    }
  }

  formatDisplayDate(dateStr: string): string {
    if (!dateStr) return 'Seleccionar Fecha';
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  formatTime(val: string): string {
    if (!val) return '';
    return val.slice(0, 5);
  }

  getStatusColor(estado: string): string {
    switch (estado) {
      case 'pendiente': return 'warning';
      case 'pendiente_pago': return 'tertiary';
      case 'ocupado': return 'primary';
      case 'atendido': return 'success';
      case 'bloqueado': return 'danger';
      case 'cancelado': return 'medium';
      case 'no_asistio': return 'danger';
      default: return 'medium';
    }
  }

  getStatusLabel(estado: string): string {
    switch (estado) {
      case 'pendiente': return 'Pendiente';
      case 'pendiente_pago': return 'Pend. Pago';
      case 'ocupado': return 'Ocupado';
      case 'atendido': return 'Atendido';
      case 'bloqueado': return 'Bloqueado';
      case 'cancelado': return 'Cancelado';
      case 'no_asistio': return 'No asistió';
      default: return estado;
    }
  }

  openActions(apt: DoctorDailyAppointment): void {
    this.selectedAppointment.set(apt);
    
    const buttons = [
      {
        text: 'Atender Cita',
        icon: 'checkmark-done',
        handler: () => {
          this.openAttendModal();
        }
      },
      {
        text: 'Ver Historia Clínica',
        icon: 'document-text',
        handler: () => {
          this.loadClinicalHistory(apt.idPaciente);
        }
      },
      {
        text: 'Confirmar Pago',
        icon: 'cash',
        handler: () => {
          this.triggerConfirmAlert('Confirmar Pago', '¿Deseas confirmar el pago de esta cita?', 'confirm-payment');
        }
      },
      {
        text: 'Reagendar Cita',
        icon: 'calendar',
        handler: () => {
          this.isRescheduleAlertOpen.set(true);
        }
      },
      {
        text: 'Marcar como No Asistió',
        icon: 'close',
        handler: () => {
          this.triggerConfirmAlert('Marcar No Asistió', '¿Deseas marcar esta cita como no asistida?', 'no-show');
        }
      },
      {
        text: 'Marcar Ocupado',
        icon: 'alert-circle',
        handler: () => {
          this.triggerConfirmAlert('Marcar Ocupado', '¿Deseas marcar este turno como ocupado?', 'busy');
        }
      },
      {
        text: 'Bloquear Turno',
        icon: 'ban',
        handler: () => {
          this.triggerConfirmAlert('Bloquear Turno', '¿Deseas bloquear este turno?', 'block');
        }
      },
      {
        text: 'Cancelar Cita',
        icon: 'trash',
        role: 'destructive',
        handler: () => {
          this.triggerConfirmAlert('Cancelar Cita', '¿Deseas cancelar esta cita definitivamente?', 'cancel');
        }
      },
      {
        text: 'Cerrar',
        icon: 'close',
        role: 'cancel'
      }
    ];

    this.actionSheetButtons = buttons;
    this.isActionSheetOpen.set(true);
  }

  // --- ATENDER CITA MODAL LOGIC ---
  openAttendModal(): void {
    this.attendForm = {
      tipoConsulta: 'Presencial',
      observaciones: '',
      antecedentes: [],
      diagnosticos: [
        {
          nombre: '',
          descripcion: '',
          medicacion: []
        }
      ]
    };
    this.submitError.set('');
    this.isAttendModalOpen.set(true);
  }

  closeAttendModal(): void {
    this.isAttendModalOpen.set(false);
  }

  addAntecedentToForm(): void {
    this.attendForm.antecedentes.push({ tipo: '', descripcion: '' });
  }

  removeAntecedentFromForm(index: number): void {
    this.attendForm.antecedentes.splice(index, 1);
  }

  addDiagnosticToForm(): void {
    this.attendForm.diagnosticos.push({
      nombre: '',
      descripcion: '',
      medicacion: []
    });
  }

  removeDiagnosticFromForm(index: number): void {
    this.attendForm.diagnosticos.splice(index, 1);
  }

  addMedicationToDiagnostic(diagIdx: number): void {
    this.attendForm.diagnosticos[diagIdx].medicacion.push({
      medicamento: '',
      dosis: '',
      fechaMandada: this.selectedDate()
    });
  }

  removeMedicationFromDiagnostic(diagIdx: number, medIdx: number): void {
    this.attendForm.diagnosticos[diagIdx].medicacion.splice(medIdx, 1);
  }

  submitAttendance(): void {
    const idMedico = this.auth.getUserId();
    const apt = this.selectedAppointment();
    if (!idMedico || !apt) return;

    if (!this.attendForm.observaciones.trim()) {
      this.submitError.set('Las observaciones médicas son obligatorias.');
      return;
    }

    if (this.attendForm.diagnosticos.length === 0) {
      this.submitError.set('Debe ingresar al menos un diagnóstico.');
      return;
    }

    for (let i = 0; i < this.attendForm.diagnosticos.length; i++) {
      if (!this.attendForm.diagnosticos[i].nombre.trim()) {
        this.submitError.set(`El nombre del diagnóstico #${i + 1} es obligatorio.`);
        return;
      }
    }

    const payload: AttendAppointmentRequest = {
      idMedico,
      tipoConsulta: this.attendForm.tipoConsulta,
      observaciones: this.attendForm.observaciones,
      antecedentes: this.attendForm.antecedentes.filter(a => a.tipo.trim() && a.descripcion.trim()),
      diagnosticos: this.attendForm.diagnosticos.map(d => ({
        nombre: d.nombre,
        descripcion: d.descripcion,
        medicacion: d.medicacion.filter(m => m.medicamento.trim() && m.dosis.trim())
      }))
    };

    this.submitting.set(true);
    this.submitError.set('');

    this.doctorApi.attendAppointment(apt.idCita, payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.closeAttendModal();
        this.loadDailyAppointments();
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitError.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al guardar atención.');
      }
    });
  }

  // --- HISTORIA CLINICA MODAL LOGIC ---
  loadClinicalHistory(idPaciente: number): void {
    this.loadingHistory.set(true);
    this.historyError.set('');
    this.clinicalHistory.set(null);
    this.isHistoryModalOpen.set(true);

    this.doctorApi.getClinicalHistory(idPaciente).subscribe({
      next: (data) => {
        this.clinicalHistory.set(data);
        this.loadingHistory.set(false);
      },
      error: (err) => {
        this.loadingHistory.set(false);
        this.historyError.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al obtener la historia clínica.');
      }
    });
  }

  closeHistoryModal(): void {
    this.isHistoryModalOpen.set(false);
  }

  // --- REAGENDAR ALERTS LOGIC ---
  onRescheduleAlertDismiss(event: any): void {
    this.isRescheduleAlertOpen.set(false);
    if (event.detail.role === 'confirm') {
      const data = event.detail.data.values;
      const idMedico = this.auth.getUserId();
      const apt = this.selectedAppointment();
      if (!idMedico || !apt || !data.fecha || !data.hora) return;

      this.loading.set(true);
      this.doctorApi.rescheduleAppointment(apt.idCita, idMedico, data.fecha, data.hora).subscribe({
        next: () => {
          this.loadDailyAppointments();
        },
        error: (err) => {
          this.loading.set(false);
          alert(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al reagendar cita.');
        }
      });
    }
  }

  // --- GENERAL CONFIRM ALERT LOGIC ---
  triggerConfirmAlert(header: string, message: string, action: string): void {
    this.confirmAlertHeader.set(header);
    this.confirmAlertMessage.set(message);
    this.confirmAlertAction = action;

    this.confirmAlertButtons = [
      { text: 'No', role: 'cancel' },
      {
        text: 'Sí',
        handler: () => {
          this.executeConfirmedAction();
        }
      }
    ];

    this.isConfirmAlertOpen.set(true);
  }

  executeConfirmedAction(): void {
    const idMedico = this.auth.getUserId();
    const apt = this.selectedAppointment();
    if (!idMedico || !apt) return;

    this.loading.set(true);
    
    let req$;
    switch (this.confirmAlertAction) {
      case 'confirm-payment':
        req$ = this.doctorApi.confirmPayment(apt.idCita, idMedico);
        break;
      case 'no-show':
        req$ = this.doctorApi.noShowAppointment(apt.idCita);
        break;
      case 'busy':
        req$ = this.doctorApi.busyAppointment(apt.idCita);
        break;
      case 'block':
        req$ = this.doctorApi.blockAppointment(apt.idCita);
        break;
      case 'cancel':
        req$ = this.doctorApi.cancelAppointment(apt.idCita, idMedico);
        break;
    }

    if (req$) {
      req$.subscribe({
        next: () => {
          this.loadDailyAppointments();
        },
        error: (err) => {
          this.loading.set(false);
          alert(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al ejecutar acción.');
        }
      });
    }
  }

  formatDate(fechaStr: string): string {
    if (!fechaStr) return '';
    return new Date(`${fechaStr.slice(0, 10)}T00:00:00`).toLocaleDateString('es-EC', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  refresh(event: any): void {
    const idMedico = this.auth.getUserId();
    const date = this.selectedDate();
    if (!idMedico || !date) {
      event.target.complete();
      return;
    }
    this.doctorApi.getDayAppointments(idMedico, date).subscribe({
      next: (data) => {
        this.appointments.set(data ?? []);
        event.target.complete();
      },
      error: () => event.target.complete()
    });
  }
}
