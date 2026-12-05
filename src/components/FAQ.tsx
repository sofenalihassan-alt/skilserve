import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const faqs = Array.from({ length: 10 }, (_, index) => ({ question: `faq_q${index + 1}`, answer: `faq_a${index + 1}` }));

export const {t('faq_label')} = () => {
  const { t } = useLanguage();

  return (
    <section className="bg-muted/20 py-20 sm:py-28">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-primary">
            FAQ
          </span>

          <h2 className="mt-3 text-4xl font-extrabold tracking-[-0.045em] text-foreground sm:text-5xl">
            {t('faq_title')}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            Find answers to common questions about Skill Serve, service
            providers, bookings, and emergency services.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="group rounded-[1.35rem] border border-border/60 bg-card/75 shadow-[0_10px_30px_-26px_hsl(var(--foreground)/0.25)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-sm font-semibold tracking-tight text-foreground sm:px-7 sm:py-6 sm:text-base">
                <span>{t(faq.question)}</span>

                <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
              </summary>

              <div className="px-5 pb-5 text-sm leading-6 text-muted-foreground sm:px-6 sm:pb-6 sm:leading-7">
                {t(faq.answer)}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};