import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Moon, Sun, Palette } from 'lucide-react';

export function OrangeMoonThemeDemo() {
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Moon className="h-6 w-6 text-orange-500" />
          Orange Moon Sidebar Theme
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Palette className="h-5 w-5 text-orange-500" />
              Theme Features
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-orange-600 to-orange-400"></div>
                <span>Orange gradient background</span>
              </div>
              <div className="flex items-center gap-3">
                <Moon className="h-4 w-4 text-yellow-300" />
                <span>Animated moon icon with glow effect</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-yellow-200 shadow-lg"></div>
                <span>Moon glow animation</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full border-2 border-orange-400"></div>
                <span>Orange accent borders</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Sun className="h-5 w-5 text-orange-500" />
              Color Palette
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Badge className="bg-orange-600 text-white">Orange Dark</Badge>
                <div className="w-full h-8 bg-orange-600 rounded"></div>
                <code className="text-xs text-muted-foreground">#FF6B35</code>
              </div>
              <div className="space-y-2">
                <Badge className="bg-orange-400 text-white">Orange</Badge>
                <div className="w-full h-8 bg-orange-400 rounded"></div>
                <code className="text-xs text-muted-foreground">#FF8F65</code>
              </div>
              <div className="space-y-2">
                <Badge className="bg-orange-300 text-white">Orange Light</Badge>
                <div className="w-full h-8 bg-orange-300 rounded"></div>
                <code className="text-xs text-muted-foreground">#FF8F65</code>
              </div>
              <div className="space-y-2">
                <Badge className="bg-yellow-200 text-gray-800">Moon Glow</Badge>
                <div className="w-full h-8 bg-yellow-200 rounded"></div>
                <code className="text-xs text-muted-foreground">#FFF8E1</code>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold mb-4">CSS Classes Applied</h3>
          <div className="bg-muted p-4 rounded-lg">
            <pre className="text-sm overflow-x-auto">
{`.sidebar-orange-moon {
  background: linear-gradient(135deg, #FF6B35 0%, #FF8F65 50%, #FFB088 100%);
}

.sidebar-orange-moon::before {
  /* Animated moon glow background */
}

.sidebar-orange-moon::after {
  content: '🌙';
  /* Floating moon emoji */
}`}
            </pre>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-600 to-orange-400 p-4 rounded-lg text-white">
          <div className="flex items-center gap-2 mb-2">
            <Moon className="h-5 w-5" />
            <span className="font-semibold">Live Preview</span>
          </div>
          <p className="text-orange-100">
            Check your sidebar to see the orange moon theme in action! The sidebar now features
            a beautiful orange gradient background with an animated moon icon and glowing effects.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}