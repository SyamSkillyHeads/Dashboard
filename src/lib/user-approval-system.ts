// User Approval System
// Handles hierarchical user creation and approval workflow

import { db } from './firebase';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  addDoc,
  serverTimestamp 
} from 'firebase/firestore';

export interface UserRequest {
  id?: string;
  email: string;
  name: string;
  role: 'student' | 'tutor' | 'client-admin' | 'super-admin';
  requestedBy: string; // UID of the person requesting
  requestedByRole: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string; // UID of the approver
  approvedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  assignedTo?: string; // UID of the person who should approve
}

export interface UserData {
  uid: string;
  email: string;
  name: string;
  role: 'student' | 'tutor' | 'client-admin' | 'super-admin';
  isActive: boolean;
  createdAt: Date;
  approvedBy?: string;
  assignedTutor?: string; // For students
  assignedClient?: string; // For tutors
}

// Get approval hierarchy
export function getApprovalHierarchy(requestedRole: string): string {
  switch (requestedRole) {
    case 'super-admin':
      return 'none'; // No approval needed
    case 'client-admin':
      return 'super-admin';
    case 'tutor':
      return 'client-admin';
    case 'student':
      return 'tutor';
    default:
      return 'super-admin';
  }
}

// Check if user can create another user
export function canCreateUser(currentUserRole: string, targetRole: string): boolean {
  const hierarchy = {
    'super-admin': ['super-admin', 'client-admin', 'tutor', 'student'],
    'client-admin': ['tutor', 'student'],
    'tutor': ['student'],
    'student': []
  };

  return hierarchy[currentUserRole as keyof typeof hierarchy]?.includes(targetRole) || false;
}

// Create user request
export async function createUserRequest(
  userData: Omit<UserRequest, 'id' | 'status' | 'createdAt'>,
  currentUser: UserData
): Promise<{ success: boolean; requestId?: string; error?: string }> {
  try {
    // Check if current user can create this role
    if (!canCreateUser(currentUser.role, userData.role)) {
      return {
        success: false,
        error: `You don't have permission to create ${userData.role} users`
      };
    }

    // Auto-approve super-admin requests
    if (userData.role === 'super-admin') {
      return await autoApproveUser(userData, currentUser);
    }

    // Create approval request
    const request: Omit<UserRequest, 'id'> = {
      ...userData,
      status: 'pending',
      createdAt: new Date(),
      assignedTo: getApprovalHierarchy(userData.role)
    };

    const docRef = await addDoc(collection(db, 'userRequests'), {
      ...request,
      createdAt: serverTimestamp()
    });

    console.log(`✅ User request created: ${docRef.id} for ${userData.email}`);
    
    return {
      success: true,
      requestId: docRef.id
    };

  } catch (error) {
    console.error('❌ Error creating user request:', error);
    return {
      success: false,
      error: 'Failed to create user request'
    };
  }
}

// Auto-approve super-admin users
async function autoApproveUser(
  userData: Omit<UserRequest, 'id' | 'status' | 'createdAt'>,
  currentUser: UserData
): Promise<{ success: boolean; requestId?: string; error?: string }> {
  try {
    // Create the user directly in Firestore
    const userDoc: UserData = {
      uid: `temp-${Date.now()}`, // Will be updated when user signs up
      email: userData.email,
      name: userData.name,
      role: userData.role,
      isActive: true,
      createdAt: new Date(),
      approvedBy: currentUser.uid
    };

    // Store in pending users collection
    await setDoc(doc(db, 'pendingUsers', userData.email), {
      ...userDoc,
      createdAt: serverTimestamp()
    });

    return {
      success: true,
      requestId: 'auto-approved'
    };

  } catch (error) {
    console.error('❌ Error auto-approving user:', error);
    return {
      success: false,
      error: 'Failed to auto-approve user'
    };
  }
}

// Get pending requests for a user to approve
export async function getPendingRequests(approverRole: string, approverUid: string): Promise<UserRequest[]> {
  try {
    const requestsQuery = query(
      collection(db, 'userRequests'),
      where('status', '==', 'pending'),
      where('assignedTo', '==', approverRole)
    );

    const querySnapshot = await getDocs(requestsQuery);
    const requests: UserRequest[] = [];

    querySnapshot.forEach((doc) => {
      requests.push({
        id: doc.id,
        ...doc.data()
      } as UserRequest);
    });

    return requests;

  } catch (error) {
    console.error('❌ Error getting pending requests:', error);
    return [];
  }
}

// Approve user request
export async function approveUserRequest(
  requestId: string,
  approverUid: string,
  approverRole: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const requestRef = doc(db, 'userRequests', requestId);
    const requestDoc = await getDoc(requestRef);

    if (!requestDoc.exists()) {
      return { success: false, error: 'Request not found' };
    }

    const request = requestDoc.data() as UserRequest;

    // Check if approver has permission
    if (request.assignedTo !== approverRole) {
      return { success: false, error: 'You don\'t have permission to approve this request' };
    }

    // Update request status
    await updateDoc(requestRef, {
      status: 'approved',
      approvedBy: approverUid,
      approvedAt: serverTimestamp()
    });

    // Create user document
    const userDoc: UserData = {
      uid: `temp-${Date.now()}`, // Will be updated when user signs up
      email: request.email,
      name: request.name,
      role: request.role,
      isActive: true,
      createdAt: new Date(),
      approvedBy: approverUid
    };

    // Store in pending users collection
    await setDoc(doc(db, 'pendingUsers', request.email), {
      ...userDoc,
      createdAt: serverTimestamp()
    });

    console.log(`✅ User request approved: ${request.email}`);
    return { success: true };

  } catch (error) {
    console.error('❌ Error approving user request:', error);
    return { success: false, error: 'Failed to approve request' };
  }
}

// Reject user request
export async function rejectUserRequest(
  requestId: string,
  approverUid: string,
  approverRole: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const requestRef = doc(db, 'userRequests', requestId);
    const requestDoc = await getDoc(requestRef);

    if (!requestDoc.exists()) {
      return { success: false, error: 'Request not found' };
    }

    const request = requestDoc.data() as UserRequest;

    // Check if approver has permission
    if (request.assignedTo !== approverRole) {
      return { success: false, error: 'You don\'t have permission to reject this request' };
    }

    // Update request status
    await updateDoc(requestRef, {
      status: 'rejected',
      approvedBy: approverUid,
      approvedAt: serverTimestamp(),
      rejectionReason: reason
    });

    console.log(`❌ User request rejected: ${request.email}`);
    return { success: true };

  } catch (error) {
    console.error('❌ Error rejecting user request:', error);
    return { success: false, error: 'Failed to reject request' };
  }
}

// Check if user is approved (for sign-up process)
export async function checkUserApproval(email: string): Promise<{ approved: boolean; userData?: UserData }> {
  try {
    const pendingUserDoc = await getDoc(doc(db, 'pendingUsers', email));
    
    if (pendingUserDoc.exists()) {
      const userData = pendingUserDoc.data() as UserData;
      return { approved: true, userData };
    }

    return { approved: false };

  } catch (error) {
    console.error('❌ Error checking user approval:', error);
    return { approved: false };
  }
}

// Activate approved user (called after successful sign-up)
export async function activateApprovedUser(email: string, uid: string): Promise<{ success: boolean; error?: string }> {
  try {
    const pendingUserDoc = await getDoc(doc(db, 'pendingUsers', email));
    
    if (!pendingUserDoc.exists()) {
      return { success: false, error: 'User not found in pending users' };
    }

    const userData = pendingUserDoc.data() as UserData;
    
    // Create user in main users collection
    await setDoc(doc(db, 'users', uid), {
      ...userData,
      uid,
      updatedAt: serverTimestamp()
    });

    // Remove from pending users
    await setDoc(doc(db, 'pendingUsers', email), {});

    console.log(`✅ User activated: ${email}`);
    return { success: true };

  } catch (error) {
    console.error('❌ Error activating user:', error);
    return { success: false, error: 'Failed to activate user' };
  }
}
