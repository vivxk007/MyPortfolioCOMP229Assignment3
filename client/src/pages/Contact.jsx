// Displays public contact details and the administrator's contact form.
import PageHeader from '../components/PageHeader';
import PortfolioRecords from '../components/PortfolioRecords';

function Contact({ session }) {
  return (
    <>
      <PageHeader
        eyebrow="CONTACT"
        title="Let's connect."
        description="Have a question, project idea or aviation conversation? Reach me by email or LinkedIn."
      />

      {/* Contact details and message form are shown side-by-side on larger screens. */}
      <section className="contact-layout page-width">
        <aside className="contact-panel">
          <p className="eyebrow">CONTACT INFORMATION</p>
          <h2>Vivek Vadassery Nigi</h2>
          <div className="contact-item">
            <span>Email</span>
            <a href="mailto:viveknigi24@gmail.com">viveknigi24@gmail.com</a>
          </div>
          <div className="contact-item">
            <span>Location</span>
            <p>Toronto, Ontario</p>
          </div>
          <div className="contact-item">
            <span>LinkedIn</span>
            <a href="https://www.linkedin.com/in/vivcode/" target="_blank" rel="noreferrer">linkedin.com/in/vivcode</a>
          </div>
        </aside>

      </section>
      {session?.user.role === 'admin' && (
        <PortfolioRecords key={session.token} resource="contacts" session={session} />
      )}
    </>
  );
}

export default Contact;
