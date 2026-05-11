export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'employee' | 'manager' | 'intern';
  department: string;
  employeeId: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface Employee {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position?: string;
  reportingManager?: string;
  joinDate: string;
  status: 'active' | 'inactive';
  salary?: number;
  role?: 'admin' | 'employee' | 'manager' | 'intern' | 'trainee';
}

export interface Department {
  id: number;
  name: string;
  description: string;
  headOfDepartment: string;
  employeeCount: number;
}

export interface LeaveRequest {
  id: number;
  employeeId: string;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
}

export interface Holiday {
  id: number;
  name: string;
  date: string;
  type: 'public' | 'optional';
  year: number;
}