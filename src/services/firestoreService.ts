import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  updateDoc,
  query,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../firebase';
import { Invoice, PaymentRecord, Customer, Product, Expense, UserProfile } from '../types';

export const FirestoreCollections = {
  INVOICES: 'invoices',
  PAYMENTS: 'payments',
  CUSTOMERS: 'customers',
  PRODUCTS: 'products',
  EXPENSES: 'expenses',
  STOCK_MOVEMENTS: 'stock_movements',
  BUSINESS_PROFILE: 'business_profile',
  TEAM_MEMBERS: 'team_members',
};

/**
 * Save an invoice to Firestore
 */
export async function syncInvoiceToFirestore(invoice: Invoice): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.INVOICES, invoice.id);
    await setDoc(docRef, { ...invoice }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore sync note (saving invoice):', error);
    return false;
  }
}

/**
 * Delete an invoice from Firestore
 */
export async function deleteInvoiceFromFirestore(invoiceId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.INVOICES, invoiceId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn('Firestore delete note:', error);
    return false;
  }
}

/**
 * Save payment record to Firestore
 */
export async function syncPaymentToFirestore(payment: PaymentRecord): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.PAYMENTS, payment.id);
    await setDoc(docRef, { ...payment }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore sync note (saving payment):', error);
    return false;
  }
}

/**
 * Save or update customer in Firestore
 */
export async function syncCustomerToFirestore(customer: Customer): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.CUSTOMERS, customer.id);
    await setDoc(docRef, { ...customer }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore sync note (saving customer):', error);
    return false;
  }
}

/**
 * Delete customer from Firestore
 */
export async function deleteCustomerFromFirestore(customerId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.CUSTOMERS, customerId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn('Firestore delete note (customer):', error);
    return false;
  }
}

/**
 * Subscribe to real-time customer updates from Firestore
 */
export function subscribeToCustomers(onUpdate: (customers: Customer[]) => void) {
  if (!db) return () => {};
  try {
    const q = query(collection(db, FirestoreCollections.CUSTOMERS), orderBy('name', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const list: Customer[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as Customer);
      });
      if (list.length > 0) {
        onUpdate(list);
      }
    }, (err) => {
      console.warn('Customers subscription note:', err);
    });
  } catch (e) {
    console.warn('Failed to subscribe to customers in Firestore:', e);
    return () => {};
  }
}

/**
 * Delete payment from Firestore
 */
export async function deletePaymentFromFirestore(paymentId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.PAYMENTS, paymentId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn('Firestore delete note (payment):', error);
    return false;
  }
}

/**
 * Subscribe to real-time payment updates from Firestore
 */
export function subscribeToPayments(onUpdate: (payments: PaymentRecord[]) => void) {
  if (!db) return () => {};
  try {
    const q = query(collection(db, FirestoreCollections.PAYMENTS), orderBy('paymentDate', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const list: PaymentRecord[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as PaymentRecord);
      });
      if (list.length > 0) {
        onUpdate(list);
      }
    }, (err) => {
      console.warn('Payments subscription note:', err);
    });
  } catch (e) {
    console.warn('Failed to subscribe to payments in Firestore:', e);
    return () => {};
  }
}

/**
 * Save or update product in Firestore
 */
export async function syncProductToFirestore(product: Product): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.PRODUCTS, product.id);
    await setDoc(docRef, { ...product }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore sync note (saving product):', error);
    return false;
  }
}

/**
 * Delete product from Firestore
 */
export async function deleteProductFromFirestore(productId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.PRODUCTS, productId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn('Firestore delete note (product):', error);
    return false;
  }
}

/**
 * Subscribe to real-time product updates from Firestore
 */
export function subscribeToProducts(onUpdate: (products: Product[]) => void) {
  if (!db) return () => {};
  try {
    const q = query(collection(db, FirestoreCollections.PRODUCTS), orderBy('name', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const list: Product[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as Product);
      });
      if (list.length > 0) {
        onUpdate(list);
      }
    }, (err) => {
      console.warn('Products subscription note:', err);
    });
  } catch (e) {
    console.warn('Failed to subscribe to products in Firestore:', e);
    return () => {};
  }
}

/**
 * Subscribe to real-time invoice updates
 */
export function subscribeToInvoices(onUpdate: (invoices: Invoice[]) => void) {
  if (!db) return () => {};
  try {
    const q = query(collection(db, FirestoreCollections.INVOICES), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const list: Invoice[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as Invoice);
      });
      if (list.length > 0) {
        onUpdate(list);
      }
    }, (err) => {
      console.warn('Invoices subscription note:', err);
    });
  } catch (e) {
    console.warn('Failed to subscribe to invoices in Firestore:', e);
    return () => {};
  }
}

/**
 * Save or update expense in Firestore
 */
export async function syncExpenseToFirestore(expense: Expense): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.EXPENSES, expense.id);
    await setDoc(docRef, { ...expense }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore sync note (saving expense):', error);
    return false;
  }
}

/**
 * Delete expense from Firestore
 */
export async function deleteExpenseFromFirestore(expenseId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.EXPENSES, expenseId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn('Firestore delete note (expense):', error);
    return false;
  }
}

/**
 * Subscribe to real-time expenses updates from Firestore
 */
export function subscribeToExpenses(onUpdate: (expenses: Expense[]) => void) {
  if (!db) return () => {};
  try {
    const q = query(collection(db, FirestoreCollections.EXPENSES), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const list: Expense[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as Expense);
      });
      if (list.length > 0) {
        onUpdate(list);
      }
    }, (err) => {
      console.warn('Expenses subscription note:', err);
    });
  } catch (e) {
    console.warn('Failed to subscribe to expenses in Firestore:', e);
    return () => {};
  }
}

/**
 * Save or update team member in Firestore
 */
export async function syncTeamMemberToFirestore(member: UserProfile): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.TEAM_MEMBERS, member.id);
    await setDoc(docRef, { ...member }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore sync note (team member):', error);
    return false;
  }
}

/**
 * Delete team member from Firestore
 */
export async function deleteTeamMemberFromFirestore(memberId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const docRef = doc(db, FirestoreCollections.TEAM_MEMBERS, memberId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn('Firestore delete note (team member):', error);
    return false;
  }
}

/**
 * Subscribe to real-time team members updates from Firestore
 */
export function subscribeToTeamMembers(onUpdate: (members: UserProfile[]) => void) {
  if (!db) return () => {};
  try {
    const q = query(collection(db, FirestoreCollections.TEAM_MEMBERS), orderBy('createdAt', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const list: UserProfile[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as UserProfile);
      });
      if (list.length > 0) {
        onUpdate(list);
      }
    }, (err) => {
      console.warn('Team members subscription note:', err);
    });
  } catch (e) {
    console.warn('Failed to subscribe to team members in Firestore:', e);
    return () => {};
  }
}


