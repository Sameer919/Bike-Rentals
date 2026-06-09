"use client";

import Link from "next/link";
import {
  Bike,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

const footerLinks = {
  company: [
    { label: "About Us", href: "/#about" },
    { label: "Our Fleet", href: "/bikes" },
    { label: "Careers", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Terms & Conditions", href: "#" },
    { label: "Privacy Policy", href: "#" },
  ],
  quickLinks: [
    { label: "Book a Bike", href: "/bikes" },
    { label: "Explore Goa", href: "/#explore" },
    { label: "My Bookings", href: "/dashboard" },
    { label: "FAQs", href: "#" },
    { label: "Support", href: "#" },
    { label: "Contact Us", href: "/#contact" },
  ],
};

const socialLinks = [
  {
    label: "Facebook",
    href: "#",
    icon: (props: React.SVGProps<SVGSVGElement>) => (
      <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
        <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "#",
    icon: (props: React.SVGProps<SVGSVGElement>) => (
      <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
        <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.01 3.71.054 1.14.054 2.1.251 2.885 1.035.77-.77.966-1.745 1.035-2.885.044-.926.054-1.28.054-3.71s-.01-2.784-.054-3.71c-.054-1.14-.251-2.1-1.035-2.885-.77-.77-1.745-.966-2.885-1.035C15.099 2.01 14.745 2 12.315 2c-2.43 0-2.784.01-3.71.054-1.139.054-2.1.251-2.885 1.035-.77.77-.966 1.745-1.035 2.885-.044.926-.054 1.28-.054 3.71s.01 2.784.054 3.71c.054 1.14.251 2.1 1.035 2.885.77.77 1.745.966 2.885 1.035.926.044 1.28.054 3.71.054zm1.566 8.302c0-1.09-.89-1.98-1.98-1.98s-1.98.89-1.98 1.98.89 1.98 1.98 1.98 1.98-.89 1.98-1.98zm1.879-3.963c0-.395-.32-.714-.714-.714a.715.715 0 00-.714.714c0 .395.32.714.714.714a.715.715 0 00.714-.714z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    label: "Twitter",
    href: "#",
    icon: (props: React.SVGProps<SVGSVGElement>) => (
      <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "#",
    icon: (props: React.SVGProps<SVGSVGElement>) => (
      <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
        <path fillRule="evenodd" d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.508a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11c1.871.508 9.388.508 9.388.508s7.517 0 9.388-.508a3.003 3.003 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" clipRule="evenodd" />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-ocean-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-12 md:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 flex items-center justify-center">
                <Bike className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-white leading-tight">
                  San & Sand
                </span>
                <span className="text-[10px] text-ocean-300 font-medium tracking-widest uppercase leading-tight">
                  Goa Bike Rentals
                </span>
              </div>
            </Link>
            <p className="text-ocean-200 text-sm leading-relaxed mb-6">
              Your trusted partner for bike and scooter rentals in Goa. Explore
              the beautiful beaches, forts, and scenic roads on two wheels.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-10 h-10 rounded-xl bg-ocean-800 hover:bg-ocean-700 flex items-center justify-center transition-colors duration-200"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4 text-ocean-300" />
                </a>
              ))}
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Company
            </h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ocean-200 hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {footerLinks.quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ocean-200 hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Contact Us
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-ocean-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-ocean-200">
                  Shop No. 12, Calangute-Baga Road,
                  <br />
                  Calangute, Goa 403516
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-ocean-400 flex-shrink-0" />
                <a
                  href="tel:+918050455546"
                  className="text-sm text-ocean-200 hover:text-white transition-colors"
                >
                  +91 80504 55546
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-ocean-400 flex-shrink-0" />
                <a
                  href="mailto:mdsameer34452@gmail.com"
                  className="text-sm text-ocean-200 hover:text-white transition-colors"
                >
                  mdsameer34452@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-ocean-800">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-ocean-400">
              © {new Date().getFullYear()} San & Sand Bike Rentals. All rights
              reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                href="#"
                className="text-xs text-ocean-400 hover:text-ocean-200 transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href="#"
                className="text-xs text-ocean-400 hover:text-ocean-200 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="#"
                className="text-xs text-ocean-400 hover:text-ocean-200 transition-colors"
              >
                Refund Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
