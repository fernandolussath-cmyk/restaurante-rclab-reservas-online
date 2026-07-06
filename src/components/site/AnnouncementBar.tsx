import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { announcementsQueryOptions } from "@/lib/queries";
import { SEED_ANNOUNCEMENTS } from "@/lib/seed-data";

export function AnnouncementBar() {
  const { data = SEED_ANNOUNCEMENTS } = useQuery(announcementsQueryOptions);
  const items = data.length ? data : SEED_ANNOUNCEMENTS;
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [items.length]);

  const current = items[i];
  if (!current) return null;

  return (
    <div className="bg-primary text-primary-foreground border-b border-gold/30">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:text-sm">
        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4 }}
              className="flex items-center gap-2 truncate"
            >
              <span className="text-base">{current.icon}</span>
              <span className="truncate">{current.text}</span>
            </motion.div>
          </AnimatePresence>
        </div>
        <Link
          to="/reservas"
          className="shrink-0 rounded-full bg-gold px-3 py-1 text-[11px] font-semibold text-gold-foreground transition hover:brightness-110 sm:text-xs"
        >
          Reservar Agora
        </Link>
      </div>
    </div>
  );
}