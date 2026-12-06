import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Rail from '@/components/redx/Rail';
import SiteFooter from '@/components/redx/SiteFooter';
import ContactClose from '@/components/redx/ContactClose';
import { categories } from '@/components/redx/data';
import { useProjects } from '@/hooks/useProjects';
import { stagger, child } from '@/components/redx/motion';
import { cn } from '@/lib/utils';

/**
 * /projects — the full index: the code-curated rows first, then everything the
 * admin creates (on the data API on the fws box). Category filtering, kept from the old page
 * (same categories, same matching, same empty state).
 */
const ProjectsPage = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const { all: projects } = useProjects();
  const reduced = useReducedMotion();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filteredProjects = useMemo(
    () =>
      activeCategory === 'All'
        ? projects
        : projects.filter((project) =>
            project.tech.some((t) => t.toLowerCase().includes(activeCategory.toLowerCase())),
          ),
    [projects, activeCategory],
  );

  return (
    <>
      <Rail hideAction />
      <main className="pt-40 pb-0">
        <header className="px-6">
          <h1 className="font-display text-[clamp(44px,5.4vw,80px)] leading-[0.95] text-foreground">
            Projects
          </h1>
          <p className="mt-6 max-w-[44ch] text-[18px] leading-[1.5] text-foreground/85">
            Every build from 2022 to now: languages, frameworks, ML, Django
            platforms, AI tools and landing pages. Three have no live link yet.
          </p>

          <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-[15px]">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={cn(
                  'transition-colors',
                  activeCategory === category
                    ? 'text-signal underline decoration-signal/40 underline-offset-4'
                    : 'text-foreground/70 hover:text-foreground',
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </header>

        <motion.ul
          variants={reduced ? undefined : stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="px-6 py-16"
        >
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project, i) => (
              <motion.li
                key={project.title}
                variants={reduced ? undefined : child}
                className="grid items-start gap-x-10 gap-y-6 py-16 lg:grid-cols-12"
              >
                {(project.slug || project.imageUrl) && (
                  <div className={cn('lg:col-span-6', i % 2 === 1 && 'lg:order-2')}>
                    <img
                      src={project.slug ? `/work/${project.slug}.jpg` : project.imageUrl}
                      alt={`Screenshot of ${project.title}`}
                      className={cn(
                        'dimmed aspect-[16/10] w-full bg-card object-cover',
                        project.ip === 'top' ? 'object-top' : 'object-center',
                      )}
                      loading="lazy"
                    />
                  </div>
                )}
                <div className={cn(project.slug || project.imageUrl ? 'lg:col-span-6' : 'lg:col-span-8')}>
                  <h2 className="font-display text-[clamp(26px,3vw,44px)] leading-[1.02] text-foreground">
                    {project.title}
                  </h2>
                  <p className="mt-3 text-[13px] text-muted-foreground tabular-nums">
                    {project.discipline}
                    {project.year ? `, ${project.year}` : ''}
                  </p>
                  <p className="mt-5 max-w-[58ch] text-[18px] leading-[1.6] text-foreground/85">
                    {project.description}
                  </p>
                  <p className="mt-4 max-w-[64ch] text-[13px] leading-[1.5] text-muted-foreground">
                    {project.tech.join(', ')}
                  </p>
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-block text-[15px] text-signal underline decoration-signal/40 underline-offset-4 transition-opacity hover:opacity-80"
                    >
                      Open project
                    </a>
                  )}
                </div>
              </motion.li>
            ))
          ) : (
            <li className="py-24 text-[18px] text-foreground/75">
              No projects found in this category.
            </li>
          )}
        </motion.ul>

        <ContactClose />
      </main>
      <SiteFooter />
    </>
  );
};

export default ProjectsPage;
