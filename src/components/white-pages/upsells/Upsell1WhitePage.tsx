"use client";

import React from 'react';
import Link from 'next/link';
import Script from 'next/script';
import styles from './Upsell1WhitePage.module.css';

interface Upsell1WhitePageProps {
  checkoutLink: string;
  declineLink: string;
}

export default function Upsell1WhitePage({ checkoutLink, declineLink }: Upsell1WhitePageProps) {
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
        Indoor Plant Care Guide · Apartment-Friendly · Simple & Practical
      </div>

      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroMain}>
            <span className={styles.eyebrow}>Premium Upgrade For Indoor Plant Lovers</span>

            <h1>Urban Oasis Indoor Plants</h1>

            <p className={styles.heroSubtitle}>
              Discover how to grow beautiful indoor plants even in apartments, small rooms,
              balconies, and spaces with limited natural light.
            </p>

            <div className={styles.heroButtons}>
              <a href="#what-you-get" className={styles.btnSecondary}>See What’s Included</a>
            </div>
          </div>

          <div className={styles.heroCard}>
            <h2>Most Indoor Plants Do Not Die From Neglect</h2>

            <p>
              They usually die from the wrong type of care: too much water, poor light placement,
              incorrect species selection, and small mistakes that are easy to avoid once you know
              what to look for.
            </p>

            <p>
              Urban Oasis was created to help you bring more green life into your home without
              turning indoor plant care into a complicated routine.
            </p>

            <div className={styles.valueMini}>
              <span>Inside This Upgrade</span>

              <div className={styles.valueList}>
                <div>Low-light plant guidance</div>
                <div>Apartment-friendly species</div>
                <div>Indoor watering routines</div>
                <div>Air-purifying plant tips</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Product Overview</span>
            <h2>What Is Urban Oasis Indoor Plants?</h2>
            <p>
              A premium digital guide focused on helping you grow, choose, and maintain indoor
              plants inside your home, apartment, bedroom, balcony, or office.
            </p>
          </div>

          <div className={styles.premiumBox}>
            <p>
              <strong>Urban Oasis Indoor Plants</strong> is designed for people who want to enjoy
              beautiful indoor greenery but struggle with limited space, low natural light, dry rooms,
              overwatering, or choosing plants that simply do not adapt well indoors.
            </p>

            <p>
              Inside, you will learn how to select stronger indoor species, understand light levels,
              create simple watering routines, place plants in the right areas, and avoid the common
              mistakes that cause most indoor plants to decline.
            </p>
          </div>
        </section>

        <section className={styles.whitePageContainer} id="what-you-get">
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>What You Will Receive</span>
            <h2>Turn Your Home Into a Calm, Green Indoor Oasis</h2>
            <p>
              This upgrade gives you practical indoor plant strategies designed for modern homes,
              apartments, and low-light spaces.
            </p>
          </div>

          <div className={styles.grid}>
            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>1</div>
              <h3>Indoor Plant Selection</h3>
              <p>
                Learn which plants are better suited for apartments, bedrooms, living rooms, and balconies.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>2</div>
              <h3>Low-Light Guidance</h3>
              <p>
                Understand how to work with limited sunlight and choose plants that can adapt better indoors.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>3</div>
              <h3>15 Hard-to-Kill Species</h3>
              <p>
                Discover resilient indoor plant options that are easier to maintain for beginners.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>4</div>
              <h3>Watering Without Overdoing It</h3>
              <p>
                Avoid one of the biggest indoor plant mistakes: watering too often or at the wrong time.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>5</div>
              <h3>Home Placement Tips</h3>
              <p>
                Learn where to place your plants so they look beautiful and have better growing conditions.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>6</div>
              <h3>Cleaner, Fresher Atmosphere</h3>
              <p>
                Get practical tips for using indoor plants to create a calmer, fresher-looking home environment.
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
              You live in an apartment or smaller home and want more greenery indoors.
            </div>

            <div className={styles.audienceItem}>
              Your indoor plants usually turn yellow, dry out, or die too quickly.
            </div>

            <div className={styles.audienceItem}>
              You have limited natural light and do not know which plants to choose.
            </div>

            <div className={styles.audienceItem}>
              You want plants in your room, balcony, office, or living area.
            </div>

            <div className={styles.audienceItem}>
              You want beginner-friendly plants that do not require complicated care.
            </div>

            <div className={styles.audienceItem}>
              You want your home to feel more peaceful, fresh, and visually beautiful.
            </div>
          </div>
        </section>

        <section className={styles.priceSection}>
          <div className={styles.priceContent}>
            <span className={styles.eyebrow}>Special One-Time Upgrade</span>
            <h2>Add Urban Oasis Indoor Plants To Your Order Today</h2>
            <p>
              Get instant digital access to this indoor plant care upgrade and learn how to keep
              beautiful plants alive inside your home.
            </p>

            <div className={styles.mainPrice}>$59 USD</div>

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
                Urban Oasis Indoor Plants is provided for educational and informational purposes only.
                Individual results may vary depending on plant species, indoor light, humidity,
                temperature, watering routine, pot size, and proper application of the recommendations.
              </p>
              <p>
                This product does not guarantee specific results, such as permanent plant survival, or complete air purification.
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
                By purchasing Urban Oasis Indoor Plants, you receive an individual, non-transferable license
                to access the digital content.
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
        <p>© 2026 Urban Oasis Indoor Plants. All rights reserved.</p>
        <p>Digital educational product about indoor plant care.</p>
      </footer>
    </div>
  );
}
