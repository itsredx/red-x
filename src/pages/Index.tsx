import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Rail from '@/components/redx/Rail';
import HeroType from '@/components/redx/HeroType';
import WorkIndex from '@/components/redx/WorkIndex';
import { AboutBio } from '@/components/redx/AboutBio';
import ContactClose from '@/components/redx/ContactClose';
import SiteFooter from '@/components/redx/SiteFooter';
import { useProjects } from '@/hooks/useProjects';

const Index = () => {
  const { home } = useProjects();

  return (
    <>
      <Rail />
      <main>
        <HeroType />
        <WorkIndex items={home} />
        <AboutBio heading />
        <ContactClose />
      </main>
      <SiteFooter />
    </>
  );
};

export default Index;
