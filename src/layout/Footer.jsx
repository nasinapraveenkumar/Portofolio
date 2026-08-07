import { Github, Linkedin, Twitter, Heart, Instagram } from "lucide-react";

const socialLinks = [
  { icon: Github, href: "https://github.com/nasinapraveenkumar", label: "GitHub" },
  { icon: Linkedin, href: "https://www.linkedin.com/in/praveen-kumar-nasina-5846812b6/", label: "LinkedIn" },
  { icon: Twitter, href: "https://x.com/praveen_nasina", label: "Twitter" },
  {icon: Instagram,href:"https://www.instagram.com/mbgpraveen264/",label: "Instagram"},
];

const footerLinks = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-12 border-t border-border">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo & Copyright */}
          <div className="text-center md:text-left">
            <a href="#" className="text-xl font-bold tracking-tight">
            NPK<span className="text-primary">.</span>
            </a>
            <p className="text-sm text-muted-foreground mt-2">
              © {currentYear} Praveen Kumar· Creating Ideas into Reality
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap justify-center gap-6">
            {footerLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>  

          {/* Social Links */}
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
  key={social.label}
  href={social.href}
  target="_blank"
  rel="noopener noreferrer"
  aria-label={social.label}
  className="p-2 rounded-full glass hover:bg-primary/10 hover:text-primary transition-all"
>
  <social.icon className="w-5 h-5" />
</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};