import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, School, Shield, User } from 'lucide-react';

const roles = [
  {
    name: 'Super Admin',
    description: 'Oversee the entire platform, manage clients, and view global analytics.',
    icon: Shield,
    href: '/login?role=super-admin',
    "data-testid": "login-super-admin"
  },
  {
    name: 'Client Admin',
    description: 'Manage your organization\'s tutors, students, and exam data.',
    icon: School,
    href: '/login?role=client-admin',
    "data-testid": "login-client-admin"
  },
  {
    name: 'Tutor',
    description: 'Create and manage exams, build question banks, and track student progress.',
    icon: GraduationCap,
    href: '/login?role=tutor',
    "data-testid": "login-tutor"
  },
  {
    name: 'Student',
    description: 'Take exams, view your results, and track your learning journey.',
    icon: User,
    href: '/login?role=student',
    "data-testid": "login-student"
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-primary font-headline tracking-tight">
          Wiseman
        </h1>
        <p className="text-lg text-muted-foreground mt-2">
          The Modern Exam Platform for Education and Business
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl w-full">
        {roles.map((role) => (
          <Card key={role.name} className="flex flex-col text-center hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="items-center">
              <div className="p-4 bg-accent rounded-full mb-4">
                <role.icon className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="font-headline">{role.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-between">
              <p className="text-muted-foreground mb-6">{role.description}</p>
              <Button asChild className="w-full mt-auto" data-testid={role['data-testid']}>
                <Link href={role.href}>Login as {role.name}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <footer className="mt-12 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} Wiseman. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
