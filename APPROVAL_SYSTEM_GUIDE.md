# Hierarchical User Approval System Guide

## 🎯 **Overview**

The Wiseman application implements a comprehensive hierarchical user approval system that ensures proper access control and user management. This system follows a strict hierarchy where users can only create accounts for roles below their own level, and all new accounts (except Super Admin) require approval from a higher-level user.

## 🏗️ **System Architecture**

### **User Hierarchy (Top to Bottom)**
```
Super Admin
    ↓ (can create & auto-approve)
Client Admin
    ↓ (can create, requires Super Admin approval)
Tutor
    ↓ (can create, requires Client Admin approval)
Student
    ↓ (cannot create users)
```

### **Approval Flow**
1. **Super Admin**: No approval needed (auto-activated)
2. **Client Admin**: Approved by Super Admin
3. **Tutor**: Approved by Client Admin
4. **Student**: Approved by Tutor

## 🔐 **User Creation Permissions**

| Current User Role | Can Create | Requires Approval From |
|------------------|------------|----------------------|
| Super Admin | Super Admin, Client Admin, Tutor, Student | None (auto-approved) |
| Client Admin | Tutor, Student | Super Admin |
| Tutor | Student | Client Admin |
| Student | None | N/A |

## 📋 **System Components**

### **1. Core Functions (`src/lib/user-approval-system.ts`)**

#### **Permission Checking**
- `canCreateUser(currentUserRole, targetRole)`: Checks if a user can create another user of a specific role
- `getApprovalHierarchy(requestedRole)`: Returns which role needs to approve the requested role

#### **User Request Management**
- `createUserRequest(userData, currentUser)`: Creates a new user request
- `getPendingRequests(approverRole, approverUid)`: Gets pending requests for approval
- `approveUserRequest(requestId, approverUid, approverRole)`: Approves a user request
- `rejectUserRequest(requestId, approverUid, approverRole, reason)`: Rejects a user request

#### **User Activation**
- `checkUserApproval(email)`: Checks if a user is approved for sign-up
- `activateApprovedUser(email, uid)`: Activates an approved user after successful sign-up

### **2. UI Components**

#### **Create User Dialog (`src/components/user-management/create-user-dialog.tsx`)**
- Role-based form that only shows roles the current user can create
- Real-time validation and feedback
- Automatic approval for Super Admin creation

#### **Approval Requests (`src/components/user-management/approval-requests.tsx`)**
- Lists pending requests that need approval
- Approve/reject functionality with reason tracking
- Real-time updates and notifications

### **3. Dashboard Integration**

#### **Super Admin Dashboard**
- Full user management capabilities
- Can create any role of user
- Can approve Client Admin requests
- Database management tools
- Approval system testing tools

#### **Client Admin Dashboard**
- Can create Tutors and Students
- Can approve Tutor requests
- Limited to their organization scope

#### **Tutor Dashboard**
- Can create Students only
- Can approve Student requests
- Focused on educational content

## 🔄 **User Registration Flow**

### **Step 1: User Request Creation**
1. Higher-level user creates a request for a new user
2. System validates permissions
3. Request is stored in `userRequests` collection
4. For Super Admin requests: Auto-approved and moved to `pendingUsers`

### **Step 2: Approval Process**
1. Appropriate approver sees the request in their dashboard
2. Approver reviews the request details
3. Approver can approve or reject with reason
4. If approved: User data moved to `pendingUsers` collection
5. If rejected: Request marked as rejected with reason

### **Step 3: User Sign-up**
1. User attempts to sign up with email/password
2. System checks `pendingUsers` collection
3. If approved: User can proceed with authentication
4. If not approved: Access denied with appropriate message

### **Step 4: Account Activation**
1. After successful Firebase authentication
2. User data moved from `pendingUsers` to `users` collection
3. User is now fully activated and can access the system

## 🗄️ **Database Collections**

### **`userRequests` Collection**
```typescript
{
  id: string;
  email: string;
  name: string;
  role: 'student' | 'tutor' | 'client-admin' | 'super-admin';
  requestedBy: string; // UID of requester
  requestedByRole: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string; // UID of approver
  approvedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  assignedTo?: string; // Role that should approve
}
```

### **`pendingUsers` Collection**
```typescript
{
  email: string; // Document ID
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
```

### **`users` Collection**
```typescript
{
  uid: string; // Document ID
  email: string;
  name: string;
  role: 'student' | 'tutor' | 'client-admin' | 'super-admin';
  isActive: boolean;
  createdAt: Date;
  approvedBy?: string;
  assignedTutor?: string; // For students
  assignedClient?: string; // For tutors
  updatedAt: Date;
}
```

## 🧪 **Testing the System**

### **Test Functions (`src/lib/test-approval-system.ts`)**

#### **`testApprovalSystem()`**
- Tests approval hierarchy
- Tests user creation permissions
- Tests user request creation
- Tests pending requests retrieval
- Tests approval flow
- Tests user approval check

#### **`testSpecificScenarios()`**
- Tests Super Admin auto-approval
- Tests unauthorized creation attempts
- Validates security boundaries

### **Running Tests**
1. Go to Super Admin Dashboard
2. Scroll to "Database Management" section
3. Click "Test Approval System" or "Test Scenarios"
4. Check browser console for detailed results

## 🔒 **Security Features**

### **Permission Validation**
- All user creation attempts are validated against role hierarchy
- Unauthorized creation attempts are blocked
- Proper error messages for security violations

### **Approval Enforcement**
- Users cannot sign up without approval
- Only appropriate roles can approve requests
- Audit trail of all approvals and rejections

### **Data Integrity**
- Server-side validation of all operations
- Proper error handling and rollback
- Timestamp tracking for all actions

## 🚀 **Usage Examples**

### **Creating a New Tutor (Client Admin)**
1. Client Admin logs into dashboard
2. Goes to "User Management" → "Create User"
3. Fills form: email, name, role (Tutor)
4. System creates request in `userRequests`
5. Super Admin sees request in "Approval Requests"
6. Super Admin approves the request
7. Tutor can now sign up with the provided email

### **Creating a New Student (Tutor)**
1. Tutor logs into dashboard
2. Goes to "User Management" → "Create User"
3. Fills form: email, name, role (Student)
4. System creates request in `userRequests`
5. Client Admin sees request in "Approval Requests"
6. Client Admin approves the request
7. Student can now sign up with the provided email

### **Super Admin Auto-Approval**
1. Super Admin creates another Super Admin
2. System automatically approves and moves to `pendingUsers`
3. New Super Admin can sign up immediately
4. No manual approval required

## ⚠️ **Important Notes**

### **Development Mode**
- Development bypass available for testing
- Use `demo@example.com` / `password123` for quick access
- Development user stored in `sessionStorage`

### **Production Considerations**
- All approval workflows are enforced in production
- No bypass mechanisms available
- Proper Firebase authentication required
- All security validations active

### **Error Handling**
- Graceful handling of network errors
- User-friendly error messages
- Proper fallback mechanisms
- Comprehensive logging for debugging

## 📞 **Support**

If you encounter issues with the approval system:

1. **Check Console Logs**: Detailed error information is logged
2. **Run System Tests**: Use the test functions in Super Admin dashboard
3. **Verify Permissions**: Ensure users have correct roles
4. **Check Database**: Verify collections are properly structured
5. **Review Firebase Rules**: Ensure proper Firestore security rules

---

**This system ensures secure, hierarchical user management while maintaining flexibility and ease of use for administrators.**
