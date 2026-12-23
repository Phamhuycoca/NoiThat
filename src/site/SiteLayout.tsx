import { type ReactNode, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { useSite } from '../api/site';
import css from './SiteLayout.module.css';
import { SmartLink } from './SmartLink';
import './theme.css';
import ui from './ui.module.css';

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export function SiteLayout({ children }: { children?: ReactNode }) {
  const site = useSite().data;
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`site ${css.site}`}>
      <header className={css.header}>
        <div className={`${ui.container} ${css.bar}`}>
          <Link to="/" className={css.brand}>
            {site?.logo && <img src={site.logo} alt="" />}
            {site?.companyName}
          </Link>
          <button type="button" className={css.toggle} aria-expanded={open} onClick={() => setOpen(!open)}>
            Menu
          </button>
          <nav className={css.nav} data-open={open} aria-label="Menu chính">
            {site?.headerMenu.map((item, i) => (
              <SmartLink key={i} link={item.link}>
                {item.label}
              </SmartLink>
            ))}
          </nav>
        </div>
      </header>
      <main className={css.main}>{children ?? <Outlet />}</main>
      <footer className={css.footer}>
        <div className={`${ui.container} ${css.columns}`}>
          <div>
            <h3>{site?.companyName}</h3>
            <p>{site?.address}</p>
            {site?.phone && (
              <p>
                Điện thoại: <a href={telHref(site.phone)}>{site.phone}</a>
              </p>
            )}
          </div>
          <nav className={css.footerLinks} aria-label="Liên kết chân trang">
            {site?.footerLinks.map((item, i) => (
              <SmartLink key={i} link={item.link}>
                {item.label}
              </SmartLink>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
