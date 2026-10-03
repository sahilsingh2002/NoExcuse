import Logo from '../logo/Logo';
import { Button } from '../ui/button';

function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background/80 backdrop-blur-sm">
      <div className="flex items-center w-full px-6 py-5">
        <Logo />
        <div className="md:ml-auto w-full justify-between md:justify-end flex items-center gap-x-1 text-muted-foreground">
          <Button variant="ghost" size="sm" className="text-xs hover:text-foreground transition-colors">
            Privacy Policy
          </Button>
          <span className="text-border">·</span>
          <Button variant="ghost" size="sm" className="text-xs hover:text-foreground transition-colors">
            Terms &amp; Conditions
          </Button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
