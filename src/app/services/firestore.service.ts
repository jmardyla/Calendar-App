import { Injectable, NgZone } from '@angular/core';
import { Firestore, collection, addDoc, getDocs, query, doc, updateDoc, deleteDoc } from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FirestoreService {
  constructor(private firestore: Firestore, private ngZone: NgZone) {}

  async addDocument(collectionName: string, data: any): Promise<void> {
    const collectionRef = collection(this.firestore, collectionName);
    await this.ngZone.run(() => addDoc(collectionRef, data));
  }

  getDocuments(collectionName: string): Observable<any[]> {
    const collectionRef = collection(this.firestore, collectionName);
    return from(this.ngZone.run(() => getDocs(query(collectionRef)).then(snapshot => 
      snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    )));
  }

  async updateDocument(collectionName: string, docId: string, data: any): Promise<void> {
    const docRef = doc(this.firestore, collectionName, docId);
    await this.ngZone.run(() => updateDoc(docRef, data));
  }

  async deleteDocument(collectionName: string, docId: string): Promise<void> {
    const docRef = doc(this.firestore, collectionName, docId);
    await this.ngZone.run(() => deleteDoc(docRef));
  }
}