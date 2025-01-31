import { Component, OnInit, AfterViewInit, OnDestroy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvailabilityService } from '../../services/availability.service';
import { AppointmentFormComponent } from '../appointment-form/appointment-form.component';
import { AppointmentService } from '../../services/appointment.service';
import { Appointment } from '../../models/appointment';
import { Absence } from '../../models/absence';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { DoctorSelectorComponent } from '../doctor-selector/doctor-selector.component';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-calendar',
  imports: [CommonModule, AppointmentFormComponent, DoctorSelectorComponent],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit, AfterViewInit, OnDestroy {
  selectedDoctorId: string | null = null;
  month: string | undefined;
  year: number = new Date().getFullYear();
  weekDays: { label: string; column: number; date: Date }[] = [];
  hours: string[];
  startHour: number = 0;
  private timeUpdateInterval: number | undefined;
  private currentWeekStart: Date;
  private visibleDays: number = 5;
  private currentPage: number = 0;
  showAppointmentForm = false;
  selectedSlot: { date: Date; time: string } | null = null;
  private availabilities: any[] = [];
  private appointments: Appointment[] = [];
  private subscription: any;
  private absences: Absence[] = [];
  private absenceSubscription: Subscription;
  private availabilitySubscription: Subscription;
  private appointmentSubscription: Subscription;
  
  constructor(
    private availabilityService: AvailabilityService,
    private appointmentService: AppointmentService,
    public authService: AuthService, // Add AuthService
    private ngZone: NgZone
  ) {
    this.currentWeekStart = this.getMonday(new Date());
    this.updateVisibleDays();
    this.weekDays = this.getWeekDays();
    this.hours = this.getHours();

    this.authService.currentUser$.pipe(take(1)).subscribe(user => {
      if (user?.role === 'doctor') {
        this.selectedDoctorId = user.uid;
        this.loadCalendarData();
      }
    });

    // Add window resize listener
    window.addEventListener('resize', this.handleResize.bind(this));

    this.absenceSubscription = this.availabilityService.getAbsences()
      .subscribe(absences => {
        this.absences = absences;
        this.weekDays = this.getWeekDays(); // Force re-render
      });

    this.availabilitySubscription = this.availabilityService.getAvailabilityUpdates()
      .subscribe(availabilities => {
        this.availabilities = availabilities;
        this.weekDays = this.getWeekDays(); // Force re-render
      });

    this.appointmentSubscription = this.appointmentService.appointmentsChanged
      .subscribe(appointments => {
        this.appointments = appointments;
        this.weekDays = this.getWeekDays(); // Force re-render
      });
  }

  private getHours(): string[] {
    const hours = [];
    for (let i = this.startHour; i < 24; i++) {
      hours.push(`${i.toString().padStart(2, '0')}:00`);
      hours.push(`${i.toString().padStart(2, '0')}:30`);
    }
    return hours;
  }

  ngOnInit(): void {
    this.authService.currentUser$.pipe(take(1)).subscribe(user => {
      if (user) {
        this.selectedDoctorId = user.role === 'doctor' ? user.uid : null;
        if (this.selectedDoctorId) {
          this.loadCalendarData();
        }
      }
    });

    const today = new Date();
    this.month = today.toLocaleString('default', { month: 'long' });
    this.year = today.getFullYear();
    
    this.authService.currentUser$.pipe(take(1)).subscribe(user => {
      if (user?.role === 'doctor') {
        this.selectedDoctorId = user.uid;
        this.loadCalendarData();
      }
    });

    // Subscribe to appointment updates
    this.subscription = this.appointmentService.appointmentsChanged.subscribe(() => {
      if (this.selectedDoctorId) {
        this.loadAppointments();
      }
    });
  }

  ngAfterViewInit() {
    // Add small delay to ensure DOM is fully rendered
    setTimeout(() => {
      this.scrollToCurrentTime();
    }, 100);

    // Start periodic updates
    this.timeUpdateInterval = window.setInterval(() => {
      this.updateCurrentTime();
    }, 5 * 60 * 1000); // Update every 5 minutes
  }

  ngOnDestroy() {
    if (this.timeUpdateInterval) {
      clearInterval(this.timeUpdateInterval);
    }
    window.removeEventListener('resize', this.handleResize.bind(this));
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.absenceSubscription) {
      this.absenceSubscription.unsubscribe();
    }
    if (this.availabilitySubscription) {
      this.availabilitySubscription.unsubscribe();
    }
    if (this.appointmentSubscription) {
      this.appointmentSubscription.unsubscribe();
    }
  }

  private scrollToCurrentTime() {
    const now = new Date();
    const minutesSinceMidnight = now.getHours() * 60 + now.getMinutes();
    const slotHeight = 40; // height of each 30-min slot
    const headerHeight = 60; // height of the header
    
    // Calculate scroll position: 2 slots per hour
    const scrollPosition = (minutesSinceMidnight / 30) * slotHeight + headerHeight;
    
    // Subtract offset to show a few slots above current time
    const offset = 150;
    
    const gridElement = document.querySelector('.calendar-grid');
    if (gridElement) {
      gridElement.scrollTop = Math.max(0, scrollPosition - offset);
    }
  }

  private updateCurrentTime() {
    // Force re-render of current time indicator
    this.hours = [...this.hours];
  }

  private getMonday(date: Date): Date {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    // const diff = 0;
    return new Date(date.setDate(diff));
  }

  private handleResize() {
    const previousVisibleDays = this.visibleDays;
    this.updateVisibleDays();
    if (previousVisibleDays !== this.visibleDays) {
      this.currentPage = 0;
      this.weekDays = this.getWeekDays();
    }
  }

  private updateVisibleDays() {
    const width = window.innerWidth;
    if (width < 480) {
      this.visibleDays = 1;
    } else if (width < 768) {
      this.visibleDays = 2;
    } else if (width < 1024) {
      this.visibleDays = 3;
    } else if (width < 1200) {
      this.visibleDays = 4;
    } else {
      this.visibleDays = 5;
    }
  }

  getWeekDays(): { label: string; column: number; date: Date }[] {
    const days = [];
    const startIndex = this.currentPage * this.visibleDays;
    
    for (let i = 0; i < this.visibleDays; i++) {
      const dayOffset = (startIndex + i) % 5; // Cycle through 5 weekdays
      const weekOffset = Math.floor((startIndex + i) / 5); // Calculate additional weeks
      
      const day = new Date(this.currentWeekStart);
      day.setDate(day.getDate() + dayOffset + (weekOffset * 7));
      
      days.push({
        label: `${day.toLocaleString('default', { weekday: 'long' })} ${day.getDate()}`,
        column: i + 2, // +2 because first column is for time
        date: new Date(day) // Store full date for calculations
      });
    }
    return days;
  }

  nextWeek() {
    const totalDays = this.currentPage * this.visibleDays + this.visibleDays;
    if (totalDays % 5 === 0) {
      this.currentWeekStart.setDate(this.currentWeekStart.getDate() + 7);
      this.currentPage = 0;
    } else {
      this.currentPage++;
    }
    this.updateWeekDisplay();
  }

  previousWeek() {
    if (this.currentPage > 0) {
      this.currentPage--;
    } else {
      this.currentWeekStart.setDate(this.currentWeekStart.getDate() - 7);
      this.currentPage = Math.floor(5 / this.visibleDays) - 1;
    }
    this.updateWeekDisplay();
  }

  isCurrentDay(day: { label: string; column: number; date: Date }): boolean {
    const today = new Date();
    const [weekday, date] = day.label.split(' ');
    
    return weekday === today.toLocaleString('default', { weekday: 'long' }) && 
           parseInt(date) === today.getDate();
  }

  isCurrentHour(day: { label: string; column: number; date: Date }, time: string): boolean {
    const today = new Date();
    const currentMinutes = today.getMinutes();
    const currentTime = `${today.getHours().toString().padStart(2, '0')}:${currentMinutes < 30 ? '00' : '30'}`;
    return this.isCurrentDay(day) && time === currentTime;
  }

  isSlotAvailable(day: { label: string; column: number; date: Date }, time: string): boolean {
    // First check if the slot is in the past
    if (this.isSlotInPast(day, time)) {
      return false;
    }
  
    // Then check normal availability
    const dayDate = new Date(day.date);
    dayDate.setHours(0, 0, 0, 0);
    
    const availability = this.availabilities.find(a => {
      const availDate = new Date(a.date);
      availDate.setHours(0, 0, 0, 0);
      return availDate.getTime() === dayDate.getTime();
    });
    
    if (!availability) return false;
    return this.isTimeInSlots(time, availability.timeSlots);
  }

  private isTimeInSlots(time: string, slots: { start: string, end: string }[]): boolean {
    return slots.some(slot => {
      const [slotStartHour, slotStartMinute] = slot.start.split(':').map(Number);
      const [slotEndHour, slotEndMinute] = slot.end.split(':').map(Number);
      const [timeHour, timeMinute] = time.split(':').map(Number);

      const slotStartMinutes = slotStartHour * 60 + slotStartMinute;
      const slotEndMinutes = slotEndHour * 60 + slotEndMinute;
      const timeMinutes = timeHour * 60 + timeMinute;

      return timeMinutes >= slotStartMinutes && timeMinutes < slotEndMinutes;
    });
  }

  isDayAbsent(day: { label: string; column: number; date: Date }): boolean {
    return this.availabilityService.isAbsent(day.date);
  }

  private updateWeekDisplay() {
    this.weekDays = this.getWeekDays();
    this.month = this.currentWeekStart.toLocaleString('default', { month: 'long' });
    this.year = this.currentWeekStart.getFullYear();
  }

  isSlotBooked(day: { date: Date }, time: string): boolean {
    const dayDate = new Date(day.date);
    dayDate.setHours(0, 0, 0, 0);
    
    return this.appointments.some(apt => {
      const aptDate = new Date(apt.date);
      aptDate.setHours(0, 0, 0, 0);

      if (aptDate.getTime() !== dayDate.getTime()) return false;

      const [aptHour, aptMinute] = apt.time.split(':').map(Number);
      const [slotHour, slotMinute] = time.split(':').map(Number);

      const aptStart = aptHour * 60 + aptMinute;
      const aptEnd = aptStart + apt.duration;
      const slotTime = slotHour * 60 + slotMinute;

      return slotTime >= aptStart && slotTime < aptEnd;
    });
  }

  getAppointmentInfo(day: { date: Date }, time: string): Appointment | undefined {
    const dayDate = new Date(day.date);
    dayDate.setHours(0, 0, 0, 0);
    
    return this.appointments.find(apt => {
      const aptDate = new Date(apt.date);
      aptDate.setHours(0, 0, 0, 0);

      if (aptDate.getTime() !== dayDate.getTime()) return false;

      const [aptHour, aptMinute] = apt.time.split(':').map(Number);
      const [slotHour, slotMinute] = time.split(':').map(Number);

      const aptStart = aptHour * 60 + aptMinute;
      const aptEnd = aptStart + apt.duration;
      const slotTime = slotHour * 60 + slotMinute;

      return slotTime >= aptStart && slotTime < aptEnd;
    });
  }

  isSlotCancelled(day: { date: Date }, time: string): boolean {
    const appointment = this.getAppointmentInfo(day, time);
    return appointment?.status === 'cancelled';
  }

  onSlotClick(day: { date: Date }, time: string) {
    const fullDay = { label: '', column: 0, ...day };
    const appointment = this.getAppointmentInfo(day, time);
  
    // Check if slot is in the past
    if (this.isSlotInPast(day, time)) {
      return; // Prevent interaction with past slots
    }
  
    if (appointment && this.canCancelAppointment(appointment)) {
      this.cancelAppointment(day, time);
    } else if (
      this.authService.isPatient() && 
      this.selectedDoctorId &&
      this.isSlotAvailable(fullDay, time) && 
      !this.isDayAbsent(fullDay) && 
      !this.isSlotBooked(day, time)
    ) {
      this.selectedSlot = { date: day.date, time };
      this.showAppointmentForm = true;
    }
  }

  isSlotInPast(day: { date: Date }, time: string): boolean {
    const now = new Date();
    const slotDate = new Date(day.date);
    const [hours, minutes] = time.split(':').map(Number);
    slotDate.setHours(hours, minutes, 0, 0);
  
    // Compare dates only if not today
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    const slotDayStart = new Date(slotDate);
    slotDayStart.setHours(0, 0, 0, 0);

    console.log('slotDayStart', slotDayStart);
    console.log('todayDate', todayDate);
    console.log('kurwa', slotDayStart.getTime() < todayDate.getTime());
    console.log('slotDate', slotDate.getTime());
  
    if (slotDayStart < todayDate) {
      return true; // Past days
    }
  
    if (slotDayStart > todayDate) {
      return false; // Future days
    }
  
    // For today, compare exact times
    return slotDate.getTime() < now.getTime();
  }

  onAppointmentComplete() {
    this.showAppointmentForm = false;
    this.selectedSlot = null;
    
    // Load new data and ensure view updates
    if (this.selectedDoctorId) {
      this.ngZone.run(() => {
        this.loadCalendarData();
        
        // Wait for appointments to be loaded
        this.appointmentService.appointmentsChanged.pipe(take(1)).subscribe(() => {
          // Force calendar data refresh
          this.weekDays = this.getWeekDays();
          
          // Re-enable click handlers by ensuring appointmentSubscription is active
          if (this.appointmentSubscription) {
            this.appointmentSubscription.unsubscribe();
          }
          
          this.appointmentSubscription = this.appointmentService.appointmentsChanged
            .subscribe(appointments => {
              this.appointments = appointments;
              this.weekDays = this.getWeekDays();
            });
        });
      });
    }
  }

  private loadAppointments() {
    if (this.selectedDoctorId) {
      this.appointmentService.loadAppointments(this.selectedDoctorId);
    }
  }

  onDoctorSelected(doctorId: string) {
    this.selectedDoctorId = doctorId;
    this.loadCalendarData();
  }

  private loadCalendarData() {
    if (this.selectedDoctorId) {
      this.availabilityService.loadAvailabilities(this.selectedDoctorId);
      this.availabilityService.loadAbsences(this.selectedDoctorId);
      this.appointmentService.loadAppointments(this.selectedDoctorId);
    }
  }

  canCancelAppointment(appointment: Appointment | undefined): boolean {
    if (!appointment) return false;
    
    const currentUser = this.authService.currentUserSubject.value;
    if (!currentUser) return false;

    return appointment.patient_id === currentUser.uid || 
           appointment.doctor_id === currentUser.uid;
  }

  async cancelAppointment(day: { date: Date }, time: string) {
    const appointment = this.getAppointmentInfo(day, time);
    if (!appointment || !appointment.id) return;
  
    if (confirm('Are you sure you want to cancel this appointment?')) {
      try {
        const success = await this.appointmentService.updateAppointment({
          ...appointment,
          status: 'cancelled'
        });
        
        if (success) {
          // Only reload calendar data if update was successful
          this.ngZone.run(() => {
            this.loadCalendarData();
            
            // Re-initialize appointment subscription
            if (this.appointmentSubscription) {
              this.appointmentSubscription.unsubscribe();
            }
            
            this.appointmentSubscription = this.appointmentService.appointmentsChanged
              .subscribe(appointments => {
                this.appointments = appointments;
                this.weekDays = this.getWeekDays();
              });
          });
        }
      } catch (error) {
        console.error('Error cancelling appointment:', error);
      }
    }
  }
}