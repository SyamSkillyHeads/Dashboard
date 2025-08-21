// Create User Dialog Component
// Allows authorized users to create new users with approval workflow

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { createUserRequest, canCreateUser } from '@/lib/user-approval-system';
import { UserData } from '@/lib/user-approval-system';
import { UserPlus, Loader2 } from 'lucide-react';

interface CreateUserDialogProps {
  currentUser: UserData;
  onUserCreated?: () => void;
}

export function CreateUserDialog({ currentUser, onUserCreated }: CreateUserDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'student' as const
  });

  const { toast } = useToast();

  // Get available roles based on current user's permissions
  const getAvailableRoles = () => {
    const allRoles = ['student', 'tutor', 'client-admin', 'super-admin'];
    return allRoles.filter(role => canCreateUser(currentUser.role, role));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await createUserRequest(
        {
          email: formData.email,
          name: formData.name,
          role: formData.role,
          requestedBy: currentUser.uid,
          requestedByRole: currentUser.role
        },
        currentUser
      );

      if (result.success) {
        toast({
          title: 'User Request Created',
          description: formData.role === 'super-admin' 
            ? 'User has been auto-approved and can now sign up.'
            : `User request sent for approval. ${getApprovalMessage(formData.role)}`,
        });

        setFormData({ email: '', name: '', role: 'student' });
        setOpen(false);
        onUserCreated?.();
      } else {
        toast({
          variant: 'destructive',
          title: 'Failed to Create User',
          description: result.error || 'An error occurred while creating the user request.',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred.',
      });
    } finally {
      setLoading(false);
    }
  };

  const getApprovalMessage = (role: string) => {
    switch (role) {
      case 'client-admin':
        return 'Super Admin will review the request.';
      case 'tutor':
        return 'Client Admin will review the request.';
      case 'student':
        return 'Tutor will review the request.';
      default:
        return 'Request is pending approval.';
    }
  };

  const availableRoles = getAvailableRoles();

  if (availableRoles.length === 0) {
    return null; // Don't show dialog if user can't create any roles
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <UserPlus className="h-4 w-4" />
          Create User
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New User</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              placeholder="user@example.com"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="John Doe"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select
              value={formData.role}
              onValueChange={(value: any) => setFormData(prev => ({ ...prev, role: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {availableRoles.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role.charAt(0).toUpperCase() + role.slice(1).replace('-', ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="text-sm text-muted-foreground">
            {formData.role === 'super-admin' ? (
              <p>Super Admin users are auto-approved and can sign up immediately.</p>
            ) : (
              <p>{getApprovalMessage(formData.role)}</p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create User
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
