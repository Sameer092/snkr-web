import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';

export const metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24 lg:pt-32 pb-20 min-h-screen bg-white dark:bg-black">
        <div className="section max-w-3xl">
          <p className="text-sm font-semibold text-brand-500 uppercase tracking-wider mb-2">Legal</p>
          <h1 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
            Privacy Policy
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-12">Last updated: May 19, 2026</p>

          <div className="space-y-8 text-gray-600 dark:text-gray-400 leading-relaxed">
            <Section title="1. Information We Collect">
              We collect information you provide directly to us, including: name, email address, shipping address, phone number, and payment information. We also automatically collect certain information about your device, including IP address, browser type, and browsing behavior on our site.
            </Section>

            <Section title="2. How We Use Your Information">
              We use your information to: process your orders and payments, communicate with you about your orders, provide customer support, send promotional emails (with your consent), prevent fraud and abuse, and improve our services and personalize your experience.
            </Section>

            <Section title="3. Payment Information">
              Payment processing is handled by Stripe, a PCI-DSS compliant payment processor. We do not store your full credit card information on our servers. Only the last 4 digits and expiration date are retained for transaction records.
            </Section>

            <Section title="4. Cookies and Tracking">
              We use cookies and similar technologies to maintain your session, remember your preferences, analyze site usage, and serve personalized advertisements. You can control cookies through your browser settings.
            </Section>

            <Section title="5. Information Sharing">
              We do not sell your personal information. We share information only with: shipping carriers (for delivery), payment processors (for transactions), service providers who help us operate our business, and law enforcement when required by law.
            </Section>

            <Section title="6. Data Security">
              We implement industry-standard security measures including SSL encryption, secure servers, and regular security audits. However, no method of transmission over the internet is 100% secure.
            </Section>

            <Section title="7. Your Rights">
              You have the right to: access the personal information we hold about you, correct inaccurate information, delete your account and personal data, opt out of marketing communications, and request a copy of your data in a portable format.
            </Section>

            <Section title="8. Children's Privacy">
              Our service is not intended for users under 18 years old. We do not knowingly collect information from children. If you believe we have collected information from a child, please contact us immediately.
            </Section>

            <Section title="9. International Users">
              Your information may be transferred to and processed in countries other than your own. By using our service, you consent to such transfers in accordance with this privacy policy.
            </Section>

            <Section title="10. Changes to This Policy">
              We may update this privacy policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the &quot;Last updated&quot; date.
            </Section>

            <Section title="11. Contact Us">
              For any privacy-related questions or concerns, please contact us at <a href="mailto:privacy@snkr.app" className="text-brand-500 hover:underline">privacy@snkr.app</a>.
            </Section>
          </div>
        </div>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{title}</h2>
      <p>{children}</p>
    </section>
  );
}
