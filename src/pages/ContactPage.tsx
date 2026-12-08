import { useEffect, useState } from 'react';
import Rail from '@/components/redx/Rail';
import SiteFooter from '@/components/redx/SiteFooter';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import emailjs from '@emailjs/browser'; // Import EmailJS

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const rows = [
  { label: 'Email', value: 'ambashir02@gmail.com', href: 'mailto:ambashir02@gmail.com' },
  { label: 'Phone', value: 'Available by email request' },
  { label: 'Based in', value: 'Kano, Nigeria' },
];

const socials = [
  { label: 'GitHub', href: 'https://github.com/itsredx' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/ahmad-bash-dev/' },
  { label: 'X', href: 'https://x.com/AhmadMBashir2' },
  { label: 'Instagram', href: 'https://instagram.com/4nonsurf' },
];

const fieldClass =
  'mt-2 h-12 w-full rounded-[12px] bg-input px-4 text-[15px] text-[#101421] outline-none transition-shadow focus-visible:ring-[2px] focus-visible:ring-inset focus-visible:ring-signal';

/**
 * /contact — one prompt, the form (wired to EmailJS exactly as before), and the
 * practical details. The fields are the lightest tone on the page.
 */
const ContactPage = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { name, email, subject, message } = formData; // Extract data from form

      const serviceId = 'service_t8ar89n'; // Replace with your EmailJS service ID
      const templateId = 'template_phfek36'; // Replace with your EmailJS template ID
      const publicKey = '2jE2BgZuzzptLiRoy'; // Replace with your EmailJS public key

      const templateParams = {
        // Parameters to pass to EmailJS template
        name,
        email,
        subject,
        message,
      };

      if (!serviceId || !templateId || !publicKey) {
        console.error('EmailJS credentials not found in environment variables.');
        toast({
          title: 'Error',
          description: 'Email service configuration is missing. Please contact the administrator.',
          variant: 'destructive',
        });
        setIsSubmitting(false);
        return; // Stop the submission
      }

      const response = await emailjs.send(serviceId, templateId, templateParams, publicKey);

      console.log('Email sent successfully:', response);

      setIsSubmitting(false);
      setFormData({ name: '', email: '', subject: '', message: '' }); // Clear form after successful send
      toast({
        title: 'Message sent',
        description: "Thank you for your message. I'll get back to you soon.",
      });
    } catch (error: any) {
      console.error('Error sending email:', error);
      toast({
        title: 'Error',
        description: `Something went wrong. Please try again. ${error.message || 'No details available.'}`,
        variant: 'destructive',
      });
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Rail hideAction />
      <main className="pt-40">
        <section className="px-6 pb-24">
          <div className="mx-auto max-w-[560px]">
            <p className="text-[clamp(22px,2vw,28px)] font-normal leading-[1.4]">
              <span className="block text-foreground/60">Freelance and collaborations, open.</span>
              <span className="block text-foreground">Tell me what you want to make.</span>
            </p>

            <form onSubmit={handleSubmit} className="mt-16 space-y-7">
              <div>
                <label htmlFor="name" className="text-[13px] text-muted-foreground">
                  Your name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="email" className="text-[13px] text-muted-foreground">
                  Your email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="subject" className="text-[13px] text-muted-foreground">
                  Subject
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className={cn(fieldClass, 'pr-9')}
                >
                  <option value="">Select a subject</option>
                  <option value="Project Inquiry">Project Inquiry</option>
                  <option value="Job Opportunity">Job Opportunity</option>
                  <option value="Collaboration">Collaboration</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="text-[13px] text-muted-foreground">
                  Your message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className={cn(fieldClass, 'h-auto resize-none py-3 leading-[1.5]')}
                ></textarea>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={cn(
                    'h-12 w-full rounded-[12px] bg-signal text-[15px] text-signal-foreground transition-opacity',
                    isSubmitting ? 'cursor-not-allowed opacity-70' : 'hover:opacity-90',
                  )}
                >
                  {isSubmitting ? 'Sending…' : 'Send message'}
                </button>
                <p className="mt-4 text-[13px] text-muted-foreground">
                  This form goes straight to ambashir02@gmail.com.
                </p>
              </div>
            </form>

            <dl className="mt-24 space-y-8 text-[14px]">
              {rows.map((r) => (
                <div key={r.label}>
                  <dt className="text-[13px] text-muted-foreground">{r.label}</dt>
                  <dd className="mt-1 text-foreground">
                    {r.href ? <a href={r.href} className="transition-colors hover:text-signal">{r.value}</a> : r.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-12 flex flex-wrap gap-x-7 gap-y-2 text-[15px]">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground/85 transition-colors hover:text-signal"
                >
                  {s.label}
                </a>
              ))}
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
};

export default ContactPage;
