import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';

export const metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24 lg:pt-32 pb-20 min-h-screen bg-white dark:bg-black">
        <div className="section max-w-3xl">
          <p className="text-sm font-semibold text-brand-500 uppercase tracking-wider mb-2">Legal</p>
          <h1 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
            Terms of Service
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-12">Last updated: May 19, 2026</p>

          <div className="prose prose-invert max-w-none space-y-8 text-gray-600 dark:text-gray-400 leading-relaxed">
            <Section title="1. Acceptance of Terms">
              By accessing or using SNKR, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </Section>

            <Section title="2. Account Registration">
              You must be at least 18 years old to create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.
            </Section>

            <Section title="3. Authenticity Guarantee">
              SNKR guarantees the authenticity of every pair sold through our platform. All sneakers undergo a multi-point authentication process by our team of experts before shipment.
            </Section>

            <Section title="4. Orders and Payment">
              All orders are subject to availability and acceptance. Prices are listed in USD and may change without notice. Payment is processed securely through Stripe. We reserve the right to refuse or cancel orders at our discretion.
            </Section>

            <Section title="5. Shipping and Delivery">
              We ship to addresses worldwide. Free standard shipping is available on orders over $150. Delivery times are estimates and may vary based on location and shipping method. SNKR is not responsible for delays caused by carriers or customs.
            </Section>

            <Section title="6. Returns and Refunds">
              Items may be returned within 30 days of delivery in their original condition with all packaging and tags intact. Refunds will be issued to the original payment method within 5-10 business days of receiving the return. Limited edition and final sale items are not eligible for return.
            </Section>

            <Section title="7. Intellectual Property">
              All content on SNKR including text, graphics, logos, and images is the property of SNKR or its content suppliers and is protected by international copyright laws.
            </Section>

            <Section title="8. User Conduct">
              You agree not to use the service for any unlawful purpose or in any way that could damage or impair the service. This includes but is not limited to: fraudulent purchases, bot activity, scraping, and abuse of promotional offers.
            </Section>

            <Section title="9. Limitation of Liability">
              SNKR shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the service. Our maximum liability is limited to the amount paid for the specific transaction in question.
            </Section>

            <Section title="10. Changes to Terms">
              We may modify these terms at any time. Changes will be effective immediately upon posting. Your continued use of the service constitutes acceptance of the modified terms.
            </Section>

            <Section title="11. Contact">
              For any questions regarding these terms, please contact us at <a href="mailto:legal@snkr.app" className="text-brand-500 hover:underline">legal@snkr.app</a>.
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
