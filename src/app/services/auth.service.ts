import { Injectable } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from '@angular/fire/auth';
import { FirestoreService } from './firestore.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { FirebaseApp, initializeApp } from '@angular/fire/app';
import { environment } from '../../environments/environment';
import { User } from '../models/user';
import { map } from 'rxjs/operators';
import { getAuth } from '@angular/fire/auth';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();
  private secondaryApp: FirebaseApp;

  constructor(
    private auth: Auth,
    private firestore: FirestoreService,
    private router: Router
  ) {
    this.secondaryApp = initializeApp(environment.firebaseConfig, 'secondary');

    // Listen to auth state changes
    this.auth.onAuthStateChanged(async (user) => {
      if (user) {
        // User is logged in - load their data
        try {
          await this.loadUserData(user.uid);
          // If we're on the login page, redirect to home
          if (this.router.url === '/login') {
            this.router.navigate(['/home']);
          }
        } catch (error) {
          console.error('Error loading user data:', error);
          // If we can't load user data, sign out
          await this.logout();
        }
      } else {
        // User is logged out
        this.currentUserSubject.next(null);
        if (this.router.url !== '/login' && this.router.url !== '/register') {
          this.router.navigate(['/login']);
        }
      }
    });
  }

  async register(email: string, password: string, userData: Omit<User, 'uid'>, isAdminCreatingDoctor: boolean = false): Promise<void> {
    try {
      let uid: string;

      if (isAdminCreatingDoctor) {
        // Use secondary app for doctor registration
        const secondaryAuth = getAuth(this.secondaryApp);
        const credential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
        uid = credential.user.uid;
        // Sign out from secondary auth immediately
        await signOut(secondaryAuth);
      } else {
        // Regular user registration uses primary auth
        const credential = await createUserWithEmailAndPassword(this.auth, email, password);
        uid = credential.user.uid;
      }

      await this.firestore.addDocument('users', {
        uid,
        ...userData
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
      } else {
        throw new Error('User data not found');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      throw error;
    }
  }

  private updateUserData(user: any, email: string, userData: any) {
    const dataToUpdate = {
      ...userData,
      email: email
    };
    return this.firestore.updateDocument('users', user.uid, dataToUpdate);
  }

  isDoctor(): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === 'doctor';
  }

  getDoctors(): Observable<User[]> {
    return this.firestore.getDocuments('users').pipe(
      map((users: User[]) => users.filter(user => user.role === 'doctor'))
    );
  }

  isAdmin(): boolean {
    return this.currentUserSubject.value?.role === 'admin';
  }

  isPatient(): boolean {
    return this.currentUserSubject.value?.role === 'patient';
  }

  getAllUsers(): Observable<User[]> {
    return this.firestore.getDocuments('users');
  }
}