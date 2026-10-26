import { Link } from "wouter";
import { Lock, Book, Bot, Shield, DollarSign, Zap, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { brand } from "@/lib/brand";

export default function Landing() {
  return (
    <div className="min-h-[100dvh] bg-[#f5f7fc] text-[#03123e] flex flex-col font-sans">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-t-4 border-t-[#f78326] border-b border-b-[#e4e8f0] px-4 sm:px-8 py-2 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <BrandLogo className="w-24 h-16" />
          <span className="hidden sm:block text-sm font-semibold text-[#03123e] border-l border-[#e4e8f0] pl-3">Board Management<br />Portal</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-3">
          <Link href="/whitepaper">
            <button className="text-sm text-[#667085] hover:text-[#03123e] transition-colors px-3 py-1.5">
              Security
            </button>
          </Link>
          <Link href="/login">
            <button
              className="flex items-center gap-1.5 text-sm font-medium bg-[#1457e6] hover:bg-[#1046b8] text-white px-4 py-2 rounded-full transition-colors"
              data-testid="nav-secretary-portal"
            >
              Sign in
              <ArrowRight size={14} />
            </button>
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center bg-[radial-gradient(ellipse_at_top,#e7eefd,transparent_65%)]">
        <div className="space-y-6 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-[#1457e6]/10 text-[#1457e6] text-xs font-semibold px-3 py-1.5 rounded-full tracking-wide uppercase">
            <Bot size={12} />
            ZCHPC Board Management Portal
          </div>

          <h1 className="text-5xl md:text-7xl font-semibold tracking-tighter leading-tight text-[#03123e]">
            Better governance.<br /><span className="text-[#1457e6]">Greater performance.</span>
          </h1>

          <p className="text-lg md:text-xl text-[#667085] max-w-2xl mx-auto leading-relaxed">
            {brand.fullName}
          </p>
          <p className="text-base md:text-lg text-[#667085] max-w-xl mx-auto leading-relaxed">
            One place for board meetings, resolutions, documents, and decisions. AI assists your secretariat; your people stay in control.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/login" className="w-full sm:w-auto">
              <button
                className="w-full sm:w-auto flex items-center justify-center gap-2 text-lg h-14 px-8 rounded-full bg-[#1457e6] hover:bg-[#1046b8] text-white transition-colors font-medium"
                data-testid="button-enter"
              >
                Enter the Board Portal
                <ArrowRight size={18} />
              </button>
            </Link>
            <Link href="/how-it-works" className="w-full sm:w-auto">
              <button
                className="w-full sm:w-auto text-lg h-14 px-8 rounded-full bg-white border border-[#e4e8f0] text-[#03123e] hover:bg-[#f5f7fc] transition-colors font-medium"
                data-testid="button-source"
              >
                How it works
              </button>
            </Link>
          </div>

          <p className="text-sm text-[#667085] max-w-lg mx-auto pt-2 leading-relaxed">
            Built for accountable decisions and a clear governance record.{" "}
            <Link href="/whitepaper">
              <span className="text-[#1457e6] hover:underline cursor-pointer">Read the white paper</span>
            </Link>{" "}
            for details about the platform’s security architecture.
          </p>
        </div>
      </main>

      <section className="py-20 px-4 border-t border-[#e4e8f0] bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <FeatureCard icon={<Lock className="w-5 h-5" />} title="Self-hosted" description="Runs entirely on your servers. Your data never leaves your infrastructure." />
          <FeatureCard icon={<Book className="w-5 h-5" />} title="100% open source" description="Audit every line of code. No black boxes, no proprietary logic." />
          <FeatureCard icon={<Bot className="w-5 h-5" />} title="AI-native" description="Upload a document and the AI does the governance work. You review and approve." />
          <FeatureCard icon={<Shield className="w-5 h-5" />} title="Tamper-evident" description="Ed25519 signatures on minutes and SHA-256 vote certificates — both independently verifiable, in-app and offline." />
          <FeatureCard icon={<DollarSign className="w-5 h-5" />} title="No per-seat pricing" description="Unlimited users, unlimited boards. Pay only for your server and AI API calls." />
          <FeatureCard icon={<Zap className="w-5 h-5" />} title="Your choice of AI" description="Claude via the Anthropic API with your own key, or a fully local OpenAI-compatible model (Ollama, vLLM, LM Studio) so documents never leave your network." />
        </div>
      </section>

      <footer className="py-10 px-4 text-center text-white/75 text-sm border-t-4 border-[#f78326] bg-[#03123e]">
        <div className="relative w-40 h-36 mx-auto overflow-hidden mb-4"><BrandLogo white className="absolute w-[360px] h-[360px] max-w-none left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" /></div>
        <p className="font-medium text-white" data-testid="text-footer">{brand.fullName}</p>
        <p className="mt-2 text-[#f78326]">{brand.tagline}</p>
        <a href={brand.website} target="_blank" rel="noreferrer" className="inline-block mt-4 hover:text-white">zchpc.ac.zw</a>
        <p className="text-xs mt-4 text-white/50">Board Management Portal &nbsp;·&nbsp; MIT License</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div
      className="bg-white p-7 rounded-2xl border border-[#e4e8f0] flex flex-col items-start text-left hover:border-[#1457e6]/30 hover:shadow-sm transition-all duration-200"
      data-testid={`card-feature-${title.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="w-10 h-10 bg-[#1457e6]/10 text-[#1457e6] rounded-xl flex items-center justify-center mb-5">
        {icon}
      </div>
      <h3 className="text-base font-semibold mb-1.5 text-[#03123e]">{title}</h3>
      <p className="text-sm text-[#667085] leading-relaxed">{description}</p>
    </div>
  );
}
