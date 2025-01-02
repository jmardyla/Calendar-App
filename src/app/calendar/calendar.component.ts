import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-calendar',
  imports: [CommonModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit {
  month: string | undefined;
  year: number = new Date().getFullYear();
  weekDays: string[];
  hours: string[];
  startHour: number = 0;

  constructor() {
    this.weekDays = this.getWeekDays();
    this.hours = this.getHours();
  }

  ngOnInit(): void {
    const today = new Date();
    this.month = today.toLocaleString('default', { month: 'long' });
    this.year = today.getFullYear();
  }

  getWeekDays(): string[] {
    const days = [];
    const today = new Date();
    const monday = new Date(today);
    const currentDay = today.getDay();
    
    const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1;
    monday.setDate(today.getDate() - daysFromMonday);

    for (let i = 0; i < 5; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      days.push(`${day.toLocaleString('default', { weekday: 'long' })} ${day.getDate()}`);
    }
    return days;
  }

  getHours(): string[] {
    const times = [];
    for (let i = 0; i < 24; i++) {
      times.push(`${i.toString().padStart(2, '0')}:00`);
      times.push(`${i.toString().padStart(2, '0')}:30`);
    }
    return times;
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
}