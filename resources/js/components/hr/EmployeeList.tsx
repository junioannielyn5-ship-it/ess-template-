import { Link } from '@inertiajs/react';
import { Search, MoreHorizontal, Edit, Trash2, Eye, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface Employee {
    employee_id: number;
    first_name: string;
    last_name: string;
    email: string;
    employee_number: string;
    position?: { position_name: string };
    department?: { department_name: string };
    status: string;
    hire_date: string;
}

interface EmployeeListProps {
    employees: Employee[];
    onSearch?: (query: string) => void;
    onDelete?: (id: number) => void;
    showActions?: boolean;
}

export function EmployeeList({ 
    employees, 
    onSearch, 
    onDelete,
    showActions = true 
}: EmployeeListProps) {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (value: string) => {
        setSearchQuery(value);
        onSearch?.(value);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge className="bg-green-500">Active</Badge>;
            case 'inactive':
                return <Badge variant="secondary">Inactive</Badge>;
            case 'on_leave':
                return <Badge className="bg-amber-500">On Leave</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>Employee Directory</CardTitle>
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search employees..."
                                value={searchQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="pl-8 w-64"
                            />
                        </div>
                        {showActions && (
                            <Button asChild>
                                <Link href="/management/employees/create">
                                    <UserPlus className="h-4 w-4 mr-2" />
                                    Add Employee
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>ID</TableHead>
                            <TableHead>Position</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Hire Date</TableHead>
                            {showActions && <TableHead className="text-right">Actions</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {employees.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={showActions ? 7 : 6} className="text-center py-8 text-muted-foreground">
                                    No employees found
                                </TableCell>
                            </TableRow>
                        ) : (
                            employees.map((employee) => (
                                <TableRow key={employee.employee_id}>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium">
                                                {employee.first_name} {employee.last_name}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {employee.email}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-mono">
                                        {employee.employee_number}
                                    </TableCell>
                                    <TableCell>
                                        {employee.position?.position_name || '-'}
                                    </TableCell>
                                    <TableCell>
                                        {employee.department?.department_name || '-'}
                                    </TableCell>
                                    <TableCell>{getStatusBadge(employee.status)}</TableCell>
                                    <TableCell>
                                        {new Date(employee.hire_date).toLocaleDateString()}
                                    </TableCell>
                                    {showActions && (
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/management/employees/${employee.employee_id}`}>
                                                            <Eye className="h-4 w-4 mr-2" />
                                                            View
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/management/employees/${employee.employee_id}/edit`}>
                                                            <Edit className="h-4 w-4 mr-2" />
                                                            Edit
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem 
                                                        className="text-destructive"
                                                        onClick={() => onDelete?.(employee.employee_id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-2" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
