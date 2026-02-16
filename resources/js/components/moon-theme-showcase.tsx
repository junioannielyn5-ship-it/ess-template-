import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Moon, Palette, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

export function MoonThemeShowcase() {
  return (
    <div className="space-y-8 p-6">
      {/* Header Section */}
      <div className="header-pink-moon p-6 rounded-lg">
        <div className="flex items-center gap-3 mb-4">
          <Moon className="h-8 w-8 text-pink-600" />
          <h1 className="text-2xl font-bold text-gray-800">Moon Theme Showcase</h1>
        </div>
        <p className="text-gray-700">
          Explore our comprehensive moon-themed design system across the entire application.
        </p>
      </div>

      {/* Main Content Area */}
      <div className="main-content-green-moon p-6 rounded-lg min-h-screen">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* Theme Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Moon Theme System
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800">🌙 Light Moon Sidebar</h3>
                  <div className="bg-moon-light p-4 rounded-lg border">
                    <p className="text-gray-800">Light background with dark text for optimal readability</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800">🌿 Green Moon Content</h3>
                  <div className="bg-moon-green p-4 rounded-lg border">
                    <p className="text-gray-800">Calming green background for main content areas</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800">🌸 Pink Moon Headers</h3>
                  <div className="bg-moon-pink p-4 rounded-lg border">
                    <p className="text-gray-800">Soft pink headers with subtle borders</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800">✨ Professional Moon Nav</h3>
                  <div className="nav-professional-moon p-4 rounded-lg">
                    <p className="text-gray-800">Sophisticated navigation with subtle animations</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800">💼 Corporate Blue Buttons</h3>
                  <Button variant="corporateBlue" className="w-full">
                    Corporate Blue Button
                  </Button>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800">🏷️ Status Badges</h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="present" className="flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Present
                    </Badge>
                    <Badge variant="absent" className="flex items-center gap-1">
                      <XCircle className="h-3 w-3" />
                      Absent
                    </Badge>
                    <Badge variant="late" className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Late
                    </Badge>
                    <Badge variant="pending" className="flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Pending
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Color Palette */}
          <Card>
            <CardHeader>
              <CardTitle>Moon Theme Color Palette</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <div className="w-full h-16 bg-moon-light rounded-lg border"></div>
                  <p className="text-sm font-medium">Light Moon</p>
                  <code className="text-xs text-muted-foreground">#FFF8E1</code>
                </div>
                <div className="space-y-2">
                  <div className="w-full h-16 bg-moon-green rounded-lg border"></div>
                  <p className="text-sm font-medium">Green Moon</p>
                  <code className="text-xs text-muted-foreground">#E8F5E8</code>
                </div>
                <div className="space-y-2">
                  <div className="w-full h-16 bg-moon-pink rounded-lg border"></div>
                  <p className="text-sm font-medium">Pink Moon</p>
                  <code className="text-xs text-muted-foreground">#FCE4EC</code>
                </div>
                <div className="space-y-2">
                  <div className="w-full h-16 bg-moon-professional rounded-lg border"></div>
                  <p className="text-sm font-medium">Professional Moon</p>
                  <code className="text-xs text-muted-foreground">#F3E5F5</code>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Button Showcase */}
          <Card>
            <CardHeader>
              <CardTitle>Button Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="default">Default</Button>
                <Button variant="corporateBlue">Corporate Blue</Button>
                <Button variant="rainbow">Rainbow</Button>
                <Button variant="gradient">Gradient</Button>
              </div>
            </CardContent>
          </Card>

          {/* Status Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Status Badge Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium">Employee Status:</span>
                  <Badge variant="present">Present</Badge>
                  <Badge variant="late">Late</Badge>
                  <Badge variant="absent">Absent</Badge>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium">Request Status:</span>
                  <Badge variant="pending">Pending</Badge>
                  <Badge variant="success">Approved</Badge>
                  <Badge variant="destructive">Rejected</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}