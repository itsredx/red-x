import { Link } from 'react-router-dom';
import Rail from '@/components/redx/Rail';
import SiteFooter from '@/components/redx/SiteFooter';

const NotFound = () => (
  <>
    <Rail />
    <main className="px-6 pt-[28svh] pb-24">
      <h1 className="font-display text-[clamp(44px,5.4vw,80px)] leading-[0.95] text-foreground">Nothing here.</h1>
      <p className="mt-6 max-w-[40ch] text-[18px] leading-[1.5] text-foreground/85">
        The page you wanted is not on this site.
      </p>
      <Link
        to="/"
        className="mt-10 inline-block text-[15px] text-signal underline decoration-signal/40 underline-offset-4 transition-opacity hover:opacity-80"
      >
        Back home
      </Link>
    </main>
    <SiteFooter />
  </>
);

export default NotFound;
