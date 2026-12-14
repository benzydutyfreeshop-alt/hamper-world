import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { cn } from '@/lib/utils';
import { CartProvider } from '@/context/CartContext';
import { CatalogProvider } from '@/context/CatalogContext';
import { AuthProvider } from '@/context/AuthContext';
import { CartDrawer } from '@/components/CartDrawer';
import { MobileNav } from '@/components/MobileNav';
import { EventWrapper } from '@/components/EventWrapper';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
});

const playfair = Playfair_Display({
    subsets: ['latin'],
    variable: '--font-playfair',
    display: 'swap',
});

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: 'Hamper World | Crafting Memories',
    description: 'Exquisite hampers for weddings, engagements, and festive celebrations. Based in Kerala since 2002.',
    icons: {
        icon: [
            { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
            { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
            { url: '/favicon.ico', sizes: 'any' },
        ],
        shortcut: '/favicon.ico',
        apple: '/apple-touch-icon.png',
    },
    openGraph: {
        title: 'Hamper World | Crafting Memories',
        description: 'Exquisite hampers for weddings, engagements, and festive celebrations. Based in Kerala since 2002.',
        images: ['/images/logo.png'],
    },
    twitter: {
        card: 'summary',
        title: 'Hamper World | Crafting Memories',
        description: 'Exquisite hampers for weddings, engagements, and festive celebrations. Based in Kerala since 2002.',
        images: ['/images/logo.png'],
    },
    formatDetection: {
        telephone: false,
        date: false,
        email: false,
        address: false,
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
            <body
                suppressHydrationWarning
                className={cn(
                    "min-h-screen font-sans",
                    inter.variable,
                    playfair.variable
                )}
            >
                <CatalogProvider>
                    <AuthProvider>
                        <CartProvider>
                            <EventWrapper>
                                <Navbar />
                                <CartDrawer />
                                <MobileNav />
                                <main className="flex-grow pb-20 md:pb-0">
                                    {children}
                                </main>
                                <Footer />
                            </EventWrapper>
                        </CartProvider>
                    </AuthProvider>
                </CatalogProvider>
            </body>
        </html>
    );
}
