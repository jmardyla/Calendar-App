import { Injectable } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from '@angular/fire/auth';
import { FirestoreService } from './firestore.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private auth: Auth,
    private firestore: FirestoreService
  ) {
    // Listen to auth state changes
    this.auth.onAuthStateChanged(user => {
      if (user) {
        this.loadUserData(user.uid);
      } else {
        this.currentUserSubject.next(null);
      }
    });
  }

  async register(email: string, password: string, userData: Omit<User, 'uid'>): Promise<void> {
    try {
      const credential = await createUserWithEmailAndPassword(this.auth, email, password);
      const uid = credential.user.uid;
      
      // Save additional user data to Firestore
      await this.firestore.addDocument('users', {
        uid,
        ...userData  // userData already contains the email field
      });
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  async login(email: string, password: string): Promise<void> {
    try {
      const credential = await signInWithEmailAndPassword(this.auth, email, password);
      await this.loadUserData(credential.user.uid);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
      this.currentUserSubject.next(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  private async loadUserData(uid: string): Promise<void> {
    try {
      const users = await this.firestore.getDocuments('users').toPromise();
      const user = users?.find(u => u.uid === uid);
      if (user) {
        this.currentUserSubject.next(user as User);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      throw error;
    }
  }

  private updateUserData(user: any, email: string, userData: any) {
    const dataToUpdate = {
      ...userData,
      email: email // email will override any email in userData
    };
    return this.firestore.updateDocument('users', user.uid, dataToUpdate);
  }

  isDoctor(): boolean {
    return this.currentUserSubject.value?.role === 'doctor';
  }

  isAdmin(): boolean {
    return this.currentUserSubject.value?.role === 'admin';
  }

  isPatient(): boolean {
    return this.currentUserSubject.value?.role === 'patient';
  }
}