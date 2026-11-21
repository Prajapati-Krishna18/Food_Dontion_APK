
import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';

import { useAuth } from './AuthContent';

export default function AuthRedirect() {
    const { user, isAuthenticated, isLoading } = useAuth();
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        if (isLoading) return;

        const currentRoute = segments.join('/');

        const isPublicScreen =
            currentRoute === '' ||
            currentRoute === 'index' ||
            currentRoute === 'login' ||
            currentRoute === 'register';

        const isDonorScreen = currentRoute.startsWith('donor');
        const isRecipientScreen = currentRoute.startsWith('recipient');

        if (!isAuthenticated) {
            if (isDonorScreen || isRecipientScreen) {
                router.replace('/login');
            }
            return;
        }

        const dashboardPath =
            user?.role === 'DONOR'
                ? '/donor/dashboard'
                : '/recipient/dashboard';

        if (isPublicScreen) {
            router.replace(dashboardPath);
            return;
        }

        if (user?.role === 'DONOR' && isRecipientScreen) {
            router.replace('/donor/dashboard');
            return;
        }

        if (user?.role === 'RECIPIENT' && isDonorScreen) {
            router.replace('/recipient/dashboard');
        }
    }, [isLoading, isAuthenticated, user, segments, router]);

    return null;
}
