import { useEffect, useState } from "react";
import {
  Wrench, Zap, Droplet, Paintbrush, Hammer, Shield, Sparkles, Flame,
  Home, Bug, Settings, Truck, Camera, Grid3X3, ArrowRight,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const categoryConfig = [
  { key: "electrical", icon: Zap, label: "electrician", fallback: 68 },
  { key: "plumbing", icon: Droplet, label: "plumber", fallback: 55 },
  { key: "painting", icon: Paintbrush, label: "painter", fallback: 42 },
  { key: "carpentry", icon: Hammer, label: "carpenter", fallback: 37 },
  { key: "cleaning", icon: Sparkles, label: "cleaner", fallback: 63 },
  { key: "hvac", icon: Flame, label: "hvac", fallback: 48 },
  { key: "landscaping", icon: Shield, label: "landscaping", fallback: 31 },
  { key: "handyman", icon: Wrench, label: "handyman", fallback: 45 },
  { key: "roofing", icon: Home, label: "roofing", fallback: 29 },
  { key: "pest_control", icon: Bug, label: "pest_control", fallback: 34 },
  { key: "appliance_repair", icon: Settings, label: "appliance_repair", fallback: 41 },
  { key: "moving", icon: Truck, label: "moving", fallback: 38 },
  { key: "security", icon: Camera, label: "security", fallback: 26 },
  { key: "tiling", icon: Grid3X3, label: "tiling", fallback: 33 },
];

export const ServiceCategories = () => {
  const { t, language } = useLanguage();
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchCounts = async () => {
      const { data, error } = await supabase
        .from("public_service_providers")
        .select("category")
        .eq("is_active", true);

      if (!error && data) {
        const grouped: Record<string, number> = {};
        data.forEach((provider) => {
          if (provider.category) grouped[provider.category] = (grouped[provider.category] || 0) + 1;
        });
        setCounts(grouped);
      }
    };
    fetchCounts();
  }, []);

  return (
    <section dir={language === "ur" ? "rtl" : "ltr"} className="relative overflow-hidden bg-muted/25 px-4 py-20 sm:py-24">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-10 grid gap-3 sm:mb-12 md:grid-cols-2 md:items-end">
          <div className="min-w-0">
            <p className="mb-2 text-sm font-semibold text-primary">{t("category_eyebrow")}</p>
            <h2 className="text-3xl font-extrabold tracking-normal text-foreground sm:text-4xl">
              {t("popular_services")}
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-8 text-muted-foreground md:justify-self-end md:text-start">
            {t("categories_description")}
          </p>
        </div>

        <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {categoryConfig.map((category) => {
            const Icon = category.icon;
            const providerCount = counts[category.key] ?? category.fallback;
            return (
              <Link
                key={category.key}
                to={`/providers?category=${category.key}`}
                className="group flex min-h-[220px] min-w-0 flex-col rounded-2xl border border-border/60 bg-card/75 p-4 text-start shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:bg-card hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:min-h-[210px] sm:p-5"
              >
                <div className="mb-4 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12">
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                </div>
                <h3 className="min-h-[3.5rem] w-full break-words text-base font-bold leading-8 text-card-foreground sm:text-lg">
                  {t(category.label)}
                </h3>
                <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                  {providerCount.toLocaleString(language === "ur" ? "ur-PK" : "en-US")}+ {t("providers_count")}
                </p>
                <div className="mt-auto flex items-center gap-2 pt-3 text-xs font-bold text-primary sm:text-sm">
                  <span>{t("view_providers")}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/providers"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border/70 bg-card/70 px-6 py-3 text-sm font-semibold text-foreground shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {t("view_all_providers")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};
