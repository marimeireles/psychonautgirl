import { PixelSvg } from "@/components/PixelEmoji";
import { Github, Linkedin, Mail, Video, FileText, Sparkles } from "lucide-react";

export const AboutWindow = () => {
  return (
    <div className="win95-border-inset bg-white h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-6 win95-border-bottom">
        <div className="flex items-center gap-3">
          <PixelSvg size={32}><Sparkles className="w-8 h-8 text-primary" /></PixelSvg>
          <div>
            <h1 className="text-3xl font-bold text-primary">Mariana Meireles</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-8">
        <section>
          <h2 className="text-xl font-bold text-primary mb-4">About</h2>
          <div className="win95-border bg-muted p-4 space-y-3 text-sm">
            <p>
              I strive to live poetically, compassionately and fearlessly. In my career, the ideal expression of this is to broadly improve the lives of all beings.
            </p>
            <p>
              I'm currently a researcher at CHAI (UC Berkeley), a master's student in Artificial Life and Consciousness at the University of Sussex, and a fellow at the Collective Intelligence Project. Previously, I worked at Jinesis (University of Toronto), the Max Planck Institute, and the Barfuss Lab (University of Bonn); my work has been supported by grants from Impact Academy, the Foresight Institute, the Future of Life Institute, and BlueDot.
            </p>
            <p>
              Before moving to research, I was an engineer working in the open-source and open-science ecosystems. I've contributed to projects like Firefox, Jupyter, and Conda, and taught courses at NASA, Harvard, and the University of Michigan.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-primary mb-4">Connect</h2>
          <div className="grid grid-cols-2 gap-3">
            <a href="https://github.com/marimeireles/" target="_blank" rel="noopener noreferrer"
               className="win95-border bg-card hover:bg-muted/50 p-3 flex items-center gap-3 text-sm transition-all duration-200">
              <PixelSvg size={20}><Github className="w-5 h-5" /></PixelSvg>
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/mariana-meireles/" target="_blank" rel="noopener noreferrer"
               className="win95-border bg-card hover:bg-muted/50 p-3 flex items-center gap-3 text-sm transition-all duration-200">
              <PixelSvg size={20}><Linkedin className="w-5 h-5" /></PixelSvg>
              LinkedIn
            </a>
            <a href="mailto:marianameireles@protonmail.com"
               className="win95-border bg-card hover:bg-muted/50 p-3 flex items-center gap-3 text-sm transition-all duration-200">
              <PixelSvg size={20}><Mail className="w-5 h-5" /></PixelSvg>
              Email
            </a>
            <a href="https://calendar.app.google/TxR1iiyEriso6AqL9" target="_blank" rel="noopener noreferrer"
               className="win95-border bg-card hover:bg-muted/50 p-3 flex items-center gap-3 text-sm transition-all duration-200">
              <PixelSvg size={20}><Video className="w-5 h-5" /></PixelSvg>
              Book a Call
            </a>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-primary mb-4">Links</h2>
          <div className="space-y-2">
            <a href="https://marimeireles.com/cv.pdf" target="_blank" rel="noopener noreferrer"
               className="win95-border bg-card hover:bg-muted/50 p-3 flex items-center gap-3 text-sm transition-all duration-200 inline-flex">
              <PixelSvg size={20}><FileText className="w-5 h-5" /></PixelSvg>
              CV
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
