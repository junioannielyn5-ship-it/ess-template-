import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function RainbowButtonDemo() {
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Rainbow Gradient Buttons</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Standard Rainbow</h3>
            <Button variant="rainbow" className="w-full">
              Rainbow Button
            </Button>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium">Animated Rainbow</h3>
            <Button variant="rainbowAnimated" className="w-full">
              Animated Rainbow
            </Button>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium">Subtle Rainbow</h3>
            <Button variant="rainbowSubtle" className="w-full">
              Subtle Rainbow
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Button variant="rainbow" size="sm">
            Small
          </Button>
          <Button variant="rainbow">
            Default
          </Button>
          <Button variant="rainbow" size="lg">
            Large
          </Button>
          <Button variant="rainbow" size="icon">
            <span>🎨</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}