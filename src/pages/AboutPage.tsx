import Rail from '@/components/redx/Rail';
import SiteFooter from '@/components/redx/SiteFooter';
import ContactClose from '@/components/redx/ContactClose';
import { AboutBio, TheRecord } from '@/components/redx/AboutBio';

const AboutPage = () => (
  <>
    <Rail />
    <main>
      <div className="px-6">
        <h1 className="pt-28 font-display text-[28px] leading-none text-foreground">About</h1>
      </div>
      <AboutBio />
      <TheRecord />
      <ContactClose />
    </main>
    <SiteFooter />
  </>
);

export default AboutPage;
