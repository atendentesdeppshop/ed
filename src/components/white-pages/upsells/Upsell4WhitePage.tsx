"use client";

import React from 'react';
import Link from 'next/link';
import Script from 'next/script';
import styles from './Upsell4WhitePage.module.css';

interface Upsell4WhitePageProps {
  checkoutLink: string;
  declineLink: string;
}

export default function Upsell4WhitePage({ checkoutLink, declineLink }: Upsell4WhitePageProps) {
  React.useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).digistoreUpsell) {
      (window as any).digistoreUpsell();
    }
  }, []);

  return (
    <div className={styles.mainWrapper}>
      <Script 
        src="https://www.digistore24-scripts.com/service/digistore.js"
        strategy="afterInteractive"
        onLoad={() => {
          if (typeof window !== 'undefined' && (window as any).digistoreUpsell) {
            (window as any).digistoreUpsell();
          }
        }}
      />
      <div className={styles.topBar}>
        Garden Protection Upgrade · Pests, Diseases & Annual Fertilization Routine
      </div>

      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroMain}>
            <span className={styles.eyebrow}>Final Upgrade For Garden Protection & Routine</span>

            <h1>SOS Pests & Annual Fertilization Planner</h1>

            <p className={styles.heroSubtitle}>
              Learn how to spot common pest and disease warning signs early, use simple organic care
              options, and follow a clear fertilization routine throughout the year.
            </p>

            <div className={styles.heroButtons}>
              <a href="#what-you-get" className={styles.btnSecondary}>See What’s Included</a>
            </div>
          </div>

          <div className={styles.heroCard}>
            <h2>A Beautiful Garden Needs Protection, Not Just Care</h2>

            <p>
              Yellow leaves, fungus, mealybugs, weak growth, and sudden plant decline can happen fast.
              The problem is that most people only notice the issue when the damage is already visible.
            </p>

            <p>
              This upgrade was created as a practical garden protection system: visual diagnosis,
              simple organic solutions, and an annual care routine to help you stay ahead of problems.
            </p>

            <div className={styles.valueMini}>
              <span>Inside This Upgrade</span>

              <div className={styles.valueList}>
                <div>Visual pest diagnosis</div>
                <div>Organic care recipes</div>
                <div>Annual fertilization planner</div>
                <div>Fast warning sign checklist</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Product Overview</span>
            <h2>What Is SOS Pests & Annual Fertilization Planner?</h2>
            <p>
              A practical digital guide and routine planner designed to help you identify common garden
              problems earlier and organize your plant care throughout the year.
            </p>
          </div>

          <div className={styles.premiumBox}>
            <p>
              <strong>SOS Pests & Annual Fertilization Planner</strong> is designed for people who want
              a simple way to protect their garden from common pests, diseases, weak growth, and irregular
              care routines.
            </p>

            <p>
              Inside, you will receive a visual-style pest and disease guide, beginner-friendly organic care
              suggestions, common warning sign explanations, and a fertilization planner you can use to keep
              your garden care more consistent month after month.
            </p>
          </div>
        </section>

        <section className={styles.whitePageContainer} id="what-you-get">
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>What You Will Receive</span>
            <h2>Your Practical Garden Protection Toolkit</h2>
            <p>
              This upgrade gives you simple tools to help identify problems, respond faster, and keep a more
              organized fertilization rhythm throughout the year.
            </p>
          </div>

          <div className={styles.grid}>
            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>1</div>
              <h3>Pest Warning Signs</h3>
              <p>
                Learn how to recognize common visual clues linked to pests such as spots, sticky leaves,
                weak growth, and visible insects.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>2</div>
              <h3>Plant Disease Clues</h3>
              <p>
                Understand beginner-friendly signs of fungus, yellowing, leaf damage, and other common plant stress indicators.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>3</div>
              <h3>Organic Care Options</h3>
              <p>
                Get simple, home-friendly organic care suggestions designed for common garden maintenance situations.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>4</div>
              <h3>Annual Fertilization Planner</h3>
              <p>
                Follow a clearer fertilization rhythm so your plant care routine feels more organized across the year.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>5</div>
              <h3>Routine Checklist</h3>
              <p>
                Use practical checklists to monitor leaves, soil, watering, plant strength, and early warning signs.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>6</div>
              <h3>Pet & Family Conscious Approach</h3>
              <p>
                Learn general low-toxicity garden care principles while still checking each method and ingredient for your household.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Who This Is For</span>
            <h2>This Upgrade Is Perfect For You If...</h2>
          </div>

          <div className={styles.audienceList}>
            <div className={styles.audienceItem}>
              You worry about pests, fungus, yellow leaves, or sudden plant decline.
            </div>

            <div className={styles.audienceItem}>
              You want a faster way to understand what may be happening to your plants.
            </div>

            <div className={styles.audienceItem}>
              You prefer organic or home-friendly garden care suggestions when appropriate.
            </div>

            <div className={styles.audienceItem}>
              You forget when to fertilize and want a clearer annual plant care routine.
            </div>

            <div className={styles.audienceItem}>
              You have pets, kids, or family around and want to be more careful with garden products.
            </div>

            <div className={styles.audienceItem}>
              You want a practical “garden safety net” to protect the progress you have already made.
            </div>
          </div>
        </section>

        <section className={styles.priceSection}>
          <div className={styles.priceContent}>
            <span className={styles.eyebrow}>Special One-Time Upgrade</span>
            <h2>Add SOS Pests & Annual Fertilization Planner To Your Order Today</h2>
            <p>
              Get instant digital access to this garden protection guide and annual care planner so you can
              respond faster to common plant problems and keep your routine more consistent.
            </p>

            <div className={styles.mainPrice}>$13 USD</div>

            <p>One-time payment. Digital product delivered online.</p>

            <div className={styles.offerActions}>
              <a href={checkoutLink} className={styles.btnPrimary}>Yes, Add This To My Order</a>
              <a href={declineLink} className={styles.btnDecline}>No, I’ll Pass On This Upgrade</a>
            </div>

            <div className={styles.declineNote}>
              You can continue without this upgrade by choosing the decline option.
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={`${styles.premiumBox} ${styles.guarantee}`}>
            <div className={styles.seal}>
              60-Day<br />
              Satisfaction<br />
              Guarantee
            </div>

            <div>
              <div className={styles.sectionHeader} style={{ marginBottom: '18px' }}>
                <span className={styles.eyebrow}>Guarantee</span>
                <h2>Your Purchase Is Protected</h2>
              </div>

              <p>
                You are covered by a <strong>60-day satisfaction guarantee</strong>.
                If you feel this upgrade is not the right fit for you, you may request a refund
                within 60 calendar days after purchase, according to the refund policy below.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Legal Information</span>
            <h2>Policies, Terms & Important Notices</h2>
            <p>
              Please read the information below before completing your purchase.
            </p>
          </div>

          <div className={styles.legalGrid}>
            <div className={styles.legalCard}>
              <h3>Legal Disclaimer</h3>
              <p>
                SOS Pests & Annual Fertilization Planner is provided for educational and informational purposes only.
                Individual results may vary depending on plant species, pest type, disease severity, climate, soil,
                watering routine, product use, and proper application of the recommendations.
              </p>
              <p>
                This product does not guarantee elimination of all pests or diseases, recovery of damaged plants,
                or safety for every pet, child, person, or household condition. Always verify ingredients, labels,
                allergies, and local safety recommendations before applying any garden product or recipe.
              </p>
            </div>

            <div className={styles.legalCard}>
              <h3>Refund Policy</h3>
              <p>
                Customers may request a refund within <strong>60 calendar days</strong> after purchase,
                according to the rules of the payment platform used at checkout.
              </p>
              <p>
                To request a refund, contact support using the same email address used during purchase.
              </p>
            </div>

            <div className={styles.legalCard}>
              <h3>Privacy Policy & Promotional Emails</h3>
              <p>
                Information provided during purchase, such as name and email address, may be used to deliver
                product access, customer support, product updates, and promotional communications.
              </p>
              <p>
                You may unsubscribe from promotional emails at any time by clicking the unsubscribe link
                at the bottom of our emails or by contacting customer support.
              </p>
              <p>
                Personal information will not be sold or shared with third parties for commercial purposes
                without consent, except when required for payment processing, product delivery, or legal compliance.
              </p>
            </div>

            <div className={styles.legalCard}>
              <h3>Terms of Use</h3>
              <p>
                By purchasing SOS Pests & Annual Fertilization Planner, you receive an individual,
                non-transferable license to access the digital content.
              </p>
              <p>
                Copying, reselling, distributing, publicly sharing, or reproducing any part of the material
                without prior authorization is strictly prohibited.
              </p>
              <p>
                Misuse of the content may result in access cancellation and other applicable measures.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={styles.contactBox}>
            <h2>Contact & Support</h2>
            <p>
              For questions about access, payment, refund requests, or product support, please contact:
            </p>
            <strong>innerbloomsystem@outlook.com</strong>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 SOS Pests & Annual Fertilization Planner. All rights reserved.</p>
        <p>Digital educational product about garden pests, plant disease signs, organic care, and fertilization routines.</p>
      </footer>
    </div>
  );
}
