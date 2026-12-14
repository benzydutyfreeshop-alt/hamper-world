"use client";

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, ShieldAlert } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase-client';

function AuthCallbackContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState<'verifying' | 'verified' | 'error'>('verifying');
    const [message, setMessage] = useState('Confirming your account...');

    useEffect(() => {
        const run = async () => {
            const supabase = getSupabaseClient();
            if (!supabase) {
                setStatus('error');
                setMessage('Supabase Auth is not configured.');
                return;
            }

            const code = searchParams.get('code');
            const tokenHash = searchParams.get('token_hash');
            const type = searchParams.get('type') as
                | 'signup'
                | 'email'
                | 'recovery'
                | 'magiclink'
                | null;
            const nextParam = searchParams.get('next') || '/account';

            try {
                if (code) {
                    const { error } = await supabase.auth.exchangeCodeForSession(code);
                    if (error) throw error;
                } else if (tokenHash && type) {
                    const { error } = await supabase.auth.verifyOtp({
                        token_hash: tokenHash,
                        type,
                    });
                    if (error) throw error;
                } else {
                    const { data, error } = await supabase.auth.getSession();
                    if (error) throw error;
                    if (!data.session) {
                        setStatus('verified');
                        setMessage('Verified! You can now sign in with your email and password.');
                        return;
                    }
                }

                setStatus('verified');
                setMessage('Verified successfully! Redirecting to your account...');
                setTimeout(() => {
                    router.replace(nextParam.startsWith('/') ? nextParam : '/account');
                }, 1200);
            } catch (err) {
                setStatus('error');
                setMessage(
                    err instanceof Error
                        ? err.message
                        : 'Verification link expired or already used. Please request a fresh link.'
                );
            }
        };

        void run();
    }, [router, searchParams]);

    return (
        <div className="bg-white min-h-screen flex items-center justify-center px-4 py-16">
            <div className="w-full max-w-md rounded-3xl border border-brand-border bg-white p-6 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft border border-brand-border">
                    {status === 'verifying' && (
                        <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
                    )}
                    {status === 'verified' && (
                        <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                    )}
                    {status === 'error' && (
                        <ShieldAlert className="h-7 w-7 text-red-600" />
                    )}
                </div>

                <h1 className="font-serif text-xl font-semibold text-neutral-900">
                    {status === 'verifying'
                        ? 'Verifying Your Account'
                        : status === 'verified'
                        ? 'Account Verified'
                        : 'Verification Issue'}
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-neutral-600">{message}</p>

                <div className="mt-6 flex flex-col gap-2">
                    <Link
                        href="/account"
                        className="flex min-h-[44px] items-center justify-center rounded-full bg-brand-accent px-4 text-xs font-semibold text-white hover:bg-brand-primary transition-colors"
                    >
                        Go to Account
                    </Link>
                    <Link
                        href="/"
                        className="flex min-h-[44px] items-center justify-center rounded-full border border-brand-border bg-white px-4 text-xs font-medium text-neutral-700"
                    >
                        Back to Storefront
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function AuthCallbackPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-white flex items-center justify-center text-xs text-neutral-500">
                    Completing verification...
                </div>
            }
        >
            <AuthCallbackContent />
        </Suspense>
    );
}
