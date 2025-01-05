import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvailabilityService } from '../../services/availability.service';

@Component({
  selector: 'app-calendar',
  imports: [CommonModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit, AfterViewInit, OnDestroy {
  month: string | undefined;
  year: number = new Date().getFullYear();
  weekDays: string[];
  hours: string[];
  startHour: number = 0;
  private timeUpdateInterval: number | undefined;
  private currentWeekStart: Date;

  constructor(private availabilityService: AvailabilityService) {
    this.currentWeekStart = this.getMonday(new Date());
    this.weekDays = this.getWeekDays();
    this.hours = this.getHours();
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
    const today = new Date();
    this.month = today.toLocaleString('default', { month: 'long' });
    this.year = today.getFullYear();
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

  getWeekDays(): string[] {
    const days = [];
    for (let i = 0; i < 5; i++) {
      const day = new Date(this.currentWeekStart);
      day.setDate(this.currentWeekStart.getDate() + i);
      days.push(`${day.toLocaleString('default', { weekday: 'long' })} ${day.getDate()}`);
    }
    return days;
  }

  nextWeek() {
    this.currentWeekStart.setDate(this.currentWeekStart.getDate() + 7);
    this.updateWeekDisplay();
  }

  previousWeek() {
    this.currentWeekStart.setDate(this.currentWeekStart.getDate() - 7);
    this.updateWeekDisplay();
  }

  private updateWeekDisplay() {
    this.weekDays = this.getWeekDays();
    this.month = this.currentWeekStart.toLocaleString('default', { month: 'long' });
    this.year = this.currentWeekStart.getFullYear();
  }

  isCurrentDay(day: string): boolean {
    const today = new Date();
    const [weekday, date] = day.split(' ');
    
    return weekday === today.toLocaleString('default', { weekday: 'long' }) && 
           parseInt(date) === today.getDate();
  }

  isCurrentHour(day: string, time: string): boolean {
    const today = new Date();
    const currentMinutes = today.getMinutes();
    const currentTime = `${today.getHours().toString().padStart(2, '0')}:${currentMinutes < 30 ? '00' : '30'}`;
    return this.isCurrentDay(day) && time === currentTime;
  }

  isSlotAvailable(day: string, time: string): boolean {
    const [weekday, date] = day.split(' ');
    const dayDate = new Date(this.currentWeekStart);
    dayDate.setDate(dayDate.getDate() + this.weekDays.indexOf(day));
    return this.availabilityService.isSlotAvailable(dayDate, time);
  }

  isDayAbsent(day: string): boolean {
    const [weekday, date] = day.split(' ');
    const dayDate = new Date(this.currentWeekStart);
    dayDate.setDate(dayDate.getDate() + this.weekDays.indexOf(day));
    return this.availabilityService.isAbsent(dayDate);
  }
}