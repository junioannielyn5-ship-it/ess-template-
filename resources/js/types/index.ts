export type * from './auth';
export type * from './navigation';
export type * from './ui';

import type { Auth, Flash } from './auth';

export type SharedData = {
    name: string;
    auth: Auth;
    sidebarOpen: boolean;
    flash: Flash;
    [key: string]: unknown;
};
