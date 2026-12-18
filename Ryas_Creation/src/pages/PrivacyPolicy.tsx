import React from 'react'
import PageHeader from '../components/PageHeader'
import { useSite } from '../catalog/catalogContext'
import '../css/Pages.css'

function PrivacyPolicy(): React.JSX.Element {
  const site = useSite()
  const mail = <a href={`mailto:${site.email}`}>{site.email}</a>

  return (
    <main>
      <PageHeader eyebrow="Policies" title="Privacy Policy" />

      <section className="page-section">
        <div className="container">
          <article className="prose">
            <p>Ryas Creation website is owned by Ryas Creation, which is a data controller of your personal data.</p>
            <p>
              We have adopted this Privacy Policy, which determines how we are processing the information collected by
              Ryas Creation, which also provides the reasons why we must collect certain personal data about you.
              Therefore, you must read this Privacy Policy before using Ryas Creation website.
            </p>
            <p>We take care of your personal data and undertake to guarantee its confidentiality and security.</p>

            <h2>Personal information we collect</h2>
            <p>
              When you visit the Ryas Creation, we automatically collect certain information about your device,
              including information about your web browser, IP address, time zone, and some of the installed cookies
              on your device. Additionally, as you browse the Site, we collect information about the individual web
              pages or products you view, what websites or search terms referred you to the Site, and how you interact
              with the Site. We refer to this automatically-collected information as “Device Information.” Moreover, we
              might collect the personal data you provide to us (including but not limited to Name, Surname, Address,
              payment information, etc.) during registration to be able to fulfill the agreement.
            </p>

            <h2>Why do we process your data?</h2>
            <p>
              Our top priority is customer data security, and, as such, we may process only minimal user data, only as
              much as it is absolutely necessary to maintain the website. Information collected automatically is used
              only to identify potential cases of abuse and establish statistical information regarding website usage.
              This statistical information is not otherwise aggregated in such a way that it would identify any
              particular user of the system.
            </p>
            <p>
              You can visit the website without telling us who you are or revealing any information, by which someone
              could identify you as a specific, identifiable individual. If, however, you wish to use some of the
              website’s features, or you wish to receive our newsletter or provide other details by filling a form, you
              may provide personal data to us, such as your email, first name, last name, city of residence,
              organization, telephone number. You can choose not to provide us with your personal data, but then you
              may not be able to take advantage of some of the website’s features. For example, you won’t be able to
              receive our Newsletter or contact us directly from the website. Users who are uncertain about what
              information is mandatory are welcome to contact us via {mail}.
            </p>

            <h2>Links to other websites</h2>
            <p>
              Our website may contain links to other websites that are not owned or controlled by us. Please be aware
              that we are not responsible for such other websites or third parties' privacy practices. We encourage you
              to be aware when you leave our website and read the privacy statements of each website that may collect
              personal information.
            </p>

            <h2>Information security</h2>
            <p>
              We secure information you provide on computer servers in a controlled, secure environment, protected from
              unauthorized access, use, or disclosure. We keep reasonable administrative, technical, and physical
              safeguards to protect against unauthorized access, use, modification, and personal data disclosure in its
              control and custody. However, no data transmission over the Internet or wireless network can be
              guaranteed.
            </p>

            <h2>Legal disclosure</h2>
            <p>
              We will disclose any information we collect, use or receive if required or permitted by law, such as to
              comply with a subpoena or similar legal process, and when we believe in good faith that disclosure is
              necessary to protect our rights, protect your safety or the safety of others, investigate fraud, or
              respond to a government request.
            </p>

            <div className="callout">
              <h2>Contact information</h2>
              <p>
                If you would like to contact us to understand more about this Policy or wish to contact us concerning
                any matter relating to individual rights and your Personal Information, you may send an email to {mail}.
              </p>
            </div>
          </article>
        </div>
      </section>
    </main>
  )
}

export default PrivacyPolicy
