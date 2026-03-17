import { Header, Footer } from '@/components/layout';
import ChatWidget from '@/components/chat/ChatWidget';

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <ChatWidget />
        </>
    );
}
