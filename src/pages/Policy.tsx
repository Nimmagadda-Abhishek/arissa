const policies = {
  terms: {
    title: 'Terms & Conditions',
    intro: 'These terms explain how to use the Arissa storefront and what to expect from its current checkout.',
    sections: [
      ['Using the storefront', 'You can browse products, create an account, and build a cart. Use the site lawfully and keep your account credentials private.'],
      ['Product information', 'Product descriptions and prices are shown in the catalogue in Indian rupees. For ingredient, allergen, or availability questions, contact Arissa before ordering.'],
      ['Test checkout', 'Checkout currently simulates payment. The test receipt does not create a purchase, withdraw funds, reserve stock, or trigger fulfilment. Shipping and tax amounts are pending in this test flow.'],
      ['Bulk and catering enquiries', 'An enquiry is a request for information. Product quantities, pricing, delivery dates, and availability must be agreed separately before an order is confirmed.'],
      ['Questions and consumer rights', 'For questions about a product or a purchase arranged directly with Arissa, contact Arissa with the relevant details. Your rights under applicable consumer law still apply.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: 'This notice describes how information is handled when you use the Arissa storefront.',
    sections: [
      ['Accounts and sign-in', 'Firebase Authentication provides email and Google sign-in. After sign-in, Arissa sends a Firebase ID token to its account service to verify the session and sync the account. This can include your Firebase user ID, email, display name, profile photo, sign-in provider, and email verification status.'],
      ['Cart and test checkout', 'Your cart and latest simulated receipt are stored in browser session storage. The test receipt contains a reference, item quantities, and subtotal. The current payment simulator does not collect card details or submit checkout contact and address fields to a payment provider or order service.'],
      ['Enquiries and newsletter', 'The bulk enquiry form prepares a draft from the contact, delivery, and product details you enter. Those details go to the recipient if you send the draft. When newsletter signup is enabled, the email you submit goes to the configured newsletter service.'],
      ['Maps and videos', 'If you choose Use my location, the browser asks permission before providing your location. The pickup selector uses it to find a nearby store. When embedded maps or Instagram reels are enabled and load, those services may receive technical information about your visit and apply their own privacy terms.'],
      ['Managing your information', 'You can sign out or clear site data in your browser. For questions about account information or requests to access, correct, or delete it, contact Arissa.'],
    ],
  },
}

export default function Policy({ kind }: { kind: keyof typeof policies }) {
  const base = import.meta.env.BASE_URL
  const policy = policies[kind]

  return (
    <main className="page-width policy-page">
      <a className="wordmark" href={base} aria-label="Arissa home">arissa<span>.</span></a>
      <article className="policy-card" aria-labelledby="policy-title">
        <p className="policy-draft">Draft · 9 December 2026</p>
        <h1 id="policy-title">{policy.title}</h1>
        <p>{policy.intro}</p>
        {policy.sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
        <nav aria-label="Policy links">
          {kind === 'terms' ? <a href={base + 'privacy-policy'}>Privacy Policy</a> : <a href={base + 'terms-and-conditions'}>Terms &amp; Conditions</a>}
          <a href={base + '#contact'}>Contact Arissa</a>
        </nav>
      </article>
    </main>
  )
}
