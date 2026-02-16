import { Head, router } from '@inertiajs/react';
import { Clock, Calendar, TrendingUp, CheckCircle, XCircle, LogIn, LogOut, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Attendance',
        href: '/attendance',
    },
];

interface AttendanceIndexProps {
    todayAttendance: {
        id: number;
        date: string;
        clock_in: string | null;
        clock_out: string | null;
        status: string;
    } | null;
    recentAttendance: Array<{
        id: number;
        date: string;
        clock_in: string | null;
        clock_out: string | null;
        status: string;
    }>;
    monthlyStats: {
        total_days: number;
        present_days: number;
        absent_days: number;
        late_days: number;
    };
}

export default function AttendanceIndex({ todayAttendance, recentAttendance, monthlyStats }: AttendanceIndexProps) {
    const formatTime = (time: string | null) => {
        if (!time) return 'Not set';
        return new Date(`1970-01-01T${time}`).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'present':
                return <Badge className="bg-green-100 text-green-800">Present</Badge>;
            case 'absent':
                return <Badge className="bg-red-100 text-red-800">Absent</Badge>;
            case 'late':
                return <Badge className="bg-yellow-100 text-yellow-800">Late</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Attendance Dashboard" />

            <div className="space-y-6 p-6">
                {/* Quick Status Card */}
                <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-semibold mb-2">Quick Attendance Status</h2>
                                <p className="text-muted-foreground">
                                    {todayAttendance ? (
                                        todayAttendance.clock_in && !todayAttendance.clock_out ? (
                                            <span className="text-green-600 font-medium">Currently clocked in</span>
                                        ) : todayAttendance.clock_in && todayAttendance.clock_out ? (
                                            <span className="text-blue-600 font-medium">Completed for today</span>
                                        ) : (
                                            <span className="text-orange-600 font-medium">Not clocked in yet</span>
                                        )
                                    ) : (
                                        <span className="text-orange-600 font-medium">No record for today</span>
                                    )}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                {!todayAttendance?.clock_in && (
                                    <Button
                                        onClick={() => router.post('/attendance/clock-in')}
                                        variant="rainbow"
                                        size="lg"
                                        className="flex items-center gap-2"
                                    >
                                        <LogIn className="h-5 w-5" />
                                        Clock In Now
                                    </Button>
                                )}
                                {todayAttendance?.clock_in && !todayAttendance?.clock_out && (
                                    <Button
                                        onClick={() => router.post('/attendance/clock-out')}
                                        variant="rainbowAnimated"
                                        size="lg"
                                        className="flex items-center gap-2"
                                    >
                                        <LogOut className="h-5 w-5" />
                                        Clock Out Now
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Header */}

                {/* Today's Attendance */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="h-5 w-5" />
                            Today's Attendance
                        </CardTitle>
                        <CardDescription>
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {todayAttendance ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="text-center">
                                        <div className="text-sm text-muted-foreground">Clock In</div>
                                        <div className="text-lg font-semibold">
                                            {formatTime(todayAttendance.clock_in)}
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-sm text-muted-foreground">Clock Out</div>
                                        <div className="text-lg font-semibold">
                                            {formatTime(todayAttendance.clock_out)}
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        {getStatusBadge(todayAttendance.status)}
                                    </div>
                                </div>
                                <div className="flex justify-center gap-4">
                                    {!todayAttendance.clock_in && (
                                        <Button
                                            onClick={() => router.post('/attendance/clock-in')}
                                            variant="rainbow"
                                            className="flex items-center gap-2"
                                        >
                                            <LogIn className="h-4 w-4" />
                                            Clock In
                                        </Button>
                                    )}
                                    {todayAttendance.clock_in && !todayAttendance.clock_out && (
                                        <Button
                                            onClick={() => router.post('/attendance/clock-out')}
                                            variant="rainbowAnimated"
                                            className="flex items-center gap-2"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            Clock Out
                                        </Button>
                                    )}
                                    {todayAttendance.clock_in && todayAttendance.clock_out && (
                                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            Attendance completed for today
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center space-y-4">
                                <div className="text-muted-foreground">
                                    No attendance record for today
                                </div>
                                <Button
                                    onClick={() => router.post('/attendance/clock-in')}
                                    variant="rainbow"
                                    className="flex items-center gap-2"
                                >
                                    <LogIn className="h-4 w-4" />
                                    Clock In
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Monthly Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-blue-800">Total Days</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-900">{monthlyStats.total_days}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-green-800">Present Days</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-900">{monthlyStats.present_days}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-red-800">Absent Days</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-900">{monthlyStats.absent_days}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-yellow-800">Late Days</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-900">{monthlyStats.late_days}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Attendance */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Recent Attendance
                        </CardTitle>
                        <CardDescription>
                            Your attendance records for the past 30 days
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {recentAttendance.map((record) => (
                                <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0">
                                            {record.status === 'present' && <CheckCircle className="h-5 w-5 text-green-500" />}
                                            {record.status === 'absent' && <XCircle className="h-5 w-5 text-red-500" />}
                                            {record.status === 'late' && <AlertCircle className="h-5 w-5 text-yellow-500" />}
                                        </div>
                                        <div>
                                            <div className="font-medium">
                                                {new Date(record.date).toLocaleDateString('en-US', {
                                                    weekday: 'short',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {formatTime(record.clock_in)} - {formatTime(record.clock_out)}
                                            </div>
                                        </div>
                                    </div>
                                    {getStatusBadge(record.status)}
                                </div>
                            ))}
                            {recentAttendance.length === 0 && (
                                <div className="text-center text-muted-foreground py-8">
                                    <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                    No attendance records found
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}