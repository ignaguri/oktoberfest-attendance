export default function PrivacyPolicy() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-center text-3xl font-bold">Privacy Policy</h1>

      <div className="prose prose-lg max-w-none space-y-6">
        <p className="mb-8 text-sm text-gray-600">
          <strong>Last updated:</strong>{" "}
          {new Date("2026-12-30").toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">1. Introduction</h2>
          <p>
            Welcome to ProstCounter (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). This
            privacy policy explains how we collect, use, and protect your information when you use
            our web application for tracking attendance at Volksfests in Munich, Germany.
          </p>
          <p>
            <strong>Contact Information:</strong>
            <br />
            ProstCounter
            <br />
            Germany
            <br />
            Email:{" "}
            <a
              href="mailto:prostcounter@gmail.com"
              className="text-blue-600 hover:underline"
            >
              prostcounter@gmail.com
            </a>
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">2. Information We Collect</h2>

          <h3 className="mb-3 text-xl font-medium">2.1 Information You Provide</h3>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>Email address (for account creation and authentication)</li>
            <li>Username and display name</li>
            <li>Profile information (optional avatar/photo)</li>
            <li>Beer consumption records and attendance data</li>
            <li>Photos you choose to upload related to your festival attendance</li>
            <li>Group memberships and competition participation</li>
            <li>
              Your best scores in Biergarten Rush, if you play it while signed in or connect its
              apps
            </li>
            <li>
              Which kind of device you connected Biergarten Rush on, and when it was connected and
              last used, until you disconnect it
            </li>
            <li>How you found ProstCounter, if you answer that question</li>
          </ul>

          <h3 className="mt-6 mb-3 text-xl font-medium">2.2 Information from Social Login</h3>
          <p>When you sign in using Google or Apple, we receive:</p>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>
              Your name and email address. With Apple, you can hide your email address and change
              the name
            </li>
            <li>Profile picture (if you choose to use it)</li>
            <li>Basic profile information as permitted by the social platform</li>
          </ul>

          <h3 className="mt-6 mb-3 text-xl font-medium">2.3 Automatically Collected Information</h3>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>
              Visits to our website through Vercel Web Analytics: the page, the site you came from,
              your approximate location (country, region and city), and your browser, operating
              system and type of device. It doesn&apos;t use cookies and can&apos;t recognize you
              for longer than 24 hours. We remove invite links, share links and account IDs before
              anything is sent
            </li>
            <li>
              In-app usage events while you are signed in (screens you open, flows you start or
              leave, prompts you answer), stored with your account to improve the app. They are
              never shared or sold, are deleted when you delete your account, and are kept for
              13 months
            </li>
            <li>Session replays and interaction heatmaps in the mobile app through Vexo</li>
            <li>Error logs and crash reports through Sentry</li>
            <li>Device information necessary for app functionality</li>
            <li>IP address for security and service provision</li>
          </ul>

          <h3 className="mt-6 mb-3 text-xl font-medium">2.4 Location Information (Mobile App)</h3>
          <p>
            The ProstCounter mobile app can collect your device&apos;s precise location when you opt
            in to <strong>Location Sharing</strong>. Location data is{" "}
            <strong>not collected by default</strong> and is only collected after you explicitly
            enable sharing from within the app.
          </p>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>
              <strong>What we collect:</strong> precise GPS coordinates (latitude, longitude),
              accuracy in meters, and a timestamp
            </li>
            <li>
              <strong>When we collect it:</strong> only while a location sharing session is active.
              Sessions last up to a duration you choose (default 2 hours, maximum 4 hours) and
              expire automatically
            </li>
            <li>
              <strong>Foreground and background:</strong> while a session is active, location is
              always collected while the app is open. If you separately grant the OS-level
              background location permission, collection also continues while the app is closed or
              minimized so your group members and friends can continue to see your position on the
              festival map. Without that grant, collection is foreground-only and pauses when the
              app is backgrounded
            </li>
            <li>
              <strong>Cadence:</strong> approximately every 30 seconds or every 50 meters of
              movement, whichever happens first
            </li>
            <li>
              <strong>Why we collect it:</strong> to show your real-time position on the festival
              map to the people you&apos;ve chosen to share with, and to suggest tents that are near
              you
            </li>
            <li>
              <strong>Your control:</strong> you can stop sharing at any time from the location
              sharing toggle in the app, which immediately ends the session and stops collection.
              You can also revoke the OS-level location permission at any time from your device
              settings
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">3. How We Use Your Information</h2>
          <p>We use your information to:</p>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>Provide and maintain the ProstCounter service</li>
            <li>Track your beer consumption and festival attendance</li>
            <li>Enable participation in group competitions and leaderboards</li>
            <li>Send push notifications about group activities (with your permission)</li>
            <li>Generate achievements and statistics</li>
            <li>Improve the app through analytics and error monitoring</li>
            <li>Respond to your questions and provide customer support</li>
            <li>
              Share your real-time location with your group members and accepted friends when you
              opt in to location sharing in the mobile app
            </li>
            <li>
              Send you an occasional email about upcoming festivals. Every one has an unsubscribe
              link, and we can see which of its links you open
            </li>
          </ul>
          <p className="mt-4">
            <strong>We do not:</strong> Sell your data or use your information for advertising
            purposes.
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">4. Information Sharing</h2>
          <p>
            We do not sell, trade, or share your personal information with third parties, except:
          </p>

          <h3 className="mt-4 mb-3 text-xl font-medium">4.1 Service Providers</h3>
          <p>We use the following trusted service providers:</p>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>
              <strong>Supabase:</strong> Database and authentication services
            </li>
            <li>
              <strong>Vercel:</strong> Website hosting and visit statistics
            </li>
            <li>
              <strong>Vexo:</strong> Mobile app session replays and usage heatmaps
            </li>
            <li>
              <strong>Sentry:</strong> Error monitoring and crash reporting
            </li>
            <li>
              <strong>Novu:</strong> Push notification delivery
            </li>
            <li>
              <strong>Firebase:</strong> Push notification infrastructure
            </li>
            <li>
              <strong>Expo:</strong> Push notification delivery and app updates
            </li>
            <li>
              <strong>Resend:</strong> Account emails, festival emails and the feedback you send us
            </li>
            <li>
              <strong>hCaptcha:</strong> Protection against bots when you sign up, sign in with a
              password or reset it
            </li>
            <li>
              <strong>Google Maps (Android) and Apple Maps (iPhone):</strong> The map for location
              sharing
            </li>
          </ul>

          <h3 className="mt-6 mb-3 text-xl font-medium">4.2 Within the App</h3>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>Your username and statistics are visible to other users in leaderboards</li>
            <li>Photos and attendance data are visible to members of groups you join</li>
            <li>Your best Biergarten Rush scores are visible to members of groups you join</li>
            <li>Achievement information may be visible to other users</li>
            <li>
              When you enable location sharing, your real-time location is visible to members of the
              groups you&apos;ve enabled sharing for and to your accepted friends, until you disable
              sharing or the session expires
            </li>
          </ul>

          <h3 className="mt-6 mb-3 text-xl font-medium">4.3 Legal Requirements</h3>
          <p>
            We may disclose your information if required by German law, court order, or to protect
            our rights and the safety of our users.
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">5. Data Security</h2>
          <p>We implement appropriate security measures to protect your personal information:</p>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>Encrypted data transmission (HTTPS/TLS)</li>
            <li>Secure authentication through trusted providers</li>
            <li>Regular security monitoring and updates</li>
            <li>Limited access to personal data on a need-to-know basis</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">6. Data Retention</h2>
          <p>
            We keep your personal information for as long as you have an account. You can delete
            your account at any time.
          </p>
          <p className="mt-4">
            <strong>Location data:</strong> location points are short-lived and are automatically
            deleted within 24 hours of being recorded. Sharing sessions themselves expire
            automatically (default 2 hours, maximum 4 hours) and are then marked inactive so no
            further location data is collected against them.
          </p>
          <p className="mt-4">
            <strong>Account Deletion:</strong> You can delete your account and all associated data
            at any time through your profile settings. This action is immediate and irreversible.
          </p>
        </section>

        <section id="data-deletion">
          <h2 className="mb-4 text-2xl font-semibold">7. How to Delete Your Data</h2>
          <p>
            You can permanently delete your account and all associated data at any time by following
            these steps:
          </p>
          <ol className="mt-4 ml-4 list-inside list-decimal space-y-2">
            <li>Sign in to your ProstCounter account</li>
            <li>
              Go to your <strong>Profile</strong> page (click your avatar in the top navigation)
            </li>
            <li>
              Scroll down to the <strong>&quot;Danger Zone&quot;</strong> section
            </li>
            <li>
              Click the <strong>&quot;Delete Account&quot;</strong> button
            </li>
            <li>Read the confirmation message carefully</li>
            <li>
              Click <strong>&quot;Yes, Delete My Account&quot;</strong> to confirm
            </li>
          </ol>
          <div className="mt-4 rounded-lg border-x-4 border-red-400 bg-red-50 p-4">
            <p className="font-medium text-red-800">⚠️ Important:</p>
            <ul className="mt-2 space-y-1 text-sm text-red-700">
              <li>
                • This action is <strong>immediate and irreversible</strong>
              </li>
              <li>• All your data will be permanently deleted, including:</li>
              <li className="ml-4">- Beer consumption records and attendance data</li>
              <li className="ml-4">- Photos and tent visits</li>
              <li className="ml-4">- Group memberships and achievements</li>
              <li className="ml-4">- Biergarten Rush scores</li>
              <li className="ml-4">- Profile information and account settings</li>
              <li>• You will be immediately signed out and redirected to the homepage</li>
            </ul>
          </div>
          <p className="mt-4">
            If you need assistance with account deletion or have questions about this process,
            please contact us at{" "}
            <a
              href="mailto:prostcounter@gmail.com"
              className="text-blue-600 hover:underline"
            >
              prostcounter@gmail.com
            </a>
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">8. Your Rights (GDPR)</h2>
          <p>Under German and EU law, you have the right to:</p>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>
              <strong>Access:</strong> Request a copy of your personal data
            </li>
            <li>
              <strong>Rectification:</strong> Correct inaccurate personal data
            </li>
            <li>
              <strong>Erasure:</strong> Request deletion of your personal data
            </li>
            <li>
              <strong>Portability:</strong> Receive your data in a machine-readable format
            </li>
            <li>
              <strong>Restriction:</strong> Limit how we process your data
            </li>
            <li>
              <strong>Object:</strong> Object to certain types of processing
            </li>
            <li>
              <strong>Withdraw consent:</strong> Withdraw consent for data processing
            </li>
          </ul>
          <p className="mt-4">
            To exercise these rights, please contact us at{" "}
            <a
              href="mailto:prostcounter@gmail.com"
              className="text-blue-600 hover:underline"
            >
              prostcounter@gmail.com
            </a>
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">9. Cookies and Tracking</h2>
          <p>ProstCounter uses minimal cookies necessary for:</p>
          <ul className="ml-4 list-inside list-disc space-y-2">
            <li>Authentication and maintaining your login session</li>
            <li>Remembering your preferences and settings</li>
            <li>Remembering a group invite for up to 24 hours while you sign up</li>
            <li>Basic functionality of the web application</li>
          </ul>
          <p className="mt-4">
            We don&apos;t use cookies for statistics, advertising or marketing.
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">10. Children&apos;s Privacy</h2>
          <p>
            ProstCounter is designed for adults aged 18 and older who can legally consume alcohol in
            Germany. We do not knowingly collect personal information from children under 18. If you
            believe we have collected information from a minor, please contact us immediately.
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">11. International Data Transfers</h2>
          <p>
            Your data may be processed and stored outside of Germany through our service providers
            (Supabase, Vercel, Google, etc.). These transfers are protected by appropriate
            safeguards including standard contractual clauses and adequacy decisions.
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">12. Changes to This Privacy Policy</h2>
          <p>
            We may update this privacy policy from time to time. We will notify you of any material
            changes by posting the new policy on this page and updating the &quot;Last updated&quot;
            date. Your continued use of ProstCounter after changes become effective constitutes
            acceptance of the revised policy.
          </p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-semibold">13. Contact Us</h2>
          <p>
            If you have questions about this privacy policy or our data practices, please contact
            us:
          </p>
          <div className="mt-4 rounded-lg bg-gray-50 p-4">
            <p>
              <strong>ProstCounter</strong>
            </p>
            <p>Germany</p>
            <p>
              Email:{" "}
              <a
                href="mailto:prostcounter@gmail.com"
                className="text-blue-600 hover:underline"
              >
                prostcounter@gmail.com
              </a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
